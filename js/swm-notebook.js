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

  const paraFcDlg = document.createElement('dialog');
  paraFcDlg.id = 'swmParaFcDlg';
  paraFcDlg.className = 'swm-para-fc-dlg';
  document.body.appendChild(paraFcDlg);

  function speakParaText(txt) {
    const clean = String(txt || '').trim();
    if (!clean) return;
    if (window.SWMTTS && typeof SWMTTS.speak === 'function') { SWMTTS.speak(clean); return; }
    if (typeof speak === 'function') { speak(clean); return; }
    if (window.speechSynthesis) {
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(clean);
        u.lang = 'en-US';
        window.speechSynthesis.speak(u);
      } catch {}
    }
  }

  function splitTermList(s) {
    return String(s || '').split(/[=;,/·]+/).map(x => x.trim()).filter(Boolean);
  }

  function extractParaFields(n) {
    const rawMain = String(n.mainIdea || '').trim();
    const rawExp = String(n.explanation || '').trim();
    const isExam = n.paraGroup === 'exam' || !!n.questionPhrase || /Trong đề\s*:/i.test(rawMain);

    let questionPhrase = (n.questionPhrase || '').trim();
    let passagePhrase = (n.passagePhrase || '').trim();
    let synonyms = (n.synonyms || n.vocab || '').trim();
    let meaningVi = (n.meaningVi || '').trim();
    let trapType = (n.trapType || '').trim();
    let nuance = (n.nuance || '').trim();

    if (isExam && !questionPhrase && /Trong đề\s*:/i.test(rawMain)) {
      const mQ = rawMain.match(/Trong đề\s*:\s*([\s\S]*?)(?=Trong bài\s*:|Cách nói khác\s*:|$)/i);
      const mP = rawMain.match(/Trong bài\s*:\s*([\s\S]*?)(?=Cách nói khác\s*:|$)/i);
      const mA = rawMain.match(/Cách nói khác\s*:\s*([\s\S]*?)$/i);
      if (mQ) questionPhrase = mQ[1].trim();
      if (mP) passagePhrase = mP[1].trim();
      if (mA && !synonyms) {
        const alt = mA[1].trim();
        if (alt && alt !== '—' && alt !== '-') synonyms = alt;
      }
    }

    if (isExam && rawExp && (!meaningVi || !trapType)) {
      const mE = rawExp.match(/Nghĩa chung\s*:\s*([^\n(]+?)(?:\s*\((.+)\))?$/i);
      if (mE) {
        if (!meaningVi && mE[1].trim() !== '—') meaningVi = mE[1].trim();
        if (!trapType && mE[2]) trapType = mE[2].trim();
      }
    }

    const baseWord = isExam
      ? (questionPhrase || (n.baseWord || '').trim() || (n.title ? String(n.title).split(/[=↔]/)[0].trim() : ''))
      : ((n.baseWord || rawMain || '').trim() || (n.title ? String(n.title).split(/[=↔]/)[0].trim() : ''));
    const antonyms = (n.antonyms || '').trim();
    const meaningZh = (n.meaningZh || '').trim();

    if (!nuance && rawExp && !isExam) {
      if (!meaningZh && !meaningVi) nuance = rawExp;
      else if (!rawExp.includes(meaningZh) && !rawExp.includes(meaningVi)) nuance = rawExp;
    }

    return {
      paraGroup: isExam ? 'exam' : 'vocab',
      paraNum: Number(n.paraNum) || 0,
      baseWord,
      questionPhrase: questionPhrase || baseWord,
      passagePhrase,
      trapType: trapType || (isExam ? '🔁 Paraphrase đề thi' : ''),
      synonyms,
      antonyms,
      meaningZh,
      meaningVi,
      nuance,
      example: (n.example || '').trim()
    };
  }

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
        body: [n.questionPhrase, n.passagePhrase, n.trapType, n.baseWord, n.synonyms, n.antonyms, n.meaningZh, n.meaningVi, n.nuance, n.mainIdea, n.explanation, n.arguments, n.strategy, n.steps, n.usage, n.example, n.teacherNotes, n.notes].filter(Boolean).join('\n'),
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

    // 2. Existing Vocabulary & Sentence Notes (English only — Chinese lives in Chinese HSK Center!)
    if (typeof items !== 'undefined' && Array.isArray(items)) {
      items.forEach(x => {
        if (x.lang === 'zh') return;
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
      const pf = extractParaFields(n);
      const isExam = pf.paraGroup === 'exam';
      const trapPresets = [
        '➖ Phủ định ↔ khẳng định',
        '🧬 Đổi từ loại (word form)',
        '📦 Cụm ↔ từ đơn',
        '🔁 Cụm ↔ cụm',
        '🔄 Chủ động ↔ bị động',
        '📊 Số liệu / lượng từ',
        '⚡ Đồng nghĩa nâng cao',
        '⚠️ Bẫy từ gây nhiễu (Distractor)'
      ];
      return `
        <div class="field full">
          <label>Phân loại Paraphrase</label>
          <select id="nfParaGroup">
            <option value="vocab" ${!isExam ? 'selected' : ''}>📚 Đồng nghĩa & Trái nghĩa (Học thuộc cho Writing / Listening / Reading)</option>
            <option value="exam" ${isExam ? 'selected' : ''}>🎯 Bẫy đề Reading & Listening (Trong đề → Trong bài + Cách áp dụng)</option>
          </select>
        </div>
        ${isExam ? `
          <div class="field"><label>📌 Cụm từ trong đề (Question) *</label><input id="nfMain" value="${esc(pf.questionPhrase)}" placeholder="VD: have less money"></div>
          <div class="field"><label>📖 Cụm từ trong bài (Passage / Audio) *</label><input id="nfPassage" value="${esc(pf.passagePhrase)}" placeholder="VD: don't have so much money"></div>
          <div class="field"><label>🎯 Kiểu bẫy / Kỹ thuật paraphrase</label>
            <input id="nfTrapType" list="swmTrapPresets" value="${esc(pf.trapType)}" placeholder="VD: ➖ Phủ định ↔ khẳng định">
            <datalist id="swmTrapPresets">${trapPresets.map(p => `<option value="${esc(p)}">`).join('')}</datalist>
          </div>
          <div class="field"><label>🇻🇳 Nghĩa chung (tiếng Việt)</label><input id="nfVi" value="${esc(pf.meaningVi)}" placeholder="VD: ít tiền hơn"></div>
          <div class="field full"><label>✨ Cách nói khác (Áp dụng Writing & Speaking — cách nhau bởi ;)</label><input id="nfCol" value="${esc(pf.synonyms)}" placeholder="VD: be less wealthy; have a lower income"></div>
          <div class="field full"><label>⚠️ Lưu ý bẫy đề (Cách đề đánh lừa / Mẹo nhận diện)</label><textarea id="nfExp" rows="2" placeholder="VD: Đề dùng 'less', bài đọc đảo thành phủ định 'don't have so much' để tránh lặp từ khóa...">${esc(pf.nuance)}</textarea></div>
          <div class="field full"><label>💬 Cấu trúc áp dụng / Câu mẫu</label><textarea id="nfEx" rows="2" placeholder="VD: S + don't have as much money as + N">${esc(pf.example)}</textarea></div>
        ` : `
          <div class="field"><label>Từ gốc (Base Word) *</label><input id="nfMain" value="${esc(pf.baseWord)}" placeholder="VD: important, decrease, decline"></div>
          <div class="field"><label>Từ đồng nghĩa (Synonyms — cách nhau bởi dấu ;) *</label><input id="nfCol" value="${esc(pf.synonyms)}" placeholder="VD: crucial; vital; essential; significant"></div>
          <div class="field full"><label>Từ trái nghĩa (Antonyms — dùng cho Flashcard trái nghĩa)</label><input id="nfAnt" value="${esc(pf.antonyms)}" placeholder="VD: trivial; minor; unimportant"></div>
          <div class="field"><label>🇨🇳 Nghĩa tiếng Trung (tùy chọn)</label><input id="nfZh" value="${esc(pf.meaningZh)}" placeholder="VD: 重要的"></div>
          <div class="field"><label>🇻🇳 Nghĩa tiếng Việt (tùy chọn)</label><input id="nfVi" value="${esc(pf.meaningVi)}" placeholder="VD: quan trọng"></div>
          <div class="field full"><label>⚠️ Lưu ý sắc thái / Nghĩa khác (Nuance)</label><textarea id="nfExp" rows="2" placeholder="VD: decline còn có nghĩa là 'suy thoái' (#80) và 'từ chối lịch sự' (#95) tùy ngữ cảnh...">${esc(pf.nuance)}</textarea></div>
          <div class="field full"><label>Câu ví dụ minh họa (tùy chọn)</label><textarea id="nfEx" rows="2" placeholder="VD: It is vital to reduce carbon emissions.">${esc(pf.example)}</textarea></div>
        `}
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
    if (window.SWMFirebase && SWMFirebase.canContribute && !SWMFirebase.canContribute()) {
      SWMFirebase.requireLoginForContribute();
      return;
    }
    let curType = editNote ? editNote.type : defaultType;
    if (curType === 'dictation') {
      if (window.SWMDictation) SWMDictation.openNew();
      return;
    }

    const drawModal = () => {
      const isRealEdit = !!(editNote && editNote.id);
      const vocabOptions = (typeof items !== 'undefined' ? items.filter(x => x.kind !== 'Mẫu câu').slice(0, 120) : []);
      nbDlg.innerHTML = `
        <div class="d-head">
          <h3>${isRealEdit ? '✎ Sửa ghi chú' : '⚡ Quick Add Note'}</h3>
          <button type="button" class="icon" id="nbX">✕</button>
        </div>
        ${!isRealEdit ? `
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
      const pgSel = document.getElementById('nfParaGroup');
      if (pgSel) {
        pgSel.onchange = () => {
          const draft = Object.assign({}, editNote || {}, {
            paraGroup: pgSel.value,
            baseWord: (document.getElementById('nfMain')?.value || '').trim(),
            questionPhrase: (document.getElementById('nfMain')?.value || '').trim(),
            passagePhrase: (document.getElementById('nfPassage')?.value || '').trim(),
            synonyms: (document.getElementById('nfCol')?.value || '').trim(),
            antonyms: (document.getElementById('nfAnt')?.value || '').trim(),
            meaningZh: (document.getElementById('nfZh')?.value || '').trim(),
            meaningVi: (document.getElementById('nfVi')?.value || '').trim(),
            nuance: (document.getElementById('nfExp')?.value || '').trim(),
            example: (document.getElementById('nfEx')?.value || '').trim()
          });
          editNote = editNote ? Object.assign(editNote, draft) : draft;
          drawModal();
        };
      }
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
    const isPara = type === 'paraphrase';
    const paraGroup = isPara ? (g('nfParaGroup') || 'vocab') : '';
    const isExamPara = isPara && paraGroup === 'exam';
    const paraBase = isPara ? g('nfMain') : '';
    const paraPassage = isExamPara ? g('nfPassage') : '';
    const paraTrapType = isExamPara ? (g('nfTrapType') || '🔁 Cụm ↔ cụm') : '';
    const paraSyn = isPara ? g('nfCol') : '';
    const paraAnt = isPara ? g('nfAnt') : '';
    const paraZh = isPara ? g('nfZh') : '';
    const paraVi = isPara ? g('nfVi') : '';
    const paraNuance = isPara ? g('nfExp') : '';
    const paraExpCompat = isPara
      ? (isExamPara
          ? `Nghĩa chung: ${paraVi || '—'} (${paraTrapType})`
          : [paraZh ? `🇨🇳 ${paraZh}` : '', paraVi ? `🇻🇳 ${paraVi}` : '', paraNuance ? `⚠️ ${paraNuance}` : ''].filter(Boolean).join(' · '))
      : g('nfExp');

    const isEditingReal = !!(editNote && editNote.id);
    const rec = {
      id: isEditingReal ? editNote.id : ('nb-' + Date.now()),
      type,
      title: isExamPara
        ? (paraPassage ? `${paraBase} ↔ ${paraPassage}` : paraBase)
        : (isPara ? (paraSyn ? `${paraBase} = ${paraSyn}` : paraBase) : (g('nfQ') || g('nfMain').slice(0, 90))),
      skill,
      topics,
      tags,
      source,
      question: g('nfQ'),
      questionType: g('nfSubType'),
      mainIdea: isExamPara
        ? `Trong đề: ${paraBase}\nTrong bài: ${paraPassage || '—'}\nCách nói khác: ${paraSyn || '—'}`
        : g('nfMain'),
      strategy: type === 'tips' ? g('nfMain') : '',
      structure: type === 'grammar' ? g('nfMain') : '',
      explanation: paraExpCompat,
      steps: type === 'tips' ? g('nfExp') : '',
      usage: type === 'grammar' ? g('nfExp') : '',
      example: g('nfEx'),
      vocab: g('nfVoc') || g('nfCol'),
      teacherNotes: type === 'tips' ? g('nfNotes') : '',
      notes: type !== 'tips' ? g('nfNotes') : '',
      ...(isPara ? {
        paraGroup,
        paraNum: isEditingReal && editNote.paraNum ? editNote.paraNum : undefined,
        baseWord: paraBase,
        questionPhrase: isExamPara ? paraBase : undefined,
        passagePhrase: isExamPara ? paraPassage : undefined,
        trapType: isExamPara ? paraTrapType : undefined,
        synonyms: paraSyn,
        antonyms: paraAnt,
        meaningZh: paraZh,
        meaningVi: paraVi,
        nuance: paraNuance
      } : {}),
      linkedWordIds: linkedWord ? [linkedWord.id] : (editNote?.linkedWordIds || []),
      linkedWordText: linkPhrase,
      favorite: isEditingReal ? !!editNote.favorite : false,
      learned: isEditingReal ? !!editNote.learned : false,
      createdAt: isEditingReal ? editNote.createdAt : nowIso,
      updatedAt: nowIso
    };
    if (isEditingReal) {
      const idx = list.findIndex(x => x.id === editNote.id);
      if (idx >= 0) list[idx] = rec;
    } else list.unshift(rec);
    SWM.saveNotes(list);
    if (isPara && paraZh && window.SWM_PARAPHRASES_100 && typeof SWM_PARAPHRASES_100.syncChineseFromParaphrase === 'function') {
      if (SWM_PARAPHRASES_100.syncChineseFromParaphrase(rec) && typeof persist === 'function') persist();
    }
    nbDlg.close();
    SWM.toast(`Đã lưu ${TYPE_MAP[type]?.label || 'Note'} vào IELTS Notebook ♡`, 'ok');
    render();
  }

  // ===== Render Notebook View & Topic Hub =====
  function renderNoteCard(u) {
    const t = TYPE_MAP[u.type] || NOTE_TYPES[0];
    const linkedWords = (u.linkedWordIds || []).map(id => items.find(x => x.id === id)).filter(Boolean);
    const r = u.raw || {};
    const isIdeaCard = u.origin === 'swmNotes' && (u.type === 'writing' || u.type === 'speaking' || u.type === 'ideas');

    let cardBodyHtml = '';
    if (u.origin === 'items') {
      const ipa = (r.pronunciation || '').trim();
      const mean = (r.meaning || '').trim();
      const ex = (r.example || '').trim();
      cardBodyHtml = `
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:6px">
          <strong class="lnk" data-open="${esc(u.id)}" style="font-size:15.5px">${esc(u.title)}</strong>
          <button type="button" class="swm-para-spk" data-para-spk="${esc(u.title)}" title="Nghe phát âm ${esc(u.title)}">🔊</button>
          ${ipa ? `<span class="small" style="color:var(--accent);font-weight:600">${esc(ipa)}</span>` : ''}
        </div>
        ${mean ? `<div style="margin-top:4px;font-size:13.5px;color:var(--ink)">🇻🇳 ${esc(mean)}</div>` : ''}
        ${r.definition ? `<div class="small" style="margin-top:2px">🇬🇧 ${esc(r.definition)}</div>` : ''}
        ${ex ? `<div class="small" style="margin-top:3px;font-style:italic">💬 ${esc(ex)} <button type="button" class="swm-para-spk" data-para-spk="${esc(ex)}" title="Nghe câu ví dụ" style="width:20px;height:20px;font-size:10px;vertical-align:middle">🔊</button></div>` : ''}
      `;
    } else if (isIdeaCard) {
      const vocabChips = splitCsvList(r.vocab);
      const enIdea = (r.mainIdea || r.arguments || '').trim();
      const viExp = (r.explanation || '').trim();
      const breakdown = (r.ideaBreakdown || '').trim();
      const promptQ = (r.question && r.question !== u.title) ? r.question : '';
      const stripHl = s => String(s || '').replace(/\{\{(?:adv|dis|cause|sol)\|([^}]+)\}\}/g, '$1');
      const renderHl = s => esc(s || '')
        .replace(/\{\{adv\|([^}]+)\}\}/g, '<mark class="swm-ih swm-ih-adv" title="Lợi ích / Ưu điểm">$1</mark>')
        .replace(/\{\{dis\|([^}]+)\}\}/g, '<mark class="swm-ih swm-ih-dis" title="Bất lợi / Hậu quả">$1</mark>')
        .replace(/\{\{cause\|([^}]+)\}\}/g, '<mark class="swm-ih swm-ih-cause" title="Nguyên nhân / Lý do">$1</mark>')
        .replace(/\{\{sol\|([^}]+)\}\}/g, '<mark class="swm-ih swm-ih-sol" title="Giải pháp / Kết luận">$1</mark>')
        .replace(/\n/g, '<br>');
      const cleanSpeakEn = stripHl(enIdea);
      cardBodyHtml = `
        <p style="margin-top:6px"><strong style="font-size:15px">${esc(u.title)}</strong></p>
        ${promptQ ? `<div class="small" style="margin:4px 0 8px;color:var(--muted)">📋 <b>Đề thường gặp:</b> <i>${esc(promptQ)}</i></div>` : ''}
        ${enIdea ? `
          <div class="swm-smp-body-grid ${viExp ? 'has-vi' : ''}" style="margin-top:6px">
            <div class="swm-smp-en-box">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px">
                <span class="swm-smp-box-lbl" style="margin:0">🇬🇧 Ý TƯỞNG VIẾT / NÓI (TIẾNG ANH)</span>
                <button type="button" class="swm-para-spk" data-para-spk="${esc(cleanSpeakEn)}" title="Nghe mẫu tiếng Anh">🔊</button>
              </div>
              <div class="swm-smp-text">${renderHl(enIdea)}</div>
            </div>
            ${viExp ? `
              <div class="swm-smp-vi-box">
                <div class="swm-smp-box-lbl">🇻🇳 DỊCH NGHĨA TIẾNG VIỆT</div>
                <div class="swm-smp-text">${renderHl(viExp)}</div>
              </div>
            ` : ''}
          </div>
        ` : ''}
        ${breakdown ? `
          <div class="swm-idea-analysis">
            <div class="swm-idea-analysis-hd">🔍 Phân tích mạch ý tưởng:</div>
            <div class="pre">${esc(breakdown)}</div>
          </div>
        ` : ''}
        ${r.example ? `<div class="small" style="margin-top:6px">💡 ${esc(r.example)}</div>` : ''}
        ${vocabChips.length ? `
          <div class="swm-para-chips" style="margin-top:6px">
            ${vocabChips.map(v => `<button type="button" class="swm-para-chip syn" data-para-spk="${esc(v)}" title="Nghe phát âm">${esc(v)} 🔊</button>`).join('')}
          </div>
        ` : ''}
      `;
    } else {
      cardBodyHtml = `
        <p style="margin-top:6px"><strong>${esc(u.title)}</strong></p>
        ${u.body ? `<p class="small pre">${esc(u.body.slice(0, 320))}${u.body.length > 320 ? '…' : ''}</p>` : ''}
      `;
    }

    return `
      <div class="item-card">
        <div class="body">
          <p>
            <span class="pill">${t.emo} ${t.label}</span>
            <span class="pill sentence">${esc(u.skill)}</span>
            ${u.learned ? '<span class="pill sentence">✓ Learned</span>' : ''}
            ${u.favorite ? '<span class="pill pending">⭐ Favorite</span>' : ''}
          </p>
          ${cardBodyHtml}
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

  // ===== Paraphrase Table & Synonym / Antonym / Exam-Trap Flashcard System =====
  let paraSubTab = 'vocab'; // 'vocab' (Đồng nghĩa / Writing) | 'exam' (Bẫy đề Reading & Listening)
  let lastVocabParaphrases = [];
  let lastExamParaphrases = [];

  function sortParaphrases(list) {
    return list.slice().sort((a, b) => {
      const na = Number(a.raw?.paraNum) || 0;
      const nb = Number(b.raw?.paraNum) || 0;
      if (na === 0 && nb > 0) return -1; // User-added paraphrases on top
      if (nb === 0 && na > 0) return 1;
      if (na !== nb) return na - nb;
      return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
    });
  }

  function renderParaphraseTable(filtered) {
    const vocabList = sortParaphrases(filtered.filter(u => extractParaFields(u.raw || {}).paraGroup !== 'exam'));
    const examList = sortParaphrases(filtered.filter(u => extractParaFields(u.raw || {}).paraGroup === 'exam'));
    lastVocabParaphrases = vocabList;
    lastExamParaphrases = examList;

    const activeList = paraSubTab === 'exam' ? examList : vocabList;
    const otherList = paraSubTab === 'exam' ? vocabList : examList;
    const otherTabKey = paraSubTab === 'exam' ? 'vocab' : 'exam';
    const otherTabName = paraSubTab === 'exam' ? '📚 Đồng nghĩa & Trái nghĩa' : '🎯 Bẫy đề Reading & Listening';

    const antCount = vocabList.filter(u => extractParaFields(u.raw || {}).antonyms).length;
    const learnedCount = activeList.filter(u => u.learned).length;

    const subTabsHtml = `
      <div class="swm-para-tabs">
        <button type="button" class="swm-para-tab ${paraSubTab === 'vocab' ? 'on' : ''}" data-para-subtab="vocab">
          📚 Đồng nghĩa &amp; Trái nghĩa (Writing / Vocab) <b>${vocabList.length}</b>
        </button>
        <button type="button" class="swm-para-tab ${paraSubTab === 'exam' ? 'on' : ''}" data-para-subtab="exam">
          🎯 Bẫy đề Reading &amp; Listening <b>${examList.length}</b>
        </button>
      </div>
    `;

    if (paraSubTab === 'exam') {
      const examRowsHtml = examList.map(u => {
        const pf = extractParaFields(u.raw || {});
        const altList = splitTermList(pf.synonyms);
        return `
          <tr class="${u.learned ? 'is-learned' : ''}">
            <td class="swm-para-col-main" data-label="📌 Đề thi → 📖 Bài đọc/Nghe">
              <div class="swm-exam-pair">
                <div class="swm-exam-line q">
                  <span class="swm-exam-tag q">Đề</span>
                  <strong>${esc(pf.questionPhrase)}</strong>
                  <button type="button" class="swm-para-spk" data-para-spk="${esc(pf.questionPhrase)}" title="Nghe phát âm">🔊</button>
                </div>
                ${pf.passagePhrase ? `
                  <div class="swm-exam-line p">
                    <span class="swm-exam-tag p">Bài</span>
                    <span>${esc(pf.passagePhrase)}</span>
                    <button type="button" class="swm-para-spk" data-para-spk="${esc(pf.passagePhrase)}" title="Nghe phát âm">🔊</button>
                  </div>
                ` : ''}
              </div>
              <div class="swm-exam-meta">
                ${pf.trapType ? `<span class="swm-trap-pill">${esc(pf.trapType)}</span>` : ''}
                ${u.learned ? '<span class="swm-para-done-tag">✓ Đã nắm</span>' : ''}
              </div>
            </td>
            <td class="swm-para-col-syns" data-label="✨ Cách nói khác (Writing/Speaking)">
              <div class="swm-para-chips">
                ${altList.length ? altList.map(s => `<button type="button" class="swm-para-chip syn" data-para-spk="${esc(s)}" title="Bấm để nghe phát âm">${esc(s)}</button>`).join('') : '<span class="swm-para-empty">—</span>'}
              </div>
              <div class="swm-para-nuance-mobile">
                ${pf.meaningVi ? `<div class="swm-para-vi" style="font-weight:700;color:var(--ink)">🇻🇳 ${esc(pf.meaningVi)}</div>` : ''}
                ${pf.nuance ? `<div class="swm-para-nuance-box" style="margin-top:3px">⚠️ ${esc(pf.nuance)}</div>` : ''}
                ${pf.example ? `<div class="swm-para-ex">💬 ${esc(pf.example)}</div>` : ''}
              </div>
            </td>
            <td class="swm-para-col-nuance" data-label="💡 Nghĩa, Bẫy đề & Cấu trúc">
              ${pf.meaningVi ? `<div class="swm-para-vi" style="font-weight:700;color:var(--ink)">🇻🇳 ${esc(pf.meaningVi)}</div>` : ''}
              ${pf.nuance ? `<div class="swm-para-nuance-box" style="margin-top:4px">⚠️ ${esc(pf.nuance)}</div>` : ''}
              ${pf.example ? `<div class="swm-para-ex">💬 ${esc(pf.example)}</div>` : ''}
            </td>
            <td class="swm-para-acts" data-label="Thao tác">
              <div class="swm-para-act-row">
                <button type="button" class="icon" data-nb-act="fav:${esc(u.id)}" title="Yêu thích">${u.favorite ? '⭐' : '☆'}</button>
                <button type="button" class="icon" data-nb-act="learned:${esc(u.id)}" title="${u.learned ? 'Bỏ đánh dấu đã nắm' : 'Đánh dấu đã nắm'}">${u.learned ? '✅' : '○'}</button>
                <button type="button" class="icon" data-nb-act="edit:${esc(u.id)}" title="Sửa / Ghi chú thêm bẫy đề">✎</button>
                <button type="button" class="icon" data-nb-act="del:${esc(u.id)}" title="Xóa">🗑</button>
              </div>
            </td>
          </tr>
        `;
      }).join('');

      return `
        ${subTabsHtml}
        <div class="swm-para-bar">
          <div class="swm-para-stats">
            <b>🎯 ${examList.length} mẫu bẫy đề Reading &amp; Listening</b> · <b>${learnedCount}</b> đã nắm vững
            <span class="small" style="display:block;margin-top:2px">💡 Ghi lại cách đề IELTS đánh lừa &amp; đổi cách diễn đạt giữa <b>Trong đề</b> và <b>Trong bài</b>, kèm cấu trúc áp dụng lại cho Writing/Speaking.</span>
          </div>
          <div class="swm-para-actions">
            <button type="button" id="nbAddExamParaBtn">＋ Thêm Bẫy đề mới</button>
            <button type="button" class="soft" id="nbParaFcExam" ${examList.length ? '' : 'disabled'}>🧠 Flashcard Bẫy đề (${examList.length})</button>
          </div>
        </div>
        ${examList.length ? `
          <div class="swm-para-table-wrap">
            <table class="swm-para-table swm-para-responsive">
              <thead>
                <tr>
                  <th class="swm-para-th-main" style="width:34%">📌 Trong đề → 📖 Trong bài &amp; Kiểu bẫy</th>
                  <th class="swm-para-th-syns" style="width:24%">✨ Cách nói khác (Writing / Speaking)</th>
                  <th class="swm-para-th-nuance" style="width:30%">💡 Nghĩa, Lưu ý bẫy &amp; Cấu trúc</th>
                  <th class="swm-para-th-acts" style="width:12%">Thao tác</th>
                </tr>
              </thead>
              <tbody>${examRowsHtml}</tbody>
            </table>
          </div>
        ` : `<div class="empty">Không có mục Bẫy đề phù hợp.${otherList.length ? ` <button type="button" class="soft" data-para-subtab="${otherTabKey}" style="margin-left:6px">🔎 Xem ${otherList.length} kết quả ở ${otherTabName} →</button>` : ''}</div>`}
      `;
    }

    // Tab 1: Vocab Synonyms & Antonyms (Writing / Listening / Reading)
    const rowsHtml = vocabList.map(u => {
      const pf = extractParaFields(u.raw || {});
      const synList = splitTermList(pf.synonyms);
      const antList = splitTermList(pf.antonyms);
      return `
        <tr class="${u.learned ? 'is-learned' : ''}">
          <td class="swm-para-col-main" data-label="Từ gốc & Nghĩa">
            <div class="swm-para-base-wrap">
              <span class="swm-para-num">${pf.paraNum ? '#' + pf.paraNum : '★'}</span>
              <strong>${esc(pf.baseWord)}</strong>
              <button type="button" class="swm-para-spk" data-para-spk="${esc(pf.baseWord)}" title="Nghe phát âm ${esc(pf.baseWord)}">🔊</button>
              ${u.learned ? '<span class="swm-para-done-tag">✓ Đã thuộc</span>' : ''}
            </div>
            <div class="swm-para-mean-inline">
              ${pf.meaningZh ? `<span class="swm-para-zh">🇨🇳 ${esc(pf.meaningZh)}</span>` : ''}
              ${pf.meaningVi ? `<span class="swm-para-vi">🇻🇳 ${esc(pf.meaningVi)}</span>` : ''}
            </div>
          </td>
          <td class="swm-para-col-syns" data-label="Đồng nghĩa & Trái nghĩa">
            <div class="swm-para-chips">
              ${synList.length ? synList.map(s => `<button type="button" class="swm-para-chip syn" data-para-spk="${esc(s)}" title="Bấm để nghe phát âm">${esc(s)}</button>`).join('') : '<span class="swm-para-empty">—</span>'}
            </div>
            ${antList.length ? `
              <div class="swm-para-ant-row">
                <span class="swm-para-ant-lbl">🔄 Trái:</span>
                <div class="swm-para-chips">
                  ${antList.map(a => `<button type="button" class="swm-para-chip ant" data-para-spk="${esc(a)}" title="Bấm để nghe phát âm">${esc(a)}</button>`).join('')}
                </div>
              </div>
            ` : ''}
            ${pf.nuance || pf.example ? `
              <div class="swm-para-nuance-mobile">
                ${pf.nuance ? `<div class="swm-para-nuance-box">⚠️ ${esc(pf.nuance)}</div>` : ''}
                ${pf.example ? `<div class="swm-para-ex">💬 ${esc(pf.example)}</div>` : ''}
              </div>
            ` : ''}
          </td>
          <td class="swm-para-col-nuance" data-label="⚠️ Lưu ý sắc thái / Nghĩa khác">
            ${pf.nuance ? `<div class="swm-para-nuance-box">⚠️ ${esc(pf.nuance)}</div>` : ''}
            ${pf.example ? `<div class="swm-para-ex">💬 ${esc(pf.example)}</div>` : ''}
            ${!pf.nuance && !pf.example ? '<span class="swm-para-empty">—</span>' : ''}
          </td>
          <td class="swm-para-acts" data-label="Thao tác">
            <div class="swm-para-act-row">
              <button type="button" class="icon" data-nb-act="fav:${esc(u.id)}" title="Yêu thích">${u.favorite ? '⭐' : '☆'}</button>
              <button type="button" class="icon" data-nb-act="learned:${esc(u.id)}" title="${u.learned ? 'Bỏ đánh dấu đã thuộc' : 'Đánh dấu đã thuộc'}">${u.learned ? '✅' : '○'}</button>
              <button type="button" class="icon" data-nb-act="edit:${esc(u.id)}" title="Sửa / Thêm đồng nghĩa & lưu ý">✎</button>
              <button type="button" class="icon" data-nb-act="del:${esc(u.id)}" title="Xóa">🗑</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    return `
      ${subTabsHtml}
      <div class="swm-para-bar">
        <div class="swm-para-stats">
          Hiển thị <b>${vocabList.length}</b> nhóm Đồng nghĩa · <b>${antCount}</b> có Trái nghĩa · <b>${learnedCount}</b> đã thuộc
          <span class="small" style="display:block;margin-top:2px">💡 Bấm từng chip từ để nghe phát âm 🔊 · Bấm <b>✎</b> để thêm từ đồng nghĩa, trái nghĩa hoặc lưu ý nghĩa khác.</span>
        </div>
        <div class="swm-para-actions">
          <button type="button" id="nbAddParaBtn">＋ Thêm Đồng nghĩa</button>
          <button type="button" class="soft" id="nbParaFcSyn" ${vocabList.length ? '' : 'disabled'}>🧠 Flashcard Đồng nghĩa</button>
          <button type="button" class="soft" id="nbParaFcAnt" ${antCount ? '' : 'disabled'}>🔄 Flashcard Trái nghĩa (${antCount})</button>
          <button type="button" class="secondary" id="nbParaFcQuiz" ${vocabList.length >= 4 ? '' : 'disabled'}>🎯 Quiz Đồng nghĩa</button>
        </div>
      </div>
      ${vocabList.length ? `
        <div class="swm-para-table-wrap">
          <table class="swm-para-table swm-para-responsive">
            <thead>
              <tr>
                <th class="swm-para-th-main" style="width:26%">Từ gốc &amp; 🇨🇳 Trung · 🇻🇳 Việt</th>
                <th class="swm-para-th-syns" style="width:36%">Đồng nghĩa (Synonyms) &amp; 🔄 Trái nghĩa</th>
                <th class="swm-para-th-nuance" style="width:26%">⚠️ Lưu ý sắc thái / Nghĩa khác</th>
                <th class="swm-para-th-acts" style="width:12%">Thao tác</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      ` : `<div class="empty">Không tìm thấy nhóm Đồng nghĩa phù hợp.${otherList.length ? ` <button type="button" class="soft" data-para-subtab="${otherTabKey}" style="margin-left:6px">🔎 Xem ${otherList.length} kết quả ở ${otherTabName} →</button>` : ''}</div>`}
    `;
  }

  function shuffleArr(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function openParaphraseFlashcardModal(sourceList, startMode = 'syn') {
    let mode = startMode; // 'syn' | 'ant' | 'quiz'
    let deck = [];
    let idx = 0;
    let revealed = false;
    let quizPicked = -1;
    let quizOpts = [];
    let streak = 0, correct = 0, total = 0;

    const buildDeck = () => {
      const base = sourceList.map(u => ({ u, pf: extractParaFields(u.raw || {}) }));
      const pool = mode === 'ant' ? base.filter(x => x.pf.antonyms) : base;
      deck = shuffleArr(pool);
      idx = 0;
      revealed = false;
      quizPicked = -1;
      buildQuizOptions();
    };

    const buildQuizOptions = () => {
      quizPicked = -1;
      if (mode !== 'quiz' || deck.length < 4) { quizOpts = []; return; }
      const cur = deck[idx];
      const others = shuffleArr(deck.filter((_, i) => i !== idx)).slice(0, 3);
      quizOpts = shuffleArr([
        { isRight: true, text: cur.pf.synonyms || cur.pf.baseWord, label: cur.pf.baseWord },
        ...others.map(o => ({ isRight: false, text: o.pf.synonyms || o.pf.baseWord, label: o.pf.baseWord }))
      ]);
    };

    const draw = () => {
      const cur = deck[idx];
      const totalCards = deck.length;
      const synCount = sourceList.length;
      const antCount = sourceList.filter(u => extractParaFields(u.raw || {}).antonyms).length;

      let bodyHtml = '';
      if (!cur) {
        bodyHtml = `<div class="empty">Chưa có thẻ phù hợp cho chế độ này.</div>`;
      } else if (mode === 'quiz') {
        const pf = cur.pf;
        const pct = total ? Math.round((correct / total) * 100) : 0;
        bodyHtml = `
          <div class="swm-quiz-hud">
            <span class="swm-q-pill">Thẻ <b>${idx + 1}/${totalCards}</b></span>
            <span class="swm-q-pill">🔥 Chuỗi: <b>${streak}</b></span>
            <span class="swm-q-pill">🎯 Đúng: <b>${correct}/${total}</b> (${pct}%)</span>
          </div>
          <div class="swm-para-fc-card">
            <div class="swm-para-fc-badge">${pf.paraNum ? 'Nhóm #' + pf.paraNum : 'Paraphrase'} · Chọn nhóm từ ĐỒNG NGHĨA</div>
            <div class="swm-para-fc-word">
              ${esc(pf.baseWord)}
              <button type="button" class="swm-para-spk" data-para-spk="${esc(pf.baseWord)}" title="Nghe phát âm">🔊</button>
            </div>
            <div class="swm-para-fc-mean">
              ${pf.meaningZh ? `<span>🇨🇳 ${esc(pf.meaningZh)}</span>` : ''}
              ${pf.meaningVi ? `<span>🇻🇳 ${esc(pf.meaningVi)}</span>` : ''}
            </div>
            <div class="swm-quiz-mc-grid" style="margin-top:14px">
              ${quizOpts.map((opt, oi) => {
                let cls = 'swm-quiz-mc-btn';
                if (quizPicked >= 0) {
                  if (opt.isRight) cls += ' is-ok';
                  else if (oi === quizPicked) cls += ' is-err';
                  else cls += ' is-dim';
                }
                return `<button type="button" class="${cls}" data-pfc-opt="${oi}" ${quizPicked >= 0 ? 'disabled' : ''}>
                  <span class="swm-mc-key">${String.fromCharCode(65 + oi)}</span>
                  <span>${esc(opt.text)}</span>
                </button>`;
              }).join('')}
            </div>
            ${quizPicked >= 0 ? `
              <div class="swm-quiz-fb ${quizOpts[quizPicked]?.isRight ? 'ok' : 'err'}">
                ${quizOpts[quizPicked]?.isRight ? '✅ Chuẩn xác!' : `❌ Chưa đúng — Đáp án: <b>${esc(pf.synonyms)}</b>`}
                ${pf.antonyms ? `<div style="margin-top:6px;font-size:12.5px">🔄 Trái nghĩa: <b>${esc(pf.antonyms)}</b></div>` : ''}
                ${pf.nuance ? `<div style="margin-top:5px;font-size:12.5px">⚠️ ${esc(pf.nuance)}</div>` : ''}
              </div>
              <div class="row" style="justify-content:center;margin-top:12px">
                <button type="button" id="pfcNext">Câu tiếp theo →</button>
              </div>
            ` : ''}
          </div>
        `;
      } else {
        const pf = cur.pf;
        const synChips = splitTermList(pf.synonyms);
        const antChips = splitTermList(pf.antonyms);
        const isAnt = mode === 'ant';
        const isExam = mode === 'exam';
        bodyHtml = `
          <div class="swm-quiz-hud">
            <span class="swm-q-pill">Thẻ <b>${idx + 1}/${totalCards}</b></span>
            <span class="swm-q-pill">${isExam ? '🎯 Bẫy đề Reading & Listening' : (isAnt ? '🔄 Ôn Trái nghĩa (Antonyms)' : '🧠 Ôn Đồng nghĩa (Synonyms)')}</span>
            ${cur.u.learned ? '<span class="swm-q-pill">✅ Đã thuộc</span>' : ''}
          </div>
          <div class="swm-para-fc-card">
            <div class="swm-para-fc-badge">${isExam ? (esc(pf.trapType) || '🎯 Bẫy đề thi') : (pf.paraNum ? 'Nhóm #' + pf.paraNum : 'Paraphrase')}</div>
            <div class="swm-para-fc-word">
              ${isExam ? '<span class="swm-exam-tag q" style="font-size:12px">Đề</span>' : ''}
              ${esc(isExam ? pf.questionPhrase : pf.baseWord)}
              <button type="button" class="swm-para-spk" data-para-spk="${esc(isExam ? pf.questionPhrase : pf.baseWord)}" title="Nghe phát âm">🔊</button>
            </div>
            ${isAnt && synChips.length ? `
              <div class="swm-para-chips" style="justify-content:center;margin-top:6px">
                ${synChips.map(s => `<button type="button" class="swm-para-chip syn" data-para-spk="${esc(s)}">${esc(s)}</button>`).join('')}
              </div>
            ` : ''}
            <div class="swm-para-fc-mean">
              ${pf.meaningZh ? `<span>🇨🇳 ${esc(pf.meaningZh)}</span>` : ''}
              ${pf.meaningVi ? `<span>🇻🇳 ${esc(pf.meaningVi)}</span>` : ''}
            </div>
            <div class="small" style="margin-top:8px;text-align:center">
              ${isExam
                ? 'Trong bài đọc / audio, đề IELTS sẽ paraphrase cụm này thành gì? Nghĩ thử trước khi lật thẻ nhé ♡'
                : (isAnt ? 'Hãy nhớ ra từ TRÁI NGHĨA (Antonyms) của từ này trước khi lật thẻ nhé ♡' : 'Hãy nhớ ra các từ ĐỒNG NGHĨA (Paraphrases) của từ này trước khi lật thẻ nhé ♡')}
            </div>
            ${!revealed ? `
              <div class="row" style="justify-content:center;margin-top:16px">
                <button type="button" id="pfcReveal">👀 Hiện đáp án</button>
              </div>
            ` : `
              <div class="swm-para-fc-ans">
                ${isExam && pf.passagePhrase ? `
                  <div class="swm-para-fc-sec-lbl">📖 Trong bài đọc / Audio:</div>
                  <div style="font-size:17px;font-weight:800;color:var(--ink);display:flex;align-items:center;justify-content:center;gap:6px;margin-bottom:10px">
                    <span>${esc(pf.passagePhrase)}</span>
                    <button type="button" class="swm-para-spk" data-para-spk="${esc(pf.passagePhrase)}">🔊</button>
                  </div>
                ` : ''}
                ${!isAnt && synChips.length ? `
                  <div class="swm-para-fc-sec-lbl">${isExam ? '✨ Cách nói khác (Áp dụng Writing & Speaking):' : '🔁 Từ đồng nghĩa (Synonyms):'}</div>
                  <div class="swm-para-chips" style="justify-content:center">
                    ${synChips.map(s => `<button type="button" class="swm-para-chip syn" data-para-spk="${esc(s)}">${esc(s)} 🔊</button>`).join('')}
                  </div>
                ` : ''}
                ${antChips.length ? `
                  <div class="swm-para-fc-sec-lbl" style="margin-top:10px">🔄 Từ trái nghĩa (Antonyms):</div>
                  <div class="swm-para-chips" style="justify-content:center">
                    ${antChips.map(a => `<button type="button" class="swm-para-chip ant" data-para-spk="${esc(a)}">${esc(a)} 🔊</button>`).join('')}
                  </div>
                ` : ''}
                ${pf.nuance ? `<div class="swm-para-nuance-box" style="margin-top:10px;text-align:left">⚠️ <b>${isExam ? 'Lưu ý bẫy đề:' : 'Lưu ý sắc thái / nghĩa khác:'}</b> ${esc(pf.nuance)}</div>` : ''}
                ${pf.example ? `<div class="swm-para-ex" style="margin-top:6px;text-align:left">💬 ${esc(pf.example)}</div>` : ''}
              </div>
              <div class="row" style="justify-content:center;gap:8px;margin-top:14px;flex-wrap:wrap">
                <button type="button" class="secondary" id="pfcAgain">😵 Chưa nhớ (ôn lại)</button>
                <button type="button" id="pfcGotIt">✅ Đã thuộc &amp; Tiếp theo →</button>
              </div>
            `}
          </div>
          <div class="row" style="justify-content:space-between;margin-top:10px">
            <button type="button" class="secondary" id="pfcPrev" ${idx === 0 ? 'disabled' : ''}>← Thẻ trước</button>
            <button type="button" class="soft" id="pfcShuffle">🔀 Trộn lại</button>
            <button type="button" class="secondary" id="pfcSkip">Bỏ qua →</button>
          </div>
        `;
      }

      paraFcDlg.innerHTML = `
        <div class="d-head">
          <h3>${mode === 'exam' ? '🎯 Ôn tập Bẫy đề Reading & Listening' : '🔁 Ôn tập Paraphrase (Đồng nghĩa & Trái nghĩa)'}</h3>
          <button type="button" class="icon" id="pfcClose">✕</button>
        </div>
        ${mode !== 'exam' ? `
          <div class="chips" style="margin:6px 0 10px">
            <button type="button" class="${mode === 'syn' ? '' : 'secondary'}" data-pfc-mode="syn" style="padding:5px 11px;font-size:12px">🧠 Flashcard Đồng nghĩa (${synCount})</button>
            <button type="button" class="${mode === 'ant' ? '' : 'secondary'}" data-pfc-mode="ant" ${antCount ? '' : 'disabled'} style="padding:5px 11px;font-size:12px">🔄 Flashcard Trái nghĩa (${antCount})</button>
            <button type="button" class="${mode === 'quiz' ? '' : 'secondary'}" data-pfc-mode="quiz" ${synCount >= 4 ? '' : 'disabled'} style="padding:5px 11px;font-size:12px">🎯 Quiz 4 lựa chọn</button>
          </div>
        ` : ''}
        ${bodyHtml}
      `;

      const closeBtn = document.getElementById('pfcClose');
      if (closeBtn) closeBtn.onclick = () => paraFcDlg.close();

      paraFcDlg.querySelectorAll('[data-pfc-mode]').forEach(b => {
        b.onclick = () => {
          mode = b.dataset.pfcMode;
          streak = 0; correct = 0; total = 0;
          buildDeck();
          draw();
        };
      });

      const revBtn = document.getElementById('pfcReveal');
      if (revBtn) revBtn.onclick = () => { revealed = true; draw(); };

      const nextCard = () => {
        idx = (idx + 1) % deck.length;
        revealed = false;
        buildQuizOptions();
        draw();
      };

      const prevBtn = document.getElementById('pfcPrev');
      if (prevBtn) prevBtn.onclick = () => { if (idx > 0) { idx--; revealed = false; buildQuizOptions(); draw(); } };

      const skipBtn = document.getElementById('pfcSkip');
      if (skipBtn) skipBtn.onclick = nextCard;

      const nextBtn = document.getElementById('pfcNext');
      if (nextBtn) nextBtn.onclick = nextCard;

      const shufBtn = document.getElementById('pfcShuffle');
      if (shufBtn) shufBtn.onclick = () => { buildDeck(); draw(); };

      const againBtn = document.getElementById('pfcAgain');
      if (againBtn) againBtn.onclick = () => {
        // Re-queue current card a few slots later for spaced reinforcement
        const curItem = deck[idx];
        const insertAt = Math.min(deck.length, idx + 4);
        deck.splice(insertAt, 0, curItem);
        nextCard();
      };

      const gotItBtn = document.getElementById('pfcGotIt');
      if (gotItBtn) gotItBtn.onclick = () => {
        const list = SWM.getNotes();
        const found = list.find(x => x.id === cur.u.id);
        if (found && !found.learned) {
          found.learned = true;
          found.updatedAt = new Date().toISOString();
          SWM.saveNotes(list);
          cur.u.learned = true;
          renderNotebook();
        }
        nextCard();
      };

      paraFcDlg.querySelectorAll('[data-pfc-opt]').forEach(btn => {
        btn.onclick = () => {
          if (quizPicked >= 0) return;
          quizPicked = Number(btn.dataset.pfcOpt);
          total++;
          if (quizOpts[quizPicked]?.isRight) { correct++; streak++; }
          else { streak = 0; }
          draw();
        };
      });
    };

    buildDeck();
    draw();
    if (!paraFcDlg.open) paraFcDlg.showModal();
  }

  // ===== Filterable IELTS Tips Table (Listening / Reading / Writing / Speaking) =====
  let tipsSkillTab = ''; // '' | 'Listening' | 'Reading' | 'Writing' | 'Speaking'

  function tipSkillBucket(skill) {
    const s = String(skill || '').toLowerCase();
    if (s.includes('listen')) return 'Listening';
    if (s.includes('read')) return 'Reading';
    if (s.includes('writ')) return 'Writing';
    if (s.includes('speak')) return 'Speaking';
    return 'General';
  }

  function renderTipsTable(filtered) {
    // Only keep IELTS Tips that actually have a guide / steps / content (hide empty rows)
    const valid = filtered.filter(u => {
      const r = u.raw || {};
      return String(r.steps || r.explanation || r.content || u.body || '').trim().length > 0;
    });
    const buckets = [
      { k: '', label: '📚 Tất cả', cnt: valid.length },
      { k: 'Listening', label: '🎧 Listening', cnt: valid.filter(u => tipSkillBucket(u.skill) === 'Listening').length },
      { k: 'Reading',   label: '📖 Reading',   cnt: valid.filter(u => tipSkillBucket(u.skill) === 'Reading').length },
      { k: 'Writing',   label: '✍️ Writing',   cnt: valid.filter(u => tipSkillBucket(u.skill) === 'Writing').length },
      { k: 'Speaking',  label: '🗣️ Speaking',  cnt: valid.filter(u => tipSkillBucket(u.skill) === 'Speaking').length }
    ];
    const shown = tipsSkillTab ? valid.filter(u => tipSkillBucket(u.skill) === tipsSkillTab) : valid;
    const rowsHtml = shown.map(u => {
      const r = u.raw || {};
      const bk = tipSkillBucket(u.skill);
      const badgeEmo = { Listening: '🎧', Reading: '📖', Writing: '✍️', Speaking: '🗣️', General: '🎯' }[bk] || '🎯';
      const steps = (r.steps || r.explanation || r.content || u.body || '').trim();
      const ex = (r.example || r.teacherNotes || '').trim();
      return `
        <tr class="${u.learned ? 'is-learned' : ''}">
          <td class="swm-para-col-main">
            <span class="pill sentence" style="font-size:11px">${badgeEmo} ${esc(bk)}</span>
            <div style="font-weight:800;font-size:13.5px;margin-top:4px;color:var(--ink)">${esc(r.strategy || u.title)}</div>
            ${r.questionType ? `<div class="small" style="color:var(--accent);font-weight:600;margin-top:2px">🎯 ${esc(r.questionType)}</div>` : ''}
          </td>
          <td class="swm-para-col-syns">
            <div style="font-size:13px;line-height:1.55;color:var(--ink)">${esc(steps || '—')}</div>
            ${ex ? `<div class="swm-para-nuance-mobile"><div class="swm-para-ex">💡 ${esc(ex)}</div></div>` : ''}
          </td>
          <td class="swm-para-col-nuance">
            ${ex ? `<div class="swm-para-nuance-box">💡 ${esc(ex)}</div>` : '<span class="swm-para-empty">—</span>'}
          </td>
          <td class="swm-para-acts">
            <div class="swm-para-act-row">
              <button type="button" class="icon" data-nb-act="fav:${esc(u.id)}" title="Yêu thích">${u.favorite ? '⭐' : '☆'}</button>
              <button type="button" class="icon" data-nb-act="learned:${esc(u.id)}" title="Đã nắm vững">${u.learned ? '✅' : '○'}</button>
              <button type="button" class="icon" data-nb-act="edit:${esc(u.id)}" title="Sửa Tip">✎</button>
              <button type="button" class="icon" data-nb-act="del:${esc(u.id)}" title="Xóa Tip">🗑</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    return `
      <div class="chips" style="margin:6px 0 10px">
        ${buckets.map(b => `<button type="button" class="${tipsSkillTab === b.k ? 'soft' : 'secondary'}" data-tips-skill="${b.k}">${b.label} <b>${b.cnt}</b></button>`).join('')}
        <button type="button" id="nbAddTipBtn" style="margin-left:auto">＋ Thêm IELTS Tip</button>
      </div>
      ${shown.length ? `
        <div class="swm-para-table-wrap">
          <table class="swm-para-table swm-para-responsive">
            <thead>
              <tr>
                <th class="swm-para-th-main" style="width:26%">Kỹ năng &amp; Tên chiến thuật</th>
                <th class="swm-para-th-syns" style="width:38%">Hướng dẫn cách làm phòng thi</th>
                <th class="swm-para-th-nuance" style="width:24%">💡 Dấu hiệu / Ví dụ</th>
                <th class="swm-para-th-acts" style="width:12%">Thao tác</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      ` : '<div class="empty">Chưa có IELTS Tip nào cho kỹ năng này. Bấm “＋ Thêm IELTS Tip” để bổ sung nhé ♡</div>'}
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
        (fType ? u.type === fType : (u.type !== 'paraphrase' && u.type !== 'sample')) &&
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
          ${fType === 'paraphrase'
            ? renderParaphraseTable(filtered)
            : fType === 'tips'
              ? renderTipsTable(filtered)
              : `<div class="small" style="margin-bottom:8px">Hiển thị <b>${filtered.length}</b> / ${all.length} ghi chú tổng hợp (Vocabulary, Sentence, Ideas, Writing, Speaking, Tips, Grammar, Dictation).</div>
                 ${filtered.length ? filtered.slice(0, 60).map(renderNoteCard).join('') : '<div class="empty">Không tìm thấy ghi chú phù hợp. Bấm “＋ Quick Add Note” để lưu kiến thức mới nhé ♡</div>'}`
          }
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
      openQuickAddModal(fType === 'paraphrase' ? 'paraphrase' : 'ideas'); return;
    }
    const pst = e.target.closest('[data-para-subtab]');
    if (pst) { paraSubTab = pst.dataset.paraSubtab; renderNotebook(); return; }
    const tsBtn = e.target.closest('[data-tips-skill]');
    if (tsBtn) { tipsSkillTab = tsBtn.dataset.tipsSkill; renderNotebook(); return; }
    if (e.target.id === 'nbAddTipBtn') { openQuickAddModal('tips'); return; }
    if (e.target.id === 'nbAddParaBtn') { openQuickAddModal('paraphrase', { type: 'paraphrase', paraGroup: 'vocab' }); return; }
    if (e.target.id === 'nbAddExamParaBtn') { openQuickAddModal('paraphrase', { type: 'paraphrase', paraGroup: 'exam' }); return; }
    if (e.target.id === 'nbParaFcSyn') { openParaphraseFlashcardModal(lastVocabParaphrases, 'syn'); return; }
    if (e.target.id === 'nbParaFcAnt') { openParaphraseFlashcardModal(lastVocabParaphrases, 'ant'); return; }
    if (e.target.id === 'nbParaFcQuiz') { openParaphraseFlashcardModal(lastVocabParaphrases, 'quiz'); return; }
    if (e.target.id === 'nbParaFcExam') { openParaphraseFlashcardModal(lastExamParaphrases, 'exam'); return; }
    const spkBtn = e.target.closest('[data-para-spk]');
    if (spkBtn) { e.stopPropagation(); speakParaText(spkBtn.dataset.paraSpk); return; }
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
