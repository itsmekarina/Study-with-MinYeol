/* ===== StudywithMinYeol sm-v30: Smart Blog & Personal Learning Library =====
 * Features:
 *   - Free Writing Rich Text Editor (H1/H2/H3, Bold, Italic, Underline, Lists, Table, Image, Quote, Undo/Redo)
 *   - HTML Sanitizer (blocks <script>, on* handlers, javascript: URLs when pasting from external websites/Docs)
 *   - Quick Insert Learning Blocks (+Vocabulary, +Example, +Grammar, +Expression, +Writing/Speaking Idea, +Note, +Quote)
 *   - Separate New-Post Draft (swmBlogDraftV1) & Existing-Post Auto-Save (no duplicate drafts, preserves all legacy blogs)
 *   - Rule-based Smart Extraction (100% free, zero API keys, zero fabrication) + Extraction Review Panel + Duplicate Check
 *   - Bidirectional Knowledge Base Links (View Original Blog <-> Saved to Knowledge Base: N items)
 *   - Blog Reader UI + 3-Mode TTS Audio Player reusing js/swm-tts.js (Full Article, English Only, English + Vietnamese)
 *   - Playback progress saved separately in swmBlogAudioProgV1 (never pollutes blog records)
 */
(() => {
  const DRAFT_KEY = 'swmBlogDraftV1';
  const AUDIO_PROG_KEY = 'swmBlogAudioProgV1';

  const BLOG_CATEGORIES = [
    'English Expressions',
    'Vocabulary Notes',
    'Grammar & Structures',
    'IELTS Learning Notes',
    'IELTS Writing Ideas',
    'IELTS Speaking Ideas',
    'Reading Notes',
    'Listening Notes',
    'Personal Learning Journal',
    'Other'
  ];

  const BLOCK_DEFS = [
    { type: 'vocabulary', label: '+ Vocabulary',       badge: '📘 Vocabulary',       p1: 'Từ / cụm từ tiếng Anh (VD: off the cuff)',      p2: 'Nghĩa / ghi chú (tùy chọn)' },
    { type: 'sentence',   label: '+ Example Sentence', badge: '💬 Example Sentence', p1: 'Câu ví dụ tiếng Anh...',                        p2: 'Bản dịch tiếng Việt (tùy chọn)' },
    { type: 'grammar',    label: '+ Grammar Note',     badge: '🧩 Grammar Note',     p1: 'Cấu trúc / mẫu câu (VD: V-ing + isn\'t my strong suit)', p2: 'Giải thích cách dùng & ví dụ...' },
    { type: 'expression', label: '+ Useful Expression',badge: '🔗 Useful Expression',p1: 'Cụm diễn đạt / Idiom / Collocation...',         p2: 'Nghĩa & ngữ cảnh sử dụng...' },
    { type: 'writing',    label: '+ Writing Idea',     badge: '✍️ Writing Idea',     p1: 'Ý tưởng IELTS Writing...',                      p2: 'Giải thích / ví dụ bổ trợ...' },
    { type: 'speaking',   label: '+ Speaking Idea',    badge: '🗣️ Speaking Idea',    p1: 'Ý tưởng / cách diễn đạt Speaking...',           p2: 'Ví dụ cá nhân...' },
    { type: 'note',       label: '+ Personal Note',    badge: '📝 Personal Note',    p1: 'Ghi chú / mẹo học tập...',                      p2: 'Chi tiết bổ sung...' },
    { type: 'quote',      label: '+ Quote',            badge: '❝ Quote',             p1: 'Câu trích dẫn / câu thoại ấn tượng...',         p2: 'Nguồn / nhân vật (tùy chọn)' }
  ];

  const VI_DIACRITIC_RE = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;

  let blogMode = 'list'; // 'list' | 'editor' | 'read'
  let activeBlogId = '';
  let blogSearch = '';
  let blogCatFilter = '';
  let blogTabFilter = 'all'; // 'all' | 'recent' | 'read' | 'fav' | 'drafts'
  let blogPendingSel = '';
  let saveStateText = '';
  let autoSaveTimer = null;

  // Blog TTS Player state
  let blogTtsPlaying = false;
  let blogTtsPaused = false;
  let blogTtsMode = 'full'; // 'full' | 'en' | 'en_vi'
  let blogTtsRate = 1.0;
  let blogTtsVol = 1.0;
  let blogTtsIdx = 0;
  let blogTtsRepeatPara = false;
  let blogTtsRepeatFull = false;
  let blogTtsSegments = [];
  let blogTtsQueueId = 0;
  let blogTtsTimer = null;

  const escH = s => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const normK = s => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
  const fmtClock = sec => {
    sec = Math.max(0, Math.floor(Number(sec) || 0));
    return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
  };
  const fmtBlogDate = (iso, withTime = false) => {
    if (!iso) return '—';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso).slice(0, 10);
    const pad = n => String(n).padStart(2, '0');
    const day = `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
    return withTime ? `${day} ${pad(d.getHours())}:${pad(d.getMinutes())}` : day;
  };

  let blogDlg = document.getElementById('swmBlogDlg');
  if (!blogDlg) {
    blogDlg = document.createElement('dialog');
    blogDlg.id = 'swmBlogDlg';
    blogDlg.className = 'swm-rd-dlg';
    document.body.appendChild(blogDlg);
  }

  let blogSelMenu = document.getElementById('blogSelMenu');
  if (!blogSelMenu) {
    blogSelMenu = document.createElement('div');
    blogSelMenu.className = 'dict-sel-menu hidden';
    blogSelMenu.id = 'blogSelMenu';
    blogSelMenu.innerHTML = `<button type="button" id="blogSaveSelBtn">✨ Save to Knowledge Base</button>`;
    document.body.appendChild(blogSelMenu);
  }

  // ===== 1. STRICT HTML SANITIZER (SAFE PASTE FROM WEBSITES & GOOGLE DOCS) =====
  const ALLOWED_TAGS = new Set([
    'P','BR','H1','H2','H3','H4','STRONG','B','EM','I','U','S','DEL','MARK',
    'UL','OL','LI','BLOCKQUOTE','TABLE','THEAD','TBODY','TR','TH','TD',
    'IMG','A','DIV','SPAN','HR','CODE','PRE','DETAILS','SUMMARY'
  ]);
  const BLOCKED_TAGS = new Set(['SCRIPT','STYLE','IFRAME','OBJECT','EMBED','LINK','META','FORM','INPUT','TEXTAREA','SELECT','SVG','MATH']);

  function sanitizeRichHtml(dirtyHtml) {
    if (!dirtyHtml) return '';
    const parser = new DOMParser();
    const doc = parser.parseFromString(`<div>${dirtyHtml}</div>`, 'text/html');
    const root = doc.body.firstElementChild;
    if (!root) return '';

    const cleanNode = node => {
      if (node.nodeType === 3) return; // Text node safe
      if (node.nodeType !== 1) { node.remove(); return; }
      const tag = node.tagName.toUpperCase();
      if (BLOCKED_TAGS.has(tag)) { node.remove(); return; }

      if (!ALLOWED_TAGS.has(tag)) {
        // Unwrap unknown tags while keeping their text/safe children
        const frag = doc.createDocumentFragment();
        while (node.firstChild) frag.appendChild(node.firstChild);
        node.replaceWith(frag);
        return;
      }

      // Strip all unsafe attributes (on*, style with expression/url, javascript: href/src)
      Array.from(node.attributes).forEach(attr => {
        const name = attr.name.toLowerCase();
        const val = String(attr.value || '').trim();
        if (name.startsWith('on')) { node.removeAttribute(attr.name); return; }
        if (name === 'href') {
          if (!/^(https?:\/\/|mailto:|#)/i.test(val)) node.removeAttribute(attr.name);
          else { node.setAttribute('target', '_blank'); node.setAttribute('rel', 'noopener noreferrer'); }
          return;
        }
        if (name === 'src') {
          if (!/^(\.\/images\/|https?:\/\/|data:image\/(png|jpeg|jpg|gif|webp);base64,)/i.test(val)) node.removeAttribute(attr.name);
          return;
        }
        if (name === 'class') {
          const safeCls = val.split(/\s+/).filter(c => /^(swm-bblk|swm-art|swm-smp|swm-tpl|swm-hl|swm-ul|swm-acc|swm-note|swm-sum|swm-grid|swm-chip|swm-badge|has-vi)/.test(c)).join(' ');
          if (safeCls) node.setAttribute('class', safeCls);
          else node.removeAttribute('class');
          return;
        }
        if (name === 'open' || name === 'data-btype' || name === 'data-brole' || name === 'alt' || name === 'colspan' || name === 'rowspan') return;
        node.removeAttribute(attr.name);
      });

      Array.from(node.childNodes).forEach(cleanNode);
    };

    Array.from(root.childNodes).forEach(cleanNode);
    return root.innerHTML;
  }

  function htmlToPlainText(html) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(`<div>${html || ''}</div>`, 'text/html');
    return (doc.body.textContent || '').replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  }

  function legacyBlogToHtml(b) {
    if (b.contentHtml) return sanitizeRichHtml(b.contentHtml);
    const parts = [];
    if (b.context) parts.push(`<p><strong>Context:</strong> ${escH(b.context)}</p>`);
    if (b.originalSentence) parts.push(`<blockquote>${escH(b.originalSentence)}</blockquote>`);
    if (b.vocabRaw) parts.push(`<h3>Vocabulary</h3><ul>${String(b.vocabRaw).split(/[\n,;]+/).filter(x => x.trim()).map(x => `<li>${escH(x.trim())}</li>`).join('')}</ul>`);
    if (b.collocRaw) parts.push(`<h3>Collocations / Expressions</h3><ul>${String(b.collocRaw).split(/[\n,;]+/).filter(x => x.trim()).map(x => `<li>${escH(x.trim())}</li>`).join('')}</ul>`);
    if (b.content) {
      String(b.content).split(/\n\s*\n+/).forEach(p => {
        if (p.trim()) parts.push(`<p>${escH(p.trim()).replace(/\n/g, '<br>')}</p>`);
      });
    }
    return parts.join('');
  }

  function extractYtId(u) {
    const s = String(u || '').trim();
    const m = s.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([a-zA-Z0-9_-]{11})/);
    return m ? m[1] : (/^[a-zA-Z0-9_-]{11}$/.test(s) ? s : '');
  }

  // ===== 2. QUICK INSERT LEARNING BLOCKS =====
  function makeBlockHtml(type, mainText = '', subText = '') {
    const def = BLOCK_DEFS.find(b => b.type === type) || BLOCK_DEFS[0];
    return `
      <div class="swm-bblk swm-bblk-${def.type}" data-btype="${def.type}" contenteditable="false">
        <div class="swm-bblk-head">
          <span class="swm-bblk-tag">${def.badge}</span>
          <div class="swm-bblk-ops">
            <button type="button" class="swm-bblk-btn" data-bact="up" title="Lên">▲</button>
            <button type="button" class="swm-bblk-btn" data-bact="down" title="Xuống">▼</button>
            <button type="button" class="swm-bblk-btn" data-bact="del" title="Xóa block">✕</button>
          </div>
        </div>
        <div class="swm-bblk-main" data-brole="main" contenteditable="true" data-ph="${escH(def.p1)}">${escH(mainText)}</div>
        <div class="swm-bblk-sub" data-brole="sub" contenteditable="true" data-ph="${escH(def.p2)}">${escH(subText)}</div>
      </div><p><br></p>
    `;
  }

  function serializeEditorHtml(edEl) {
    const clone = edEl.cloneNode(true);
    // Remove editor-only toolbar buttons inside blocks when saving clean HTML
    clone.querySelectorAll('.swm-bblk-ops').forEach(el => el.remove());
    clone.querySelectorAll('[contenteditable]').forEach(el => el.removeAttribute('contenteditable'));
    clone.querySelectorAll('[data-ph]').forEach(el => el.removeAttribute('data-ph'));
    return sanitizeRichHtml(clone.innerHTML);
  }

  function hydrateEditorBlocks(edEl) {
    edEl.querySelectorAll('.swm-bblk').forEach(blk => {
      const type = blk.dataset.btype || 'note';
      const def = BLOCK_DEFS.find(b => b.type === type) || BLOCK_DEFS[6];
      blk.setAttribute('contenteditable', 'false');
      const head = blk.querySelector('.swm-bblk-head');
      if (head && !head.querySelector('.swm-bblk-ops')) {
        head.insertAdjacentHTML('beforeend', `
          <div class="swm-bblk-ops">
            <button type="button" class="swm-bblk-btn" data-bact="up" title="Lên">▲</button>
            <button type="button" class="swm-bblk-btn" data-bact="down" title="Xuống">▼</button>
            <button type="button" class="swm-bblk-btn" data-bact="del" title="Xóa block">✕</button>
          </div>
        `);
      }
      const m = blk.querySelector('[data-brole="main"]');
      const s = blk.querySelector('[data-brole="sub"]');
      if (m) { m.setAttribute('contenteditable', 'true'); m.setAttribute('data-ph', def.p1); }
      if (s) { s.setAttribute('contenteditable', 'true'); s.setAttribute('data-ph', def.p2); }
    });
  }

  // ===== 3. RULE-BASED SMART EXTRACTION (ZERO FABRICATION, ZERO API KEYS) =====
  function checkKbDuplicate(type, text) {
    const key = normK(text);
    if (!key) return null;
    if (type === 'vocabulary' || type === 'expression' || type === 'sentence') {
      const hit = (typeof items !== 'undefined' ? items : []).find(x => normK(x.phrase) === key);
      if (hit) return { store: 'englishPocketV3', id: hit.id, label: 'Vocabulary Bank' };
    }
    if (type === 'grammar' && window.SWM_VOCAB_HUB) {
      const hit = SWM_VOCAB_HUB.getStructures().find(s => normK(s.pattern) === key);
      if (hit) return { store: 'swmStructuresV1', id: hit.id, label: 'Structures' };
    }
    const notes = (window.SWM && SWM.getNotes) ? SWM.getNotes() : [];
    const hitN = notes.find(n => normK(n.title || n.mainIdea) === key);
    if (hitN) return { store: 'swmNotesV1', id: hitN.id, label: 'Knowledge Base Notes' };
    return null;
  }

  function extractKnowledgeFromBlog(blog) {
    const candidates = [];
    const seen = new Set();
    const addCand = (type, text, explanation = '', ipa = '', pos = '', originTag = 'Từ bài viết') => {
      const cleanT = String(text || '').trim().replace(/^["“”'‘’\-•*]+|["“”'‘’]+$/g, '').trim();
      if (!cleanT || cleanT.length < 2) return;
      const k = type + '|' + normK(cleanT);
      if (seen.has(k)) return;
      seen.add(k);
      const dup = checkKbDuplicate(type, cleanT);
      candidates.push({
        checked: !dup,
        type,
        text: cleanT,
        explanation: String(explanation || '').trim(),
        ipa: String(ipa || '').trim(),
        pos: String(pos || '').trim(),
        originTag,
        duplicate: dup
      });
    };

    const html = legacyBlogToHtml(blog);
    const parser = new DOMParser();
    const doc = parser.parseFromString(`<div>${html}</div>`, 'text/html');
    const root = doc.body.firstElementChild;

    // 1. Extract Quick Insert Learning Blocks (highest accuracy!)
    if (root) {
      root.querySelectorAll('.swm-bblk').forEach(blk => {
        const bt = blk.dataset.btype || 'note';
        const main = (blk.querySelector('[data-brole="main"]')?.textContent || '').trim();
        const sub = (blk.querySelector('[data-brole="sub"]')?.textContent || '').trim();
        if (main) addCand(bt, main, sub, '', '', 'Quick Insert Block');
      });

      // 2. Extract <blockquote> as Quotes or Example Sentences
      root.querySelectorAll('blockquote').forEach(bq => {
        const t = (bq.textContent || '').trim();
        if (t && t.length >= 4) addCand('quote', t, '', '', '', 'Trích dẫn gốc');
      });

      // Remove already-parsed blocks so free-text rules don't double-count
      const freeClone = root.cloneNode(true);
      freeClone.querySelectorAll('.swm-bblk, blockquote').forEach(el => el.remove());

      // 3. Parse free-text paragraphs & list items
      const lines = [];
      freeClone.querySelectorAll('p, li, h1, h2, h3, h4, td').forEach(el => {
        String(el.textContent || '').split('\n').forEach(l => {
          const t = l.trim();
          if (t) lines.push(t);
        });
      });

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];

        // Explicit [[marked phrase]]
        [...line.matchAll(/\[\[([^\]]{2,120})\]\]/g)].forEach(m => {
          const wc = m[1].trim().split(/\s+/).length;
          addCand(wc >= 2 ? 'expression' : 'vocabulary', m[1], '', '', '', 'Đánh dấu [[...]]');
        });

        // Explicit labelled prefixes
        let m;
        if ((m = line.match(/^(?:Vocabulary|Vocab|Word|Từ vựng)\s*[:\-–—]\s*(.+)$/i))) {
          const seg = m[1].trim();
          const pm = seg.match(/^([A-Za-z][A-Za-z0-9\s'’-]{1,60})(?:\s*\(([^)]+)\))?(?:\s*(\/[^/]+\/))?(?:\s*[:=–—-]\s*(.+))?$/);
          if (pm) addCand('vocabulary', pm[1], pm[4] || '', pm[3] || '', pm[2] || '', 'Nhận diện nhãn Vocabulary');
          continue;
        }
        if ((m = line.match(/^(?:Grammar|Structure|Cấu trúc|Ngữ pháp)\s*[:\-–—]\s*(.+)$/i))) {
          const parts = m[1].split(/\s*(?:=>|→|:|–|—)\s*/);
          addCand('grammar', parts[0], parts.slice(1).join(' — '), '', '', 'Nhận diện Grammar/Structure');
          continue;
        }
        if ((m = line.match(/^(?:Expression|Idiom|Collocation|Phrase|Cụm từ)\s*[:\-–—]\s*(.+)$/i))) {
          const parts = m[1].split(/\s*(?:=>|→|:|=|–|—)\s*/);
          addCand('expression', parts[0], parts.slice(1).join(' — '), '', '', 'Nhận diện Expression');
          continue;
        }
        if ((m = line.match(/^(?:Example|Ex|Ví dụ)\s*[:\-–—]\s*(.+)$/i))) {
          const parts = m[1].split(/\s*(?:=>|→|–|—)\s*/);
          const nextVi = (!parts[1] && lines[i + 1] && VI_DIACRITIC_RE.test(lines[i + 1]) && !/^[A-Za-z]+\s*:/.test(lines[i + 1])) ? lines[i + 1] : '';
          addCand('sentence', parts[0], parts.slice(1).join(' — ') || nextVi, '', '', 'Nhận diện Example');
          continue;
        }
        if ((m = line.match(/^(?:Writing Idea|IELTS Writing)\s*[:\-–—]\s*(.+)$/i))) {
          addCand('writing', m[1], '', '', '', 'Nhận diện Writing Idea');
          continue;
        }
        if ((m = line.match(/^(?:Speaking Idea|IELTS Speaking)\s*[:\-–—]\s*(.+)$/i))) {
          addCand('speaking', m[1], '', '', '', 'Nhận diện Speaking Idea');
          continue;
        }
        if ((m = line.match(/^(?:Note|Tip|Lưu ý|Ghi chú|Mẹo)\s*[:\-–—]\s*(.+)$/i))) {
          addCand('note', m[1], '', '', '', 'Nhận diện Note/Tip');
          continue;
        }

        // Grammar pattern containing + N, + V-ing, + to V, sb/sth
        if (/(?:\+\s*(?:N|V-?ing|to\s+V|V|adj|isn't|aren't|is|are)\b|\bsb\/sth\b|\bV-?ing\s*\+)/i.test(line) && line.length <= 120) {
          const parts = line.split(/\s*(?:=>|→|:|=|–|—)\s*/);
          addCand('grammar', parts[0], parts.slice(1).join(' — '), '', '', 'Mẫu cấu trúc ngữ pháp');
          continue;
        }

        // Pattern: "English word/phrase (pos) /ipa/ = / — / : Vietnamese meaning"
        if ((m = line.match(/^([A-Za-z][A-Za-z0-9\s'’-]{1,55})(?:\s*\((n|v|adj|adv|phr|idiom|noun|verb)\))?(?:\s*(\/[^/]+\/))?\s*(?:=|—|–|->|→|:)\s*(.+)$/i))) {
          const en = m[1].trim(), exp = m[4].trim();
          if (en && exp && !/^(http|https)$/i.test(en)) {
            const wc = en.split(/\s+/).length;
            const kind = wc >= 6 ? 'sentence' : (wc >= 2 ? 'expression' : 'vocabulary');
            addCand(kind, en, exp, m[3] || '', m[2] || '', 'Cặp Anh – Việt trong bài');
            continue;
          }
        }

        // Pure English sentence (4+ words, ends with . ! ? and has NO Vietnamese diacritics)
        if (!VI_DIACRITIC_RE.test(line) && /^[A-Z]["“]?[A-Za-z0-9\s,'’;-]{12,180}[.!?]["”]?$/.test(line) && line.split(/\s+/).length >= 4) {
          const nextLine = lines[i + 1] || '';
          const viPair = (nextLine && VI_DIACRITIC_RE.test(nextLine) && !/^(Vocabulary|Grammar|Note|Example)/i.test(nextLine)) ? nextLine : '';
          addCand('sentence', line, viPair, '', '', 'Câu ví dụ tiếng Anh');
        }
      }
    }

    // 4. Legacy fields compatibility
    if (blog.originalSentence) addCand('sentence', blog.originalSentence, '', '', '', 'Nội dung gốc');
    String(blog.vocabRaw || '').split(/[\n,;]+/).forEach(v => {
      if (v.trim()) addCand(v.trim().split(/\s+/).length >= 2 ? 'expression' : 'vocabulary', v.trim(), '', '', '', 'Nội dung gốc');
    });
    String(blog.collocRaw || '').split(/[\n,;]+/).forEach(c => {
      if (c.trim()) addCand('expression', c.trim(), '', '', '', 'Nội dung gốc');
    });

    return candidates;
  }

  function openExtractorModal(blog) {
    let cands = extractKnowledgeFromBlog(blog);

    const drawModal = () => {
      blogDlg.innerHTML = `
        <div class="d-head">
          <div>
            <h3 style="margin:0">✨ Extraction Review Panel (${cands.length} mục)</h3>
            <div class="small">Chỉ trích xuất nội dung <b>thực sự có trong bài viết</b> — không tự bịa nghĩa, IPA hay ví dụ.</div>
          </div>
          <button type="button" class="icon" id="bdX">✕</button>
        </div>

        ${cands.length ? `
          <div class="row" style="justify-content:space-between;align-items:center;margin:8px 0">
            <div class="row" style="gap:6px">
              <button type="button" class="swm-mini-btn" id="extSelAll">☑ Chọn tất cả</button>
              <button type="button" class="swm-mini-btn" id="extSelNone">☐ Bỏ chọn</button>
            </div>
            <span class="small">Đã chọn: <b id="extSelCnt">${cands.filter(c => c.checked).length}</b>/${cands.length}</span>
          </div>
          <div id="extList" style="max-height:52vh;overflow:auto;display:flex;flex-direction:column;gap:8px">
            ${cands.map((c, i) => `
              <div class="swm-hub-card" style="padding:10px" data-cidx="${i}">
                <div class="row" style="justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;flex-wrap:wrap">
                  <div class="row" style="gap:6px;align-items:center;flex-wrap:wrap">
                    <input type="checkbox" class="ext-chk" data-i="${i}" ${c.checked ? 'checked' : ''} style="width:auto">
                    <select class="ext-type" data-i="${i}" style="width:auto;padding:4px 8px;font-size:12px">
                      <option value="vocabulary" ${c.type === 'vocabulary' ? 'selected' : ''}>📘 Vocabulary</option>
                      <option value="expression" ${c.type === 'expression' ? 'selected' : ''}>🔗 Expression / Idiom / Colloc</option>
                      <option value="sentence"   ${c.type === 'sentence'   ? 'selected' : ''}>💬 Example Sentence</option>
                      <option value="grammar"    ${c.type === 'grammar'    ? 'selected' : ''}>🧩 Grammar & Structure</option>
                      <option value="writing"    ${c.type === 'writing'    ? 'selected' : ''}>✍️ Writing Idea</option>
                      <option value="speaking"   ${c.type === 'speaking'   ? 'selected' : ''}>🗣️ Speaking Idea</option>
                      <option value="note"       ${c.type === 'note'       ? 'selected' : ''}>📝 Note & Tip</option>
                      <option value="quote"      ${c.type === 'quote'      ? 'selected' : ''}>❝ Quote</option>
                      <option value="other"      ${c.type === 'other'      ? 'selected' : ''}>📌 Other Notes</option>
                    </select>
                    <span class="pill sentence">${escH(c.originTag)}</span>
                    ${c.duplicate ? `<span class="pill pending" title="Đã có trong ${escH(c.duplicate.label)}">⚠️ Đã có (${escH(c.duplicate.label)})</span>` : ''}
                  </div>
                  <button type="button" class="icon" data-ext-del="${i}" title="Xóa khỏi danh sách">✕</button>
                </div>
                <input class="ext-txt" data-i="${i}" value="${escH(c.text)}" style="margin-bottom:5px" placeholder="Nội dung gốc...">
                <div class="swm-grid-2">
                  <input class="ext-exp" data-i="${i}" value="${escH(c.explanation)}" placeholder="Nghĩa / giải thích (để trống nếu bài không có)">
                  <input class="ext-ipa" data-i="${i}" value="${escH([c.pos, c.ipa].filter(Boolean).join(' '))}" placeholder="Từ loại / IPA (nếu có)">
                </div>
              </div>
            `).join('')}
          </div>
          <div class="row" style="justify-content:flex-end;gap:8px;margin-top:12px">
            <button type="button" class="secondary" id="bdCancel">Cancel</button>
            <button type="button" id="bdConfirmExt">💾 Save Selected vào Knowledge Base</button>
          </div>
        ` : `
          <div class="empty" style="margin:12px 0">Chưa phát hiện mục kiến thức nào. Bạn có thể dùng thanh <b>Quick Insert</b> (+ Vocabulary, + Example, + Grammar…) hoặc gõ theo dạng <code>word — nghĩa</code> rồi bấm phân tích lại nhé ♡</div>
          <div class="row" style="justify-content:flex-end"><button type="button" class="secondary" id="bdCancel">Đóng</button></div>
        `}
      `;

      blogDlg.querySelector('#bdX').onclick = blogDlg.querySelector('#bdCancel').onclick = () => blogDlg.close();
      const updateCnt = () => {
        const el = blogDlg.querySelector('#extSelCnt');
        if (el) el.textContent = cands.filter(c => c.checked).length;
      };
      const selAll = blogDlg.querySelector('#extSelAll');
      const selNone = blogDlg.querySelector('#extSelNone');
      if (selAll) selAll.onclick = () => { cands.forEach(c => c.checked = true); drawModal(); };
      if (selNone) selNone.onclick = () => { cands.forEach(c => c.checked = false); drawModal(); };

      blogDlg.querySelectorAll('.ext-chk').forEach(chk => {
        chk.onchange = () => { cands[Number(chk.dataset.i)].checked = chk.checked; updateCnt(); };
      });
      blogDlg.querySelectorAll('.ext-type').forEach(sel => {
        sel.onchange = () => { cands[Number(sel.dataset.i)].type = sel.value; };
      });
      blogDlg.querySelectorAll('.ext-txt').forEach(inp => {
        inp.oninput = () => { cands[Number(inp.dataset.i)].text = inp.value; };
      });
      blogDlg.querySelectorAll('.ext-exp').forEach(inp => {
        inp.oninput = () => { cands[Number(inp.dataset.i)].explanation = inp.value; };
      });
      blogDlg.querySelectorAll('.ext-ipa').forEach(inp => {
        inp.oninput = () => { cands[Number(inp.dataset.i)].ipa = inp.value; };
      });
      blogDlg.querySelectorAll('[data-ext-del]').forEach(btn => {
        btn.onclick = () => { cands.splice(Number(btn.dataset.extDel), 1); drawModal(); };
      });

      const saveBtn = blogDlg.querySelector('#bdConfirmExt');
      if (saveBtn) {
        saveBtn.onclick = () => {
          const picked = cands.filter(c => c.checked && String(c.text || '').trim());
          if (!picked.length) return SWM.toast('Hãy chọn ít nhất 1 mục để lưu.', 'err');

          let saved = 0, linked = 0;
          const nowIso = new Date().toISOString();
          const notes = SWM.getNotes();
          const allStrs = window.SWM_VOCAB_HUB ? SWM_VOCAB_HUB.getStructures() : [];
          let strDirty = false;
          const newLinks = Array.isArray(blog.savedKbLinks) ? blog.savedKbLinks.slice() : [];

          const pushLink = (id, store, type, text) => {
            if (!newLinks.some(l => l.id === id && l.store === store)) {
              newLinks.push({ id, store, type, text, extractedAt: nowIso });
            }
          };

          picked.forEach((c, idx) => {
            const text = c.text.trim();
            const exp = c.explanation.trim();

            if (c.type === 'vocabulary' || c.type === 'expression' || c.type === 'sentence') {
              const ex = items.find(x => normK(x.phrase) === normK(text));
              if (ex) {
                if (exp && !ex.meaning) ex.meaning = exp;
                ex.sourceType = ex.sourceType || 'blog';
                ex.sourceBlogId = ex.sourceBlogId || blog.id;
                ex.sourceBlogTitle = ex.sourceBlogTitle || blog.title;
                ex.sourceBlogIds = [...new Set([...(ex.sourceBlogIds || []), blog.id])];
                ex.updatedAt = nowIso;
                pushLink(ex.id, 'englishPocketV3', c.type, text);
                linked++;
              } else {
                const newId = makeId();
                items.unshift({
                  id: newId,
                  lang: 'en',
                  kind: c.type === 'sentence' ? 'Mẫu câu' : 'Từ / cụm từ',
                  phrase: text,
                  meaning: exp,
                  pronunciation: c.ipa || '',
                  pos: c.pos || '',
                  source: blog.source || 'Blog',
                  title: blog.title,
                  topic: blog.category || (blog.topics || [])[0] || '',
                  sourceType: 'blog',
                  sourceBlogId: blog.id,
                  sourceBlogTitle: blog.title,
                  sourceBlogIds: [blog.id],
                  extractedAt: nowIso,
                  originalText: text,
                  notes: `Từ Blog: ${blog.title}`,
                  status: exp ? 'done' : 'pending',
                  createdAt: nowIso,
                  updatedAt: nowIso
                });
                pushLink(newId, 'englishPocketV3', c.type, text);
                saved++;
              }
            } else if (c.type === 'grammar' && window.SWM_VOCAB_HUB) {
              const exS = allStrs.find(s => normK(s.pattern) === normK(text));
              if (exS) {
                exS.sourceType = exS.sourceType || 'blog';
                exS.sourceBlogId = exS.sourceBlogId || blog.id;
                exS.sourceBlogTitle = exS.sourceBlogTitle || blog.title;
                exS.updatedAt = nowIso;
                strDirty = true;
                pushLink(exS.id, 'swmStructuresV1', 'grammar', text);
                linked++;
              } else {
                const sid = 'str-' + Date.now().toString(36) + '-' + idx;
                allStrs.unshift({
                  id: sid,
                  pattern: text,
                  meaningVi: exp,
                  grammarNote: exp,
                  followingType: '',
                  structureType: 'other',
                  examples: [],
                  ieltsWriting: '',
                  ieltsSpeaking: '',
                  commonMistakes: '',
                  relatedVocabIds: [],
                  relatedStructureIds: [],
                  relatedConfusingIds: [],
                  ieltsSkills: ['writing', 'speaking'],
                  ieltsFrequent: false,
                  topic: blog.category || '',
                  tags: [...(blog.tags || []), 'blog'],
                  notes: `Từ Blog: ${blog.title}`,
                  sourceType: 'blog',
                  sourceBlogId: blog.id,
                  sourceBlogTitle: blog.title,
                  extractedAt: nowIso,
                  createdAt: nowIso,
                  updatedAt: nowIso
                });
                strDirty = true;
                pushLink(sid, 'swmStructuresV1', 'grammar', text);
                saved++;
              }
            } else {
              const exN = notes.find(n => normK(n.title || n.mainIdea) === normK(text));
              if (exN) {
                exN.sourceBlogId = exN.sourceBlogId || blog.id;
                exN.sourceBlogTitle = exN.sourceBlogTitle || blog.title;
                exN.updatedAt = nowIso;
                pushLink(exN.id, 'swmNotesV1', c.type, text);
                linked++;
              } else {
                const nid = 'nb-' + Date.now().toString(36) + '-' + idx;
                notes.unshift({
                  id: nid,
                  type: c.type === 'writing' ? 'writing' : c.type === 'speaking' ? 'speaking' : c.type === 'quote' ? 'sentence' : 'notes',
                  title: text,
                  mainIdea: text,
                  explanation: exp,
                  example: '',
                  skill: c.type === 'writing' ? 'IELTS Writing Task 2' : c.type === 'speaking' ? 'IELTS Speaking Part 2' : 'General English',
                  topics: [blog.category, ...(blog.topics || [])].filter(Boolean),
                  tags: [...(blog.tags || []), 'Blog'],
                  source: `Blog · ${blog.title}`,
                  sourceType: 'blog',
                  sourceBlogId: blog.id,
                  sourceBlogTitle: blog.title,
                  extractedAt: nowIso,
                  originalText: text,
                  favorite: false,
                  learned: false,
                  createdAt: nowIso,
                  updatedAt: nowIso
                });
                pushLink(nid, 'swmNotesV1', c.type, text);
                saved++;
              }
            }
          });

          persist();
          SWM.saveNotes(notes);
          if (strDirty && window.SWM_VOCAB_HUB) SWM_VOCAB_HUB.saveStructures(allStrs);

          // Persist savedKbLinks on this Blog post
          const blogs = SWM.getBlogs();
          const bi = blogs.findIndex(x => x.id === blog.id);
          if (bi >= 0) {
            blogs[bi].savedKbLinks = newLinks;
            blogs[bi].updatedAt = nowIso;
            SWM.saveBlogs(blogs);
          }

          blogDlg.close();
          SWM.toast(`Đã lưu ${saved} mục mới${linked ? `, liên kết ${linked} mục đã có` : ''} vào Knowledge Base ♡`, 'ok');
          renderBlog();
        };
      }
    };

    drawModal();
    if (!blogDlg.open) blogDlg.showModal();
  }

  // ===== 4. BLOG TTS ENGINE (REUSES js/swm-tts.js — 3 MODES + SEPARATE PROGRESS STORE) =====
  function getAudioProgMap() {
    try { return JSON.parse(localStorage.getItem(AUDIO_PROG_KEY) || '{}') || {}; } catch (_) { return {}; }
  }
  function saveAudioProg(blogId, patch) {
    if (!blogId) return;
    const map = getAudioProgMap();
    map[blogId] = Object.assign({}, map[blogId] || {}, patch, { blogId, updatedAt: new Date().toISOString() });
    try { localStorage.setItem(AUDIO_PROG_KEY, JSON.stringify(map)); } catch (_) {}
  }

  function stopBlogTts() {
    blogTtsQueueId++;
    if (blogTtsTimer) { clearTimeout(blogTtsTimer); blogTtsTimer = null; }
    blogTtsPlaying = false;
    blogTtsPaused = false;
    if (window.SWM_TTS) SWM_TTS.stop();
    updateBlogPlayerUi();
  }

  function buildBlogAudioSegments(blog, mode) {
    const html = legacyBlogToHtml(blog);
    const parser = new DOMParser();
    const doc = parser.parseFromString(`<div>${html}</div>`, 'text/html');
    const root = doc.body.firstElementChild;
    const segs = [];

    if (mode === 'full' && blog.title) {
      segs.push({ label: 'Tiêu đề', text: blog.title, lang: VI_DIACRITIC_RE.test(blog.title) ? 'vi' : 'en' });
    }

    if (root) {
      root.querySelectorAll('.swm-bblk, h1, h2, h3, h4, p, li, blockquote').forEach(el => {
        if (el.closest('.swm-bblk') && !el.classList.contains('swm-bblk')) return;
        if (el.classList.contains('swm-bblk')) {
          const main = (el.querySelector('[data-brole="main"]')?.textContent || '').trim();
          const sub = (el.querySelector('[data-brole="sub"]')?.textContent || '').trim();
          if (mode === 'en') {
            if (main && !VI_DIACRITIC_RE.test(main)) segs.push({ label: 'English', text: main, lang: 'en' });
          } else if (mode === 'en_vi') {
            if (main && !VI_DIACRITIC_RE.test(main)) {
              segs.push({ label: 'EN → VI', text: main, lang: 'en', pairedVi: sub || '' });
            } else if (main) {
              segs.push({ label: 'Ghi chú', text: main, lang: 'vi' });
            }
          } else {
            if (main) segs.push({ label: 'Block', text: main, lang: VI_DIACRITIC_RE.test(main) ? 'vi' : 'en' });
            if (sub) segs.push({ label: 'Giải thích', text: sub, lang: VI_DIACRITIC_RE.test(sub) ? 'vi' : 'en' });
          }
          return;
        }
        const txt = (el.textContent || '').trim();
        if (!txt) return;
        const isVi = VI_DIACRITIC_RE.test(txt);
        if (mode === 'en') {
          if (!isVi && /[A-Za-z]{2,}/.test(txt)) segs.push({ label: 'English', text: txt, lang: 'en' });
        } else if (mode === 'en_vi') {
          if (!isVi && /[A-Za-z]{2,}/.test(txt)) {
            segs.push({ label: 'English', text: txt, lang: 'en', pairedVi: '' });
          } else if (isVi && segs.length && segs[segs.length - 1].lang === 'en' && !segs[segs.length - 1].pairedVi) {
            segs[segs.length - 1].pairedVi = txt;
          }
        } else {
          segs.push({ label: el.tagName.startsWith('H') ? 'Mục' : 'Đoạn', text: txt, lang: isVi ? 'vi' : 'en' });
        }
      });
    }
    return segs;
  }

  function updateBlogPlayerUi() {
    const fill = document.getElementById('blTtsFill');
    const stat = document.getElementById('blTtsStat');
    const playB = document.getElementById('blTtsPlay');
    const total = blogTtsSegments.length || 1;
    const pct = Math.min(100, Math.round((blogTtsIdx / total) * 100));
    const totalWords = blogTtsSegments.map(s => s.text + ' ' + (s.pairedVi || '')).join(' ').split(/\s+/).filter(Boolean).length;
    const estSec = Math.max(1, Math.round((totalWords / (150 * blogTtsRate)) * 60));
    const curSec = Math.round((pct / 100) * estSec);
    if (fill) fill.style.width = pct + '%';
    if (stat) stat.textContent = `${fmtClock(curSec)} / ${fmtClock(estSec)} · Đoạn ${Math.min(blogTtsIdx + 1, total)}/${total}`;
    if (playB) playB.textContent = blogTtsPlaying ? '⏸ Tạm dừng' : '▶ Nghe bài';
    document.querySelectorAll('[data-bl-seg]').forEach(el => {
      el.classList.toggle('active-para', Number(el.dataset.blSeg) === blogTtsIdx && blogTtsPlaying);
    });
  }

  function playBlogSegment(blogId, idx) {
    if (!window.SWM_TTS || !blogTtsSegments.length) return;
    if (idx >= blogTtsSegments.length) {
      if (blogTtsRepeatFull) idx = 0;
      else { stopBlogTts(); SWM.toast('Đã nghe xong bài Blog ♡', 'ok'); return; }
    }
    blogTtsIdx = Math.max(0, Math.min(blogTtsSegments.length - 1, idx));
    blogTtsPlaying = true;
    blogTtsPaused = false;
    saveAudioProg(blogId, { paragraphIndex: blogTtsIdx, mode: blogTtsMode, rate: blogTtsRate });
    updateBlogPlayerUi();

    const qId = ++blogTtsQueueId;
    const seg = blogTtsSegments[blogTtsIdx];
    const finishSeg = () => {
      if (qId !== blogTtsQueueId || !blogTtsPlaying) return;
      const nextIdx = blogTtsRepeatPara ? blogTtsIdx : blogTtsIdx + 1;
      blogTtsTimer = setTimeout(() => {
        if (qId === blogTtsQueueId && blogTtsPlaying) playBlogSegment(blogId, nextIdx);
      }, 450);
    };

    if (blogTtsMode === 'full' && typeof SWM_TTS.speakTrilingual === 'function') {
      SWM_TTS.speakTrilingual(seg.text, {
        rate: blogTtsRate,
        volume: blogTtsVol,
        onEnd: finishSeg
      });
      return;
    }

    SWM_TTS.speak(seg.text, {
      lang: seg.lang === 'vi' ? 'vi-VN' : 'en',
      rate: blogTtsRate,
      volume: blogTtsVol,
      mode: 'sentence',
      onEnd: () => {
        if (qId !== blogTtsQueueId || !blogTtsPlaying) return;
        if (blogTtsMode === 'en_vi' && seg.pairedVi) {
          blogTtsTimer = setTimeout(() => {
            if (qId !== blogTtsQueueId || !blogTtsPlaying) return;
            SWM_TTS.speak(seg.pairedVi, {
              lang: 'vi-VN',
              rate: blogTtsRate,
              volume: blogTtsVol,
              mode: 'sentence',
              onEnd: finishSeg
            });
          }, 500);
        } else {
          finishSeg();
        }
      }
    });
  }

  // Stop blog audio automatically if user navigates away from Blog view!
  const origSetView = window.setView;
  if (typeof origSetView === 'function') {
    window.setView = function (v) {
      if (v !== 'blog' && blogTtsPlaying) stopBlogTts();
      return origSetView(v);
    };
  }

  // ===== 5. RENDER BLOG (LIST · FREE WRITING EDITOR · READER) =====
  function renderBlog() {
    const el = document.getElementById('blogView');
    if (!el) return;
    const all = SWM.getBlogs().sort((a, b) => String(b.updatedAt || b.createdAt).localeCompare(String(a.updatedAt || a.createdAt)));
    const draft = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null');

    if (blogMode === 'editor') {
      stopBlogTts();
      const ed = activeBlogId ? (all.find(x => x.id === activeBlogId) || {}) : (draft || {});
      const initialHtml = legacyBlogToHtml(ed);
      const curCat = ed.category || 'English Expressions';

      el.innerHTML = `
        <div class="panel">
          <div class="panel-head" style="flex-wrap:wrap;gap:8px">
            <div>
              <h3 style="margin:0">✍️ ${activeBlogId ? 'Chỉnh sửa bài Blog' : 'Free Writing Editor — Bài viết mới'}</h3>
              <span class="small" id="blSaveState">${saveStateText || (activeBlogId ? 'Tự động lưu khi chỉnh sửa' : 'Bản nháp tự động lưu vào swmBlogDraftV1')}</span>
            </div>
            <div class="row" style="gap:6px">
              <button type="button" class="soft" id="blAnalyzeDraftBtn">✨ ANALYZE & EXTRACT</button>
              <button type="button" id="blSaveBtn">💾 Lưu bài</button>
              <button type="button" class="secondary" data-bl-mode="list">← Danh sách</button>
            </div>
          </div>

          <input id="blTitle" class="swm-blog-title-in" value="${escH(ed.title || '')}" placeholder="Tiêu đề bài viết (VD: Not my strong suit — Cách nói điểm yếu tự nhiên)...">
          <input id="blSub" class="swm-blog-sub-in" value="${escH(ed.subtitle || '')}" placeholder="Mô tả ngắn / Subtitle (không bắt buộc)...">

          <div class="swm-grid-2" style="margin-top:8px">
            <div class="field" style="margin:0">
              <label>Category</label>
              <select id="blCat">
                ${BLOG_CATEGORIES.map(c => `<option value="${escH(c)}" ${curCat === c ? 'selected' : ''}>${escH(c)}</option>`).join('')}
                ${!BLOG_CATEGORIES.includes(curCat) && curCat ? `<option value="${escH(curCat)}" selected>${escH(curCat)}</option>` : ''}
              </select>
            </div>
            <div class="field" style="margin:0">
              <label>Tags (cách nhau dấu phẩy)</label>
              <input id="blTags" value="${escH((ed.tags || []).join(', '))}" placeholder="VD: expression, speaking, idioms">
            </div>
          </div>

          <details style="margin:10px 0">
            <summary class="small" style="cursor:pointer;font-weight:700">⚙️ Tùy chọn thêm (Ảnh bìa, Nguồn tài liệu, Video YouTube, Category riêng)</summary>
            <div class="swm-grid-2" style="margin-top:8px">
              <div class="field"><label>Nguồn (Sách / Phim / Blog)</label><input id="blSource" value="${escH(ed.source || '')}" placeholder="VD: Friends, Medium, Cambridge 18..."></div>
              <div class="field"><label>Cover Image URL (tùy chọn)</label><input id="blCover" value="${escH(ed.coverImage || '')}" placeholder="https://..."></div>
              <div class="field"><label>YouTube URL (tùy chọn)</label><input id="blVideo" value="${escH(ed.videoUrl || '')}" placeholder="https://www.youtube.com/watch?v=..."></div>
              <div class="field"><label>Timestamp / Category riêng</label><input id="blCustomCat" value="" placeholder="Gõ tên Category riêng nếu muốn tạo mới..."></div>
            </div>
          </details>

          <div class="swm-ed-toolbar" id="blFmtBar">
            <button type="button" data-cmd="formatBlock" data-val="H1">H1</button>
            <button type="button" data-cmd="formatBlock" data-val="H2">H2</button>
            <button type="button" data-cmd="formatBlock" data-val="H3">H3</button>
            <button type="button" data-cmd="bold"><b>B</b></button>
            <button type="button" data-cmd="italic"><i>I</i></button>
            <button type="button" data-cmd="underline"><u>U</u></button>
            <button type="button" data-cmd="insertUnorderedList">• List</button>
            <button type="button" data-cmd="insertOrderedList">1. List</button>
            <button type="button" data-cmd="formatBlock" data-val="BLOCKQUOTE">❝ Quote</button>
            <button type="button" id="blInsTable">⊞ Bảng</button>
            <button type="button" id="blInsImg">🖼️ Ảnh</button>
            <button type="button" data-cmd="undo">↩</button>
            <button type="button" data-cmd="redo">↪</button>
          </div>

          <div class="swm-qins-bar" id="blQuickInsBar">
            <span class="small" style="font-weight:700">Quick Insert:</span>
            ${BLOCK_DEFS.map(b => `<button type="button" class="swm-mini-btn" data-qins="${b.type}">${b.label}</button>`).join('')}
          </div>

          <div id="blEditor" class="swm-rich-editor" contenteditable="true" data-ph="Viết tự do bằng tiếng Việt, tiếng Anh hoặc dán nội dung từ blog, sách, phim vào đây...">${initialHtml}</div>

          <div class="row" style="justify-content:space-between;align-items:center;margin-top:12px;flex-wrap:wrap;gap:8px">
            <div class="row" style="gap:6px">
              ${!activeBlogId && draft ? '<button type="button" class="secondary" id="blClearDraftBtn">🗑️ Xóa bản nháp</button>' : ''}
            </div>
            <div class="row" style="gap:8px">
              <button type="button" class="secondary" data-bl-mode="list">Hủy</button>
              <button type="button" id="blSaveBtn2">💾 Lưu bài Blog</button>
            </div>
          </div>
        </div>
      `;

      const edEl = el.querySelector('#blEditor');
      hydrateEditorBlocks(edEl);
      bindEditorEvents(el, edEl);
      return;
    }

    if (blogMode === 'read') {
      const b = all.find(x => x.id === activeBlogId);
      if (!b) { blogMode = 'list'; renderBlog(); return; }

      // Mark Recently Read without polluting updatedAt
      const blogsNow = SWM.getBlogs();
      const idxR = blogsNow.findIndex(x => x.id === b.id);
      if (idxR >= 0 && (!blogsNow[idxR].lastReadAt || (Date.now() - Date.parse(blogsNow[idxR].lastReadAt)) > 60000)) {
        blogsNow[idxR].lastReadAt = new Date().toISOString();
        SWM.saveBlogs(blogsNow);
      }

      // Restore separate audio progress for this blog
      const prog = getAudioProgMap()[b.id];
      if (prog && !blogTtsPlaying) {
        blogTtsMode = prog.mode || 'full';
        blogTtsRate = Number(prog.rate || 1.0);
        blogTtsIdx = Number(prog.paragraphIndex || 0);
      }
      blogTtsSegments = buildBlogAudioSegments(b, blogTtsMode);
      if (blogTtsIdx >= blogTtsSegments.length) blogTtsIdx = 0;

      const vid = extractYtId(b.videoUrl);
      const richHtml = legacyBlogToHtml(b);
      const savedLinks = Array.isArray(b.savedKbLinks) ? b.savedKbLinks : [];
      const relVocabs = (typeof items !== 'undefined' ? items : []).filter(x => x.sourceBlogId === b.id || (x.sourceBlogIds || []).includes(b.id));
      const relStrs = window.SWM_VOCAB_HUB ? SWM_VOCAB_HUB.getStructures().filter(s => s.sourceBlogId === b.id) : [];
      const relPosts = all.filter(o => o.id !== b.id && ((o.category && o.category === b.category) || (o.tags || []).some(t => (b.tags || []).includes(t)))).slice(0, 3);

      el.innerHTML = `
        <div class="panel">
          <div class="swm-blog-float-back-wrap">
            <button type="button" class="swm-blog-float-back" data-bl-mode="list" title="Quay lại Thư viện Blog" aria-label="Quay lại Thư viện Blog">←</button>
          </div>
          <div class="row" style="justify-content:flex-end;align-items:center;flex-wrap:wrap;gap:6px;margin:-38px 0 10px 46px">
            <button type="button" class="swm-mini-btn ${b.favorite ? 'active' : ''}" id="blFavBtn">${b.favorite ? '⭐ Yêu thích' : '☆ Yêu thích'}</button>
            <button type="button" id="blExtractBtn">✨ ANALYZE & EXTRACT</button>
            <button type="button" class="secondary" data-bl-edit="${escH(b.id)}">✎ Sửa</button>
            <button type="button" class="danger" data-bl-del="${escH(b.id)}">Xóa</button>
          </div>

          ${b.coverImage && /^https?:\/\//i.test(b.coverImage) ? `<img src="${escH(b.coverImage)}" alt="${escH(b.title)}" class="swm-blog-cover">` : ''}
          <h1 class="swm-blog-read-title">${escH(b.title)}</h1>
          ${b.subtitle ? `<p class="swm-blog-read-sub">${escH(b.subtitle)}</p>` : ''}

          <div class="chips" style="margin:8px 0 8px">
            <span class="chip topic">📂 ${escH(b.category || 'Personal Learning Journal')}</span>
            ${(b.source || b.sourceTitle) ? `<span class="chip">🎬 ${escH(b.source || b.sourceTitle)}</span>` : ''}
            <span class="chip" title="Ngày đăng bài">📅 Ngày viết: ${escH(fmtBlogDate(b.createdAt || b.updatedAt, true))}</span>
            ${(b.updatedAt && b.createdAt && b.updatedAt !== b.createdAt) ? `<span class="chip syn" title="Lần cập nhật gần nhất">🔄 Cập nhật: ${escH(fmtBlogDate(b.updatedAt, true))}</span>` : ''}
            ${(Number(b.editCount) > 0) ? `<span class="chip">✏️ Chỉnh sửa ${Number(b.editCount)} lần</span>` : ''}
            ${(b.tags || []).map(t => `<span class="chip">#${escH(t)}</span>`).join('')}
            ${savedLinks.length ? `<button type="button" class="chip syn" id="blShowSavedKb">📚 Saved to Knowledge Base: ${savedLinks.length} items</button>` : ''}
          </div>
          ${(Array.isArray(b.editHistory) && b.editHistory.length) ? `
            <details class="small" style="margin:0 0 12px;background:var(--bg,#FFF9F7);padding:6px 10px;border-radius:10px;border:1px solid var(--line)">
              <summary style="cursor:pointer;font-weight:700;color:var(--accent,#A52A42)">🕒 Lịch sử đăng &amp; cập nhật bài viết (${b.editHistory.length} mốc)</summary>
              <ul style="margin:6px 0 2px;padding-left:18px">
                ${b.editHistory.slice(0, 10).map(h => `<li><b>${escH(fmtBlogDate(h.at, true))}</b> — ${escH(h.note || 'Cập nhật bài viết')}</li>`).join('')}
              </ul>
            </details>
          ` : ''}

          ${(() => {
            const DEF_AUDIO = {
              'blog-ielts-w2-templates-v1': ['./audio/blog-w2-templates.mp3', '🎧 Nghe tóm tắt 3 Khung mẫu (Giọng bản xứ Việt + Anh · ttsforfree)'],
              'blog-ielts-w2-adv-disadv-v1': ['./audio/blog-w2-adv-disadv.mp3', '🎧 Nghe bài mẫu Free Museums (Giọng bản xứ Việt + Anh · ttsforfree)'],
              'blog-ielts-100-paraphrases-v1': ['./audio/blog-100-paraphrases.mp3', '🎧 Nghe luyện tam ngữ Anh · Trung · Việt (ttsforfree)']
            };
            const aUrl = b.audioUrl || (DEF_AUDIO[b.id] ? DEF_AUDIO[b.id][0] : '');
            const aLbl = b.audioLabel || (DEF_AUDIO[b.id] ? DEF_AUDIO[b.id][1] : '🎧 Nghe giọng bản xứ AI (ttsforfree — Việt · Anh · Trung)');
            return aUrl ? `
            <div class="swm-studio-audio-bar" style="margin-bottom:12px">
              <span class="swm-studio-audio-lbl">${escH(aLbl)}</span>
              <audio controls preload="none" src="${escH(aUrl)}" class="swm-studio-audio"></audio>
            </div>
          ` : '';
          })()}

          <div class="swm-rd-player" style="margin-bottom:14px">
            <div class="row" style="justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:6px">
              <strong class="small">🎙️ Đọc trực tiếp từng đoạn — Tự động chuyển giọng 🇻🇳/🇬🇧/🇨🇳 (${blogTtsSegments.length} đoạn)</strong>
              <select id="blTtsModeSel" class="swm-mini-sel">
                <option value="full" ${blogTtsMode === 'full' ? 'selected' : ''}>Mode 1: Full Article</option>
                <option value="en" ${blogTtsMode === 'en' ? 'selected' : ''}>Mode 2: English Only</option>
                <option value="en_vi" ${blogTtsMode === 'en_vi' ? 'selected' : ''}>Mode 3: English + Vietnamese</option>
              </select>
            </div>
            <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center">
              <button type="button" id="blTtsPlay">${blogTtsPlaying ? '⏸ Tạm dừng' : '▶ Nghe bài'}</button>
              <button type="button" class="secondary" id="blTtsStop">⏹ Dừng</button>
              <button type="button" class="secondary" id="blTtsPrev">⏮</button>
              <button type="button" class="secondary" id="blTtsNext">⏭</button>
              <button type="button" class="swm-mini-btn ${blogTtsRepeatPara ? 'active' : ''}" id="blTtsRepP" title="Lặp đoạn">🔂</button>
              <button type="button" class="swm-mini-btn ${blogTtsRepeatFull ? 'active' : ''}" id="blTtsRepF" title="Lặp cả bài">🔁</button>
              <select id="blTtsSpeed" class="swm-mini-sel">
                ${[0.75, 1.0, 1.25].map(r => `<option value="${r}" ${Math.abs(blogTtsRate - r) < 0.05 ? 'selected' : ''}>${r}x</option>`).join('')}
              </select>
              <input type="range" id="blTtsVol" min="0" max="1" step="0.1" value="${blogTtsVol}" style="width:60px" title="Âm lượng">
            </div>
            <div class="swm-rd-prog"><div id="blTtsFill" style="width:0%"></div></div>
            <div class="row" style="justify-content:space-between;align-items:center;margin-top:5px">
              <span class="small" id="blTtsStat">0:00 / 0:00</span>
              ${prog && prog.paragraphIndex > 0 ? `<span class="small">📍 Tiếp tục từ đoạn ${prog.paragraphIndex + 1}</span>` : ''}
            </div>
          </div>

          ${vid ? `<div class="dict-video-wrap" style="max-width:680px;margin:12px auto"><iframe src="https://www.youtube.com/embed/${encodeURIComponent(vid)}?rel=0" frameborder="0" allowfullscreen></iframe></div>` : ''}

          <p class="small" style="margin:0 0 8px">💡 <i>Bôi đen bất kỳ từ/cụm từ nào bên dưới để lưu nhanh vào Knowledge Base, hoặc nhấn vào đoạn bất kỳ trong danh sách nghe!</i></p>
          <article class="blog-readable swm-blog-article">${richHtml || '<p class="small">(Bài viết trống)</p>'}</article>

          ${relVocabs.length ? `
            <div class="sec" style="margin-top:18px">
              <h4>📘 Related Vocabulary (${relVocabs.length})</h4>
              <div class="chips">${relVocabs.map(v => `<button type="button" class="chip syn" data-open="${escH(v.id)}">${escH(v.phrase)}</button>`).join('')}</div>
            </div>
          ` : ''}
          ${relStrs.length ? `
            <div class="sec">
              <h4>🧩 Related Structures (${relStrs.length})</h4>
              <div class="chips">${relStrs.map(s => `<button type="button" class="chip" data-str-open="${escH(s.id)}">${escH(s.pattern)}</button>`).join('')}</div>
            </div>
          ` : ''}
          ${relPosts.length ? `
            <div class="sec">
              <h4>📚 Related Blog Posts</h4>
              <div class="chips">${relPosts.map(o => `<button type="button" class="chip link" data-bl-read="${escH(o.id)}">${escH(o.title)}</button>`).join('')}</div>
            </div>
          ` : ''}
          <div class="swm-blog-bottom-bar">
            <button type="button" class="soft" data-bl-mode="list">← Quay lại Thư viện Blog</button>
            <button type="button" class="secondary" onclick="window.scrollTo({top:0,behavior:'smooth'})">⬆ Lên đầu bài</button>
          </div>
        </div>
      `;

      updateBlogPlayerUi();
      bindReaderEvents(el, b, savedLinks);
      return;
    }

    // ===== LIST MODE =====
    stopBlogTts();
    let filtered = all.slice();
    if (blogTabFilter === 'fav') filtered = filtered.filter(b => b.favorite);
    else if (blogTabFilter === 'read') filtered = filtered.filter(b => b.lastReadAt).sort((a, b) => String(b.lastReadAt).localeCompare(String(a.lastReadAt)));
    if (blogCatFilter) filtered = filtered.filter(b => (b.category || 'Personal Learning Journal') === blogCatFilter);
    if (blogSearch) {
      const q = blogSearch.toLowerCase();
      filtered = filtered.filter(b => [b.title, b.subtitle, b.category, b.source, b.content, htmlToPlainText(b.contentHtml), b.vocabRaw, b.collocRaw, ...(b.tags || [])].some(s => String(s || '').toLowerCase().includes(q)));
    }

    const customCats = [...new Set(all.map(b => b.category).filter(c => c && !BLOG_CATEGORIES.includes(c)))];
    const allCats = [...BLOG_CATEGORIES, ...customCats];

    el.innerHTML = `
      <div class="panel">
        <div class="panel-head" style="flex-wrap:wrap;gap:8px">
          <div>
            <h3 style="margin:0">📝 Smart Blog & Personal Learning Library (${all.length})</h3>
            <p class="small" style="margin:2px 0 0">Viết tự do Song ngữ, dán tài liệu, tự động trích xuất kiến thức vào Knowledge Base và nghe ôn tập bằng TTS.</p>
          </div>
          <button type="button" id="blNewBtn">＋ Viết bài mới</button>
        </div>

        <div class="chips" style="margin:10px 0">
          <button type="button" class="swm-mini-btn ${blogTabFilter === 'all' ? 'active' : ''}" data-bltab="all">📚 Tất cả (${all.length})</button>
          <button type="button" class="swm-mini-btn ${blogTabFilter === 'recent' ? 'active' : ''}" data-bltab="recent">🕒 Mới cập nhật</button>
          <button type="button" class="swm-mini-btn ${blogTabFilter === 'read' ? 'active' : ''}" data-bltab="read">👁️ Vừa đọc</button>
          <button type="button" class="swm-mini-btn ${blogTabFilter === 'fav' ? 'active' : ''}" data-bltab="fav">⭐ Yêu thích</button>
          ${draft && (draft.title || draft.contentHtml || draft.content) ? `<button type="button" class="swm-mini-btn ${blogTabFilter === 'drafts' ? 'active' : ''}" data-bltab="drafts">📝 Bản nháp (1)</button>` : ''}
        </div>

        <div class="toolbar" style="margin-bottom:10px">
          <input id="blSearchIn" value="${escH(blogSearch)}" placeholder="🔍 Tìm theo tiêu đề, nội dung, từ vựng, tag, category...">
          <select id="blCatFilter">
            <option value="">Tất cả Category</option>
            ${allCats.map(c => `<option value="${escH(c)}" ${blogCatFilter === c ? 'selected' : ''}>${escH(c)}</option>`).join('')}
          </select>
        </div>

        ${blogTabFilter === 'drafts' && draft ? `
          <div class="swm-hub-card" style="margin-bottom:10px;border-style:dashed">
            <div class="row" style="justify-content:space-between;align-items:center">
              <strong>📝 Bản nháp chưa xuất bản: ${escH(draft.title || '(Chưa có tiêu đề)')}</strong>
              <button type="button" id="blResumeDraftBtn">✍️ Tiếp tục viết</button>
            </div>
            <p class="small" style="margin:6px 0 0">${escH(htmlToPlainText(draft.contentHtml || draft.content || '').slice(0, 180))}</p>
          </div>
        ` : (filtered.length ? `<div class="swm-card-grid">${filtered.map(b => {
          const preview = htmlToPlainText(b.contentHtml || b.content || b.originalSentence || '').slice(0, 150);
          const kbCnt = (b.savedKbLinks || []).length;
          return `
            <article class="swm-hub-card">
              <div class="row" style="justify-content:space-between;align-items:flex-start;gap:6px">
                <strong class="lnk swm-card-title" data-bl-read="${escH(b.id)}">${b.favorite ? '⭐ ' : ''}${escH(b.title)}</strong>
              </div>
              <div class="small" style="margin-top:3px;opacity:.85">
                📅 Viết: <b>${escH(fmtBlogDate(b.createdAt || b.updatedAt))}</b>
                ${(b.updatedAt && b.createdAt && b.updatedAt !== b.createdAt) ? ` · 🔄 Cập nhật: <b>${escH(fmtBlogDate(b.updatedAt, true))}</b>` : ''}
                ${(Number(b.editCount) > 0) ? ` · ✏️ ${Number(b.editCount)} lần` : ''}
              </div>
              ${b.subtitle ? `<div class="small" style="font-weight:600;margin-top:2px">${escH(b.subtitle)}</div>` : ''}
              ${preview ? `<p class="small" style="margin:6px 0">${escH(preview)}${preview.length >= 150 ? '…' : ''}</p>` : ''}
              <div class="chips" style="margin:6px 0">
                <span class="chip topic">${escH(b.category || 'Personal Learning Journal')}</span>
                ${kbCnt ? `<span class="chip syn">📚 KB: ${kbCnt}</span>` : ''}
                ${(b.tags || []).slice(0, 3).map(t => `<span class="chip">#${escH(t)}</span>`).join('')}
              </div>
              <div class="row" style="margin-top:8px;gap:6px">
                <button type="button" class="soft" style="padding:5px 10px;font-size:12.5px" data-bl-read="${escH(b.id)}">📖 Đọc & Nghe</button>
                <button type="button" class="secondary" style="padding:5px 10px;font-size:12.5px" data-bl-edit="${escH(b.id)}">✎ Sửa</button>
                <button type="button" class="danger" style="padding:5px 9px;font-size:12px" data-bl-del="${escH(b.id)}">Xóa</button>
              </div>
            </article>
          `;
        }).join('')}</div>` : '<div class="empty">Chưa có bài Blog nào khớp bộ lọc. Nhấn <b>＋ Viết bài mới</b> để bắt đầu viết tự do nhé ♡</div>')}
      </div>
    `;

    el.querySelectorAll('[data-bltab]').forEach(b => { b.onclick = () => { blogTabFilter = b.dataset.bltab; renderBlog(); }; });
    const cf = el.querySelector('#blCatFilter');
    if (cf) cf.onchange = e => { blogCatFilter = e.target.value; renderBlog(); };
    const resD = el.querySelector('#blResumeDraftBtn');
    if (resD) resD.onclick = () => { activeBlogId = ''; blogMode = 'editor'; renderBlog(); };
  }

  function collectEditorPayload(edEl) {
    const g = id => (document.getElementById(id)?.value || '').trim();
    const customCat = g('blCustomCat');
    const cleanHtml = serializeEditorHtml(edEl);
    return {
      title: g('blTitle'),
      subtitle: g('blSub'),
      category: customCat || g('blCat') || 'Personal Learning Journal',
      tags: g('blTags').split(',').map(x => x.trim()).filter(Boolean),
      source: g('blSource'),
      coverImage: g('blCover'),
      videoUrl: g('blVideo'),
      contentHtml: cleanHtml,
      content: htmlToPlainText(cleanHtml)
    };
  }

  function bindEditorEvents(el, edEl) {
    const setStatus = txt => {
      saveStateText = txt;
      const s = document.getElementById('blSaveState');
      if (s) s.textContent = txt;
    };

    const triggerAutoSave = () => {
      setStatus('⏳ Saving...');
      clearTimeout(autoSaveTimer);
      autoSaveTimer = setTimeout(() => {
        const data = collectEditorPayload(edEl);
        if (!activeBlogId) {
          try { localStorage.setItem(DRAFT_KEY, JSON.stringify(data)); } catch (_) {}
          setStatus('✅ Saved draft');
        } else {
          if (!data.title) return;
          const list = SWM.getBlogs();
          const i = list.findIndex(x => x.id === activeBlogId);
          if (i >= 0) {
            list[i] = Object.assign({}, list[i], data, { updatedAt: new Date().toISOString() });
            SWM.saveBlogs(list);
            setStatus('✅ Saved');
          }
        }
      }, 900);
    };

    // Sanitized Paste handler (prevents script injection & messy external styles)
    edEl.addEventListener('paste', e => {
      e.preventDefault();
      const dt = e.clipboardData || window.clipboardData;
      const htmlData = dt ? dt.getData('text/html') : '';
      const plainData = dt ? dt.getData('text/plain') : '';
      if (htmlData) {
        const safe = sanitizeRichHtml(htmlData);
        document.execCommand('insertHTML', false, safe);
      } else if (plainData) {
        const paras = plainData.replace(/\r\n/g, '\n').split(/\n\s*\n+/).map(p => `<p>${escH(p).replace(/\n/g, '<br>')}</p>`).join('');
        document.execCommand('insertHTML', false, paras || escH(plainData));
      }
      triggerAutoSave();
    });

    // Formatting toolbar
    el.querySelector('#blFmtBar').addEventListener('click', e => {
      const btn = e.target.closest('[data-cmd]');
      if (!btn) return;
      edEl.focus();
      document.execCommand(btn.dataset.cmd, false, btn.dataset.val || null);
      triggerAutoSave();
    });

    el.querySelector('#blInsTable').onclick = () => {
      edEl.focus();
      document.execCommand('insertHTML', false, `<table><thead><tr><th>Cột 1</th><th>Cột 2</th></tr></thead><tbody><tr><td>Nội dung</td><td>Giải thích</td></tr></tbody></table><p><br></p>`);
      triggerAutoSave();
    };
    el.querySelector('#blInsImg').onclick = () => {
      const u = prompt('Dán URL hình ảnh (https://...):');
      if (!u || !/^https?:\/\//i.test(u.trim())) return;
      edEl.focus();
      document.execCommand('insertHTML', false, `<p><img src="${escH(u.trim())}" alt="Blog image" style="max-width:100%;border-radius:12px"></p><p><br></p>`);
      triggerAutoSave();
    };

    // Quick Insert Learning Blocks (works cleanly even when cursor is inside an existing block!)
    el.querySelector('#blQuickInsBar').addEventListener('click', e => {
      const btn = e.target.closest('[data-qins]');
      if (!btn) return;
      const html = makeBlockHtml(btn.dataset.qins);
      const sel = window.getSelection();
      const anchor = sel && sel.anchorNode ? (sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentElement) : null;
      const insideBlk = anchor && anchor.closest('.swm-bblk');
      if (insideBlk && edEl.contains(insideBlk)) {
        insideBlk.insertAdjacentHTML('afterend', html);
      } else if (anchor && edEl.contains(anchor)) {
        edEl.focus();
        document.execCommand('insertHTML', false, html);
      } else {
        edEl.insertAdjacentHTML('beforeend', html);
      }
      hydrateEditorBlocks(edEl);
      const allBlks = edEl.querySelectorAll('.swm-bblk');
      const newest = insideBlk ? insideBlk.nextElementSibling : allBlks[allBlks.length - 1];
      const mainEl = newest && newest.querySelector('[data-brole="main"]');
      if (mainEl) mainEl.focus();
      triggerAutoSave();
    });

    // Block Move Up / Down / Delete
    edEl.addEventListener('click', e => {
      const act = e.target.closest('[data-bact]');
      if (!act) return;
      const blk = act.closest('.swm-bblk');
      if (!blk) return;
      if (act.dataset.bact === 'del') blk.remove();
      else if (act.dataset.bact === 'up' && blk.previousElementSibling) blk.parentNode.insertBefore(blk, blk.previousElementSibling);
      else if (act.dataset.bact === 'down' && blk.nextElementSibling) blk.parentNode.insertBefore(blk.nextElementSibling, blk);
      triggerAutoSave();
    });

    ['blTitle','blSub','blCat','blTags','blSource','blCover','blVideo','blCustomCat'].forEach(id => {
      const f = document.getElementById(id);
      if (f) f.addEventListener('input', triggerAutoSave);
    });
    edEl.addEventListener('input', triggerAutoSave);

    const clearDraftBtn = el.querySelector('#blClearDraftBtn');
    if (clearDraftBtn) clearDraftBtn.onclick = () => {
      if (!confirm('Xóa bản nháp hiện tại?')) return;
      localStorage.removeItem(DRAFT_KEY);
      renderBlog();
      SWM.toast('Đã xóa bản nháp.');
    };

    const doSave = () => {
      clearTimeout(autoSaveTimer);
      const data = collectEditorPayload(edEl);
      if (!data.title) return SWM.toast('Vui lòng nhập tiêu đề bài Blog.', 'err');
      const list = SWM.getBlogs();
      const nowIso = new Date().toISOString();
      if (activeBlogId) {
        const i = list.findIndex(x => x.id === activeBlogId);
        if (i >= 0) {
          const prev = list[i];
          const prevHist = Array.isArray(prev.editHistory) ? prev.editHistory.slice() : (prev.createdAt ? [{ at: prev.createdAt, note: 'Đăng bài mới' }] : []);
          prevHist.unshift({ at: nowIso, note: 'Cập nhật nội dung bài viết' });
          list[i] = Object.assign({}, prev, data, {
            updatedAt: nowIso,
            editCount: (Number(prev.editCount) || 0) + 1,
            editHistory: prevHist.slice(0, 15)
          });
        }
      } else {
        const id = 'bl-' + Date.now();
        list.unshift(Object.assign({
          id,
          createdAt: nowIso,
          updatedAt: nowIso,
          editCount: 0,
          editHistory: [{ at: nowIso, note: 'Đăng bài mới' }],
          savedKbLinks: [],
          favorite: false
        }, data));
        activeBlogId = id;
        localStorage.removeItem(DRAFT_KEY);
      }
      SWM.saveBlogs(list);
      blogMode = 'read';
      renderBlog();
      SWM.toast('Đã lưu bài Blog ♡', 'ok');
    };

    el.querySelector('#blSaveBtn').onclick = doSave;
    el.querySelector('#blSaveBtn2').onclick = doSave;
    el.querySelector('#blAnalyzeDraftBtn').onclick = () => {
      const data = collectEditorPayload(edEl);
      const tempBlog = Object.assign({ id: activeBlogId || 'draft', title: data.title || 'Bản nháp Blog' }, data);
      openExtractorModal(tempBlog);
    };
  }

  function bindReaderEvents(el, b, savedLinks) {
    el.querySelector('#blExtractBtn').onclick = () => openExtractorModal(b);
    el.querySelector('#blFavBtn').onclick = () => {
      const list = SWM.getBlogs();
      const i = list.findIndex(x => x.id === b.id);
      if (i >= 0) {
        list[i].favorite = !list[i].favorite;
        SWM.saveBlogs(list);
        renderBlog();
      }
    };

    el.querySelectorAll('a[href="#open-paraphrases"]').forEach(a => {
      a.addEventListener('click', e => {
        e.preventDefault();
        if (window.SWMNotebook && typeof SWMNotebook.openFilterType === 'function') {
          SWMNotebook.openFilterType('paraphrase');
        }
      });
    });

    const kbBtn = el.querySelector('#blShowSavedKb');
    if (kbBtn) kbBtn.onclick = () => {
      blogDlg.innerHTML = `
        <div class="d-head"><h3>📚 Saved to Knowledge Base (${savedLinks.length})</h3><button type="button" class="icon" id="kbListX">✕</button></div>
        <div style="display:flex;flex-direction:column;gap:8px;max-height:55vh;overflow:auto">
          ${savedLinks.map(l => `<div class="swm-hub-card" style="padding:10px"><span class="pill">${escH(l.type)}</span> <strong style="margin-left:6px">${escH(l.text)}</strong></div>`).join('')}
        </div>
      `;
      blogDlg.querySelector('#kbListX').onclick = () => blogDlg.close();
      blogDlg.showModal();
    };

    el.querySelector('#blTtsModeSel').onchange = e => {
      stopBlogTts();
      blogTtsMode = e.target.value;
      blogTtsIdx = 0;
      saveAudioProg(b.id, { mode: blogTtsMode, paragraphIndex: 0, rate: blogTtsRate });
      renderBlog();
    };
    el.querySelector('#blTtsPlay').onclick = () => {
      if (blogTtsPlaying) { stopBlogTts(); blogTtsPaused = true; }
      else playBlogSegment(b.id, blogTtsIdx);
    };
    el.querySelector('#blTtsStop').onclick = () => { stopBlogTts(); blogTtsIdx = 0; updateBlogPlayerUi(); };
    el.querySelector('#blTtsPrev').onclick = () => playBlogSegment(b.id, Math.max(0, blogTtsIdx - 1));
    el.querySelector('#blTtsNext').onclick = () => playBlogSegment(b.id, Math.min(blogTtsSegments.length - 1, blogTtsIdx + 1));
    el.querySelector('#blTtsRepP').onclick = () => { blogTtsRepeatPara = !blogTtsRepeatPara; renderBlog(); };
    el.querySelector('#blTtsRepF').onclick = () => { blogTtsRepeatFull = !blogTtsRepeatFull; renderBlog(); };
    el.querySelector('#blTtsSpeed').onchange = e => {
      blogTtsRate = parseFloat(e.target.value);
      saveAudioProg(b.id, { rate: blogTtsRate, mode: blogTtsMode, paragraphIndex: blogTtsIdx });
      if (blogTtsPlaying) playBlogSegment(b.id, blogTtsIdx);
    };
    el.querySelector('#blTtsVol').oninput = e => { blogTtsVol = parseFloat(e.target.value); };
  }

  // Highlight text inside Blog Read view -> Save to Knowledge Base
  document.addEventListener('mouseup', () => {
    if (typeof view === 'undefined' || view !== 'blog' || blogMode !== 'read') return;
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed) { blogSelMenu.classList.add('hidden'); return; }
    const txt = sel.toString().trim();
    const node = sel.anchorNode && (sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentElement);
    if (!txt || txt.length > 220 || !node || !node.closest('.blog-readable')) { blogSelMenu.classList.add('hidden'); return; }
    const rect = sel.getRangeAt(0).getBoundingClientRect();
    blogPendingSel = txt;
    blogSelMenu.classList.remove('hidden');
    blogSelMenu.style.top = Math.max(10, rect.top + window.scrollY - 46) + 'px';
    blogSelMenu.style.left = Math.max(10, Math.min(rect.left + window.scrollX, window.innerWidth - 240)) + 'px';
  });

  document.addEventListener('input', e => {
    if (e.target.id === 'blSearchIn') {
      blogSearch = e.target.value;
      renderBlog();
      const inp = document.getElementById('blSearchIn');
      if (inp) { inp.focus(); inp.setSelectionRange(blogSearch.length, blogSearch.length); }
    }
  });

  document.addEventListener('click', e => {
    if (e.target.id === 'blogSaveSelBtn' && blogPendingSel) {
      blogSelMenu.classList.add('hidden');
      const b = SWM.getBlogs().find(x => x.id === activeBlogId);
      if (window.SWMNotebook) {
        SWMNotebook.openQuickAdd('vocabulary', {
          title: blogPendingSel,
          source: b ? `Blog · ${b.title}` : 'Blog',
          sourceType: 'blog',
          sourceBlogId: b ? b.id : '',
          sourceBlogTitle: b ? b.title : ''
        });
      }
      return;
    }
    if (!e.target.closest('#blogSelMenu') && !e.target.closest('.blog-readable')) blogSelMenu.classList.add('hidden');

    if (e.target.id === 'blNewBtn') { activeBlogId = ''; blogMode = 'editor'; saveStateText = ''; renderBlog(); return; }
    const modeBtn = e.target.closest('[data-bl-mode]');
    if (modeBtn) { blogMode = modeBtn.dataset.blMode; renderBlog(); return; }
    const readBtn = e.target.closest('[data-bl-read]');
    if (readBtn) { activeBlogId = readBtn.dataset.blRead; blogMode = 'read'; if (typeof setView === 'function') setView('blog'); renderBlog(); return; }
    const editBtn = e.target.closest('[data-bl-edit]');
    if (editBtn) { activeBlogId = editBtn.dataset.blEdit; blogMode = 'editor'; saveStateText = ''; renderBlog(); return; }
    const delBtn = e.target.closest('[data-bl-del]');
    if (delBtn) {
      if (!confirm('Xóa bài Blog này? (Các mục đã lưu vào Knowledge Base vẫn được giữ nguyên.)')) return;
      stopBlogTts();
      SWM.saveBlogs(SWM.getBlogs().filter(x => x.id !== delBtn.dataset.blDel));
      blogMode = 'list';
      activeBlogId = '';
      renderBlog();
      SWM.toast('Đã xóa bài Blog.');
    }
  });

  window.addEventListener('beforeunload', () => {
    if (typeof view !== 'undefined' && view === 'blog' && blogMode === 'editor' && !activeBlogId) {
      const edEl = document.getElementById('blEditor');
      if (edEl) {
        try { localStorage.setItem(DRAFT_KEY, JSON.stringify(collectEditorPayload(edEl))); } catch (_) {}
      }
    }
  });

  window.SWM_BLOG = {
    openBlog(blogId) {
      if (!blogId) return;
      activeBlogId = blogId;
      blogMode = 'read';
      if (typeof setView === 'function') setView('blog');
      renderBlog();
    },
    sanitizeRichHtml,
    extractKnowledgeFromBlog,
    stopAudio: stopBlogTts
  };

  SWM.registerView('blog', renderBlog);
})();
