/* ===== StudywithMinYeol: Personal IELTS Learning Notebook & Quick Add Note ===== */
(() => {
  const NOTE_TYPES = [
    { k: 'vocabulary',  label: 'Vocabulary',         emo: '📘' },
    { k: 'collocation', label: 'Collocation / Idiom', emo: '🔗' },
    { k: 'sentence',    label: 'Example Sentence',   emo: '💬' },
    { k: 'speaking',    label: 'Speaking Ideas',     emo: '🗣️' },
    { k: 'writing',     label: 'Writing Ideas',      emo: '✍️' },
    { k: 'grammar',     label: 'Grammar',            emo: '🧩' },
    { k: 'paraphrase',  label: 'Paraphrase',         emo: '🔁' },
    { k: 'mistake',     label: 'Mistakes',           emo: '❌' },
    { k: 'tips',        label: 'IELTS Tips',         emo: '🎯' },
    { k: 'general',     label: 'General Notes',      emo: '📝' }
  ];
  const TYPE_MAP = Object.fromEntries(NOTE_TYPES.map(t => [t.k, t]));

  const IELTS_SKILLS = [
    'IELTS Listening',
    'IELTS Reading',
    'IELTS Writing Task 1',
    'IELTS Writing Task 2',
    'IELTS Speaking Part 1',
    'IELTS Speaking Part 2',
    'IELTS Speaking Part 3',
    'General English'
  ];

  let nbTab = 'all'; // 'all' | 'topics'
  let activeTopicHub = '';
  let fQuery = '', fType = '', fSkill = '', fTopic = '', fTag = '', fDate = '', fSource = '', fOnly = '';

  const nbDlg = document.createElement('dialog');
  nbDlg.id = 'swmNbDlg';
  document.body.appendChild(nbDlg);

  // Add Quick Add Note button to top header so it's accessible from ANY page
  const headerRight = document.querySelector('header .header-right');
  if (headerRight && !document.getElementById('quickAddNoteBtn')) {
    const btn = document.createElement('button');
    btn.id = 'quickAddNoteBtn';
    btn.type = 'button';
    btn.style.padding = '7px 14px';
    btn.style.fontSize = '13px';
    btn.innerHTML = '＋ Lưu nhanh';
    btn.onclick = () => openQuickAddModal('vocabulary');
    headerRight.insertBefore(btn, headerRight.firstChild);
  }

  function splitCsvList(s) {
    return String(s || '').split(/[,;]+/).map(x => x.trim()).filter(Boolean);
  }

  // Build unified list across Vocabulary/Sentence (items[]), IELTS Notes (swmNotesV1), and Dictation (swmDictationV1)
  function allUnifiedNotes() {
    const out = [];
    // 1. Structured IELTS Notes (Ideas, Writing, Speaking, Tips, Grammar)
    SWM.getNotes().forEach(n => {
      out.push({
        uid: 'note:' + n.id,
        id: n.id,
        origin: 'swmNotes',
        type: n.type || 'ideas',
        title: n.title || n.question || n.mainIdea || n.strategy || n.structure || '(Ghi chú)',
        body: [n.mainIdea, n.explanation, n.arguments, n.strategy, n.steps, n.usage, n.example, n.teacherNotes, n.notes].filter(Boolean).join('\n'),
        skill: n.skill || 'General English',
        topics: Array.isArray(n.topics) ? n.topics : splitCsvList(n.topic),
        tags: Array.isArray(n.tags) ? n.tags : splitCsvList(n.tags),
        source: n.source || '',
        favorite: !!n.favorite,
        learned: !!n.learned,
        linkedWordIds: Array.isArray(n.linkedWordIds) ? n.linkedWordIds : [],
        createdAt: n.createdAt || '',
        raw: n
      });
    });

    // 2. Existing Vocabulary & Sentence Notes (items[] — zero duplication!)
    if (typeof items !== 'undefined' && Array.isArray(items)) {
      items.forEach(x => {
        const isSent = x.kind === 'Mẫu câu';
        const tags = (String(x.notes || '').match(/#[\p{L}\p{N}_-]+/gu) || []).map(t => t.slice(1));
        const top = typeof topicOf === 'function' ? topicOf(x) : (x.topic || '');
        const cleanTop = top.replace(/^\p{Extended_Pictographic}\uFE0F?\s*/u, '').trim();
        out.push({
          uid: 'item:' + x.id,
          id: x.id,
          origin: 'items',
          type: isSent ? 'sentence' : 'vocabulary',
          title: x.phrase,
          body: [x.meaning, x.pronunciation, x.example, x.idioms, x.notes].filter(Boolean).join(' · '),
          skill: tags.some(t => /listening|dictation/i.test(t)) ? 'IELTS Listening' : (x.writing ? 'IELTS Writing Task 2' : x.speaking ? 'IELTS Speaking Part 2' : 'General English'),
          topics: cleanTop ? [cleanTop] : [],
          tags,
          source: [x.source, x.title].filter(Boolean).join(' · '),
          favorite: x.favorite === '1' || x.favorite === true,
          learned: x.status === 'done',
          linkedWordIds: [],
          createdAt: x.createdAt || '',
          raw: x
        });
      });
    }

    // 3. Dictation lessons
    SWM.getDictations().forEach(d => {
      out.push({
        uid: 'dict:' + d.id,
        id: d.id,
        origin: 'dictation',
        type: 'dictation',
        title: d.title,
        body: `${(d.sentences || []).length} câu · ${(d.savedWordIds || []).length} từ đã lưu · ${d.youtubeUrl || ''}`,
        skill: 'IELTS Listening',
        topics: ['Dictation'],
        tags: ['Listening', 'Dictation'],
        source: 'YouTube',
        favorite: false,
        learned: d.status === 'completed',
        linkedWordIds: d.savedWordIds || [],
        createdAt: d.createdAt || (d.date ? d.date + 'T00:00:00Z' : ''),
        raw: d
      });
    });

    // 4. Blog posts (unified search across Blog + Knowledge Base!)
    SWM.getBlogs().forEach(b => {
      out.push({
        uid: 'blog:' + b.id, id: b.id, origin: 'blog', type: 'ideas',
        title: '📝 Blog: ' + b.title,
        body: [b.source, b.originalSentence, b.context, b.content].filter(Boolean).join(' · '),
        skill: 'General English',
        topics: b.topics || [], tags: [...(b.tags || []), 'Blog'],
        source: b.source || 'Blog', favorite: false, learned: false, linkedWordIds: [],
        createdAt: b.createdAt || '', raw: b
      });
    });

    return out.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  }

  // ===== Dynamic Fields for Quick Add / Edit Note Modal =====
  function fieldsHtmlForType(type, n = {}) {
    if (type === 'vocabulary') {
      return `
        <div class="field"><label>Word / Phrase *</label><input id="nfMain" value="${esc(n.phrase || '')}" placeholder="VD: mitigate climate change"></div>
        <div class="field"><label>Pronunciation (IPA / Pinyin)</label><input id="nfPron" value="${esc(n.pronunciation || '')}" placeholder="/ˈmɪt.ɪ.ɡeɪt/"></div>
        <div class="field full"><label>Vietnamese Meaning (tùy chọn)</label><input id="nfMean" value="${esc(n.meaning || '')}" placeholder="Để trống nếu chưa điền..."></div>
        <div class="field full"><label>Example Sentence</label><textarea id="nfEx" rows="2">${esc(n.example || '')}</textarea></div>
        <div class="field full"><label>Collocations</label><input id="nfCol" value="${esc(n.idioms || '')}" placeholder="VD: mitigate the effects of, mitigate risk"></div>
        <div class="field full"><label>Personal Notes</label><textarea id="nfNotes" rows="2">${esc(n.notes || '')}</textarea></div>
      `;
    }
    if (type === 'collocation') {
      return `
        <div class="field full"><label>Collocation / Idiom *</label><input id="nfMain" value="${esc(n.phrase || '')}" placeholder="VD: take something for granted, break the ice"></div>
        <div class="field full"><label>Vietnamese Meaning (tùy chọn — không tự dịch)</label><input id="nfMean" value="${esc(n.meaning || '')}"></div>
        <div class="field full"><label>Example Sentence</label><textarea id="nfEx" rows="2">${esc(n.example || '')}</textarea></div>
        <div class="field full"><label>Context & Personal Notes</label><textarea id="nfNotes" rows="2">${esc(n.notes || '')}</textarea></div>
      `;
    }
    if (type === 'paraphrase') {
      return `
        <div class="field"><label>Original Phrase *</label><input id="nfMain" value="${esc(n.mainIdea || '')}" placeholder="VD: have less money"></div>
        <div class="field"><label>Alternative Expression *</label><input id="nfCol" value="${esc(n.vocab || '')}" placeholder="VD: be less wealthy; have a lower income"></div>
        <div class="field full"><label>Meaning / Usage Difference</label><input id="nfExp" value="${esc(n.explanation || '')}"></div>
        <div class="field full"><label>Example Sentence</label><textarea id="nfEx" rows="2">${esc(n.example || '')}</textarea></div>
      `;
    }
    if (type === 'mistake') {
      return `
        <div class="field full"><label>Original Answer (Câu / đáp án sai) *</label><textarea id="nfMain" rows="2" placeholder="Nhập câu hoặc đáp án bạn đã làm sai...">${esc(n.mainIdea || '')}</textarea></div>
        <div class="field full"><label>Corrected Answer (Đáp án đúng) *</label><textarea id="nfEx" rows="2" placeholder="Nhập phiên bản đúng...">${esc(n.example || '')}</textarea></div>
        <div class="field full"><label>Explanation (Giải thích & rút kinh nghiệm)</label><textarea id="nfExp" rows="2">${esc(n.explanation || '')}</textarea></div>
      `;
    }
    if (type === 'general') {
      return `
        <div class="field full"><label>Title / Tiêu đề *</label><input id="nfMain" value="${esc(n.title || '')}" placeholder="Tiêu đề ghi chú..."></div>
        <div class="field full"><label>Content / Ghi chú cá nhân</label><textarea id="nfNotes" rows="4">${esc(n.notes || '')}</textarea></div>
      `;
    }
    if (type === 'sentence') {
      return `
        <div class="field full"><label>Original Sentence *</label><textarea id="nfMain" rows="2" placeholder="Dán câu mẫu Speaking / Writing hay...">${esc(n.phrase || '')}</textarea></div>
        <div class="field full"><label>Vietnamese Meaning (tùy chọn)</label><input id="nfMean" value="${esc(n.meaning || '')}"></div>
        <div class="field"><label>Useful Expressions</label><input id="nfCol" value="${esc(n.idioms || '')}" placeholder="Cụm từ ăn điểm trong câu"></div>
        <div class="field"><label>Grammar Structure</label><input id="nfGram" value="${esc(n.writing || '')}" placeholder="VD: Not only + inversion..."></div>
        <div class="field full"><label>Context & Personal Notes</label><textarea id="nfNotes" rows="2">${esc(n.context || n.notes || '')}</textarea></div>
      `;
    }
    if (type === 'ideas') {
      return `
        <div class="field full"><label>Main Idea *</label><textarea id="nfMain" rows="2" placeholder="Ý tưởng chính cho Writing / Speaking...">${esc(n.mainIdea || '')}</textarea></div>
        <div class="field full"><label>Explanation (Giải thích)</label><textarea id="nfExp" rows="2">${esc(n.explanation || '')}</textarea></div>
        <div class="field full"><label>Example & Supporting Details</label><textarea id="nfEx" rows="2">${esc(n.example || '')}</textarea></div>
        <div class="field"><label>Useful Vocabulary</label><input id="nfVoc" value="${esc(n.vocab || '')}" placeholder="carbon footprint, renewable energy..."></div>
        <div class="field"><label>Related IELTS Question</label><input id="nfQ" value="${esc(n.question || '')}" placeholder="Đề bài liên quan..."></div>
      `;
    }
    if (type === 'writing' || type === 'speaking') {
      return `
        <div class="field full"><label>IELTS Question *</label><textarea id="nfQ" rows="2" placeholder="Nhập đề Writing / câu hỏi Speaking...">${esc(n.question || '')}</textarea></div>
        <div class="field"><label>${type === 'writing' ? 'Task / Question Type' : 'Speaking Part'}</label>
          <input id="nfSubType" value="${esc(n.questionType || '')}" placeholder="${type === 'writing' ? 'VD: Task 2 · Opinion / Cause-Solution' : 'VD: Part 1 / Part 2 / Part 3'}">
        </div>
        <div class="field"><label>Useful Vocabulary</label><input id="nfVoc" value="${esc(n.vocab || '')}"></div>
        <div class="field full"><label>Main Ideas & Supporting Arguments</label><textarea id="nfMain" rows="3">${esc(n.mainIdea || n.arguments || '')}</textarea></div>
        <div class="field full"><label>Example Sentences</label><textarea id="nfEx" rows="2">${esc(n.example || '')}</textarea></div>
        <div class="field full"><label>Personal Notes</label><textarea id="nfNotes" rows="2">${esc(n.notes || '')}</textarea></div>
      `;
    }
    if (type === 'tips') {
      return `
        <div class="field"><label>Question Type</label><input id="nfSubType" value="${esc(n.questionType || '')}" placeholder="VD: True/False/Not Given, Map Labelling..."></div>
        <div class="field"><label>Strategy / Mẹo chính *</label><input id="nfMain" value="${esc(n.strategy || '')}" placeholder="Tóm tắt chiến thuật làm bài..."></div>
        <div class="field full"><label>Steps (Các bước làm bài)</label><textarea id="nfExp" rows="2">${esc(n.steps || '')}</textarea></div>
        <div class="field full"><label>Example</label><textarea id="nfEx" rows="2">${esc(n.example || '')}</textarea></div>
        <div class="field full"><label>Teacher's Notes</label><textarea id="nfNotes" rows="2">${esc(n.teacherNotes || '')}</textarea></div>
      `;
    }
    // grammar
    return `
      <div class="field full"><label>Grammar Structure *</label><input id="nfMain" value="${esc(n.structure || '')}" placeholder="VD: Inversion with 'Not only... but also...'"></div>
      <div class="field full"><label>Usage (Cách sử dụng)</label><textarea id="nfExp" rows="2">${esc(n.usage || '')}</textarea></div>
      <div class="field full"><label>Examples</label><textarea id="nfEx" rows="2">${esc(n.example || '')}</textarea></div>
      <div class="field full"><label>Personal Notes / Common Mistakes</label><textarea id="nfNotes" rows="2">${esc(n.notes || '')}</textarea></div>
    `;
  }

  function openQuickAddModal(defaultType = 'ideas', editNote = null) {
    if (document.body.classList.contains('swm-readonly')) {
      SWM.toast('👁️ Chế độ chỉ xem (Public) — chỉ Quản trị viên mới có quyền thêm hoặc sửa dữ liệu.', 'err');
      return;
    }
    let curType = editNote ? editNote.type : defaultType;
    if (curType === 'dictation') {
      if (window.SWMDictation) SWMDictation.openNew();
      return;
    }

    const drawModal = () => {
      const vocabOptions = (typeof items !== 'undefined' ? items.filter(x => x.kind !== 'Mẫu câu').slice(0, 120) : []);
      nbDlg.innerHTML = `
        <div class="d-head">
          <h3>${editNote ? '✎ Sửa ghi chú' : '⚡ Quick Add Note'}</h3>
          <button type="button" class="icon" id="nbX">✕</button>
        </div>
        ${!editNote ? `
          <div class="chips" style="margin:6px 0 10px">
            ${NOTE_TYPES.map(t => `<button type="button" class="${t.k === curType ? '' : 'secondary'}" style="padding:5px 11px;font-size:12px" data-nb-pick="${t.k}">${t.emo} ${t.label}</button>`).join('')}
          </div>
        ` : ''}
        <div class="grid2">
          ${fieldsHtmlForType(curType, editNote || {})}
          <div class="field"><label>IELTS Skill</label>
            <select id="nfSkill">${IELTS_SKILLS.map(s => `<option value="${esc(s)}" ${(editNote?.skill || (curType === 'writing' ? 'IELTS Writing Task 2' : curType === 'speaking' ? 'IELTS Speaking Part 2' : 'General English')) === s ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select>
          </div>
          <div class="field"><label>Topics (phân cách bằng dấu phẩy)</label><input id="nfTopic" value="${esc(editNote ? (editNote.topics || []).join(', ') : (activeTopicHub || ''))}" placeholder="VD: Environment, Education"></div>
          <div class="field"><label>Tags (nhiều tag)</label><input id="nfTags" value="${esc(editNote ? (editNote.tags || []).join(', ') : '')}" placeholder="VD: band7, cue-card, teacher"></div>
          <div class="field"><label>Source (Nguồn học)</label><input id="nfSource" value="${esc(editNote?.source || '')}" placeholder="VD: Lớp IELTS, Cambridge 18, TED..."></div>
          ${curType !== 'vocabulary' && curType !== 'sentence' && vocabOptions.length ? `
            <div class="field full"><label>Liên kết với từ vựng đã lưu (tùy chọn)</label>
              <input id="nfLinkWord" list="nbVocabList" placeholder="Gõ từ vựng có sẵn trong Kho để liên kết..." value="${esc(editNote?.linkedWordText || '')}">
              <datalist id="nbVocabList">${vocabOptions.map(w => `<option value="${esc(w.phrase)}">`).join('')}</datalist>
            </div>
          ` : ''}
        </div>
        <div class="formactions">
          <button type="button" class="secondary" id="nbCancel">Hủy</button>
          <button type="button" id="nbSave">💾 Lưu ghi chú</button>
        </div>
      `;
      if (!nbDlg.open) nbDlg.showModal();
      document.getElementById('nbX').onclick = document.getElementById('nbCancel').onclick = () => nbDlg.close();
      nbDlg.querySelectorAll('[data-nb-pick]').forEach(b => {
        b.onclick = () => {
          if (b.dataset.nbPick === 'dictation') { nbDlg.close(); if (window.SWMDictation) SWMDictation.openNew(); return; }
          curType = b.dataset.nbPick;
          drawModal();
        };
      });
      document.getElementById('nbSave').onclick = () => saveNoteFromModal(curType, editNote);
    };
    drawModal();
  }

  function saveNoteFromModal(type, editNote) {
    const g = id => (document.getElementById(id)?.value || '').trim();
    const skill = g('nfSkill') || 'General English';
    const topics = splitCsvList(g('nfTopic'));
    const tags = splitCsvList(g('nfTags'));
    const source = g('nfSource') || 'IELTS Notebook';
    const nowIso = new Date().toISOString();

    if (type === 'vocabulary' || type === 'collocation' || type === 'sentence') {
      const phrase = g('nfMain');
      if (!phrase) return SWM.toast('Hãy nhập nội dung chính trước khi lưu.', 'err');
      const tagStr = [...tags, ...(type === 'collocation' ? ['Collocation'] : [])].map(t => '#' + t.replace(/^#/, '')).join(' ');
      const notesJoined = [g('nfNotes'), tagStr].filter(Boolean).join(' ');
      const existing = items.find(x => norm(x.phrase) === norm(phrase) && x.lang === 'en');
      if (existing) {
        if (g('nfMean') && !existing.meaning) existing.meaning = g('nfMean');
        if (g('nfEx')) existing.example = existing.example ? existing.example + '\n' + g('nfEx') : g('nfEx');
        if (notesJoined) existing.notes = notesJoined;
        if (topics[0]) existing.topic = topics[0];
        existing.updatedAt = nowIso;
        persist(); send(existing);
        SWM.toast('Mục đã tồn tại — đã cập nhật ghi chú vào Vocabulary ♡', 'ok');
      } else {
        const entry = {
          id: makeId(),
          lang: detect(phrase) || 'en',
          kind: type === 'sentence' ? 'Mẫu câu' : 'Từ / cụm từ',
          vtype: type === 'collocation' ? 'colloc' : undefined,
          phrase,
          pronunciation: g('nfPron'),
          meaning: g('nfMean'),
          example: g('nfEx'),
          idioms: g('nfCol'),
          writing: g('nfGram'),
          context: type === 'sentence' ? g('nfNotes') : '',
          notes: notesJoined,
          topic: topics[0] || '',
          source,
          status: g('nfMean') ? 'done' : 'pending',
          createdAt: nowIso,
          updatedAt: nowIso
        };
        items.unshift(entry);
        persist(); send(entry);
        SWM.toast(`Đã lưu ${TYPE_MAP[type]?.label || 'Note'} vào Vocabulary ♡`, 'ok');
      }
      nbDlg.close();
      render();
      return;
    }

    // Structured Knowledge Base Notes (Speaking / Writing / Grammar / Paraphrase / Mistakes / Tips / General)
    const mainVal = g('nfMain') || g('nfQ');
    if (!mainVal) return SWM.toast('Hãy nhập nội dung chính trước khi lưu.', 'err');
    const linkPhrase = g('nfLinkWord');
    const linkedWord = linkPhrase ? items.find(x => norm(x.phrase) === norm(linkPhrase)) : null;

    const list = SWM.getNotes();
    // Duplicate check for structured notes
    if (!editNote) {
      const dup = list.find(x => x.type === type && norm(x.title || x.mainIdea || '') === norm(mainVal));
      if (dup) {
        dup.explanation = g('nfExp') || dup.explanation;
        dup.example = g('nfEx') || dup.example;
        dup.notes = g('nfNotes') || dup.notes;
        dup.updatedAt = nowIso;
        SWM.saveNotes(list);
        nbDlg.close();
        SWM.toast('Ghi chú đã tồn tại — đã cập nhật nội dung mới ♡', 'ok');
        render();
        return;
      }
    }
    const rec = {
      id: editNote ? editNote.id : ('nb-' + Date.now()),
      type,
      title: type === 'paraphrase' ? `${g('nfMain')} ↔ ${g('nfCol')}` : (g('nfQ') || g('nfMain').slice(0, 90)),
      skill,
      topics,
      tags,
      source,
      question: g('nfQ'),
      questionType: g('nfSubType'),
      mainIdea: g('nfMain'),
      strategy: type === 'tips' ? g('nfMain') : '',
      structure: type === 'grammar' ? g('nfMain') : '',
      explanation: g('nfExp'),
      steps: type === 'tips' ? g('nfExp') : '',
      usage: type === 'grammar' ? g('nfExp') : '',
      example: g('nfEx'),
      vocab: g('nfVoc') || g('nfCol'),
      teacherNotes: type === 'tips' ? g('nfNotes') : '',
      notes: type !== 'tips' ? g('nfNotes') : '',
      linkedWordIds: linkedWord ? [linkedWord.id] : (editNote?.linkedWordIds || []),
      linkedWordText: linkPhrase,
      favorite: editNote ? !!editNote.favorite : false,
      learned: editNote ? !!editNote.learned : false,
      createdAt: editNote ? editNote.createdAt : nowIso,
      updatedAt: nowIso
    };
    if (editNote) {
      const idx = list.findIndex(x => x.id === editNote.id);
      if (idx >= 0) list[idx] = rec;
    } else list.unshift(rec);
    SWM.saveNotes(list);
    nbDlg.close();
    SWM.toast(`Đã lưu ${TYPE_MAP[type]?.label || 'Note'} vào IELTS Notebook ♡`, 'ok');
    render();
  }

  // ===== Render Notebook View & Topic Hub =====
  function renderNoteCard(u) {
    const t = TYPE_MAP[u.type] || NOTE_TYPES[0];
    const linkedWords = (u.linkedWordIds || []).map(id => items.find(x => x.id === id)).filter(Boolean);
    return `
      <div class="item-card">
        <div class="body">
          <p>
            <span class="pill">${t.emo} ${t.label}</span>
            <span class="pill sentence">${esc(u.skill)}</span>
            ${u.learned ? '<span class="pill sentence">✓ Learned</span>' : ''}
            ${u.favorite ? '<span class="pill pending">⭐ Favorite</span>' : ''}
          </p>
          <p style="margin-top:6px"><strong class="${u.origin === 'items' ? 'lnk' : ''}" ${u.origin === 'items' ? `data-open="${esc(u.id)}"` : ''}>${esc(u.title)}</strong></p>
          ${u.body ? `<p class="small pre">${esc(u.body.slice(0, 320))}${u.body.length > 320 ? '…' : ''}</p>` : ''}
          <div class="chips" style="margin-top:6px">
            ${(u.topics || []).map(tp => `<button type="button" class="chip" data-nb-tophub="${esc(tp)}" style="cursor:pointer;padding:2px 9px;font-size:11.5px">🗂 ${esc(tp)}</button>`).join('')}
            ${(u.tags || []).map(tg => `<span class="chip" style="padding:2px 8px;font-size:11px">#${esc(tg)}</span>`).join('')}
            ${linkedWords.map(w => `<span class="chip syn lnk" data-open="${esc(w.id)}" style="padding:2px 8px;font-size:11px">🔗 ${esc(w.phrase)}</span>`).join('')}
          </div>
          <div class="small" style="margin-top:6px">${u.source ? '📌 ' + esc(u.source) + ' · ' : ''}${u.createdAt ? u.createdAt.slice(0, 10) : ''}</div>
          <div class="row" style="margin-top:8px">
            ${u.origin === 'swmNotes' ? `
              <button type="button" class="icon" data-nb-act="fav:${esc(u.id)}" title="Yêu thích">${u.favorite ? '⭐' : '☆'}</button>
              <button type="button" class="soft" data-nb-act="learned:${esc(u.id)}">${u.learned ? '✓ Đã thuộc' : 'Đánh dấu đã học'}</button>
              <button type="button" class="secondary" data-nb-act="edit:${esc(u.id)}">✎ Sửa</button>
              <button type="button" class="danger" data-nb-act="del:${esc(u.id)}">Xóa</button>
            ` : u.origin === 'items' ? `
              <button type="button" class="secondary" data-open="${esc(u.id)}">Xem chi tiết</button>
              <button type="button" class="soft" data-edit="${esc(u.id)}">✎ Sửa</button>
            ` : `
              <button type="button" class="soft" onclick="SWMDictation&&SWMDictation.openLesson('${esc(u.id)}')">▶ Mở Dictation</button>
            `}
          </div>
        </div>
      </div>
    `;
  }

  function renderNotebook() {
    const el = document.getElementById('notebookView');
    if (!el) return;
    const all = allUnifiedNotes();
    const allTopics = [...new Set(all.flatMap(u => u.topics || []).filter(Boolean))].sort();
    const allTags = [...new Set(all.flatMap(u => u.tags || []).filter(Boolean))].sort();

    let content = '';
    if (nbTab === 'topics') {
      if (activeTopicHub) {
        const inTopic = all.filter(u => (u.topics || []).some(t => t.toLowerCase() === activeTopicHub.toLowerCase()));
        const grouped = NOTE_TYPES.map(t => ({ ...t, list: inTopic.filter(u => u.type === t.k) })).filter(g => g.list.length);
        content = `
          <div class="panel">
            <div class="panel-head">
              <h3>🗂 Chủ đề: ${esc(activeTopicHub)} (${inTopic.length} ghi chú)</h3>
              <div class="row">
                <button type="button" class="soft" id="nbAddInTopic">＋ Thêm note vào chủ đề này</button>
                <button type="button" class="secondary" id="nbBackTopics">← Tất cả chủ đề</button>
              </div>
            </div>
            ${grouped.length ? grouped.map(g => `
              <div style="margin-top:14px">
                <h4 style="margin:0 0 6px;color:var(--accent)">${g.emo} ${g.label} (${g.list.length})</h4>
                ${g.list.map(renderNoteCard).join('')}
              </div>
            `).join('') : '<div class="empty">Chưa có ghi chú nào thuộc chủ đề này.</div>'}
          </div>
        `;
      } else {
        content = `
          <div class="panel">
            <div class="panel-head">
              <h3>🗂 Kho kiến thức theo Chủ đề (Topic Hub)</h3>
              <button type="button" id="nbNewBtn">＋ Quick Add Note</button>
            </div>
            <p class="small">Mở một chủ đề (VD: Environment, Education, Technology…) để xem toàn bộ Vocabulary, Sentences, Ideas, Writing, Speaking và IELTS Tips liên quan tại một nơi.</p>
            <div class="swm-grid3" style="margin-top:12px">
              ${allTopics.length ? allTopics.map(tp => {
                const sub = all.filter(u => (u.topics || []).includes(tp));
                return `<button type="button" class="panel" data-nb-tophub="${esc(tp)}" style="margin:0;text-align:left;cursor:pointer;display:block;width:100%;box-shadow:var(--shadow-card);border:1px solid var(--swm-border);background:var(--swm-card);color:var(--swm-ink)">
                  <div style="font-weight:800;font-size:15px;color:var(--accent)">🗂 ${esc(tp)}</div>
                  <div class="small" style="margin-top:4px">${sub.length} ghi chú liên quan →</div>
                </button>`;
              }).join('') : '<div class="empty">Chưa có chủ đề nào. Hãy thêm Topic khi tạo ghi chú mới nhé ♡</div>'}
            </div>
          </div>
        `;
      }
    } else {
      const filtered = all.filter(u =>
        (!fQuery || [u.title, u.body, u.source, ...(u.topics || []), ...(u.tags || [])].some(s => String(s || '').toLowerCase().includes(fQuery.toLowerCase()))) &&
        (!fType || u.type === fType) &&
        (!fSkill || u.skill === fSkill) &&
        (!fTopic || (u.topics || []).includes(fTopic)) &&
        (!fTag || (u.tags || []).includes(fTag)) &&
        (!fDate || (u.createdAt || '').startsWith(fDate)) &&
        (!fSource || (u.source || '').toLowerCase().includes(fSource.toLowerCase())) &&
        (!fOnly || (fOnly === 'fav' ? u.favorite : u.learned))
      );

      content = `
        <div class="panel">
          <div class="toolbar">
            <input id="nbQ" value="${esc(fQuery)}" placeholder="🔍 Tìm từ khóa, ý tưởng, câu mẫu, nguồn...">
            <select id="nbFType">
              <option value="">Mọi loại note</option>
              ${NOTE_TYPES.map(t => `<option value="${t.k}" ${fType === t.k ? 'selected' : ''}>${t.emo} ${t.label}</option>`).join('')}
            </select>
            <select id="nbFSkill">
              <option value="">Mọi kỹ năng IELTS</option>
              ${IELTS_SKILLS.map(s => `<option value="${esc(s)}" ${fSkill === s ? 'selected' : ''}>${esc(s)}</option>`).join('')}
            </select>
            <select id="nbFTopic">
              <option value="">Mọi chủ đề</option>
              ${allTopics.map(tp => `<option value="${esc(tp)}" ${fTopic === tp ? 'selected' : ''}>${esc(tp)}</option>`).join('')}
            </select>
            <select id="nbFTag">
              <option value="">Mọi tag</option>
              ${allTags.map(tg => `<option value="${esc(tg)}" ${fTag === tg ? 'selected' : ''}>#${esc(tg)}</option>`).join('')}
            </select>
            <select id="nbFOnly">
              <option value="">Tất cả trạng thái</option>
              <option value="fav" ${fOnly === 'fav' ? 'selected' : ''}>⭐ Favorites</option>
              <option value="learned" ${fOnly === 'learned' ? 'selected' : ''}>✓ Learned</option>
            </select>
            <input id="nbFDate" type="date" value="${esc(fDate)}" style="width:auto" title="Lọc theo ngày tạo">
          </div>
          <div class="small" style="margin-bottom:8px">Hiển thị <b>${filtered.length}</b> / ${all.length} ghi chú tổng hợp (Vocabulary, Sentence, Ideas, Writing, Speaking, Tips, Grammar, Dictation).</div>
          ${filtered.length ? filtered.slice(0, 60).map(renderNoteCard).join('') : '<div class="empty">Không tìm thấy ghi chú phù hợp. Bấm “＋ Quick Add Note” để lưu kiến thức mới nhé ♡</div>'}
        </div>
      `;
    }

    el.innerHTML = `
      <div class="panel">
        <div class="panel-head">
          <h3>📓 Personal IELTS Learning Notebook</h3>
          <div class="row">
            <div class="seg" style="width:auto">
              <button type="button" class="${nbTab === 'all' ? 'on' : ''}" data-nbtab="all" style="min-width:0">📓 Tất cả Notes</button>
              <button type="button" class="${nbTab === 'topics' ? 'on' : ''}" data-nbtab="topics" style="min-width:0">🗂 Topic Hub</button>
            </div>
            <button type="button" id="nbQuickTop">＋ Quick Add Note</button>
          </div>
        </div>
        <div class="chips">
          ${NOTE_TYPES.map(t => {
            const cnt = all.filter(u => u.type === t.k).length;
            return `<button type="button" class="chip" data-nb-quicktype="${t.k}" style="cursor:pointer">${t.emo} ${t.label} <b>${cnt}</b></button>`;
          }).join('')}
        </div>
      </div>
      ${content}
    `;
  }

  document.addEventListener('click', e => {
    const tb = e.target.closest('[data-nbtab]');
    if (tb) { nbTab = tb.dataset.nbtab; activeTopicHub = ''; renderNotebook(); return; }
    if (e.target.id === 'nbQuickTop' || e.target.id === 'nbNewBtn' || e.target.id === 'nbAddInTopic') {
      openQuickAddModal('ideas'); return;
    }
    if (e.target.id === 'nbBackTopics') { activeTopicHub = ''; renderNotebook(); return; }
    const th = e.target.closest('[data-nb-tophub]');
    if (th) { nbTab = 'topics'; activeTopicHub = th.dataset.nbTophub; if (view !== 'notebook') setView('notebook'); else renderNotebook(); return; }
    const qt = e.target.closest('[data-nb-quicktype]');
    if (qt) { fType = fType === qt.dataset.nbQuicktype ? '' : qt.dataset.nbQuicktype; nbTab = 'all'; renderNotebook(); return; }

    const act = e.target.closest('[data-nb-act]');
    if (act) {
      const [cmd, id] = act.dataset.nbAct.split(':');
      const list = SWM.getNotes();
      const n = list.find(x => x.id === id);
      if (!n) return;
      if (cmd === 'fav') { n.favorite = !n.favorite; SWM.saveNotes(list); renderNotebook(); }
      else if (cmd === 'learned') { n.learned = !n.learned; SWM.saveNotes(list); renderNotebook(); }
      else if (cmd === 'edit') { openQuickAddModal(n.type, n); }
      else if (cmd === 'del' && confirm('Xóa ghi chú này?')) { SWM.saveNotes(list.filter(x => x.id !== id)); SWM.toast('Đã xóa ghi chú.'); renderNotebook(); }
    }
  });

  document.addEventListener('input', e => {
    if (e.target.id === 'nbQ') {
      fQuery = e.target.value;
      renderNotebook();
      const inp = document.getElementById('nbQ');
      if (inp) { inp.focus(); inp.setSelectionRange(fQuery.length, fQuery.length); }
    }
  });
  document.addEventListener('change', e => {
    if (e.target.id === 'nbFType') { fType = e.target.value; renderNotebook(); }
    if (e.target.id === 'nbFSkill') { fSkill = e.target.value; renderNotebook(); }
    if (e.target.id === 'nbFTopic') { fTopic = e.target.value; renderNotebook(); }
    if (e.target.id === 'nbFTag') { fTag = e.target.value; renderNotebook(); }
    if (e.target.id === 'nbFOnly') { fOnly = e.target.value; renderNotebook(); }
    if (e.target.id === 'nbFDate') { fDate = e.target.value; renderNotebook(); }
  });

  SWM.registerView('notebook', renderNotebook);
  window.SWMNotebook = {
    openQuickAdd: openQuickAddModal,
    openTopic: tp => { nbTab = 'topics'; activeTopicHub = tp; setView('notebook'); },
    openFilterType: t => { fType = t; nbTab = 'all'; setView('notebook'); }
  };
})();
