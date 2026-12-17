/* ===== StudywithMinYeol: Advanced IELTS Reading & Listening Workspace (v28) =====
 * Isolated per-passage Knowledge Workspace:
 *   - swmReadingsV1        (readings + passages + highlightedRanges + audioMeta)
 *   - swmReadingVocabV1    (per-passage vocabulary, related structures, collocations, idioms, notes, tips)
 *   - swmReadingPracticeV1 (reading audio dictation history, accuracy, mistakes)
 * Strict content separation: Reading Audio reads ONLY originalReadingText (never questions/answers/notes).
 * 100% Free Firebase Spark Plan compatible (auto-synced via swm-autosync.js & swm-firebase-sync.js).
 */
(() => {
  const RD_KEY = 'swmReadingsV1';
  const RV_KEY = 'swmReadingVocabV1';
  const RP_KEY = 'swmReadingPracticeV1';

  const HL_COLORS = [
    { id: 'yellow', label: 'New Vocabulary',          emoji: '🟡' },
    { id: 'pink',   label: 'Important Expressions',   emoji: '🌸' },
    { id: 'blue',   label: 'Grammar / Structure',     emoji: '🔵' },
    { id: 'green',  label: 'Key Ideas',               emoji: '🟢' },
    { id: 'purple', label: 'Personal Notes',          emoji: '🟣' }
  ];

  let activePassageId = '';
  let activeTab = 'reading'; // 'reading' | 'vocab' | 'structures' | 'notes' | 'listening' | 'history'
  let fontSizePx = 16;
  let lineHeightVal = 1.85;
  let activePlayer = null;
  let playerState = null;

  // Dictation sub-state (strictly per active passage; transcript hidden by default!)
  let dictActive = false;
  let dictParaIdx = 0;
  let dictReveal = false;
  let dictInputText = '';
  let dictLastResult = null;
  let pendingSel = null;

  const escH = s => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const normK = s => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
  const uid = p => p + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
  const fmtClock = sec => {
    sec = Math.max(0, Math.floor(Number(sec) || 0));
    const m = Math.floor(sec / 60), s = sec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };
  const simpleHash = str => {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0).toString(36);
  };

  function loadArr(k) {
    try { const a = JSON.parse(localStorage.getItem(k) || '[]'); return Array.isArray(a) ? a : []; }
    catch (_) { return []; }
  }
  function saveArr(k, a) {
    try { localStorage.setItem(k, JSON.stringify(a)); } catch (_) {}
  }

  function getReadings() { return loadArr(RD_KEY).filter(x => !x.deleted); }
  function saveReadings(a) { saveArr(RD_KEY, a); }

  function getReadingVocabs(passageId) {
    const all = loadArr(RV_KEY).filter(x => !x.deleted);
    return passageId ? all.filter(x => x.passageId === passageId) : all;
  }
  function saveReadingVocabs(a) { saveArr(RV_KEY, a); }

  function getPracticeLogs(passageId) {
    const all = loadArr(RP_KEY).filter(x => !x.deleted);
    return passageId ? all.filter(x => x.passageId === passageId) : all;
  }
  function savePracticeLogs(a) { saveArr(RP_KEY, a); }

  function getActiveReading() {
    const list = getReadings();
    if (!list.length) return null;
    let found = list.find(r => r.id === activePassageId);
    if (!found) { found = list[0]; activePassageId = found.id; }
    return found;
  }

  function splitParagraphs(text) {
    return String(text || '').replace(/\r\n/g, '\n').split(/\n\s*\n+/).map(p => p.trim()).filter(Boolean);
  }

  function stopActivePlayer() {
    if (activePlayer) { try { activePlayer.stop(); } catch (_) {} }
    activePlayer = null;
    playerState = null;
  }

  // Floating highlight popover on text selection inside Reading Passage
  let hlBar = document.getElementById('swmRdHlBar');
  if (!hlBar) {
    hlBar = document.createElement('div');
    hlBar.id = 'swmRdHlBar';
    hlBar.className = 'swm-rd-hlbar hidden';
    hlBar.innerHTML = HL_COLORS.map(c =>
      `<button type="button" class="swm-hl-dot hl-${c.id}" data-hl-pick="${c.id}" title="${escH(c.label)}">${c.emoji}</button>`
    ).join('') + `<button type="button" class="soft" style="padding:4px 9px;font-size:12px" data-hl-pick="card">📖 Vocab Card</button>`;
    document.body.appendChild(hlBar);
  }

  function hideHlBar() {
    hlBar.classList.add('hidden');
    pendingSel = null;
  }

  // ===== 1. RENDER ORIGINAL READING TEXT WITH NON-DESTRUCTIVE HIGHLIGHT OFFSETS =====
  function renderHighlightedPassage(rd) {
    const text = String(rd.originalReadingText || '');
    if (!text) return '<div class="empty">Chưa có nội dung bài Reading.</div>';
    const ranges = (Array.isArray(rd.highlightedRanges) ? rd.highlightedRanges : [])
      .filter(r => Number.isFinite(r.startOffset) && Number.isFinite(r.endOffset) && r.endOffset > r.startOffset && r.startOffset >= 0 && r.endOffset <= text.length)
      .slice()
      .sort((a, b) => a.startOffset - b.startOffset);

    let out = '';
    let pos = 0;
    for (const r of ranges) {
      if (r.startOffset < pos) continue; // skip overlapping range cleanly
      if (r.startOffset > pos) out += escH(text.slice(pos, r.startOffset));
      const seg = escH(text.slice(r.startOffset, r.endOffset));
      out += `<mark class="rd-hl hl-${escH(r.color || 'yellow')}" data-rv-open="${escH(r.vocabId || '')}" data-hl-id="${escH(r.id)}" title="Nhấn để mở Vocabulary Card">${seg}</mark>`;
      pos = r.endOffset;
    }
    if (pos < text.length) out += escH(text.slice(pos));

    // Preserve exact paragraphs visually without altering character offsets!
    return `<div id="swmRdTextCanvas" class="swm-rd-canvas" style="font-size:${fontSizePx}px;line-height:${lineHeightVal};white-space:pre-wrap">${out}</div>`;
  }

  function computeSelectionOffsets(container) {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || !sel.rangeCount) return null;
    const range = sel.getRangeAt(0);
    if (!container.contains(range.startContainer) || !container.contains(range.endContainer)) return null;
    const text = sel.toString().trim();
    if (!text || text.length > 500) return null;

    const preRange = document.createRange();
    preRange.selectNodeContents(container);
    preRange.setEnd(range.startContainer, range.startOffset);
    const startOffset = preRange.toString().length;
    const rawSelected = range.toString();
    const leadTrim = rawSelected.length - rawSelected.trimStart().length;
    const finalStart = startOffset + leadTrim;
    const finalEnd = finalStart + text.length;
    const rect = range.getBoundingClientRect();
    return { text, startOffset: finalStart, endOffset: finalEnd, rect };
  }

  // ===== 2. IMPORT / EDIT READING PASSAGE MODAL =====
  function openReadingImportModal(existing = null) {
    let dlg = document.getElementById('swmRdDlg');
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'swmRdDlg';
      dlg.className = 'swm-rd-dlg';
      dlg.addEventListener('close', () => { dlg.innerHTML = ''; });
      document.body.appendChild(dlg);
    }
    const isEdit = !!(existing && existing.id);
    const d = isEdit ? JSON.parse(JSON.stringify(existing)) : {
      title: '', source: 'Cambridge IELTS', testNumber: '', passageNumber: 'Passage 1',
      originalReadingText: '', questionsText: '', answerKeyText: '', explanationsText: ''
    };

    dlg.innerHTML = `
      <div class="d-head">
        <h3>${isEdit ? '✏️ Sửa bài IELTS Reading' : '📖 Import IELTS Reading Passage'}</h3>
        <button type="button" class="icon" id="rdImpClose">✕</button>
      </div>
      <div class="swm-grid-2">
        <div class="field"><label>Tên bài Reading *</label><input id="riTitle" placeholder="VD: Urban Farming & Sustainable Cities" value="${escH(d.title)}"></div>
        <div class="field"><label>Nguồn đề (Source)</label><input id="riSource" placeholder="VD: Cambridge IELTS, IELTS Trainer..." value="${escH(d.source)}"></div>
      </div>
      <div class="swm-grid-2">
        <div class="field"><label>Bộ đề / Test Number</label><input id="riTest" placeholder="VD: Cambridge IELTS 18 - Test 1" value="${escH(d.testNumber)}"></div>
        <div class="field">
          <label>Passage</label>
          <select id="riPass">
            ${['Passage 1', 'Passage 2', 'Passage 3', 'Other'].map(p => `<option value="${p}" ${d.passageNumber === p ? 'selected' : ''}>${p}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="field">
        <div class="row" style="justify-content:space-between;align-items:center">
          <label style="margin:0">Nội dung bài Reading gốc (Original Passage — giữ nguyên 100%, dùng cho Reading & Audio) *</label>
          <button type="button" class="swm-mini-btn" id="riAutoSplitBtn" title="Nếu bạn dán cả đề + câu hỏi vào ô này, bấm để tách riêng phần Questions">✂️ Tự tách Questions</button>
        </div>
        <textarea id="riText" rows="8" placeholder="Dán toàn bộ các đoạn văn Reading Passage vào đây (ngăn cách đoạn bằng dòng trống)...">${escH(d.originalReadingText)}</textarea>
      </div>
      <div class="field">
        <label>Câu hỏi & Lựa chọn (Questions — tách riêng, KHÔNG đọc trong Audio)</label>
        <textarea id="riQuestions" rows="4" placeholder="Questions 1-13... (tùy chọn)">${escH(d.questionsText)}</textarea>
      </div>
      <div class="swm-grid-2">
        <div class="field">
          <label>Đáp án (Answer Key — tùy chọn)</label>
          <textarea id="riAnswers" rows="3" placeholder="1. TRUE&#10;2. NOT GIVEN...">${escH(d.answerKeyText)}</textarea>
        </div>
        <div class="field">
          <label>Giải thích (Explanations — tùy chọn)</label>
          <textarea id="riExplain" rows="3" placeholder="Giải thích đáp án...">${escH(d.explanationsText)}</textarea>
        </div>
      </div>
      <div class="row" style="justify-content:flex-end;margin-top:12px">
        <button type="button" class="secondary" id="riCancel">Hủy</button>
        <button type="button" id="riSave">💾 Lưu Reading Workspace</button>
      </div>
    `;

    dlg.querySelector('#rdImpClose').onclick = () => dlg.close();
    dlg.querySelector('#riCancel').onclick = () => dlg.close();
    dlg.querySelector('#riAutoSplitBtn').onclick = () => {
      const raw = dlg.querySelector('#riText').value;
      const m = raw.match(/\n\s*(Questions?\s+\d+[\s\S]*)$/i);
      if (!m) return SWM.toast('Không thấy dòng "Questions 1..." trong ô Reading.', 'err');
      const idx = raw.indexOf(m[1]);
      dlg.querySelector('#riText').value = raw.slice(0, idx).trim();
      const qEl = dlg.querySelector('#riQuestions');
      qEl.value = (qEl.value ? qEl.value + '\n\n' : '') + m[1].trim();
      SWM.toast('Đã tách riêng phần Questions (giữ nguyên lời văn bài đọc) ✓', 'ok');
    };

    dlg.querySelector('#riSave').onclick = () => {
      const title = dlg.querySelector('#riTitle').value.trim();
      const originalReadingText = dlg.querySelector('#riText').value.replace(/\r\n/g, '\n').trim();
      if (!title || !originalReadingText) return alert('Vui lòng nhập Tên bài và Nội dung bài Reading gốc.');

      const now = new Date().toISOString();
      const id = isEdit ? existing.id : uid('rdp');
      const rec = {
        id,
        readingId: isEdit ? (existing.readingId || id) : id,
        passageId: id,
        title,
        source: dlg.querySelector('#riSource').value.trim() || 'Cambridge IELTS',
        testNumber: dlg.querySelector('#riTest').value.trim(),
        passageNumber: dlg.querySelector('#riPass').value,
        originalReadingText,
        questionsText: dlg.querySelector('#riQuestions').value.trim(),
        answerKeyText: dlg.querySelector('#riAnswers').value.trim(),
        explanationsText: dlg.querySelector('#riExplain').value.trim(),
        highlightedRanges: isEdit ? (existing.highlightedRanges || []) : [],
        audioSettings: isEdit ? (existing.audioSettings || null) : null,
        audioMeta: isEdit ? (existing.audioMeta || null) : null,
        createdAt: isEdit ? (existing.createdAt || now) : now,
        updatedAt: now
      };

      const all = getReadings();
      const next = isEdit ? all.map(x => x.id === id ? rec : x) : [rec, ...all];
      saveReadings(next);
      activePassageId = id;
      dictActive = false;
      stopActivePlayer();
      dlg.close();
      renderReadingView();
      if (window.SWM && SWM.toast) SWM.toast(isEdit ? 'Đã cập nhật bài Reading ✓' : 'Đã tạo Reading Workspace mới ✓', 'ok');
    };

    if (!dlg.open) dlg.showModal();
  }

  // ===== 3. VOCABULARY POPUP (ISOLATED PER PASSAGE, FRESH RELATED STRUCTURES!) =====
  function openReadingVocabModal(rd, opts = {}) {
    let dlg = document.getElementById('swmRvDlg');
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'swmRvDlg';
      dlg.className = 'swm-rd-dlg';
      dlg.addEventListener('close', () => { dlg.innerHTML = ''; });
      document.body.appendChild(dlg);
    }

    const passageVocabs = getReadingVocabs(rd.id);
    let existing = opts.vocabId ? passageVocabs.find(v => v.id === opts.vocabId) : null;
    if (!existing && opts.selectedText) {
      existing = passageVocabs.find(v => normK(v.selectedText) === normK(opts.selectedText)) || null;
    }

    const isEdit = !!existing;
    // STRICT DEEP CLONE — zero carryover from previous records or other passages!
    const data = isEdit ? JSON.parse(JSON.stringify(existing)) : {
      id: '',
      readingId: rd.readingId || rd.id,
      passageId: rd.id,
      selectedText: opts.selectedText || '',
      startOffset: opts.startOffset != null ? opts.startOffset : -1,
      endOffset: opts.endOffset != null ? opts.endOffset : -1,
      color: opts.color || 'yellow',
      pronunciation: '',
      pos: '',
      meaning: '',
      definition: '',
      synonyms: '',
      antonyms: '',
      collocations: '',
      structures: [], // FRESH EMPTY ARRAY for every new record!
      idioms: '',
      examples: '',
      notes: '',
      ieltsUsage: '',
      tips: '',
      savedGlobalId: ''
    };

    let localStructs = Array.isArray(data.structures) ? data.structures.slice() : [];

    dlg.innerHTML = `
      <div class="d-head">
        <div>
          <h3 style="margin:0">${isEdit ? '📘 Chỉnh sửa Vocabulary Card' : '✨ Lưu từ / ghi chú mới vào Passage'}</h3>
          <div class="small">${escH(rd.testNumber || rd.source)} · ${escH(rd.passageNumber)} · ${escH(rd.title)}</div>
        </div>
        <button type="button" class="icon" id="rvClose">✕</button>
      </div>

      <div class="swm-grid-2" style="margin-top:8px">
        <div class="field">
          <label>Word / Phrase *</label>
          <div class="row" style="gap:6px">
            <input id="rvWord" value="${escH(data.selectedText)}" style="flex:1">
            <button type="button" class="icon" id="rvSpeakBtn" title="Nghe phát âm">🔊</button>
          </div>
        </div>
        <div class="field">
          <label>Màu highlight (Loại ghi chú)</label>
          <select id="rvColor">
            ${HL_COLORS.map(c => `<option value="${c.id}" ${data.color === c.id ? 'selected' : ''}>${c.emoji} ${escH(c.label)}</option>`).join('')}
          </select>
        </div>
      </div>

      <div class="swm-grid-2">
        <div class="field"><label>Phiên âm (IPA)</label><input id="rvIpa" placeholder="/səˈsteɪ.nə.bəl/" value="${escH(data.pronunciation)}"></div>
        <div class="field"><label>Từ loại (Part of speech)</label><input id="rvPos" placeholder="adj, verb, noun, phrase..." value="${escH(data.pos)}"></div>
      </div>

      <div class="swm-grid-2">
        <div class="field"><label>Nghĩa tiếng Việt</label><input id="rvMeaning" placeholder="bền vững..." value="${escH(data.meaning)}"></div>
        <div class="field"><label>English definition</label><input id="rvDef" placeholder="able to continue over a period of time..." value="${escH(data.definition)}"></div>
      </div>

      <div class="swm-grid-2">
        <div class="field"><label>Synonyms</label><input id="rvSyn" placeholder="eco-friendly, viable..." value="${escH(data.synonyms)}"></div>
        <div class="field"><label>Antonyms</label><input id="rvAnt" placeholder="unsustainable..." value="${escH(data.antonyms)}"></div>
      </div>

      <div class="field">
        <label>🧩 Related Structures (riêng cho từ này — thêm / sửa / xóa / thay thế tự do)</label>
        <div id="rvStructList" style="display:flex;flex-direction:column;gap:6px;margin-bottom:6px"></div>
        <div class="row" style="gap:6px">
          <input id="rvStructIn" placeholder="VD: sustainable development · make sth sustainable..." style="flex:1">
          <button type="button" class="soft" id="rvStructAdd">＋ Thêm</button>
          <button type="button" class="secondary" id="rvStructClear">🗑️ Xóa hết</button>
        </div>
      </div>

      <div class="swm-grid-2">
        <div class="field"><label>Collocations</label><textarea id="rvColloc" rows="2" placeholder="sustainable growth, environmentally sustainable...">${escH(data.collocations)}</textarea></div>
        <div class="field"><label>Idioms / Phrasal verbs</label><textarea id="rvIdioms" rows="2" placeholder="...">${escH(data.idioms)}</textarea></div>
      </div>

      <div class="field"><label>Example sentences (mỗi câu 1 dòng)</label><textarea id="rvExamples" rows="2" placeholder="Governments should promote sustainable development.">${escH(data.examples)}</textarea></div>

      <div class="swm-grid-2">
        <div class="field"><label>IELTS usage</label><input id="rvUsage" placeholder="Writing Task 2 – Environment, Urban Development" value="${escH(data.ieltsUsage)}"></div>
        <div class="field"><label>Tips / Common mistakes</label><input id="rvTips" placeholder="Tránh dùng sai giới từ..." value="${escH(data.tips)}"></div>
      </div>

      <div class="field"><label>Personal notes</label><textarea id="rvNotes" rows="2">${escH(data.notes)}</textarea></div>

      <div class="row" style="justify-content:space-between;margin-top:14px;flex-wrap:wrap;gap:8px">
        <div class="row" style="gap:6px">
          ${isEdit ? '<button type="button" class="danger" id="rvDeleteBtn">🗑️ Xóa khỏi Passage</button>' : ''}
          ${opts.hlId ? '<button type="button" class="secondary" id="rvUnHlBtn">Bỏ highlight</button>' : ''}
        </div>
        <div class="row" style="gap:6px;flex-wrap:wrap">
          <button type="button" class="soft" id="rvSaveReading">💾 SAVE TO THIS READING</button>
          <button type="button" id="rvSaveGlobal">🌍 SAVE TO GLOBAL KNOWLEDGE BASE</button>
        </div>
      </div>
    `;

    function drawStructList() {
      const box = dlg.querySelector('#rvStructList');
      if (!localStructs.length) {
        box.innerHTML = '<div class="small">Chưa có cấu trúc nào cho từ này.</div>';
        return;
      }
      box.innerHTML = localStructs.map((st, i) => `
        <div class="row" style="gap:6px;align-items:center">
          <input type="text" class="rv-st-inp" data-sidx="${i}" value="${escH(st)}" style="flex:1">
          <button type="button" class="icon" data-say="${escH(st)}" data-lang="en" data-tts-mode="phrase" title="Nghe">🔊</button>
          <button type="button" class="icon" data-sdel="${i}" title="Xóa">✕</button>
        </div>
      `).join('');
    }
    drawStructList();

    dlg.querySelector('#rvStructList').addEventListener('input', e => {
      const inp = e.target.closest('.rv-st-inp');
      if (inp) localStructs[Number(inp.dataset.sidx)] = inp.value;
    });
    dlg.querySelector('#rvStructList').addEventListener('click', e => {
      const del = e.target.closest('[data-sdel]');
      if (del) { localStructs.splice(Number(del.dataset.sdel), 1); drawStructList(); }
    });
    dlg.querySelector('#rvStructAdd').onclick = () => {
      const inp = dlg.querySelector('#rvStructIn');
      const v = inp.value.trim();
      if (!v) return;
      localStructs.push(v);
      inp.value = '';
      drawStructList();
    };
    dlg.querySelector('#rvStructClear').onclick = () => { localStructs = []; drawStructList(); };
    dlg.querySelector('#rvClose').onclick = () => dlg.close();
    dlg.querySelector('#rvSpeakBtn').onclick = () => {
      const w = dlg.querySelector('#rvWord').value.trim();
      if (w && window.SWM_TTS) SWM_TTS.speak(w, { lang: 'en', mode: 'auto' });
    };

    function persistReadingVocab(alsoGlobal) {
      const word = dlg.querySelector('#rvWord').value.trim();
      if (!word) return alert('Vui lòng nhập Word / Phrase.');
      const pendingS = dlg.querySelector('#rvStructIn').value.trim();
      if (pendingS) localStructs.push(pendingS);

      const now = new Date().toISOString();
      const id = isEdit ? existing.id : uid('rv');
      const color = dlg.querySelector('#rvColor').value;
      const cleanStructs = [...new Set(localStructs.map(s => String(s || '').trim()).filter(Boolean))];

      const rec = {
        id,
        vocabularyId: id,
        readingId: rd.readingId || rd.id,
        passageId: rd.id,
        selectedText: word,
        startOffset: data.startOffset,
        endOffset: data.endOffset,
        color,
        pronunciation: dlg.querySelector('#rvIpa').value.trim(),
        pos: dlg.querySelector('#rvPos').value.trim(),
        meaning: dlg.querySelector('#rvMeaning').value.trim(),
        definition: dlg.querySelector('#rvDef').value.trim(),
        synonyms: dlg.querySelector('#rvSyn').value.trim(),
        antonyms: dlg.querySelector('#rvAnt').value.trim(),
        collocations: dlg.querySelector('#rvColloc').value.trim(),
        structures: cleanStructs,
        idioms: dlg.querySelector('#rvIdioms').value.trim(),
        examples: dlg.querySelector('#rvExamples').value.trim(),
        notes: dlg.querySelector('#rvNotes').value.trim(),
        ieltsUsage: dlg.querySelector('#rvUsage').value.trim(),
        tips: dlg.querySelector('#rvTips').value.trim(),
        savedGlobalId: data.savedGlobalId || '',
        createdAt: isEdit ? (existing.createdAt || now) : now,
        updatedAt: now
      };

      // Optional: Save to Global Knowledge Base (englishPocketV3 + swmStructuresV1) without duplicates
      if (alsoGlobal && typeof items !== 'undefined' && Array.isArray(items)) {
        let gItem = items.find(x => x.id === rec.savedGlobalId) || items.find(x => x.lang === 'en' && normK(x.phrase) === normK(word));
        if (!gItem) {
          gItem = {
            id: (typeof makeId === 'function' ? makeId() : uid('v')),
            lang: 'en',
            kind: word.split(/\s+/).length > 5 ? 'Mẫu câu' : 'Từ / cụm từ',
            phrase: word,
            meaning: rec.meaning,
            pronunciation: rec.pronunciation,
            pos: rec.pos,
            definition: rec.definition,
            synonyms: rec.synonyms,
            antonyms: rec.antonyms,
            idioms: [rec.collocations, rec.idioms].filter(Boolean).join('\n'),
            relatedStructures: cleanStructs.slice(),
            example: rec.examples,
            notes: [rec.notes, rec.ieltsUsage ? 'IELTS: ' + rec.ieltsUsage : '', rec.tips ? 'Tip: ' + rec.tips : ''].filter(Boolean).join('\n'),
            source: `${rd.testNumber || rd.source} · ${rd.passageNumber}`,
            title: rd.title,
            status: rec.meaning ? 'done' : 'pending',
            createdAt: now,
            updatedAt: now
          };
          items.unshift(gItem);
        } else {
          if (rec.meaning && !gItem.meaning) gItem.meaning = rec.meaning;
          if (rec.pronunciation && !gItem.pronunciation) gItem.pronunciation = rec.pronunciation;
          if (rec.examples && !gItem.example) gItem.example = rec.examples;
          if (cleanStructs.length) gItem.relatedStructures = [...new Set([...(gItem.relatedStructures || []), ...cleanStructs])];
          gItem.updatedAt = now;
        }
        rec.savedGlobalId = gItem.id;
        if (typeof persist === 'function') persist();

        if (window.SWM_VOCAB_HUB && cleanStructs.length) {
          const allStrs = SWM_VOCAB_HUB.getStructures();
          let strChanged = false;
          cleanStructs.forEach(pat => {
            let st = allStrs.find(s => normK(s.pattern) === normK(pat));
            if (!st) {
              allStrs.unshift({
                id: uid('str'),
                pattern: pat,
                meaningVi: rec.meaning,
                grammarNote: '',
                followingType: '',
                structureType: 'noun_phrase',
                examples: rec.examples ? rec.examples.split('\n').filter(Boolean) : [],
                ieltsWriting: rec.ieltsUsage,
                ieltsSpeaking: '',
                commonMistakes: rec.tips,
                relatedVocabIds: [gItem.id],
                relatedStructureIds: [],
                relatedConfusingIds: [],
                ieltsSkills: ['reading', 'writing'],
                ieltsFrequent: false,
                topic: rd.title,
                tags: ['reading'],
                notes: `${rd.testNumber || rd.source} · ${rd.passageNumber}`,
                createdAt: now, updatedAt: now
              });
              strChanged = true;
            } else if (!(st.relatedVocabIds || []).includes(gItem.id)) {
              st.relatedVocabIds = [...(st.relatedVocabIds || []), gItem.id];
              st.updatedAt = now;
              strChanged = true;
            }
          });
          if (strChanged) SWM_VOCAB_HUB.saveStructures(allStrs);
        }
      }

      // Save per-passage vocab record
      const allRv = loadArr(RV_KEY);
      const nextRv = isEdit ? allRv.map(x => x.id === id ? rec : x) : [rec, ...allRv];
      saveReadingVocabs(nextRv);

      // Attach or update highlight range on this Reading Passage without mutating originalReadingText
      if (rec.startOffset >= 0 && rec.endOffset > rec.startOffset) {
        const allRd = getReadings();
        const curRd = allRd.find(x => x.id === rd.id);
        if (curRd) {
          curRd.highlightedRanges = Array.isArray(curRd.highlightedRanges) ? curRd.highlightedRanges : [];
          const exHl = curRd.highlightedRanges.find(h => h.vocabId === id || (h.startOffset === rec.startOffset && h.endOffset === rec.endOffset));
          if (exHl) { exHl.color = color; exHl.vocabId = id; exHl.text = word; }
          else curRd.highlightedRanges.push({ id: uid('hl'), startOffset: rec.startOffset, endOffset: rec.endOffset, text: word, color, vocabId: id });
          curRd.updatedAt = now;
          saveReadings(allRd);
        }
      }

      dlg.close();
      renderReadingView();
      if (window.SWM && SWM.toast) {
        SWM.toast(alsoGlobal ? 'Đã lưu vào Passage & Global Knowledge Base ♡' : 'Đã lưu vào Passage hiện tại ✓', 'ok');
      }
    }

    dlg.querySelector('#rvSaveReading').onclick = () => persistReadingVocab(false);
    dlg.querySelector('#rvSaveGlobal').onclick = () => persistReadingVocab(true);

    const unHlBtn = dlg.querySelector('#rvUnHlBtn');
    if (unHlBtn) unHlBtn.onclick = () => {
      const allRd = getReadings();
      const curRd = allRd.find(x => x.id === rd.id);
      if (curRd) {
        curRd.highlightedRanges = (curRd.highlightedRanges || []).filter(h => h.id !== opts.hlId);
        curRd.updatedAt = new Date().toISOString();
        saveReadings(allRd);
      }
      dlg.close();
      renderReadingView();
      SWM.toast('Đã bỏ highlight (giữ nguyên nội dung bài đọc).');
    };

    const delBtn = dlg.querySelector('#rvDeleteBtn');
    if (delBtn) delBtn.onclick = () => {
      if (!confirm(`Xóa "${data.selectedText}" khỏi Passage này? (Các ghi chú độc lập khác trong Global Knowledge Base sẽ KHÔNG bị xóa.)`)) return;
      saveReadingVocabs(loadArr(RV_KEY).filter(x => x.id !== existing.id));
      const allRd = getReadings();
      const curRd = allRd.find(x => x.id === rd.id);
      if (curRd) {
        curRd.highlightedRanges = (curRd.highlightedRanges || []).filter(h => h.vocabId !== existing.id);
        curRd.updatedAt = new Date().toISOString();
        saveReadings(allRd);
      }
      dlg.close();
      renderReadingView();
      SWM.toast('Đã xóa khỏi Passage.');
    };

    if (!dlg.open) dlg.showModal();
  }

  // ===== 4. READING TO LISTENING AUDIO GENERATION & PLAYER (ONLY originalReadingText!) =====
  function getAudioSettingsFor(rd) {
    const g = window.SWM_TTS ? SWM_TTS.getPrefs() : { accent: 'en-US', gender: 'auto', style: 'news', rate: 0.95, pause: 'normal' };
    return Object.assign({ accent: g.accent, gender: g.gender, style: g.style, rate: g.rate, pause: g.pause, includeTitle: false }, rd.audioSettings || {});
  }

  function extractSpokenParagraphs(rd, settings) {
    // STRICT RULE: ONLY originalReadingText (+ optional passage title).
    // NEVER questions, options, answerKey, explanations, vocab notes, structures, or tips!
    const paras = splitParagraphs(rd.originalReadingText);
    if (settings && settings.includeTitle && rd.title) return [rd.title, ...paras];
    return paras;
  }

  function generateReadingAudio(rd, force = false) {
    const settings = getAudioSettingsFor(rd);
    const paras = extractSpokenParagraphs(rd, settings);
    if (!paras.length) return SWM.toast('Bài Reading chưa có nội dung để tạo audio.', 'err');

    const textHash = simpleHash(paras.join('\n\n') + '|' + JSON.stringify(settings));
    if (!force && rd.audioMeta && rd.audioMeta.textHash === textHash) {
      SWM.toast('Audio cho Passage này đã sẵn sàng (không cần tạo lại) ♡', 'ok');
      return initPlayerForReading(rd);
    }

    const totalWords = paras.join(' ').split(/\s+/).filter(Boolean).length;
    const estTotalSec = Math.max(1, Math.round((totalWords / (155 * Number(settings.rate || 0.95))) * 60));
    const all = getReadings();
    const cur = all.find(x => x.id === rd.id);
    if (cur) {
      cur.audioSettings = settings;
      cur.audioMeta = {
        textHash,
        paragraphCount: paras.length,
        wordCount: totalWords,
        estTotalSec,
        generatedAt: new Date().toISOString()
      };
      cur.updatedAt = new Date().toISOString();
      saveReadings(all);
    }
    initPlayerForReading(cur || rd);
    renderReadingView();
    SWM.toast(`Đã tạo Reading Audio (${paras.length} đoạn · ~${fmtClock(estTotalSec)}) — chỉ đọc bài gốc ✓`, 'ok');
  }

  function initPlayerForReading(rd) {
    if (!window.SWM_TTS) return;
    stopActivePlayer();
    const settings = getAudioSettingsFor(rd);
    const paras = extractSpokenParagraphs(rd, settings);
    activePlayer = SWM_TTS.createBroadcastPlayer(paras, {
      ...settings,
      onUpdate: st => {
        playerState = st;
        updatePlayerDom();
      },
      onComplete: () => {
        if (window.SWM && SWM.toast) SWM.toast('Đã nghe hết bài Reading ♡', 'ok');
      }
    });
    const stats = activePlayer.getStats();
    playerState = { ...activePlayer.state, pct: 0, estCurSec: 0, estTotalSec: stats.estTotalSec, totalParagraphs: stats.totalParagraphs };
  }

  function updatePlayerDom() {
    if (!playerState) return;
    const bar = document.getElementById('rdAudioProgFill');
    const timeEl = document.getElementById('rdAudioTime');
    const playBtn = document.getElementById('rdPlayPauseBtn');
    if (bar) bar.style.width = playerState.pct + '%';
    if (timeEl) timeEl.textContent = `${fmtClock(playerState.estCurSec)} / ${fmtClock(playerState.estTotalSec)} · Đoạn ${Math.min(playerState.pIdx + 1, playerState.totalParagraphs)}/${playerState.totalParagraphs}`;
    if (playBtn) playBtn.textContent = playerState.playing ? '⏸ Tạm dừng' : '▶ Phát';
    document.querySelectorAll('[data-play-para]').forEach(el => {
      el.classList.toggle('active-para', Number(el.dataset.playPara) === playerState.pIdx && playerState.playing);
    });
  }

  // ===== 5. READING AUDIO DICTATION DIFF ENGINE =====
  function diffDictation(userStr, origStr) {
    const cleanW = s => String(s || '').toLowerCase().replace(/[^a-z0-9'’-]+/g, '').trim();
    const origTokens = String(origStr || '').trim().split(/\s+/).filter(Boolean);
    const userTokens = String(userStr || '').trim().split(/\s+/).filter(Boolean);
    const userSet = userTokens.map(cleanW);

    let correct = 0;
    const wrongWords = [];
    const missedWords = [];
    const htmlParts = [];

    let ui = 0;
    for (let oi = 0; oi < origTokens.length; oi++) {
      const ow = cleanW(origTokens[oi]);
      if (ui < userSet.length && userSet[ui] === ow) {
        correct++;
        htmlParts.push(`<span class="dict-ok">${escH(origTokens[oi])}</span>`);
        ui++;
      } else {
        // Look ahead up to 3 words to align after missed/extra word
        const aheadU = userSet.slice(ui, ui + 4).indexOf(ow);
        if (aheadU > 0) {
          for (let k = 0; k < aheadU; k++) {
            wrongWords.push(userTokens[ui + k]);
            htmlParts.push(`<del class="dict-wrong">${escH(userTokens[ui + k])}</del>`);
          }
          correct++;
          htmlParts.push(`<span class="dict-ok">${escH(origTokens[oi])}</span>`);
          ui += aheadU + 1;
        } else {
          missedWords.push(origTokens[oi]);
          htmlParts.push(`<mark class="dict-miss">${escH(origTokens[oi])}</mark>`);
          if (ui < userSet.length && !origTokens.slice(oi + 1, oi + 4).map(cleanW).includes(userSet[ui])) {
            wrongWords.push(userTokens[ui]);
            ui++;
          }
        }
      }
    }
    const accuracy = origTokens.length ? Math.round((correct / origTokens.length) * 100) : 0;
    return { accuracy, correctWords: correct, totalWords: origTokens.length, wrongWords, missedWords, diffHtml: htmlParts.join(' ') };
  }

  // ===== 6. MAIN VIEW RENDERER (6 TABS) =====
  function renderReadingView() {
    const root = document.getElementById('readingView');
    if (!root) return;
    const list = getReadings();
    const rd = getActiveReading();

    if (!rd) {
      root.innerHTML = `
        <div class="panel">
          <div class="row" style="justify-content:space-between;align-items:center">
            <div>
              <h2 style="margin:0;font-family:var(--serif)">📖 IELTS Reading Workspace</h2>
              <p class="small" style="margin:4px 0 0">Dán đề Cambridge IELTS Reading, highlight 5 màu, lưu Vocabulary & Structures riêng theo từng Passage, tạo Audio MC Thời sự và luyện Dictation.</p>
            </div>
            <button type="button" id="rdImportTopBtn">＋ Import Reading Passage</button>
          </div>
          <div class="empty" style="margin-top:16px">
            <p style="margin:0 0 10px">Chưa có bài IELTS Reading nào. Bấm nút bên dưới để dán bài đọc đầu tiên nhé ♡</p>
            <button type="button" id="rdImportEmptyBtn">📖 Import bài Reading đầu tiên</button>
          </div>
        </div>
      `;
      root.querySelector('#rdImportTopBtn').onclick = () => openReadingImportModal();
      root.querySelector('#rdImportEmptyBtn').onclick = () => openReadingImportModal();
      return;
    }

    const vocabs = getReadingVocabs(rd.id);
    const practices = getPracticeLogs(rd.id);
    const allStructs = vocabs.flatMap(v => (v.structures || []).map(st => ({ st, vocab: v })));
    const notesList = vocabs.filter(v => v.color === 'green' || v.color === 'purple' || v.notes || v.tips || v.ieltsUsage);

    root.innerHTML = `
      <div class="panel" style="margin-bottom:12px">
        <div class="row" style="justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
          <div class="row" style="gap:8px;align-items:center;flex-wrap:wrap">
            <h2 style="margin:0;font-family:var(--serif)">📖 IELTS Reading Workspace</h2>
            <select id="rdPassageSelect" style="max-width:340px">
              ${list.map(r => `<option value="${escH(r.id)}" ${r.id === rd.id ? 'selected' : ''}>${escH((r.testNumber || r.source) + ' · ' + r.passageNumber + ' — ' + r.title)}</option>`).join('')}
            </select>
          </div>
          <div class="row" style="gap:6px">
            <button type="button" id="rdImportTopBtn">＋ Import</button>
            <button type="button" class="secondary" id="rdEditCurBtn">✏️ Sửa bài</button>
            <button type="button" class="danger" id="rdDelCurBtn" title="Xóa bài Reading này">🗑️</button>
          </div>
        </div>

        <div class="swm-vhub-tabs" style="margin:12px 0 0">
          <button type="button" class="swm-vhub-tab ${activeTab === 'reading' ? 'active' : ''}" data-rdtab="reading">📖 Reading</button>
          <button type="button" class="swm-vhub-tab ${activeTab === 'vocab' ? 'active' : ''}" data-rdtab="vocab">📘 Vocabulary <span class="swm-tab-cnt">${vocabs.length}</span></button>
          <button type="button" class="swm-vhub-tab ${activeTab === 'structures' ? 'active' : ''}" data-rdtab="structures">🧩 Structures <span class="swm-tab-cnt">${allStructs.length}</span></button>
          <button type="button" class="swm-vhub-tab ${activeTab === 'notes' ? 'active' : ''}" data-rdtab="notes">📝 Notes & Tips <span class="swm-tab-cnt">${notesList.length}</span></button>
          <button type="button" class="swm-vhub-tab ${activeTab === 'listening' ? 'active' : ''}" data-rdtab="listening">🎧 Listening</button>
          <button type="button" class="swm-vhub-tab ${activeTab === 'history' ? 'active' : ''}" data-rdtab="history">📊 Practice History <span class="swm-tab-cnt">${practices.length}</span></button>
        </div>
      </div>

      <div id="rdTabBody"></div>
    `;

    root.querySelector('#rdImportTopBtn').onclick = () => openReadingImportModal();
    root.querySelector('#rdEditCurBtn').onclick = () => openReadingImportModal(rd);
    root.querySelector('#rdDelCurBtn').onclick = () => {
      if (!confirm(`Xóa bài Reading "${rd.title}" và các ghi chú nội bộ của Passage này? (Global Knowledge Base không bị ảnh hưởng.)`)) return;
      stopActivePlayer();
      saveReadings(getReadings().filter(x => x.id !== rd.id));
      saveReadingVocabs(loadArr(RV_KEY).filter(x => x.passageId !== rd.id));
      savePracticeLogs(loadArr(RP_KEY).filter(x => x.passageId !== rd.id));
      activePassageId = '';
      renderReadingView();
      SWM.toast('Đã xóa bài Reading.');
    };
    root.querySelector('#rdPassageSelect').onchange = e => {
      stopActivePlayer();
      activePassageId = e.target.value;
      dictActive = false; dictReveal = false; dictLastResult = null;
      renderReadingView();
    };
    root.querySelectorAll('[data-rdtab]').forEach(b => {
      b.onclick = () => { activeTab = b.dataset.rdtab; renderReadingView(); };
    });

    const body = root.querySelector('#rdTabBody');
    if (activeTab === 'reading') renderTabReading(body, rd);
    else if (activeTab === 'vocab') renderTabVocab(body, rd, vocabs);
    else if (activeTab === 'structures') renderTabStructures(body, rd, vocabs, allStructs);
    else if (activeTab === 'notes') renderTabNotes(body, rd, notesList);
    else if (activeTab === 'listening') renderTabListening(body, rd);
    else if (activeTab === 'history') renderTabHistory(body, rd, practices);
  }

  function renderTabReading(body, rd) {
    body.innerHTML = `
      <div class="panel">
        <div class="row" style="justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:8px">
          <div>
            <h3 style="margin:0">${escH(rd.title)}</h3>
            <div class="small">${escH(rd.source)}${rd.testNumber ? ' · ' + escH(rd.testNumber) : ''} · <strong>${escH(rd.passageNumber)}</strong></div>
          </div>
          <div class="row" style="gap:6px;flex-wrap:wrap">
            <button type="button" class="swm-mini-btn" id="rdFontDec">A-</button>
            <button type="button" class="swm-mini-btn" id="rdFontInc">A+</button>
            <select id="rdLineH" class="swm-mini-sel" title="Khoảng cách dòng">
              <option value="1.6" ${lineHeightVal === 1.6 ? 'selected' : ''}>Dòng 1.6</option>
              <option value="1.85" ${lineHeightVal === 1.85 ? 'selected' : ''}>Dòng 1.85</option>
              <option value="2.1" ${lineHeightVal === 2.1 ? 'selected' : ''}>Dòng 2.1</option>
            </select>
            <button type="button" class="soft" id="rdGoListenBtn">🎧 Generate Reading Audio</button>
          </div>
        </div>

        <div class="chips" style="margin-bottom:10px">
          ${HL_COLORS.map(c => `<span class="chip rd-hl hl-${c.id}" style="font-size:11.5px">${c.emoji} ${escH(c.label)}</span>`).join('')}
          <span class="small" style="margin-left:4px">💡 Bôi đen từ/cụm từ/câu để highlight hoặc lưu Vocabulary Card.</span>
        </div>

        ${renderHighlightedPassage(rd)}

        ${(rd.questionsText || rd.answerKeyText || rd.explanationsText) ? `
          <details style="margin-top:16px">
            <summary style="cursor:pointer;font-weight:700;color:var(--accent,#A52A42)">📝 Xem Câu hỏi, Đáp án & Giải thích (tách biệt hoàn toàn khỏi Audio)</summary>
            ${rd.questionsText ? `<div class="sec"><h4>Questions</h4><p class="pre">${escH(rd.questionsText)}</p></div>` : ''}
            ${rd.answerKeyText ? `<div class="sec"><h4>Answer Key</h4><p class="pre">${escH(rd.answerKeyText)}</p></div>` : ''}
            ${rd.explanationsText ? `<div class="sec"><h4>Explanations</h4><p class="pre">${escH(rd.explanationsText)}</p></div>` : ''}
          </details>
        ` : ''}
      </div>
    `;

    body.querySelector('#rdFontDec').onclick = () => { fontSizePx = Math.max(13, fontSizePx - 1); renderReadingView(); };
    body.querySelector('#rdFontInc').onclick = () => { fontSizePx = Math.min(24, fontSizePx + 1); renderReadingView(); };
    body.querySelector('#rdLineH').onchange = e => { lineHeightVal = parseFloat(e.target.value); renderReadingView(); };
    body.querySelector('#rdGoListenBtn').onclick = () => { activeTab = 'listening'; generateReadingAudio(rd); };

    const canvas = body.querySelector('#swmRdTextCanvas');
    if (canvas) {
      const handleSelection = () => {
        setTimeout(() => {
          const selInfo = computeSelectionOffsets(canvas);
          if (!selInfo) { hideHlBar(); return; }
          pendingSel = { rd, ...selInfo };
          hlBar.style.top = Math.max(8, selInfo.rect.top + window.scrollY - 46) + 'px';
          hlBar.style.left = Math.max(8, Math.min(window.innerWidth - 260, selInfo.rect.left + window.scrollX)) + 'px';
          hlBar.classList.remove('hidden');
        }, 10);
      };
      canvas.addEventListener('mouseup', handleSelection);
      canvas.addEventListener('touchend', handleSelection);
      canvas.addEventListener('click', e => {
        const mk = e.target.closest('mark[data-rv-open]');
        if (!mk) return;
        e.stopPropagation();
        hideHlBar();
        openReadingVocabModal(rd, { vocabId: mk.dataset.rvOpen, hlId: mk.dataset.hlId, selectedText: mk.textContent });
      });
    }
  }

  function renderTabVocab(body, rd, vocabs) {
    body.innerHTML = `
      <div class="panel">
        <div class="row" style="justify-content:space-between;align-items:center;margin-bottom:10px">
          <h3 style="margin:0">📘 Vocabulary của ${escH(rd.passageNumber)} (${vocabs.length})</h3>
          <button type="button" id="rvAddManualBtn">＋ Thêm từ vào Passage này</button>
        </div>
        ${vocabs.length ? `<div class="swm-card-grid">${vocabs.map(v => `
          <article class="swm-hub-card">
            <div class="row" style="justify-content:space-between;align-items:flex-start">
              <div>
                <span class="rd-hl hl-${escH(v.color || 'yellow')}" style="padding:2px 7px;border-radius:8px;font-weight:700">${escH(v.selectedText)}</span>
                ${v.pos ? `<span class="pill" style="margin-left:4px">${escH(v.pos)}</span>` : ''}
              </div>
              <div class="row" style="gap:4px">
                <button type="button" class="icon" data-say="${escH(v.selectedText)}" data-lang="en">🔊</button>
                <button type="button" class="secondary" style="padding:4px 9px;font-size:12px" data-rv-edit="${escH(v.id)}">Sửa</button>
              </div>
            </div>
            ${v.pronunciation ? `<div class="small" style="margin-top:3px">${escH(v.pronunciation)}</div>` : ''}
            ${v.meaning ? `<p style="margin:6px 0 4px;font-weight:600">${escH(v.meaning)}</p>` : ''}
            ${(v.structures || []).length ? `<div class="chips" style="margin:4px 0">${v.structures.map(s => `<span class="chip">🧩 ${escH(s)}</span>`).join('')}</div>` : ''}
            ${v.examples ? `<div class="swm-ex-line"><span>“${escH(v.examples.split('\n')[0])}”</span><button type="button" class="icon" data-say="${escH(v.examples.split('\n')[0])}" data-lang="en" data-tts-mode="sentence">🔊</button></div>` : ''}
            ${v.savedGlobalId ? '<div class="small" style="margin-top:6px;color:#2E6E2B">🌍 Đã lưu vào Global Knowledge Base</div>' : ''}
          </article>
        `).join('')}</div>` : '<div class="empty">Chưa có từ vựng nào trong Passage này. Bôi đen từ ở tab 📖 Reading để lưu ngay!</div>'}
      </div>
    `;
    body.querySelector('#rvAddManualBtn').onclick = () => openReadingVocabModal(rd, { color: 'yellow' });
    body.querySelectorAll('[data-rv-edit]').forEach(b => {
      b.onclick = () => openReadingVocabModal(rd, { vocabId: b.dataset.rvEdit });
    });
  }

  function renderTabStructures(body, rd, vocabs, allStructs) {
    const collocs = vocabs.filter(v => v.collocations || v.idioms);
    body.innerHTML = `
      <div class="panel">
        <h3 style="margin:0 0 10px">🧩 Structures, Collocations & Idioms của ${escH(rd.passageNumber)}</h3>
        ${allStructs.length ? `<div class="swm-card-grid">${allStructs.map(item => `
          <article class="swm-hub-card">
            <div class="row" style="justify-content:space-between;align-items:center">
              <strong style="color:var(--accent,#A52A42)">${escH(item.st)}</strong>
              <div class="row" style="gap:4px">
                <button type="button" class="icon" data-say="${escH(item.st)}" data-lang="en" data-tts-mode="phrase">🔊</button>
                <button type="button" class="secondary" style="padding:3px 8px;font-size:12px" data-rv-edit="${escH(item.vocab.id)}">Sửa</button>
              </div>
            </div>
            <div class="small" style="margin-top:4px">Từ gốc: <b>${escH(item.vocab.selectedText)}</b>${item.vocab.meaning ? ' — ' + escH(item.vocab.meaning) : ''}</div>
            ${item.vocab.ieltsUsage ? `<div class="small" style="margin-top:3px">🎯 ${escH(item.vocab.ieltsUsage)}</div>` : ''}
          </article>
        `).join('')}</div>` : '<div class="empty">Chưa có cấu trúc nào cho Passage này.</div>'}
        ${collocs.length ? `
          <h4 style="margin:16px 0 8px">🔗 Collocations & Idioms</h4>
          <div class="swm-card-grid">${collocs.map(v => `
            <article class="swm-hub-card">
              <strong>${escH(v.selectedText)}</strong>
              ${v.collocations ? `<div class="small" style="margin-top:4px"><b>Collocations:</b> ${escH(v.collocations)}</div>` : ''}
              ${v.idioms ? `<div class="small" style="margin-top:4px"><b>Idioms/Phrasal:</b> ${escH(v.idioms)}</div>` : ''}
            </article>
          `).join('')}</div>
        ` : ''}
      </div>
    `;
    body.querySelectorAll('[data-rv-edit]').forEach(b => {
      b.onclick = () => openReadingVocabModal(rd, { vocabId: b.dataset.rvEdit });
    });
  }

  function renderTabNotes(body, rd, notesList) {
    body.innerHTML = `
      <div class="panel">
        <div class="row" style="justify-content:space-between;align-items:center;margin-bottom:10px">
          <h3 style="margin:0">📝 Key Ideas, Personal Notes & IELTS Tips (${notesList.length})</h3>
          <button type="button" id="rdAddNoteBtn">＋ Thêm ghi chú cho Passage</button>
        </div>
        ${notesList.length ? `<div class="swm-card-grid">${notesList.map(v => `
          <article class="swm-hub-card">
            <div class="row" style="justify-content:space-between">
              <span class="rd-hl hl-${escH(v.color || 'purple')}" style="padding:2px 8px;border-radius:8px;font-weight:700">${escH(v.selectedText)}</span>
              <button type="button" class="secondary" style="padding:3px 8px;font-size:12px" data-rv-edit="${escH(v.id)}">Sửa</button>
            </div>
            ${v.notes ? `<p class="pre" style="margin:6px 0 4px">${escH(v.notes)}</p>` : ''}
            ${v.ieltsUsage ? `<div class="small">🎯 <b>IELTS Usage:</b> ${escH(v.ieltsUsage)}</div>` : ''}
            ${v.tips ? `<div class="swm-warn-line">💡 <b>Tip / Mistake:</b> ${escH(v.tips)}</div>` : ''}
          </article>
        `).join('')}</div>` : '<div class="empty">Chưa có ghi chú hay Key Ideas nào cho Passage này.</div>'}
      </div>
    `;
    body.querySelector('#rdAddNoteBtn').onclick = () => openReadingVocabModal(rd, { color: 'purple' });
    body.querySelectorAll('[data-rv-edit]').forEach(b => {
      b.onclick = () => openReadingVocabModal(rd, { vocabId: b.dataset.rvEdit });
    });
  }

  function renderTabListening(body, rd) {
    const settings = getAudioSettingsFor(rd);
    const paras = extractSpokenParagraphs(rd, settings);
    if (!activePlayer && rd.audioMeta) initPlayerForReading(rd);
    const st = playerState || { playing: false, pIdx: 0, pct: 0, estCurSec: 0, estTotalSec: rd.audioMeta ? rd.audioMeta.estTotalSec : 0, totalParagraphs: paras.length, rate: settings.rate, volume: 1, repeatParagraph: false, repeatFull: false };

    body.innerHTML = `
      <div class="panel">
        <div class="row" style="justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
          <div>
            <h3 style="margin:0">🎧 Reading to Listening — MC Thời sự (${paras.length} đoạn)</h3>
            <p class="small" style="margin:2px 0 0">Chỉ đọc <b>originalReadingText</b> — tuyệt đối không đọc Questions, Options, Đáp án hay Ghi chú.</p>
          </div>
          <div class="row" style="gap:6px">
            <button type="button" id="rdGenAudioBtn">🎙️ GENERATE READING AUDIO</button>
            <button type="button" class="soft" id="rdToggleDictBtn">${dictActive ? '🎧 Về chế độ Nghe' : '✍️ Start Reading Audio Dictation'}</button>
          </div>
        </div>

        <div class="swm-audio-settings-grid">
          <select id="raAccent" class="swm-mini-sel"><option value="en-US" ${settings.accent === 'en-US' ? 'selected' : ''}>🇺🇸 American English</option><option value="en-GB" ${settings.accent === 'en-GB' ? 'selected' : ''}>🇬🇧 British English</option></select>
          <select id="raGender" class="swm-mini-sel"><option value="auto" ${settings.gender === 'auto' ? 'selected' : ''}>✨ Auto Voice</option><option value="female" ${settings.gender === 'female' ? 'selected' : ''}>👩 Female</option><option value="male" ${settings.gender === 'male' ? 'selected' : ''}>👨 Male</option></select>
          <select id="raStyle" class="swm-mini-sel"><option value="news" ${settings.style === 'news' ? 'selected' : ''}>🎙️ News Presenter</option><option value="clear" ${settings.style === 'clear' ? 'selected' : ''}>📘 Clear Academic</option><option value="calm" ${settings.style === 'calm' ? 'selected' : ''}>🌿 Calm</option></select>
          <select id="raPause" class="swm-mini-sel"><option value="short" ${settings.pause === 'short' ? 'selected' : ''}>Nghỉ: Ngắn</option><option value="normal" ${settings.pause === 'normal' ? 'selected' : ''}>Nghỉ: Chuẩn MC</option><option value="long" ${settings.pause === 'long' ? 'selected' : ''}>Nghỉ: Dài</option></select>
          <label class="chk" style="margin:0;font-size:12.5px"><input type="checkbox" id="raIncTitle" ${settings.includeTitle ? 'checked' : ''}> Đọc cả tiêu đề</label>
        </div>

        <div class="swm-rd-player">
          <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center">
            <button type="button" id="rdPlayPauseBtn">${st.playing ? '⏸ Tạm dừng' : '▶ Phát'}</button>
            <button type="button" class="secondary" id="rdStopBtn">⏹ Dừng</button>
            <button type="button" class="secondary" id="rdPrevP">⏮ Đoạn trước</button>
            <button type="button" class="secondary" id="rdNextP">⏭ Đoạn sau</button>
            <button type="button" class="swm-mini-btn ${st.repeatParagraph ? 'active' : ''}" id="rdRepP" title="Lặp đoạn hiện tại">🔂 Lặp đoạn</button>
            <button type="button" class="swm-mini-btn ${st.repeatFull ? 'active' : ''}" id="rdRepF" title="Lặp cả bài">🔁 Lặp bài</button>
          </div>
          <div class="swm-rd-prog"><div id="rdAudioProgFill" style="width:${st.pct}%"></div></div>
          <div class="row" style="justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-top:6px">
            <span class="small" id="rdAudioTime">${fmtClock(st.estCurSec)} / ${fmtClock(st.estTotalSec)} · Đoạn ${Math.min(st.pIdx + 1, paras.length)}/${paras.length}</span>
            <div class="row" style="gap:8px;align-items:center">
              <span class="small">🔊</span>
              <input type="range" id="rdVol" min="0" max="1" step="0.1" value="${st.volume}" style="width:70px">
              <select id="rdSpeed" class="swm-mini-sel">
                ${[0.75, 1, 1.25, 1.5].map(sp => `<option value="${sp}" ${Math.abs(Number(st.rate) - sp) < 0.05 ? 'selected' : ''}>${sp}x</option>`).join('')}
              </select>
            </div>
          </div>
          <p class="small" style="margin:6px 0 0;opacity:.8">ℹ️ Phát trực tiếp bằng giọng đọc miễn phí trên thiết bị (không cần API TTS trả phí; không xuất file MP3 do giới hạn bảo mật của trình duyệt).</p>
        </div>

        ${dictActive ? renderReadingDictationBox(rd, paras) : `
          <div style="margin-top:14px">
            <h4 style="margin:0 0 8px">📑 Danh sách đoạn văn (${paras.length} đoạn — nhấn để nghe từng đoạn)</h4>
            <div style="display:flex;flex-direction:column;gap:8px">
              ${paras.map((p, i) => `
                <div class="swm-rd-para-row ${st.pIdx === i && st.playing ? 'active-para' : ''}" data-play-para="${i}">
                  <div class="row" style="justify-content:space-between;align-items:center;margin-bottom:4px">
                    <strong class="small">Đoạn ${i + 1}</strong>
                    <button type="button" class="swm-mini-btn" data-play-para-btn="${i}">▶ Nghe đoạn này</button>
                  </div>
                  <div class="small" style="line-height:1.6">${escH(p)}</div>
                </div>
              `).join('')}
            </div>
          </div>
        `}
      </div>
    `;

    const saveAudioPref = patch => {
      const all = getReadings();
      const cur = all.find(x => x.id === rd.id);
      if (cur) {
        cur.audioSettings = Object.assign(getAudioSettingsFor(cur), patch);
        cur.updatedAt = new Date().toISOString();
        saveReadings(all);
        if (activePlayer) activePlayer.setSettings(cur.audioSettings);
      }
    };

    body.querySelector('#rdGenAudioBtn').onclick = () => generateReadingAudio(rd, true);
    body.querySelector('#rdToggleDictBtn').onclick = () => {
      dictActive = !dictActive;
      dictReveal = false;
      dictLastResult = null;
      if (dictActive && !activePlayer) generateReadingAudio(rd, false);
      renderReadingView();
    };
    body.querySelector('#raAccent').onchange = e => saveAudioPref({ accent: e.target.value });
    body.querySelector('#raGender').onchange = e => saveAudioPref({ gender: e.target.value });
    body.querySelector('#raStyle').onchange = e => saveAudioPref({ style: e.target.value });
    body.querySelector('#raPause').onchange = e => saveAudioPref({ pause: e.target.value });
    body.querySelector('#raIncTitle').onchange = e => { saveAudioPref({ includeTitle: e.target.checked }); generateReadingAudio(getActiveReading(), true); };

    body.querySelector('#rdPlayPauseBtn').onclick = () => {
      if (!activePlayer) initPlayerForReading(rd);
      if (activePlayer.state.playing) activePlayer.pause();
      else if (activePlayer.state.paused) activePlayer.resume();
      else activePlayer.play(dictActive ? dictParaIdx : activePlayer.state.pIdx);
    };
    body.querySelector('#rdStopBtn').onclick = () => { if (activePlayer) activePlayer.stop(); };
    body.querySelector('#rdPrevP').onclick = () => { if (!activePlayer) initPlayerForReading(rd); activePlayer.prevParagraph(); };
    body.querySelector('#rdNextP').onclick = () => { if (!activePlayer) initPlayerForReading(rd); activePlayer.nextParagraph(); };
    body.querySelector('#rdRepP').onclick = () => {
      if (!activePlayer) initPlayerForReading(rd);
      activePlayer.setSettings({ repeatParagraph: !activePlayer.state.repeatParagraph });
      renderReadingView();
    };
    body.querySelector('#rdRepF').onclick = () => {
      if (!activePlayer) initPlayerForReading(rd);
      activePlayer.setSettings({ repeatFull: !activePlayer.state.repeatFull });
      renderReadingView();
    };
    body.querySelector('#rdVol').oninput = e => { if (activePlayer) activePlayer.setSettings({ volume: parseFloat(e.target.value) }); };
    body.querySelector('#rdSpeed').onchange = e => {
      const sp = parseFloat(e.target.value);
      saveAudioPref({ rate: sp });
      if (activePlayer) activePlayer.setSettings({ rate: sp });
    };

    body.querySelectorAll('[data-play-para-btn]').forEach(b => {
      b.onclick = () => {
        if (!activePlayer) initPlayerForReading(rd);
        activePlayer.play(Number(b.dataset.playParaBtn));
      };
    });

    if (dictActive) bindDictationEvents(body, rd, paras);
  }

  function renderReadingDictationBox(rd, paras) {
    const idx = Math.max(0, Math.min(paras.length - 1, dictParaIdx));
    return `
      <div class="swm-dict-box" style="margin-top:14px">
        <div class="row" style="justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px">
          <h4 style="margin:0">✍️ Reading Audio Dictation — Đoạn ${idx + 1}/${paras.length}</h4>
          <div class="row" style="gap:6px">
            <select id="rdDictParaSel" class="swm-mini-sel">
              ${paras.map((_, i) => `<option value="${i}" ${i === idx ? 'selected' : ''}>Đoạn ${i + 1}</option>`).join('')}
            </select>
            <button type="button" class="soft" id="rdDictPlayPara">🔊 Nghe đoạn ${idx + 1}</button>
          </div>
        </div>
        <p class="small" style="margin:0 0 8px">🔒 Transcript gốc đang được ẩn. Hãy nghe và chép lại nội dung, sau đó bấm Kiểm tra hoặc Reveal Transcript.</p>
        <textarea id="rdDictInput" rows="5" placeholder="Nhập những gì bạn nghe được ở Đoạn ${idx + 1}...">${escH(dictInputText)}</textarea>
        <div class="row" style="gap:8px;margin-top:8px;flex-wrap:wrap">
          <button type="button" id="rdDictCheckBtn">✓ Kiểm tra & Lưu kết quả</button>
          <button type="button" class="secondary" id="rdDictRevealBtn">${dictReveal ? '🙈 Ẩn Transcript' : '👁️ Reveal Transcript'}</button>
        </div>

        ${dictLastResult ? `
          <div class="swm-admin-card" style="margin-top:12px">
            <div><b>🎯 Độ chính xác:</b> <strong style="color:var(--accent,#A52A42)">${dictLastResult.accuracy}%</strong> (${dictLastResult.correctWords}/${dictLastResult.totalWords} từ đúng)</div>
            <div style="margin-top:6px;line-height:1.8">${dictLastResult.diffHtml}</div>
            <div class="small" style="margin-top:6px">
              <span class="dict-ok">Đúng</span> · <mark class="dict-miss">Từ bỏ sót (${dictLastResult.missedWords.length})</mark> · <del class="dict-wrong">Từ nghe sai (${dictLastResult.wrongWords.length})</del>
            </div>
          </div>
        ` : ''}

        ${dictReveal ? `
          <div class="notice" style="margin-top:10px">
            <b>📄 Original Transcript (Đoạn ${idx + 1}):</b>
            <p class="pre" style="margin:6px 0 0">${escH(paras[idx] || '')}</p>
          </div>
        ` : ''}
      </div>
    `;
  }

  function bindDictationEvents(body, rd, paras) {
    const sel = body.querySelector('#rdDictParaSel');
    if (sel) sel.onchange = e => { dictParaIdx = Number(e.target.value); dictInputText = ''; dictReveal = false; dictLastResult = null; renderReadingView(); };
    const inp = body.querySelector('#rdDictInput');
    if (inp) inp.oninput = e => { dictInputText = e.target.value; };
    const playB = body.querySelector('#rdDictPlayPara');
    if (playB) playB.onclick = () => { if (!activePlayer) initPlayerForReading(rd); activePlayer.play(dictParaIdx); };
    const revB = body.querySelector('#rdDictRevealBtn');
    if (revB) revB.onclick = () => { dictReveal = !dictReveal; renderReadingView(); };
    const chkB = body.querySelector('#rdDictCheckBtn');
    if (chkB) chkB.onclick = () => {
      const orig = paras[dictParaIdx] || '';
      if (!dictInputText.trim()) return SWM.toast('Hãy nhập nội dung bạn nghe được trước khi chấm điểm.', 'err');
      const res = diffDictation(dictInputText, orig);
      dictLastResult = res;
      const now = new Date().toISOString();
      const log = {
        id: uid('rp'),
        practiceId: uid('rp'),
        readingId: rd.readingId || rd.id,
        passageId: rd.id,
        mode: 'dictation',
        paragraphIndex: dictParaIdx,
        userText: dictInputText,
        accuracy: res.accuracy,
        correctWords: res.correctWords,
        totalWords: res.totalWords,
        wrongWords: res.wrongWords.slice(0, 40),
        missedWords: res.missedWords.slice(0, 40),
        completedAt: now,
        createdAt: now,
        updatedAt: now
      };
      savePracticeLogs([log, ...loadArr(RP_KEY)]);
      renderReadingView();
      SWM.toast(`Đã chấm điểm (${res.accuracy}%) và lưu vào Practice History ♡`, 'ok');
    };
  }

  function renderTabHistory(body, rd, practices) {
    body.innerHTML = `
      <div class="panel">
        <h3 style="margin:0 0 10px">📊 Lịch sử luyện Listening Dictation — ${escH(rd.passageNumber)} (${practices.length})</h3>
        ${practices.length ? `<div style="display:flex;flex-direction:column;gap:10px">${practices.map(p => `
          <article class="swm-hub-card">
            <div class="row" style="justify-content:space-between;align-items:center">
              <strong>Đoạn ${(p.paragraphIndex || 0) + 1} · Độ chính xác: <span style="color:var(--accent,#A52A42)">${p.accuracy}%</span> (${p.correctWords}/${p.totalWords} từ)</strong>
              <span class="small">${escH((p.completedAt || '').slice(0, 16).replace('T', ' '))}</span>
            </div>
            ${(p.missedWords || []).length ? `<div class="small" style="margin-top:6px"><b>Từ bỏ sót:</b> ${p.missedWords.slice(0, 12).map(w => `<span class="chip" style="margin:2px">${escH(w)}</span>`).join('')}</div>` : ''}
            ${(p.wrongWords || []).length ? `<div class="small" style="margin-top:4px"><b>Từ nghe sai:</b> ${p.wrongWords.slice(0, 12).map(w => `<span class="chip ant" style="margin:2px">${escH(w)}</span>`).join('')}</div>` : ''}
          </article>
        `).join('')}</div>` : '<div class="empty">Chưa có lịch sử luyện Dictation cho Passage này. Sang tab 🎧 Listening → Start Reading Audio Dictation để bắt đầu!</div>'}
      </div>
    `;
  }

  // Highlight floating bar click handler
  hlBar.addEventListener('click', e => {
    const btn = e.target.closest('[data-hl-pick]');
    if (!btn || !pendingSel) return;
    const pick = btn.dataset.hlPick;
    const sel = pendingSel;
    hideHlBar();
    window.getSelection()?.removeAllRanges();
    openReadingVocabModal(sel.rd, {
      selectedText: sel.text,
      startOffset: sel.startOffset,
      endOffset: sel.endOffset,
      color: pick === 'card' ? 'yellow' : pick
    });
  });

  document.addEventListener('mousedown', e => {
    if (!hlBar.classList.contains('hidden') && !e.target.closest('#swmRdHlBar')) {
      setTimeout(() => {
        const s = window.getSelection();
        if (!s || s.isCollapsed) hideHlBar();
      }, 150);
    }
  });

  // Expose public API & hook into render() + Dictation integration
  window.SWM_READING = {
    render: renderReadingView,
    openImport: openReadingImportModal,
    openPassageForDictation(passageId) {
      if (passageId) activePassageId = passageId;
      activeTab = 'listening';
      dictActive = true;
      dictReveal = false;
      dictLastResult = null;
      if (typeof setView === 'function') setView('reading');
      renderReadingView();
    },
    getReadings,
    getReadingVocabs,
    getPracticeLogs
  };

  if (window.SWM && typeof SWM.registerView === 'function') {
    SWM.registerView('reading', renderReadingView);
  }

  const origRender = window.render;
  if (typeof origRender === 'function') {
    window.render = function () {
      origRender();
      if (typeof view !== 'undefined' && view === 'reading') renderReadingView();
    };
  }
})();
