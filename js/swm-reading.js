/* ===== StudywithMinYeol: IELTS Reading Interactive Annotation Workspace, Questions & Audio =====
 * Integrates:
 *   - SWM_RD_ANN (js/swm-reading-annotations.js): Stable paragraph/text anchoring, 5 categories,
 *     multi-range non-contiguous Grammar annotations, Study/Recall modes, needsReview detection.
 *   - SWM_RD_Q   (js/swm-reading-questions.js): 10 IELTS question types, honest grading (ungradable
 *     when key is missing), independent attempt snapshots, mistake analysis & attempt comparison.
 *   - Broadcast MC TTS Audio & Reading Audio Dictation (reads ONLY originalReadingText).
 *   - 100% backward-compatible with swmReadingsV1, swmReadingVocabV1, swmReadingPracticeV1.
 */
(() => {
  const RD_KEY = 'swmReadingsV1';
  const RV_KEY = 'swmReadingVocabV1';
  const RP_KEY = 'swmReadingPracticeV1';

  let activePassageId = '';
  let activeTab = 'reading'; // 'reading' | 'questions' | 'vocab' | 'structures' | 'notes' | 'listening' | 'history'
  let fontSizePx = 15.5;
  let lineHeightVal = 1.85;

  // Interactive Annotation UI state
  let activeAnnId = '';
  let multiRangeTargetAnnId = ''; // When non-empty, next text selection adds a non-contiguous range to this Grammar annotation!
  let recallRevealedIds = new Set();
  let mobileRailOpen = false;
  let railFilterCat = 'all';

  // Interactive Question Session state (keyed per passageId)
  const quizDrafts = {};   // { [passageId]: { [qId]: { answer, note, marked, evidencePara } } }
  const quizStartMs = {};  // { [passageId]: number }
  let reviewingAttemptId = '';
  let reviewOnlyWrong = false;
  let compareSelection = []; // up to 2 attempt IDs
  let histFilter = { scope: 'passage', time: 'all', score: 'all', qtype: 'all' };

  // Broadcast Player & Reading Dictation state
  let activePlayer = null;
  let playerState = null;
  let dictActive = false;
  let dictParaIdx = 0;
  let dictInputText = '';
  let dictReveal = false;
  let dictLastResult = null;

  const escH = s => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = p => p + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
  const normK = s => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
  const fmtClock = sec => {
    sec = Math.max(0, Math.floor(Number(sec) || 0));
    const m = Math.floor(sec / 60), s = sec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  function loadArr(k) {
    try { const a = JSON.parse(localStorage.getItem(k) || '[]'); return Array.isArray(a) ? a : []; }
    catch (_) { return []; }
  }
  function saveArr(k, a) {
    try { localStorage.setItem(k, JSON.stringify(a)); } catch (_) {}
  }

  function getReadings() { return loadArr(RD_KEY).filter(x => !x.deleted); }
  function saveReadings(arr) { saveArr(RD_KEY, arr); }
  function getReadingVocabs(passageId) {
    const all = loadArr(RV_KEY).filter(x => !x.deleted);
    return passageId ? all.filter(x => x.passageId === passageId) : all;
  }
  function saveReadingVocabs(arr) { saveArr(RV_KEY, arr); }
  function getPracticeLogs(passageId) {
    const all = loadArr(RP_KEY).filter(x => !x.deleted);
    return passageId ? all.filter(x => x.passageId === passageId) : all;
  }
  function savePracticeLogs(arr) { saveArr(RP_KEY, arr); }

  function getActiveReading() {
    const list = getReadings();
    if (!list.length) return null;
    let found = list.find(r => r.id === activePassageId);
    if (!found) { found = list[0]; activePassageId = found.id; }
    return found;
  }

  function splitParagraphs(text) {
    return String(text || '').replace(/\r\n/g, '\n').split(/\n{2,}/).map(p => p.trim()).filter(Boolean);
  }

  function simpleHash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(36);
  }

  function stopActivePlayer() {
    if (activePlayer) {
      try { activePlayer.stop(); } catch (_) {}
      activePlayer = null;
    }
    playerState = null;
  }

  // ===== 1. FLOATING SELECTION ANNOTATION TOOLBAR =====
  let hlBar = document.getElementById('swmRdHlBar');
  if (!hlBar) {
    hlBar = document.createElement('div');
    hlBar.id = 'swmRdHlBar';
    hlBar.className = 'swm-rd-hlbar hidden';
    document.body.appendChild(hlBar);
  }
  let pendingSel = null;

  function renderHlBarButtons() {
    const cats = (window.SWM_RD_ANN && SWM_RD_ANN.CATEGORIES) || [];
    hlBar.innerHTML = cats.map(c =>
      `<button type="button" class="swm-hl-dot" data-hl-pick="${c.id}" title="${escH(c.label)}" style="background:${c.bg};border-color:${c.border}">${c.emoji}</button>`
    ).join('') +
    (multiRangeTargetAnnId
      ? `<button type="button" class="swm-hl-save" data-hl-pick="append_grammar" style="background:#1D4ED8;color:#fff">🔗 + Ghép Grammar</button>`
      : `<button type="button" class="swm-hl-save" data-hl-pick="card">＋ Ghi chú</button>`);
  }
  renderHlBarButtons();

  function hideHlBar() {
    hlBar.classList.add('hidden');
    pendingSel = null;
  }

  // ===== 2. IMPORT / EDIT READING PASSAGE MODAL =====
  function openReadingImportModal(existing) {
    let dlg = document.getElementById('swmRdImportDlg');
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'swmRdImportDlg';
      dlg.style.maxWidth = '740px';
      dlg.style.width = '94vw';
      document.body.appendChild(dlg);
    }
    const isEdit = !!existing;
    dlg.innerHTML = `
      <div class="row" style="justify-content:space-between;align-items:center;margin-bottom:10px">
        <h3 style="margin:0">${isEdit ? '✏️ Chỉnh sửa IELTS Reading Passage' : '📖 Import IELTS Reading Passage'}</h3>
        <button type="button" class="secondary" id="rdImpClose">✕</button>
      </div>
      <div class="swm-grid-2">
        <div class="field"><label>Nguồn (Source)</label><input id="rdImpSource" placeholder="VD: Cambridge IELTS 18" value="${escH(isEdit ? existing.source : 'Cambridge IELTS')}"></div>
        <div class="field"><label>Đề số (Test Number)</label><input id="rdImpTest" placeholder="VD: Test 1" value="${escH(isEdit ? existing.testNumber : '')}"></div>
      </div>
      <div class="swm-grid-2">
        <div class="field">
          <label>Passage</label>
          <select id="rdImpPass">
            ${['Passage 1', 'Passage 2', 'Passage 3', 'Other'].map(p => `<option value="${p}" ${(isEdit ? existing.passageNumber : 'Passage 1') === p ? 'selected' : ''}>${p}</option>`).join('')}
          </select>
        </div>
        <div class="field"><label>Tiêu đề bài đọc (Title) *</label><input id="rdImpTitle" placeholder="VD: Urban Farming" value="${escH(isEdit ? existing.title : '')}"></div>
      </div>
      <div class="field">
        <label>📄 Nội dung bài Reading gốc (Original Reading Passage) *</label>
        <textarea id="rdImpText" rows="9" placeholder="Dán nguyên văn bài Reading vào đây (cách nhau bằng dòng trống giữa các đoạn)...">${escH(isEdit ? existing.originalReadingText : '')}</textarea>
        <div class="small" style="margin-top:4px">🔒 Giữ nguyên 100% văn bản gốc. Nếu bạn sửa văn bản sau khi đã highlight, các ghi chú bị lệch vị trí sẽ tự động được gắn nhãn “Cần rà soát lại vị trí”.</div>
      </div>
      <details class="more" ${isEdit && (existing.questionsText || existing.answerKeyText || existing.explanationsText) ? 'open' : ''}>
        <summary>➕ Tùy chọn: Dán Câu hỏi, Đáp án & Giải thích (tách biệt khỏi Audio)</summary>
        <div class="field" style="margin-top:8px"><label>Questions (tùy chọn — mỗi câu bắt đầu bằng số 1., 2., ...)</label><textarea id="rdImpQ" rows="3" placeholder="1. Urban farming reduces food miles.&#10;2. ...">${escH(isEdit ? existing.questionsText : '')}</textarea></div>
        <div class="swm-grid-2">
          <div class="field"><label>Answer Key (tùy chọn)</label><textarea id="rdImpAns" rows="2" placeholder="1. TRUE&#10;2. FALSE">${escH(isEdit ? existing.answerKeyText : '')}</textarea></div>
          <div class="field"><label>Explanations (tùy chọn)</label><textarea id="rdImpExp" rows="2" placeholder="1. Đoạn 2 đề cập...">${escH(isEdit ? existing.explanationsText : '')}</textarea></div>
        </div>
      </details>
      <div class="row" style="justify-content:flex-end;gap:8px;margin-top:14px">
        <button type="button" class="secondary" id="rdImpCancel">Hủy</button>
        <button type="button" id="rdImpSave">💾 ${isEdit ? 'Lưu thay đổi' : 'Tạo Reading Workspace'}</button>
      </div>
    `;
    dlg.querySelector('#rdImpClose').onclick = () => dlg.close();
    dlg.querySelector('#rdImpCancel').onclick = () => dlg.close();
    dlg.querySelector('#rdImpSave').onclick = () => {
      const title = dlg.querySelector('#rdImpTitle').value.trim();
      const orig = dlg.querySelector('#rdImpText').value.trim();
      if (!title || !orig) return alert('Vui lòng nhập Tiêu đề và Nội dung bài Reading gốc.');
      const qText = dlg.querySelector('#rdImpQ').value.trim();
      const ansText = dlg.querySelector('#rdImpAns').value.trim();
      const expText = dlg.querySelector('#rdImpExp').value.trim();
      const now = new Date().toISOString();
      const list = getReadings();

      let parsedQuestions = isEdit && Array.isArray(existing.structuredQuestions) ? existing.structuredQuestions : [];
      if (!parsedQuestions.length && qText && window.SWM_RD_Q) {
        parsedQuestions = SWM_RD_Q.parseQuestionsFromRawText(qText, ansText, expText);
      }

      if (isEdit) {
        const idx = list.findIndex(r => r.id === existing.id);
        if (idx >= 0) {
          list[idx] = Object.assign({}, list[idx], {
            source: dlg.querySelector('#rdImpSource').value.trim() || 'Cambridge IELTS',
            testNumber: dlg.querySelector('#rdImpTest').value.trim(),
            passageNumber: dlg.querySelector('#rdImpPass').value,
            title,
            originalReadingText: orig,
            questionsText: qText,
            answerKeyText: ansText,
            explanationsText: expText,
            structuredQuestions: parsedQuestions,
            updatedAt: now
          });
        }
        saveReadings(list);
        activePassageId = existing.id;
      } else {
        const id = uid('rd');
        list.unshift({
          id,
          readingId: id,
          source: dlg.querySelector('#rdImpSource').value.trim() || 'Cambridge IELTS',
          testNumber: dlg.querySelector('#rdImpTest').value.trim(),
          passageNumber: dlg.querySelector('#rdImpPass').value,
          title,
          originalReadingText: orig,
          questionsText: qText,
          answerKeyText: ansText,
          explanationsText: expText,
          structuredQuestions: parsedQuestions,
          questionSetVersion: 1,
          highlightedRanges: [],
          audioSettings: null,
          audioMeta: null,
          createdAt: now,
          updatedAt: now
        });
        saveReadings(list);
        activePassageId = id;
      }
      dlg.close();
      activeTab = 'reading';
      renderReadingView();
      if (window.SWM && SWM.toast) SWM.toast(isEdit ? 'Đã cập nhật Reading Passage ♡' : 'Đã tạo Reading Workspace mới ♡', 'ok');
    };
    if (!dlg.open) dlg.showModal();
  }

  // ===== 3. CATEGORY-AWARE ANNOTATION MODAL (5 CATEGORIES + MULTI-RANGE GRAMMAR) =====
  function openAnnotationModal(rd, opts = {}) {
    if (!window.SWM_RD_ANN) return;
    let dlg = document.getElementById('swmRdAnnDlg');
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'swmRdAnnDlg';
      dlg.style.maxWidth = '700px';
      dlg.style.width = '94vw';
      document.body.appendChild(dlg);
    }

    const allAnns = SWM_RD_ANN.getPassageAnnotations(rd);
    const existing = opts.annId ? allAnns.find(a => a.id === opts.annId) : null;
    const isEdit = !!existing;
    let localRanges = isEdit
      ? (existing.ranges || []).map(r => Object.assign({}, r))
      : (opts.anchor ? [Object.assign({}, opts.anchor)] : []);
    let localStructs = isEdit ? (existing.structures || []).slice() : [];
    const curCat = isEdit ? (existing.category || 'yellow') : (opts.category || 'yellow');
    const initTitle = isEdit ? (existing.title || '') : (opts.selectedText || (localRanges[0] && localRanges[0].exact) || '');

    const d = {
      title: initTitle,
      category: curCat,
      ipa: isEdit ? (existing.ipa || '') : '',
      pos: isEdit ? (existing.pos || '') : '',
      meaning: isEdit ? (existing.meaning || '') : '',
      definition: isEdit ? (existing.definition || '') : '',
      synonyms: isEdit ? (existing.synonyms || '') : '',
      antonyms: isEdit ? (existing.antonyms || '') : '',
      formula: isEdit ? (existing.formula || '') : '',
      grammarNote: isEdit ? (existing.grammarNote || '') : '',
      examples: isEdit ? (existing.examples || '') : '',
      relatedVocab: isEdit ? (existing.relatedVocab || '') : '',
      paraphrase: isEdit ? (existing.paraphrase || '') : '',
      questionRefs: isEdit ? (existing.questionRefs || '') : '',
      ieltsUsage: isEdit ? (existing.ieltsUsage || '') : '',
      tips: isEdit ? (existing.tips || '') : '',
      notes: isEdit ? (existing.notes || '') : '',
      savedGlobalId: isEdit ? (existing.savedGlobalId || '') : ''
    };

    dlg.innerHTML = `
      <div class="row" style="justify-content:space-between;align-items:center;margin-bottom:8px">
        <div>
          <h3 style="margin:0">${isEdit ? '✏️ Chỉnh sửa Ghi chú bài đọc' : '✨ Tạo Ghi chú bài đọc mới'}</h3>
          <div class="small">Thuộc: <b>${escH(rd.passageNumber)} — ${escH(rd.title)}</b></div>
        </div>
        <button type="button" class="secondary" id="annClose">✕</button>
      </div>

      <div class="swm-grid-2" style="margin-top:6px">
        <div class="field">
          <label>Nội dung / Từ / Cụm / Tiêu đề *</label>
          <div class="row" style="gap:6px">
            <input id="annTitle" value="${escH(d.title)}" style="flex:1">
            <button type="button" class="icon" id="annSpeakBtn" title="Nghe phát âm">🔊</button>
          </div>
        </div>
        <div class="field">
          <label>Loại ghi chú (5 danh mục)</label>
          <select id="annCat">
            ${SWM_RD_ANN.CATEGORIES.map(c => `<option value="${c.id}" ${d.category === c.id ? 'selected' : ''}>${c.emoji} ${escH(c.label)}</option>`).join('')}
          </select>
        </div>
      </div>

      <div class="field" id="annRangesSec">
        <label>📍 Các đoạn văn bản được gắn kết (${localRanges.length} đoạn — Grammar hỗ trợ nhiều đoạn không liền nhau)</label>
        <div id="annRangeList" style="display:flex;flex-direction:column;gap:6px"></div>
        <div class="row" style="gap:6px;margin-top:6px;flex-wrap:wrap">
          ${isEdit ? '<button type="button" class="soft" id="annPickMoreRange">🔗 ＋ Chọn thêm đoạn từ bài đọc</button>' : '<span class="small">💡 Sau khi lưu ghi chú Grammar, bạn có thể bấm “🔗 ＋ Thêm đoạn” để ghép thêm các phần không liền nhau (Subject / Verb / Clause...).</span>'}
        </div>
      </div>

      <div class="swm-grid-2" data-cat-group="yellow pink">
        <div class="field"><label>Phiên âm (IPA)</label><input id="annIpa" placeholder="/səˈsteɪ.nə.bəl/" value="${escH(d.ipa)}"></div>
        <div class="field"><label>Từ loại (POS)</label><input id="annPos" placeholder="adj, verb, noun, phrase..." value="${escH(d.pos)}"></div>
      </div>

      <div class="swm-grid-2" data-cat-group="yellow pink blue">
        <div class="field"><label>Nghĩa tiếng Việt</label><input id="annMeaning" placeholder="Nghĩa / dịch tiếng Việt..." value="${escH(d.meaning)}"></div>
        <div class="field"><label>Định nghĩa / Cách dùng (English)</label><input id="annDef" placeholder="English meaning / usage..." value="${escH(d.definition)}"></div>
      </div>

      <div class="swm-grid-2" data-cat-group="blue">
        <div class="field"><label>🧩 Công thức / Cấu trúc (Pattern / Formula)</label><input id="annFormula" placeholder="VD: Not only + aux + S + V, but also..." value="${escH(d.formula)}"></div>
        <div class="field"><label>📘 Giải thích ngữ pháp (Tiếng Việt)</label><input id="annGrammarNote" placeholder="Đảo ngữ nhấn mạnh, mệnh đề quan hệ..." value="${escH(d.grammarNote)}"></div>
      </div>

      <div class="swm-grid-2" data-cat-group="green">
        <div class="field"><label>🔄 Paraphrase / Dẫn chứng hỗ trợ</label><input id="annParaphrase" placeholder="Cách diễn đạt tương đương trong câu hỏi..." value="${escH(d.paraphrase)}"></div>
        <div class="field"><label>🔗 Câu hỏi liên quan (Question Refs)</label><input id="annQRefs" placeholder="VD: Q1, Q4, Q7" value="${escH(d.questionRefs)}"></div>
      </div>

      <div class="swm-grid-2" data-cat-group="yellow pink">
        <div class="field"><label>Synonyms</label><input id="annSyn" placeholder="eco-friendly, viable..." value="${escH(d.synonyms)}"></div>
        <div class="field"><label>Related Vocabulary / Collocations / Idioms</label><input id="annRelVocab" placeholder="sustainable growth, take into account..." value="${escH(d.relatedVocab)}"></div>
      </div>

      <div class="field" data-cat-group="yellow pink blue">
        <label>🧩 Related Structures (tùy chọn)</label>
        <div id="annStructList" style="display:flex;flex-direction:column;gap:5px;margin-bottom:5px"></div>
        <div class="row" style="gap:6px">
          <input id="annStructIn" placeholder="VD: play a crucial role in + V-ing..." style="flex:1">
          <button type="button" class="soft" id="annStructAdd">＋ Thêm</button>
        </div>
      </div>

      <div class="field" data-cat-group="yellow pink blue green"><label>Câu ví dụ (mỗi câu 1 dòng)</label><textarea id="annExamples" rows="2" placeholder="Governments should promote sustainable development.">${escH(d.examples)}</textarea></div>

      <div class="swm-grid-2" data-cat-group="yellow pink blue green purple">
        <div class="field"><label>IELTS Usage / Reading Strategy</label><input id="annUsage" placeholder="Writing Task 2 · Skimming / Paraphrase tip..." value="${escH(d.ieltsUsage)}"></div>
        <div class="field"><label>Tips / Lỗi cần tránh</label><input id="annTips" placeholder="Tránh nhầm với..." value="${escH(d.tips)}"></div>
      </div>

      <div class="field"><label>Ghi chú cá nhân (Personal Notes)</label><textarea id="annNotes" rows="2" placeholder="Ghi chú tự do, nhận xét của giáo viên, điều cần nhớ...">${escH(d.notes)}</textarea></div>

      <div class="row" style="justify-content:space-between;margin-top:14px;flex-wrap:wrap;gap:8px">
        <div>
          ${isEdit ? '<button type="button" class="danger" id="annDelBtn">🗑️ Xóa ghi chú</button>' : ''}
        </div>
        <div class="row" style="gap:6px;flex-wrap:wrap">
          <button type="button" class="soft" id="annSavePassage">💾 Lưu vào Bài đọc</button>
          <button type="button" id="annSaveGlobal">🌍 Lưu + Global Knowledge Base</button>
        </div>
      </div>
    `;

    function updateCatVisibility() {
      const cat = dlg.querySelector('#annCat').value;
      dlg.querySelectorAll('[data-cat-group]').forEach(el => {
        const allowed = el.dataset.catGroup.split(/\s+/);
        el.style.display = allowed.includes(cat) ? '' : 'none';
      });
    }
    updateCatVisibility();
    dlg.querySelector('#annCat').onchange = updateCatVisibility;

    function drawRanges() {
      const box = dlg.querySelector('#annRangeList');
      if (!localRanges.length) {
        box.innerHTML = '<div class="small">Chưa gắn đoạn văn cụ thể (ghi chú chung cho bài đọc).</div>';
        return;
      }
      box.innerHTML = localRanges.map((r, i) => `
        <div class="row" style="gap:6px;align-items:center;background:#FFF9F7;padding:5px 8px;border-radius:8px;border:1px solid var(--line)">
          <span class="pill">${escH((r.paraId || 'p0').toUpperCase())}</span>
          <span class="small" style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">“${escH(r.exact)}”</span>
          <input type="text" class="ann-role-inp" data-ridx="${i}" value="${escH(r.role || '')}" placeholder="Vai trò (VD: Subject, Verb...)" style="width:140px;font-size:12px;padding:4px 7px">
          <button type="button" class="icon" data-rdel="${i}" title="Bỏ đoạn này">✕</button>
        </div>
      `).join('');
    }
    drawRanges();

    dlg.querySelector('#annRangeList').addEventListener('input', e => {
      const inp = e.target.closest('.ann-role-inp');
      if (inp) localRanges[Number(inp.dataset.ridx)].role = inp.value;
    });
    dlg.querySelector('#annRangeList').addEventListener('click', e => {
      const del = e.target.closest('[data-rdel]');
      if (del) { localRanges.splice(Number(del.dataset.rdel), 1); drawRanges(); }
    });

    function drawStructs() {
      const box = dlg.querySelector('#annStructList');
      if (!localStructs.length) { box.innerHTML = ''; return; }
      box.innerHTML = localStructs.map((st, i) => `
        <div class="row" style="gap:6px;align-items:center">
          <input type="text" class="ann-st-inp" data-sidx="${i}" value="${escH(st)}" style="flex:1">
          <button type="button" class="icon" data-say="${escH(st)}" data-lang="en">🔊</button>
          <button type="button" class="icon" data-sdel="${i}">✕</button>
        </div>
      `).join('');
    }
    drawStructs();
    dlg.querySelector('#annStructList').addEventListener('input', e => {
      const inp = e.target.closest('.ann-st-inp');
      if (inp) localStructs[Number(inp.dataset.sidx)] = inp.value;
    });
    dlg.querySelector('#annStructList').addEventListener('click', e => {
      const del = e.target.closest('[data-sdel]');
      if (del) { localStructs.splice(Number(del.dataset.sdel), 1); drawStructs(); }
    });
    dlg.querySelector('#annStructAdd').onclick = () => {
      const inp = dlg.querySelector('#annStructIn');
      const v = inp.value.trim();
      if (!v) return;
      localStructs.push(v);
      inp.value = '';
      drawStructs();
    };

    dlg.querySelector('#annClose').onclick = () => dlg.close();
    dlg.querySelector('#annSpeakBtn').onclick = () => {
      const w = dlg.querySelector('#annTitle').value.trim();
      if (w && window.SWM_TTS) SWM_TTS.speak(w, { lang: 'en', mode: 'auto' });
    };

    const pickMoreBtn = dlg.querySelector('#annPickMoreRange');
    if (pickMoreBtn && isEdit) {
      pickMoreBtn.onclick = () => {
        multiRangeTargetAnnId = existing.id;
        activeAnnId = existing.id;
        renderHlBarButtons();
        dlg.close();
        activeTab = 'reading';
        renderReadingView();
        if (window.SWM && SWM.toast) SWM.toast('Hãy bôi đen thêm đoạn văn bất kỳ trong bài đọc để ghép vào ghi chú này 🔗', 'ok');
      };
    }

    function saveAnn(alsoGlobal) {
      const title = dlg.querySelector('#annTitle').value.trim();
      if (!title) return alert('Vui lòng nhập nội dung chính / từ / cụm.');
      const pendingSt = dlg.querySelector('#annStructIn').value.trim();
      if (pendingSt) localStructs.push(pendingSt);
      const cleanStructs = [...new Set(localStructs.map(s => String(s || '').trim()).filter(Boolean))];
      const cat = dlg.querySelector('#annCat').value;
      const now = new Date().toISOString();

      const rec = {
        id: isEdit ? existing.id : uid('ann'),
        legacyVocabId: isEdit ? (existing.legacyVocabId || '') : '',
        passageId: rd.id,
        readingId: rd.readingId || rd.id,
        category: cat,
        ranges: localRanges,
        title,
        ipa: dlg.querySelector('#annIpa').value.trim(),
        pos: dlg.querySelector('#annPos').value.trim(),
        meaning: dlg.querySelector('#annMeaning').value.trim(),
        definition: dlg.querySelector('#annDef').value.trim(),
        synonyms: dlg.querySelector('#annSyn').value.trim(),
        antonyms: d.antonyms || '',
        formula: dlg.querySelector('#annFormula').value.trim(),
        grammarNote: dlg.querySelector('#annGrammarNote').value.trim(),
        examples: dlg.querySelector('#annExamples').value.trim(),
        relatedVocab: dlg.querySelector('#annRelVocab').value.trim(),
        structures: cleanStructs,
        paraphrase: dlg.querySelector('#annParaphrase').value.trim(),
        questionRefs: dlg.querySelector('#annQRefs').value.trim(),
        ieltsUsage: dlg.querySelector('#annUsage').value.trim(),
        tips: dlg.querySelector('#annTips').value.trim(),
        notes: dlg.querySelector('#annNotes').value.trim(),
        savedGlobalId: d.savedGlobalId || '',
        createdAt: isEdit ? (existing.createdAt || now) : now,
        updatedAt: now
      };

      // Optional Save to Global Knowledge Base (englishPocketV3 + swmStructuresV1)
      if (alsoGlobal && typeof items !== 'undefined' && Array.isArray(items)) {
        let gItem = items.find(x => x.id === rec.savedGlobalId) || items.find(x => x.lang === 'en' && normK(x.phrase) === normK(title));
        if (!gItem) {
          gItem = {
            id: (typeof makeId === 'function' ? makeId() : uid('v')),
            lang: 'en',
            kind: title.split(/\s+/).length > 5 ? 'Mẫu câu' : 'Từ / cụm từ',
            phrase: title,
            meaning: rec.meaning || rec.grammarNote,
            pronunciation: rec.ipa,
            pos: rec.pos,
            definition: rec.definition,
            synonyms: rec.synonyms,
            idioms: rec.relatedVocab,
            relatedStructures: cleanStructs.slice(),
            example: rec.examples,
            notes: [rec.formula ? 'Pattern: ' + rec.formula : '', rec.grammarNote, rec.notes, rec.ieltsUsage ? 'IELTS: ' + rec.ieltsUsage : '', rec.tips ? 'Tip: ' + rec.tips : ''].filter(Boolean).join('\n'),
            source: `${rd.testNumber || rd.source} · ${rd.passageNumber}`,
            title: rd.title,
            status: (rec.meaning || rec.grammarNote) ? 'done' : 'pending',
            createdAt: now,
            updatedAt: now
          };
          items.unshift(gItem);
        } else {
          if (rec.meaning && !gItem.meaning) gItem.meaning = rec.meaning;
          if (rec.ipa && !gItem.pronunciation) gItem.pronunciation = rec.ipa;
          if (rec.examples && !gItem.example) gItem.example = rec.examples;
          if (cleanStructs.length) gItem.relatedStructures = [...new Set([...(gItem.relatedStructures || []), ...cleanStructs])];
          gItem.updatedAt = now;
        }
        rec.savedGlobalId = gItem.id;
        if (typeof persist === 'function') persist();

        if (window.SWM_VOCAB_HUB && (cleanStructs.length || rec.formula)) {
          const patterns = [...new Set([rec.formula, ...cleanStructs].filter(Boolean))];
          const allStrs = SWM_VOCAB_HUB.getStructures();
          let strChanged = false;
          patterns.forEach(pat => {
            let st = allStrs.find(s => normK(s.pattern) === normK(pat));
            if (!st) {
              allStrs.unshift({
                id: uid('str'),
                pattern: pat,
                meaningVi: rec.meaning || rec.grammarNote,
                grammarNote: rec.grammarNote,
                followingType: '',
                structureType: cat === 'blue' ? 'grammar' : 'noun_phrase',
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
            }
          });
          if (strChanged) SWM_VOCAB_HUB.saveStructures(allStrs);
        }
      }

      SWM_RD_ANN.upsertAnnotation(rec);
      activeAnnId = rec.id;
      dlg.close();
      renderReadingView();
      if (window.SWM && SWM.toast) {
        SWM.toast(alsoGlobal ? 'Đã lưu vào Bài đọc & Global Knowledge Base ♡' : 'Đã lưu ghi chú vào Bài đọc ✓', 'ok');
      }
    }

    dlg.querySelector('#annSavePassage').onclick = () => saveAnn(false);
    dlg.querySelector('#annSaveGlobal').onclick = () => saveAnn(true);

    const delBtn = dlg.querySelector('#annDelBtn');
    if (delBtn) delBtn.onclick = () => {
      if (!confirm(`Xóa ghi chú "${d.title}" khỏi bài đọc này? (Global Knowledge Base không bị xóa.)`)) return;
      SWM_RD_ANN.deleteAnnotation(existing.id);
      if (existing.legacyVocabId) {
        saveReadingVocabs(loadArr(RV_KEY).filter(x => x.id !== existing.legacyVocabId));
      }
      if (activeAnnId === existing.id) activeAnnId = '';
      if (multiRangeTargetAnnId === existing.id) { multiRangeTargetAnnId = ''; renderHlBarButtons(); }
      dlg.close();
      renderReadingView();
      SWM.toast('Đã xóa ghi chú.');
    };

    if (!dlg.open) dlg.showModal();
  }

  // ===== 4. READING TO LISTENING AUDIO GENERATION & PLAYER (ONLY originalReadingText!) =====
  function getAudioSettingsFor(rd) {
    const g = window.SWM_TTS ? SWM_TTS.getPrefs() : { accent: 'en-US', gender: 'auto', style: 'news', rate: 0.95, pause: 'normal' };
    return Object.assign({ accent: g.accent, gender: g.gender, style: g.style, rate: g.rate, pause: g.pause, includeTitle: false }, rd.audioSettings || {});
  }

  function extractSpokenParagraphs(rd, settings) {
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
      SWM.toast('Audio cho Passage này đã sẵn sàng ♡', 'ok');
      return initPlayerForReading(rd);
    }

    const totalWords = paras.join(' ').split(/\s+/).filter(Boolean).length;
    const estTotalSec = Math.max(1, Math.round((totalWords / (155 * Number(settings.rate || 0.95))) * 60));
    const all = getReadings();
    const cur = all.find(x => x.id === rd.id);
    if (cur) {
      cur.audioSettings = settings;
      cur.audioMeta = { textHash, paragraphCount: paras.length, wordCount: totalWords, estTotalSec, generatedAt: new Date().toISOString() };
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
      onUpdate: st => { playerState = st; updatePlayerDom(); },
      onComplete: () => { if (window.SWM && SWM.toast) SWM.toast('Đã nghe hết bài Reading ♡', 'ok'); }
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
    const wrongWords = [], missedWords = [], htmlParts = [];
    let ui = 0;
    for (let oi = 0; oi < origTokens.length; oi++) {
      const ow = cleanW(origTokens[oi]);
      if (ui < userSet.length && userSet[ui] === ow) {
        correct++; htmlParts.push(`<span class="dict-ok">${escH(origTokens[oi])}</span>`); ui++;
      } else {
        const aheadU = userSet.slice(ui, ui + 4).indexOf(ow);
        if (aheadU > 0) {
          for (let k = 0; k < aheadU; k++) { wrongWords.push(userTokens[ui + k]); htmlParts.push(`<del class="dict-wrong">${escH(userTokens[ui + k])}</del>`); }
          correct++; htmlParts.push(`<span class="dict-ok">${escH(origTokens[oi])}</span>`); ui += aheadU + 1;
        } else {
          missedWords.push(origTokens[oi]); htmlParts.push(`<mark class="dict-miss">${escH(origTokens[oi])}</mark>`);
          if (ui < userSet.length && !origTokens.slice(oi + 1, oi + 4).map(cleanW).includes(userSet[ui])) { wrongWords.push(userTokens[ui]); ui++; }
        }
      }
    }
    const accuracy = origTokens.length ? Math.round((correct / origTokens.length) * 100) : 0;
    return { accuracy, correctWords: correct, totalWords: origTokens.length, wrongWords, missedWords, diffHtml: htmlParts.join(' ') };
  }

  // ===== 6. MAIN VIEW RENDERER (PRESERVING #swmPracticeBar!) =====
  function getInnerContainer() {
    const root = document.getElementById('readingView');
    if (!root) return null;
    let inner = document.getElementById('swmReadingInner');
    if (!inner) {
      const existingBar = document.getElementById('swmPracticeBar');
      root.innerHTML = '';
      if (existingBar) root.appendChild(existingBar);
      inner = document.createElement('div');
      inner.id = 'swmReadingInner';
      root.appendChild(inner);
    }
    return inner;
  }

  function renderReadingView() {
    const root = getInnerContainer();
    if (!root) return;
    const list = getReadings();
    const rd = getActiveReading();

    if (!rd) {
      root.innerHTML = `
        <div class="panel">
          <div class="row" style="justify-content:space-between;align-items:center">
            <div>
              <h2 style="margin:0;font-family:var(--serif)">📖 IELTS Reading Workspace</h2>
              <p class="small" style="margin:4px 0 0">Dán đề IELTS Reading, highlight 5 màu tương tác với Annotation Rail bên phải, ghép nhiều đoạn Grammar, chế độ Study/Recall, làm bài tập có chấm điểm và phân tích tiến bộ.</p>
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

    const annotations = window.SWM_RD_ANN ? SWM_RD_ANN.getPassageAnnotations(rd) : [];
    const attempts = window.SWM_RD_Q ? SWM_RD_Q.getAllAttempts(rd.id) : [];
    const dictationLogs = getPracticeLogs(rd.id).filter(x => x.kind !== 'reading_attempt');
    const qCount = Array.isArray(rd.structuredQuestions) ? rd.structuredQuestions.length : 0;
    const vocabAnns = annotations.filter(a => a.category === 'yellow' || a.category === 'pink');
    const structAnns = annotations.filter(a => a.category === 'blue' || (a.structures && a.structures.length) || a.formula);
    const noteAnns = annotations.filter(a => a.category === 'green' || a.category === 'purple' || a.notes || a.tips);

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
          <button type="button" class="swm-vhub-tab ${activeTab === 'reading' ? 'active' : ''}" data-rdtab="reading">📖 Reading <span class="swm-tab-cnt">${annotations.length}</span></button>
          <button type="button" class="swm-vhub-tab ${activeTab === 'questions' ? 'active' : ''}" data-rdtab="questions">📝 Câu hỏi <span class="swm-tab-cnt">${qCount}</span></button>
          <button type="button" class="swm-vhub-tab ${activeTab === 'vocab' ? 'active' : ''}" data-rdtab="vocab">📘 Vocabulary <span class="swm-tab-cnt">${vocabAnns.length}</span></button>
          <button type="button" class="swm-vhub-tab ${activeTab === 'structures' ? 'active' : ''}" data-rdtab="structures">🧩 Grammar & Struct <span class="swm-tab-cnt">${structAnns.length}</span></button>
          <button type="button" class="swm-vhub-tab ${activeTab === 'notes' ? 'active' : ''}" data-rdtab="notes">📝 Ideas & Notes <span class="swm-tab-cnt">${noteAnns.length}</span></button>
          <button type="button" class="swm-vhub-tab ${activeTab === 'listening' ? 'active' : ''}" data-rdtab="listening">🎧 Audio</button>
          <button type="button" class="swm-vhub-tab ${activeTab === 'history' ? 'active' : ''}" data-rdtab="history">📊 History <span class="swm-tab-cnt">${attempts.length + dictationLogs.length}</span></button>
        </div>
      </div>

      <div id="rdTabBody"></div>
    `;

    root.querySelector('#rdImportTopBtn').onclick = () => openReadingImportModal();
    root.querySelector('#rdEditCurBtn').onclick = () => openReadingImportModal(rd);
    root.querySelector('#rdDelCurBtn').onclick = () => {
      if (!confirm(`Xóa bài Reading "${rd.title}"? (Global Knowledge Base và lịch sử làm bài không bị mất nếu bạn giữ lại.)`)) return;
      stopActivePlayer();
      saveReadings(getReadings().filter(x => x.id !== rd.id));
      activePassageId = '';
      multiRangeTargetAnnId = '';
      renderHlBarButtons();
      renderReadingView();
      SWM.toast('Đã xóa bài Reading.');
    };
    root.querySelector('#rdPassageSelect').onchange = e => {
      stopActivePlayer();
      activePassageId = e.target.value;
      activeAnnId = '';
      multiRangeTargetAnnId = '';
      reviewingAttemptId = '';
      compareSelection = [];
      recallRevealedIds = new Set();
      renderHlBarButtons();
      dictActive = false; dictReveal = false; dictLastResult = null;
      renderReadingView();
    };
    root.querySelectorAll('[data-rdtab]').forEach(b => {
      b.onclick = () => { activeTab = b.dataset.rdtab; renderReadingView(); };
    });

    const body = root.querySelector('#rdTabBody');
    if (activeTab === 'reading') renderTabReading(body, rd, annotations);
    else if (activeTab === 'questions') renderTabQuestions(body, rd);
    else if (activeTab === 'vocab') renderTabVocab(body, rd, vocabAnns);
    else if (activeTab === 'structures') renderTabStructures(body, rd, structAnns);
    else if (activeTab === 'notes') renderTabNotes(body, rd, noteAnns);
    else if (activeTab === 'listening') renderTabListening(body, rd);
    else if (activeTab === 'history') renderTabHistory(body, rd, attempts, dictationLogs);
  }

  // ===== 7. TAB 1: TWO-COLUMN READING PASSAGE + CONTEXTUAL ANNOTATION RAIL =====
  function renderTabReading(body, rd, annotations) {
    const viewPrefs = SWM_RD_ANN.getViewPrefs();
    const isRecall = viewPrefs.mode === 'recall';
    const vis = viewPrefs.visibleCategories;
    const { paragraphs, enriched, byPara } = SWM_RD_ANN.resolvePassageAnnotations(rd, annotations, viewPrefs);
    const visibleEnriched = enriched.filter(item =>
      item.catVisible && (railFilterCat === 'all' || item.ann.category === railFilterCat)
    );
    const needsReviewCount = enriched.filter(x => x.needsReview).length;
    const targetGrammarAnn = multiRangeTargetAnnId ? annotations.find(a => a.id === multiRangeTargetAnnId) : null;

    // Group rail items by primary text reference (paraId + first exact text) so multiple notes on same text appear together cleanly
    const railGroups = [];
    const groupMap = new Map();
    visibleEnriched.forEach(item => {
      const firstSeg = item.resolvedRanges[0];
      const gKey = firstSeg ? `${firstSeg.paraId}|${firstSeg.start}-${firstSeg.end}` : `unanchored|${item.ann.id}`;
      if (!groupMap.has(gKey)) {
        const g = { key: gKey, paraId: firstSeg ? firstSeg.paraId : '', paraLabel: firstSeg ? ('P' + (firstSeg.paraIndex + 1)) : 'Chung', anchorText: firstSeg ? firstSeg.exact : item.ann.title, items: [] };
        groupMap.set(gKey, g);
        railGroups.push(g);
      }
      groupMap.get(gKey).items.push(item);
    });

    body.innerHTML = `
      <div class="panel swm-rd-toolbar-panel">
        <div class="row" style="justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
          <div>
            <h3 style="margin:0">${escH(rd.title)}</h3>
            <div class="small">${escH(rd.source)}${rd.testNumber ? ' · ' + escH(rd.testNumber) : ''} · <strong>${escH(rd.passageNumber)}</strong> · ${paragraphs.length} đoạn</div>
          </div>
          <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center">
            <div class="swm-mode-seg" role="group" aria-label="Chế độ xem ghi chú">
              <button type="button" class="${!isRecall ? 'on' : ''}" id="rdModeStudy">📚 Study</button>
              <button type="button" class="${isRecall ? 'on' : ''}" id="rdModeRecall">🧠 Recall</button>
            </div>
            <button type="button" class="swm-mini-btn" id="rdFontDec" title="Giảm cỡ chữ">A-</button>
            <button type="button" class="swm-mini-btn" id="rdFontInc" title="Tăng cỡ chữ">A+</button>
            <select id="rdLineH" class="swm-mini-sel" title="Khoảng cách dòng">
              <option value="1.6" ${lineHeightVal === 1.6 ? 'selected' : ''}>1.6</option>
              <option value="1.85" ${lineHeightVal === 1.85 ? 'selected' : ''}>1.85</option>
              <option value="2.1" ${lineHeightVal === 2.1 ? 'selected' : ''}>2.1</option>
            </select>
            <button type="button" class="soft" id="rdGoListenBtn">🎧 Audio</button>
          </div>
        </div>

        <div class="swm-rd-catbar" style="margin-top:10px">
          ${SWM_RD_ANN.CATEGORIES.map(c => `
            <label class="swm-cat-toggle ${vis[c.id] !== false ? 'on' : 'off'}" style="--cat-bg:${c.bg};--cat-bd:${c.border};--cat-tx:${c.text}">
              <input type="checkbox" data-cat-vis="${c.id}" ${vis[c.id] !== false ? 'checked' : ''}>
              <span>${c.emoji} ${escH(c.short)}</span>
            </label>
          `).join('')}
          ${isRecall ? `<button type="button" class="swm-mini-btn" id="rdRecallHideAll">🙈 Ẩn lại tất cả (${recallRevealedIds.size})</button>` : ''}
          <button type="button" class="swm-mini-btn swm-mobile-rail-toggle" id="rdToggleMobileRail">📝 Ghi chú (${visibleEnriched.length}) ${mobileRailOpen ? '▲' : '▼'}</button>
        </div>

        ${targetGrammarAnn ? `
          <div class="swm-multi-banner">
            <span>🔗 <b>Đang ghép thêm đoạn cho Grammar:</b> “${escH(targetGrammarAnn.title)}” (${(targetGrammarAnn.ranges || []).length} đoạn) — Hãy bôi đen thêm bất kỳ cụm từ nào trong bài đọc!</span>
            <button type="button" class="secondary" id="rdStopMultiRange">✓ Xong</button>
          </div>
        ` : ''}

        ${needsReviewCount ? `
          <div class="notice" style="margin-top:8px;padding:8px 10px;font-size:12.5px">
            ⚠️ Có <b>${needsReviewCount}</b> ghi chú bị lệch vị trí sau khi chỉnh sửa bài đọc (gắn nhãn “Cần rà soát lại vị trí” ở cột ghi chú bên phải).
          </div>
        ` : ''}
      </div>

      <div class="swm-rd-split ${isRecall ? 'mode-recall' : 'mode-study'}">
        <div class="swm-rd-passage-col panel">
          <div class="small" style="margin-bottom:8px;opacity:.85">
            ${isRecall
              ? '🧠 <b>Chế độ Recall:</b> Nghĩa & giải thích đang ẩn. Bấm vào bất kỳ phần gạch chân nào trong bài để kiểm tra trí nhớ.'
              : '💡 Bôi đen từ / cụm / câu để tạo ghi chú 5 màu · Bấm vào highlight để xem & chỉnh sửa bên phải.'}
          </div>
          <div class="swm-rd-canvas" id="swmRdTextCanvas" style="font-size:${fontSizePx}px;line-height:${lineHeightVal}">
            ${paragraphs.map(p => `
              <div class="swm-rd-para" data-para-id="${escH(p.id)}" id="rd-para-${escH(p.id)}">
                <span class="swm-rd-para-tag">${escH(p.label)}</span>
                <div class="swm-rd-para-body">${SWM_RD_ANN.renderParagraphHtml(p, byPara[p.id] || [], { mode: viewPrefs.mode, activeAnnId, revealedIds: recallRevealedIds })}</div>
              </div>
            `).join('')}
          </div>
        </div>

        <aside class="swm-rd-rail-col panel ${mobileRailOpen ? 'mobile-open' : ''}" id="swmRdRail">
          <div class="row" style="justify-content:space-between;align-items:center;margin-bottom:8px;gap:6px;flex-wrap:wrap">
            <strong style="font-size:14px">📝 Annotation Rail (${visibleEnriched.length})</strong>
            <div class="row" style="gap:4px">
              <select id="rdRailCatFilter" class="swm-mini-sel" style="font-size:12px">
                <option value="all" ${railFilterCat === 'all' ? 'selected' : ''}>Tất cả màu</option>
                ${SWM_RD_ANN.CATEGORIES.map(c => `<option value="${c.id}" ${railFilterCat === c.id ? 'selected' : ''}>${c.emoji} ${escH(c.short)}</option>`).join('')}
              </select>
              <button type="button" class="swm-mini-btn" id="rdAddGeneralNote" title="Thêm ghi chú thủ công">＋</button>
            </div>
          </div>

          ${railGroups.length ? `<div class="swm-rd-rail-list">${railGroups.map(g => `
            <div class="swm-rail-group ${g.items.length > 1 ? 'grouped' : ''}">
              ${g.items.length > 1 ? `<div class="swm-rail-group-hdr"><span class="pill">${escH(g.paraLabel)}</span> <span>${g.items.length} ghi chú cùng đoạn: “${escH(g.anchorText.slice(0, 40))}${g.anchorText.length > 40 ? '…' : ''}”</span></div>` : ''}
              ${g.items.map(item => renderRailCard(item, isRecall)).join('')}
            </div>
          `).join('')}</div>` : `
            <div class="empty" style="padding:18px 12px;font-size:13px">
              Chưa có ghi chú nào hiển thị. Hãy bôi đen một từ, cụm từ hoặc cấu trúc ngữ pháp ở bài đọc bên trái để bắt đầu!
            </div>
          `}
        </aside>
      </div>
    `;

    // Bind toolbar controls
    body.querySelector('#rdModeStudy').onclick = () => { SWM_RD_ANN.saveViewPrefs({ mode: 'study' }); renderReadingView(); };
    body.querySelector('#rdModeRecall').onclick = () => { SWM_RD_ANN.saveViewPrefs({ mode: 'recall' }); recallRevealedIds = new Set(); renderReadingView(); };
    body.querySelector('#rdFontDec').onclick = () => { fontSizePx = Math.max(13, fontSizePx - 1); renderReadingView(); };
    body.querySelector('#rdFontInc').onclick = () => { fontSizePx = Math.min(24, fontSizePx + 1); renderReadingView(); };
    body.querySelector('#rdLineH').onchange = e => { lineHeightVal = parseFloat(e.target.value); renderReadingView(); };
    body.querySelector('#rdGoListenBtn').onclick = () => { activeTab = 'listening'; generateReadingAudio(rd); };
    body.querySelector('#rdToggleMobileRail').onclick = () => { mobileRailOpen = !mobileRailOpen; renderReadingView(); };
    body.querySelector('#rdRailCatFilter').onchange = e => { railFilterCat = e.target.value; renderReadingView(); };
    body.querySelector('#rdAddGeneralNote').onclick = () => openAnnotationModal(rd, { category: 'purple' });

    const hideAllBtn = body.querySelector('#rdRecallHideAll');
    if (hideAllBtn) hideAllBtn.onclick = () => { recallRevealedIds = new Set(); renderReadingView(); };
    const stopMultiBtn = body.querySelector('#rdStopMultiRange');
    if (stopMultiBtn) stopMultiBtn.onclick = () => { multiRangeTargetAnnId = ''; renderHlBarButtons(); renderReadingView(); };

    body.querySelectorAll('[data-cat-vis]').forEach(chk => {
      chk.onchange = () => {
        SWM_RD_ANN.saveViewPrefs({ visibleCategories: { [chk.dataset.catVis]: chk.checked } });
        renderReadingView();
      };
    });

    // Passage text selection & highlight click
    const canvas = body.querySelector('#swmRdTextCanvas');
    if (canvas) {
      const handleSelection = () => {
        setTimeout(() => {
          const selInfo = SWM_RD_ANN.computeSelectionAnchor(canvas, paragraphs);
          if (!selInfo) { hideHlBar(); return; }
          pendingSel = { rd, anchor: selInfo.anchor };
          renderHlBarButtons();
          hlBar.style.top = Math.max(8, selInfo.rect.top + window.scrollY - 46) + 'px';
          hlBar.style.left = Math.max(8, Math.min(window.innerWidth - 280, selInfo.rect.left + window.scrollX)) + 'px';
          hlBar.classList.remove('hidden');
        }, 10);
      };
      canvas.addEventListener('mouseup', handleSelection);
      canvas.addEventListener('touchend', handleSelection);

      canvas.addEventListener('click', e => {
        const mk = e.target.closest('mark[data-ann-id]');
        if (!mk) return;
        e.stopPropagation();
        hideHlBar();
        const ids = String(mk.dataset.annIds || mk.dataset.annId).split(',').filter(Boolean);
        const primaryId = ids[0];
        activeAnnId = primaryId;
        if (isRecall) {
          ids.forEach(id => recallRevealedIds.add(id));
          mobileRailOpen = true;
        }
        renderReadingView();
        setTimeout(() => focusRailCard(primaryId), 30);
      });

      // Multi-segment hover synchronization (hovering one Grammar segment illuminates all linked segments!)
      canvas.addEventListener('mouseover', e => {
        const mk = e.target.closest('mark[data-ann-id]');
        if (!mk) return;
        const id = mk.dataset.annId;
        canvas.querySelectorAll(`mark[data-ann-ids*="${CSS.escape(id)}"]`).forEach(el => el.classList.add('rd-hl-hover'));
      });
      canvas.addEventListener('mouseout', e => {
        const mk = e.target.closest('mark[data-ann-id]');
        if (!mk) return;
        canvas.querySelectorAll('.rd-hl-hover').forEach(el => el.classList.remove('rd-hl-hover'));
      });
    }

    // Rail card interactions: click card -> scroll to & pulse highlight; edit/delete/add-segment/reveal
    const rail = body.querySelector('#swmRdRail');
    if (rail) {
      rail.addEventListener('click', e => {
        const editBtn = e.target.closest('[data-rail-edit]');
        if (editBtn) { e.stopPropagation(); openAnnotationModal(rd, { annId: editBtn.dataset.railEdit }); return; }

        const delBtn = e.target.closest('[data-rail-del]');
        if (delBtn) {
          e.stopPropagation();
          const annId = delBtn.dataset.railDel;
          if (!confirm('Xóa ghi chú này khỏi bài đọc?')) return;
          SWM_RD_ANN.deleteAnnotation(annId);
          if (activeAnnId === annId) activeAnnId = '';
          if (multiRangeTargetAnnId === annId) { multiRangeTargetAnnId = ''; renderHlBarButtons(); }
          renderReadingView();
          SWM.toast('Đã xóa ghi chú.');
          return;
        }

        const addSegBtn = e.target.closest('[data-rail-addseg]');
        if (addSegBtn) {
          e.stopPropagation();
          multiRangeTargetAnnId = addSegBtn.dataset.railAddseg;
          activeAnnId = multiRangeTargetAnnId;
          renderHlBarButtons();
          renderReadingView();
          SWM.toast('Hãy bôi đen thêm đoạn văn trong bài đọc để ghép vào Grammar này 🔗', 'ok');
          return;
        }

        const revBtn = e.target.closest('[data-rail-reveal]');
        if (revBtn) {
          e.stopPropagation();
          const id = revBtn.dataset.railReveal;
          if (recallRevealedIds.has(id)) recallRevealedIds.delete(id);
          else recallRevealedIds.add(id);
          renderReadingView();
          return;
        }

        if (e.target.closest('[data-say]')) return;

        const card = e.target.closest('[data-rail-card]');
        if (card) {
          const annId = card.dataset.railCard;
          activeAnnId = annId;
          scrollToHighlight(annId);
          rail.querySelectorAll('.swm-rail-card').forEach(c => c.classList.toggle('active', c.dataset.railCard === annId));
        }
      });
    }
  }

  function renderRailCard(item, isRecall) {
    const a = item.ann;
    const cat = SWM_RD_ANN.CAT_MAP[a.category] || SWM_RD_ANN.CATEGORIES[0];
    const isActive = activeAnnId === a.id;
    const isHiddenRecall = isRecall && !recallRevealedIds.has(a.id);
    const paraTags = [...new Set(item.resolvedRanges.map(r => 'P' + (r.paraIndex + 1)))];
    const isMulti = (a.ranges || []).length > 1;

    return `
      <article class="swm-rail-card ${isActive ? 'active' : ''} ${item.needsReview ? 'needs-review' : ''}" data-rail-card="${escH(a.id)}" style="border-left:4px solid ${cat.border}">
        <div class="row" style="justify-content:space-between;align-items:flex-start;gap:4px">
          <div class="row" style="gap:4px;align-items:center;flex-wrap:wrap">
            <span class="swm-rail-cat" style="background:${cat.bg};color:${cat.text}">${cat.emoji} ${escH(cat.short)}</span>
            ${paraTags.map(pt => `<span class="pill">${escH(pt)}</span>`).join('')}
            ${isMulti ? `<span class="pill" title="Nhiều đoạn không liền nhau">🔗 ${(a.ranges || []).length} đoạn</span>` : ''}
            ${item.needsReview ? '<span class="swm-q-badge warn">⚠️ Cần rà soát lại vị trí</span>' : ''}
          </div>
          <div class="row" style="gap:2px">
            ${a.category === 'yellow' || a.category === 'pink' ? `<button type="button" class="icon" data-say="${escH(a.title)}" data-lang="en" title="Nghe phát âm">🔊</button>` : ''}
            ${a.category === 'blue' ? `<button type="button" class="icon" data-rail-addseg="${escH(a.id)}" title="Ghép thêm đoạn không liền nhau">🔗</button>` : ''}
            <button type="button" class="icon" data-rail-edit="${escH(a.id)}" title="Sửa">✏️</button>
            <button type="button" class="icon" data-rail-del="${escH(a.id)}" title="Xóa">🗑️</button>
          </div>
        </div>

        <div class="swm-rail-title">${escH(a.title)} ${a.pos ? `<span class="small">(${escH(a.pos)})</span>` : ''}</div>

        ${isHiddenRecall ? `
          <div class="swm-recall-mask">
            <span class="small">🧠 Đang ẩn trong Recall Mode</span>
            <button type="button" class="swm-mini-btn" data-rail-reveal="${escH(a.id)}">👁️ Hiện ghi chú</button>
          </div>
        ` : `
          ${a.ipa ? `<div class="small" style="opacity:.8">${escH(a.ipa)}</div>` : ''}
          ${isMulti ? `<div class="swm-rail-segs">${(a.ranges || []).map((r, idx) => `<span class="swm-seg-chip">${r.role ? `<b>${escH(r.role)}:</b> ` : `#${idx + 1} `}“${escH(r.exact)}”</span>`).join('')}</div>` : ''}
          ${a.meaning ? `<div class="swm-rail-meaning">${escH(a.meaning)}</div>` : ''}
          ${a.formula ? `<div class="small" style="margin-top:3px"><b>🧩 Cấu trúc:</b> <code>${escH(a.formula)}</code></div>` : ''}
          ${a.grammarNote ? `<div class="small" style="margin-top:2px">${escH(a.grammarNote)}</div>` : ''}
          ${a.definition ? `<div class="small" style="margin-top:2px;opacity:.85">${escH(a.definition)}</div>` : ''}
          ${a.paraphrase ? `<div class="small" style="margin-top:3px"><b>🔄 Paraphrase:</b> ${escH(a.paraphrase)}</div>` : ''}
          ${a.questionRefs ? `<div class="small" style="margin-top:2px"><b>🔗 Câu hỏi:</b> ${escH(a.questionRefs)}</div>` : ''}
          ${a.examples ? `<div class="small" style="margin-top:4px;font-style:italic">“${escH(a.examples.split('\n')[0])}”</div>` : ''}
          ${a.notes ? `<div class="small" style="margin-top:4px;white-space:pre-line">${escH(a.notes)}</div>` : ''}
          ${isRecall ? `<button type="button" class="swm-mini-btn" style="margin-top:5px" data-rail-reveal="${escH(a.id)}">🙈 Ẩn lại</button>` : ''}
        `}
      </article>
    `;
  }

  function scrollToHighlight(annId) {
    const marks = document.querySelectorAll(`#swmRdTextCanvas mark[data-ann-ids*="${CSS.escape(annId)}"]`);
    if (!marks.length) return;
    marks[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
    marks.forEach(m => {
      m.classList.remove('rd-hl-pulse');
      void m.offsetWidth;
      m.classList.add('rd-hl-pulse');
    });
  }

  function focusRailCard(annId) {
    const card = document.querySelector(`#swmRdRail [data-rail-card="${CSS.escape(annId)}"]`);
    if (card) card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function jumpToPassageParagraph(paraRef) {
    const m = String(paraRef || '').match(/(\d+)/);
    const paraId = m ? ('p' + Math.max(0, Number(m[1]) - 1)) : 'p0';
    activeTab = 'reading';
    renderReadingView();
    setTimeout(() => {
      const el = document.getElementById('rd-para-' + paraId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.classList.add('swm-para-flash');
        setTimeout(() => el.classList.remove('swm-para-flash'), 1800);
      }
    }, 60);
  }

  // ===== 8. TAB 2: INTERACTIVE READING QUESTIONS & SUBMISSION =====
  function renderTabQuestions(body, rd) {
    if (!window.SWM_RD_Q) return;
    const questions = Array.isArray(rd.structuredQuestions) ? rd.structuredQuestions : [];
    const attempts = SWM_RD_Q.getAllAttempts(rd.id);

    // If currently reviewing a submitted attempt
    if (reviewingAttemptId) {
      const att = SWM_RD_Q.getAllAttempts().find(a => a.id === reviewingAttemptId || a.attemptId === reviewingAttemptId);
      if (att) {
        body.innerHTML = `
          <div class="panel">
            <div class="row" style="justify-content:space-between;align-items:center;margin-bottom:8px">
              <button type="button" class="secondary" id="rqBackToQuiz">← Quay lại bộ câu hỏi</button>
              <span class="small">Đã lưu độc lập vào Practice History</span>
            </div>
            ${SWM_RD_Q.renderAttemptReviewHtml(att, { onlyWrong: reviewOnlyWrong })}
          </div>
        `;
        body.querySelector('#rqBackToQuiz').onclick = () => { reviewingAttemptId = ''; reviewOnlyWrong = false; renderReadingView(); };
        bindAttemptReviewEvents(body, rd);
        return;
      }
      reviewingAttemptId = '';
    }

    if (!quizDrafts[rd.id]) quizDrafts[rd.id] = {};
    if (!quizStartMs[rd.id] && questions.length) quizStartMs[rd.id] = Date.now();
    const draft = quizDrafts[rd.id];
    const answeredCount = questions.filter(q => draft[q.id] && String(draft[q.id].answer || '').trim()).length;
    const markedCount = questions.filter(q => draft[q.id] && draft[q.id].marked).length;

    body.innerHTML = `
      <div class="panel">
        <div class="row" style="justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px">
          <div>
            <h3 style="margin:0">📝 Câu hỏi tương tác — ${escH(rd.passageNumber)} (${questions.length} câu)</h3>
            <div class="small">Đã trả lời: <b>${answeredCount}/${questions.length}</b> · Đánh dấu xem lại: <b>${markedCount}</b> · Đã nộp: <b>${attempts.length}</b> lần</div>
          </div>
          <div class="row" style="gap:6px;flex-wrap:wrap">
            ${rd.questionsText && !questions.length ? '<button type="button" class="soft" id="rqAutoParseBtn">✨ Tách câu hỏi từ văn bản đã dán</button>' : ''}
            <button type="button" id="rqAddQBtn">＋ Thêm câu hỏi</button>
            ${questions.length ? '<button type="button" class="secondary" id="rqResetDraftBtn">↺ Xóa nháp</button>' : ''}
          </div>
        </div>

        ${questions.length ? `
          <div style="display:flex;flex-direction:column;gap:10px">
            ${questions.map(q => {
              const st = draft[q.id] || {};
              const tObj = SWM_RD_Q.QTYPE_MAP[q.type] || SWM_RD_Q.QTYPE_MAP.short_answer;
              return `
                <article class="swm-rq-card ${st.marked ? 'marked' : ''}">
                  <div class="row" style="justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px">
                    <div class="row" style="gap:6px;align-items:center">
                      <strong>Q${escH(q.number)}</strong>
                      <span class="pill">${escH(tObj.label)}</span>
                      ${!q.answerKey ? '<span class="small" style="color:#9A6700">(Chưa có đáp án gốc)</span>' : ''}
                    </div>
                    <div class="row" style="gap:4px">
                      <button type="button" class="swm-mini-btn ${st.marked ? 'active' : ''}" data-q-mark="${escH(q.id)}">⚑ Xem lại</button>
                      ${q.evidencePara ? `<button type="button" class="swm-mini-btn" data-jump-para="${escH(q.evidencePara)}">📍 ${escH(q.evidencePara)}</button>` : ''}
                      <button type="button" class="icon" data-q-edit="${escH(q.id)}" title="Sửa câu hỏi">✏️</button>
                    </div>
                  </div>
                  <div style="margin-bottom:8px;font-size:14px;white-space:pre-line">${escH(q.prompt)}</div>
                  ${SWM_RD_Q.renderQuestionInput(q, st.answer || '', false)}
                  <div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap">
                    <input type="text" class="swm-rq-note-inp" data-q-note="${escH(q.id)}" value="${escH(st.note || '')}" placeholder="📝 Ghi chú cá nhân / lý do chọn đáp án..." style="flex:1;min-width:180px;font-size:12.5px">
                    <input type="text" class="swm-rq-ev-inp" data-q-ev="${escH(q.id)}" value="${escH(st.evidencePara || q.evidencePara || '')}" placeholder="📍 Đoạn (P1, P2...)" style="width:125px;font-size:12.5px">
                  </div>
                </article>
              `;
            }).join('')}
          </div>

          <div class="row" style="justify-content:space-between;align-items:center;margin-top:14px;flex-wrap:wrap;gap:8px">
            <span class="small">ℹ️ Mỗi lần bấm Nộp bài sẽ tạo 1 bản ghi lịch sử độc lập (không bao giờ ghi đè lần trước).</span>
            <button type="button" id="rqSubmitBtn">✓ Nộp bài & Chấm điểm</button>
          </div>
        ` : `
          <div class="empty">
            <p style="margin:0 0 8px">Chưa có câu hỏi tương tác nào cho bài đọc này.</p>
            <p class="small" style="margin:0 0 12px">Hỗ trợ đầy đủ 10 dạng IELTS Reading (T/F/NG, Y/N/NG, Multiple Choice, Matching Headings/Info/Features, Completion, Short Answer).</p>
            <button type="button" id="rqAddFirstBtn">＋ Thêm câu hỏi đầu tiên</button>
          </div>
        `}

        ${(rd.questionsText || rd.answerKeyText || rd.explanationsText) ? `
          <details style="margin-top:16px">
            <summary style="cursor:pointer;font-weight:700;color:var(--accent,#A52A42)">📄 Xem văn bản Câu hỏi / Đáp án gốc đã dán</summary>
            ${rd.questionsText ? `<div class="sec"><h4>Questions</h4><p class="pre">${escH(rd.questionsText)}</p></div>` : ''}
            ${rd.answerKeyText ? `<div class="sec"><h4>Answer Key</h4><p class="pre">${escH(rd.answerKeyText)}</p></div>` : ''}
            ${rd.explanationsText ? `<div class="sec"><h4>Explanations</h4><p class="pre">${escH(rd.explanationsText)}</p></div>` : ''}
          </details>
        ` : ''}
      </div>
    `;

    const saveStructuredQuestions = nextList => {
      const all = getReadings();
      const cur = all.find(x => x.id === rd.id);
      if (cur) {
        cur.structuredQuestions = nextList;
        cur.questionSetVersion = (cur.questionSetVersion || 1) + 1;
        cur.updatedAt = new Date().toISOString();
        saveReadings(all);
      }
      renderReadingView();
    };

    const addBtn = body.querySelector('#rqAddQBtn');
    if (addBtn) addBtn.onclick = () => SWM_RD_Q.openQuestionEditorModal(rd, saveStructuredQuestions);
    const addFirst = body.querySelector('#rqAddFirstBtn');
    if (addFirst) addFirst.onclick = () => SWM_RD_Q.openQuestionEditorModal(rd, saveStructuredQuestions);

    const parseBtn = body.querySelector('#rqAutoParseBtn');
    if (parseBtn) parseBtn.onclick = () => {
      const parsed = SWM_RD_Q.parseQuestionsFromRawText(rd.questionsText, rd.answerKeyText, rd.explanationsText);
      if (!parsed.length) return SWM.toast('Không tìm thấy câu hỏi dạng đánh số (1., 2., ...) trong văn bản.', 'err');
      saveStructuredQuestions(parsed);
      SWM.toast(`Đã tách thành công ${parsed.length} câu hỏi tương tác ♡`, 'ok');
    };

    const resetBtn = body.querySelector('#rqResetDraftBtn');
    if (resetBtn) resetBtn.onclick = () => {
      quizDrafts[rd.id] = {};
      quizStartMs[rd.id] = Date.now();
      renderReadingView();
    };

    body.querySelectorAll('[data-q-edit]').forEach(b => {
      b.onclick = () => SWM_RD_Q.openQuestionEditorModal(rd, saveStructuredQuestions, b.dataset.qEdit);
    });
    body.querySelectorAll('[data-jump-para]').forEach(b => {
      b.onclick = () => jumpToPassageParagraph(b.dataset.jumpPara);
    });
    body.querySelectorAll('[data-q-mark]').forEach(b => {
      b.onclick = () => {
        const qid = b.dataset.qMark;
        if (!draft[qid]) draft[qid] = {};
        draft[qid].marked = !draft[qid].marked;
        renderReadingView();
      };
    });
    body.querySelectorAll('[data-q-ans]').forEach(el => {
      const handler = () => {
        const qid = el.dataset.qAns;
        if (!draft[qid]) draft[qid] = {};
        draft[qid].answer = el.value;
        if (el.type === 'radio') {
          el.closest('.swm-rq-opts')?.querySelectorAll('.swm-rq-opt').forEach(lbl => lbl.classList.remove('selected'));
          el.closest('.swm-rq-opt')?.classList.add('selected');
        }
      };
      el.addEventListener(el.type === 'radio' ? 'change' : 'input', handler);
    });
    body.querySelectorAll('[data-q-note]').forEach(el => {
      el.addEventListener('input', () => {
        const qid = el.dataset.qNote;
        if (!draft[qid]) draft[qid] = {};
        draft[qid].note = el.value;
      });
    });
    body.querySelectorAll('[data-q-ev]').forEach(el => {
      el.addEventListener('input', () => {
        const qid = el.dataset.qEv;
        if (!draft[qid]) draft[qid] = {};
        draft[qid].evidencePara = el.value;
      });
    });

    const submitBtn = body.querySelector('#rqSubmitBtn');
    if (submitBtn) submitBtn.onclick = () => {
      const snapshot = SWM_RD_Q.createAttemptSnapshot(rd, questions, draft, quizStartMs[rd.id]);
      SWM_RD_Q.saveAttemptRecord(snapshot);
      // Prepare fresh state for future retry while opening this attempt's review
      quizDrafts[rd.id] = {};
      quizStartMs[rd.id] = Date.now();
      reviewingAttemptId = snapshot.id;
      reviewOnlyWrong = false;
      renderReadingView();
      if (window.SWM && SWM.toast) {
        SWM.toast(snapshot.percentage != null
          ? `Đã nộp bài: ${snapshot.score} (${snapshot.percentage}%) — Lưu độc lập vào History ♡`
          : 'Đã nộp bài (các câu thiếu đáp án gốc được giữ trạng thái Chưa chấm tự động) ✓', 'ok');
      }
    };
  }

  function bindAttemptReviewEvents(container, rd) {
    container.querySelectorAll('[data-jump-para]').forEach(b => {
      b.onclick = () => jumpToPassageParagraph(b.dataset.jumpPara);
    });
    container.querySelectorAll('[data-att-toggle-wrong]').forEach(b => {
      b.onclick = () => { reviewOnlyWrong = !reviewOnlyWrong; renderReadingView(); };
    });
    container.querySelectorAll('[data-att-retry]').forEach(b => {
      b.onclick = () => {
        const pid = b.dataset.attRetry;
        if (pid) activePassageId = pid;
        quizDrafts[activePassageId] = {};
        quizStartMs[activePassageId] = Date.now();
        reviewingAttemptId = '';
        reviewOnlyWrong = false;
        activeTab = 'questions';
        renderReadingView();
      };
    });
    container.querySelectorAll('[data-mk-cat]').forEach(sel => {
      sel.onchange = () => {
        const attId = sel.dataset.mkCat;
        const qid = sel.dataset.mkQid;
        SWM_RD_Q.updateAttemptRecord(attId, rec => {
          rec.answersSnapshot = (rec.answersSnapshot || []).map(a =>
            a.questionId === qid ? Object.assign({}, a, { mistakeCategory: sel.value }) : a
          );
          return rec;
        });
        if (window.SWM && SWM.toast) SWM.toast('Đã lưu phân loại lỗi sai ✓', 'ok');
      };
    });
    container.querySelectorAll('[data-mk-note]').forEach(inp => {
      inp.onchange = () => {
        const attId = inp.dataset.mkNote;
        const qid = inp.dataset.mkQid;
        SWM_RD_Q.updateAttemptRecord(attId, rec => {
          rec.answersSnapshot = (rec.answersSnapshot || []).map(a =>
            a.questionId === qid ? Object.assign({}, a, { mistakeNote: inp.value.trim() }) : a
          );
          return rec;
        });
      };
    });
  }

  // ===== 9. TABS 3, 4, 5: VOCABULARY, GRAMMAR/STRUCTURES, IDEAS & NOTES =====
  function renderTabVocab(body, rd, vocabAnns) {
    body.innerHTML = `
      <div class="panel">
        <div class="row" style="justify-content:space-between;align-items:center;margin-bottom:10px">
          <h3 style="margin:0">📘 Vocabulary & Expressions của ${escH(rd.passageNumber)} (${vocabAnns.length})</h3>
          <button type="button" id="rvAddManualBtn">＋ Thêm từ vào Passage này</button>
        </div>
        ${vocabAnns.length ? `<div class="swm-card-grid">${vocabAnns.map(v => `
          <article class="swm-hub-card">
            <div class="row" style="justify-content:space-between;align-items:flex-start">
              <div>
                <span class="rd-hl hl-${escH(v.category || 'yellow')}" style="padding:2px 7px;border-radius:8px;font-weight:700">${escH(v.title)}</span>
                ${v.pos ? `<span class="pill" style="margin-left:4px">${escH(v.pos)}</span>` : ''}
              </div>
              <div class="row" style="gap:4px">
                <button type="button" class="icon" data-say="${escH(v.title)}" data-lang="en">🔊</button>
                <button type="button" class="secondary" style="padding:4px 9px;font-size:12px" data-ann-edit="${escH(v.id)}">Sửa</button>
              </div>
            </div>
            ${v.ipa ? `<div class="small" style="margin-top:3px">${escH(v.ipa)}</div>` : ''}
            ${v.meaning ? `<p style="margin:6px 0 4px;font-weight:600">${escH(v.meaning)}</p>` : ''}
            ${(v.structures || []).length ? `<div class="chips" style="margin:4px 0">${v.structures.map(s => `<span class="chip">🧩 ${escH(s)}</span>`).join('')}</div>` : ''}
            ${v.examples ? `<div class="swm-ex-line"><span>“${escH(v.examples.split('\n')[0])}”</span><button type="button" class="icon" data-say="${escH(v.examples.split('\n')[0])}" data-lang="en" data-tts-mode="sentence">🔊</button></div>` : ''}
            ${v.savedGlobalId ? '<div class="small" style="margin-top:6px;color:#2E6E2B">🌍 Đã lưu vào Global Knowledge Base</div>' : ''}
          </article>
        `).join('')}</div>` : '<div class="empty">Chưa có từ vựng nào trong Passage này. Bôi đen từ ở tab 📖 Reading để lưu ngay!</div>'}
      </div>
    `;
    body.querySelector('#rvAddManualBtn').onclick = () => openAnnotationModal(rd, { category: 'yellow' });
    body.querySelectorAll('[data-ann-edit]').forEach(b => {
      b.onclick = () => openAnnotationModal(rd, { annId: b.dataset.annEdit });
    });
  }

  function renderTabStructures(body, rd, structAnns) {
    body.innerHTML = `
      <div class="panel">
        <div class="row" style="justify-content:space-between;align-items:center;margin-bottom:10px">
          <h3 style="margin:0">🧩 Grammar & Structures của ${escH(rd.passageNumber)} (${structAnns.length})</h3>
          <button type="button" id="rdAddGramBtn">＋ Thêm Grammar / Structure</button>
        </div>
        ${structAnns.length ? `<div class="swm-card-grid">${structAnns.map(a => `
          <article class="swm-hub-card">
            <div class="row" style="justify-content:space-between;align-items:center">
              <strong style="color:var(--accent,#A52A42)">${escH(a.formula || a.title)}</strong>
              <div class="row" style="gap:4px">
                ${(a.ranges || []).length > 1 ? `<span class="pill">🔗 ${a.ranges.length} đoạn</span>` : ''}
                <button type="button" class="secondary" style="padding:3px 8px;font-size:12px" data-ann-edit="${escH(a.id)}">Sửa</button>
              </div>
            </div>
            ${(a.ranges || []).length ? `<div class="swm-rail-segs" style="margin-top:6px">${a.ranges.map((r, i) => `<span class="swm-seg-chip">${r.role ? `<b>${escH(r.role)}:</b> ` : `#${i + 1} `}“${escH(r.exact)}”</span>`).join('')}</div>` : ''}
            ${a.grammarNote ? `<div class="small" style="margin-top:5px">${escH(a.grammarNote)}</div>` : ''}
            ${a.meaning ? `<div class="small" style="margin-top:3px"><b>Nghĩa:</b> ${escH(a.meaning)}</div>` : ''}
            ${a.examples ? `<div class="small" style="margin-top:4px;font-style:italic">“${escH(a.examples.split('\n')[0])}”</div>` : ''}
          </article>
        `).join('')}</div>` : '<div class="empty">Chưa có cấu trúc Grammar nào cho Passage này.</div>'}
      </div>
    `;
    body.querySelector('#rdAddGramBtn').onclick = () => openAnnotationModal(rd, { category: 'blue' });
    body.querySelectorAll('[data-ann-edit]').forEach(b => {
      b.onclick = () => openAnnotationModal(rd, { annId: b.dataset.annEdit });
    });
  }

  function renderTabNotes(body, rd, noteAnns) {
    body.innerHTML = `
      <div class="panel">
        <div class="row" style="justify-content:space-between;align-items:center;margin-bottom:10px">
          <h3 style="margin:0">📝 Key Ideas, Personal Notes & IELTS Tips (${noteAnns.length})</h3>
          <button type="button" id="rdAddNoteBtn">＋ Thêm ghi chú cho Passage</button>
        </div>
        ${noteAnns.length ? `<div class="swm-card-grid">${noteAnns.map(v => `
          <article class="swm-hub-card">
            <div class="row" style="justify-content:space-between">
              <span class="rd-hl hl-${escH(v.category || 'purple')}" style="padding:2px 8px;border-radius:8px;font-weight:700">${escH(v.title)}</span>
              <button type="button" class="secondary" style="padding:3px 8px;font-size:12px" data-ann-edit="${escH(v.id)}">Sửa</button>
            </div>
            ${v.paraphrase ? `<div class="small" style="margin-top:5px"><b>🔄 Paraphrase:</b> ${escH(v.paraphrase)}</div>` : ''}
            ${v.questionRefs ? `<div class="small" style="margin-top:2px"><b>🔗 Câu hỏi:</b> ${escH(v.questionRefs)}</div>` : ''}
            ${v.notes ? `<p class="pre" style="margin:6px 0 4px">${escH(v.notes)}</p>` : ''}
            ${v.ieltsUsage ? `<div class="small">🎯 <b>IELTS Usage:</b> ${escH(v.ieltsUsage)}</div>` : ''}
            ${v.tips ? `<div class="swm-warn-line">💡 <b>Tip / Mistake:</b> ${escH(v.tips)}</div>` : ''}
          </article>
        `).join('')}</div>` : '<div class="empty">Chưa có ghi chú hay Key Ideas nào cho Passage này.</div>'}
      </div>
    `;
    body.querySelector('#rdAddNoteBtn').onclick = () => openAnnotationModal(rd, { category: 'purple' });
    body.querySelectorAll('[data-ann-edit]').forEach(b => {
      b.onclick = () => openAnnotationModal(rd, { annId: b.dataset.annEdit });
    });
  }

  // ===== 10. TAB 6: LISTENING AUDIO & DICTATION (PRESERVED) =====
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
            <button type="button" class="swm-mini-btn ${st.repeatParagraph ? 'active' : ''}" id="rdRepP">🔂 Lặp đoạn</button>
            <button type="button" class="swm-mini-btn ${st.repeatFull ? 'active' : ''}" id="rdRepF">🔁 Lặp bài</button>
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
      dictActive = !dictActive; dictReveal = false; dictLastResult = null;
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
    body.querySelector('#rdRepP').onclick = () => { if (!activePlayer) initPlayerForReading(rd); activePlayer.setSettings({ repeatParagraph: !activePlayer.state.repeatParagraph }); renderReadingView(); };
    body.querySelector('#rdRepF').onclick = () => { if (!activePlayer) initPlayerForReading(rd); activePlayer.setSettings({ repeatFull: !activePlayer.state.repeatFull }); renderReadingView(); };
    body.querySelector('#rdVol').oninput = e => { if (activePlayer) activePlayer.setSettings({ volume: parseFloat(e.target.value) }); };
    body.querySelector('#rdSpeed').onchange = e => { const sp = parseFloat(e.target.value); saveAudioPref({ rate: sp }); if (activePlayer) activePlayer.setSettings({ rate: sp }); };
    body.querySelectorAll('[data-play-para-btn]').forEach(b => {
      b.onclick = () => { if (!activePlayer) initPlayerForReading(rd); activePlayer.play(Number(b.dataset.playParaBtn)); };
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
        <p class="small" style="margin:0 0 8px">🔒 Transcript gốc đang ẩn. Nghe và chép lại, sau đó bấm Kiểm tra.</p>
        <textarea id="rdDictInput" rows="5" placeholder="Nhập những gì bạn nghe được ở Đoạn ${idx + 1}...">${escH(dictInputText)}</textarea>
        <div class="row" style="gap:8px;margin-top:8px;flex-wrap:wrap">
          <button type="button" id="rdDictCheckBtn">✓ Kiểm tra & Lưu kết quả</button>
          <button type="button" class="secondary" id="rdDictRevealBtn">${dictReveal ? '🙈 Ẩn Transcript' : '👁️ Reveal Transcript'}</button>
        </div>
        ${dictLastResult ? `
          <div class="swm-admin-card" style="margin-top:12px">
            <div><b>🎯 Độ chính xác:</b> <strong style="color:var(--accent,#A52A42)">${dictLastResult.accuracy}%</strong> (${dictLastResult.correctWords}/${dictLastResult.totalWords} từ đúng)</div>
            <div style="margin-top:6px;line-height:1.8">${dictLastResult.diffHtml}</div>
          </div>
        ` : ''}
        ${dictReveal ? `<div class="notice" style="margin-top:10px"><b>📄 Original Transcript (Đoạn ${idx + 1}):</b><p class="pre" style="margin:6px 0 0">${escH(paras[idx] || '')}</p></div>` : ''}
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
      savePracticeLogs([{
        id: uid('rp'), practiceId: uid('rp'), readingId: rd.readingId || rd.id, passageId: rd.id,
        mode: 'dictation', paragraphIndex: dictParaIdx, userText: dictInputText,
        accuracy: res.accuracy, correctWords: res.correctWords, totalWords: res.totalWords,
        wrongWords: res.wrongWords.slice(0, 40), missedWords: res.missedWords.slice(0, 40),
        completedAt: now, createdAt: now, updatedAt: now
      }, ...loadArr(RP_KEY)]);
      renderReadingView();
      SWM.toast(`Đã chấm điểm (${res.accuracy}%) và lưu vào Practice History ♡`, 'ok');
    };
  }

  // ===== 11. TAB 7: INDEPENDENT ATTEMPT HISTORY, FILTERS & COMPARISON =====
  function renderTabHistory(body, rd, passageAttempts, dictationLogs) {
    const allAttempts = window.SWM_RD_Q
      ? SWM_RD_Q.getAllAttempts(histFilter.scope === 'passage' ? rd.id : '')
      : [];

    const nowMs = Date.now();
    const filteredAttempts = allAttempts.filter(att => {
      if (histFilter.time === '7d' && (nowMs - Date.parse(att.submittedAt || 0)) > 7 * 86400000) return false;
      if (histFilter.time === '30d' && (nowMs - Date.parse(att.submittedAt || 0)) > 30 * 86400000) return false;
      if (histFilter.score === 'high' && !(att.percentage >= 80)) return false;
      if (histFilter.score === 'mid' && !(att.percentage >= 50 && att.percentage < 80)) return false;
      if (histFilter.score === 'low' && !(att.percentage != null && att.percentage < 50)) return false;
      if (histFilter.qtype !== 'all' && !(att.questionTypeBreakdown && att.questionTypeBreakdown[histFilter.qtype])) return false;
      return true;
    });

    const comparePair = compareSelection.length === 2
      ? [allAttempts.find(a => a.id === compareSelection[0]), allAttempts.find(a => a.id === compareSelection[1])]
      : null;

    const inspectingAtt = reviewingAttemptId
      ? allAttempts.find(a => a.id === reviewingAttemptId)
      : null;

    body.innerHTML = `
      <div class="panel">
        <div class="row" style="justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px">
          <div>
            <h3 style="margin:0">📊 Lịch sử làm bài IELTS Reading (${filteredAttempts.length} lần)</h3>
            <div class="small">Mỗi lần nộp bài được lưu độc lập — có thể xem lại câu sai, chỉnh ghi chú lỗi, hoặc chọn 2 lần để so sánh.</div>
          </div>
          <div class="row" style="gap:6px;flex-wrap:wrap">
            <select id="hfScope" class="swm-mini-sel">
              <option value="passage" ${histFilter.scope === 'passage' ? 'selected' : ''}>Chỉ bài đọc này</option>
              <option value="all" ${histFilter.scope === 'all' ? 'selected' : ''}>Tất cả bài đọc</option>
            </select>
            <select id="hfTime" class="swm-mini-sel">
              <option value="all" ${histFilter.time === 'all' ? 'selected' : ''}>Mọi thời điểm</option>
              <option value="7d" ${histFilter.time === '7d' ? 'selected' : ''}>7 ngày qua</option>
              <option value="30d" ${histFilter.time === '30d' ? 'selected' : ''}>30 ngày qua</option>
            </select>
            <select id="hfScore" class="swm-mini-sel">
              <option value="all" ${histFilter.score === 'all' ? 'selected' : ''}>Mọi mức điểm</option>
              <option value="high" ${histFilter.score === 'high' ? 'selected' : ''}>≥ 80%</option>
              <option value="mid" ${histFilter.score === 'mid' ? 'selected' : ''}>50% – 79%</option>
              <option value="low" ${histFilter.score === 'low' ? 'selected' : ''}>&lt; 50%</option>
            </select>
            <select id="hfQType" class="swm-mini-sel">
              <option value="all" ${histFilter.qtype === 'all' ? 'selected' : ''}>Mọi dạng câu hỏi</option>
              ${SWM_RD_Q.QUESTION_TYPES.map(t => `<option value="${t.id}" ${histFilter.qtype === t.id ? 'selected' : ''}>${escH(t.short)}</option>`).join('')}
            </select>
          </div>
        </div>

        ${comparePair && comparePair[0] && comparePair[1] ? SWM_RD_Q.renderCompareAttemptsHtml(comparePair[0], comparePair[1]) : ''}

        ${inspectingAtt ? `
          <div style="margin:12px 0">
            <div class="row" style="justify-content:flex-end;margin-bottom:6px">
              <button type="button" class="secondary" id="histCloseDetail">✕ Đóng chi tiết lần làm bài</button>
            </div>
            ${SWM_RD_Q.renderAttemptReviewHtml(inspectingAtt, { onlyWrong: reviewOnlyWrong })}
          </div>
        ` : ''}

        ${filteredAttempts.length ? `<div style="display:flex;flex-direction:column;gap:8px;margin-top:10px">${filteredAttempts.map((att, idx) => {
          const isCmp = compareSelection.includes(att.id);
          return `
            <article class="swm-hub-card">
              <div class="row" style="justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
                <div>
                  <span class="pill">Lần #${filteredAttempts.length - idx}</span>
                  <strong style="margin-left:6px">${escH(att.passageTitle)}</strong>
                  <span class="small" style="margin-left:6px">${escH((att.submittedAt || '').slice(0, 16).replace('T', ' '))}</span>
                </div>
                <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center">
                  <strong style="color:var(--accent,#A52A42)">${escH(att.score)}${att.percentage != null ? ` (${att.percentage}%)` : ''}</strong>
                  <span class="small">⏱️ ${fmtClock(att.timeSpentSec)}</span>
                  <button type="button" class="swm-mini-btn" data-hist-view="${escH(att.id)}">👁️ Chi tiết</button>
                  <button type="button" class="swm-mini-btn" data-hist-wrong="${escH(att.id)}">❌ Câu sai (${att.incorrect + att.unanswered})</button>
                  <button type="button" class="swm-mini-btn ${isCmp ? 'active' : ''}" data-hist-cmp="${escH(att.id)}">⚖️ ${isCmp ? 'Đã chọn' : 'So sánh'}</button>
                  <button type="button" class="soft" style="padding:4px 9px;font-size:12px" data-att-retry="${escH(att.passageId)}">🔄 Làm lại</button>
                </div>
              </div>
              <div class="chips" style="margin-top:6px">
                <span class="chip">✅ Đúng: ${att.correct}</span>
                <span class="chip">❌ Sai: ${att.incorrect}</span>
                ${att.unanswered ? `<span class="chip">⚪ Bỏ trống: ${att.unanswered}</span>` : ''}
                ${att.ungradableCount ? `<span class="chip">📝 Chưa chấm tự động: ${att.ungradableCount}</span>` : ''}
              </div>
            </article>
          `;
        }).join('')}</div>` : '<div class="empty">Chưa có lần làm bài câu hỏi nào khớp bộ lọc. Sang tab 📝 Câu hỏi để làm bài và nộp điểm!</div>'}
      </div>

      ${dictationLogs.length ? `
        <div class="panel" style="margin-top:12px">
          <h4 style="margin:0 0 8px">🎧 Lịch sử Reading Audio Dictation (${dictationLogs.length})</h4>
          <div style="display:flex;flex-direction:column;gap:8px">${dictationLogs.map(p => `
            <article class="swm-hub-card">
              <div class="row" style="justify-content:space-between;align-items:center">
                <strong>Đoạn ${(p.paragraphIndex || 0) + 1} · Độ chính xác: <span style="color:var(--accent,#A52A42)">${p.accuracy}%</span> (${p.correctWords}/${p.totalWords} từ)</strong>
                <span class="small">${escH((p.completedAt || '').slice(0, 16).replace('T', ' '))}</span>
              </div>
            </article>
          `).join('')}</div>
        </div>
      ` : ''}
    `;

    body.querySelector('#hfScope').onchange = e => { histFilter.scope = e.target.value; renderReadingView(); };
    body.querySelector('#hfTime').onchange = e => { histFilter.time = e.target.value; renderReadingView(); };
    body.querySelector('#hfScore').onchange = e => { histFilter.score = e.target.value; renderReadingView(); };
    body.querySelector('#hfQType').onchange = e => { histFilter.qtype = e.target.value; renderReadingView(); };

    const closeCmp = body.querySelector('#rqCloseCompare');
    if (closeCmp) closeCmp.onclick = () => { compareSelection = []; renderReadingView(); };
    const closeDet = body.querySelector('#histCloseDetail');
    if (closeDet) closeDet.onclick = () => { reviewingAttemptId = ''; reviewOnlyWrong = false; renderReadingView(); };

    body.querySelectorAll('[data-hist-view]').forEach(b => {
      b.onclick = () => { reviewingAttemptId = b.dataset.histView; reviewOnlyWrong = false; renderReadingView(); };
    });
    body.querySelectorAll('[data-hist-wrong]').forEach(b => {
      b.onclick = () => { reviewingAttemptId = b.dataset.histWrong; reviewOnlyWrong = true; renderReadingView(); };
    });
    body.querySelectorAll('[data-hist-cmp]').forEach(b => {
      b.onclick = () => {
        const id = b.dataset.histCmp;
        if (compareSelection.includes(id)) compareSelection = compareSelection.filter(x => x !== id);
        else {
          if (compareSelection.length >= 2) compareSelection.shift();
          compareSelection.push(id);
        }
        renderReadingView();
      };
    });
    bindAttemptReviewEvents(body, rd);
  }

  // ===== 12. FLOATING TOOLBAR CLICK HANDLER =====
  hlBar.addEventListener('click', e => {
    const btn = e.target.closest('[data-hl-pick]');
    if (!btn || !pendingSel) return;
    const pick = btn.dataset.hlPick;
    const sel = pendingSel;
    hideHlBar();
    window.getSelection()?.removeAllRanges();

    if (pick === 'append_grammar' && multiRangeTargetAnnId) {
      const updated = SWM_RD_ANN.addRangeToAnnotation(multiRangeTargetAnnId, sel.anchor);
      if (updated) {
        activeAnnId = updated.id;
        renderReadingView();
        if (window.SWM && SWM.toast) SWM.toast(`Đã ghép thêm đoạn #${updated.ranges.length} vào Grammar “${updated.title}” 🔗`, 'ok');
      }
      return;
    }

    openAnnotationModal(sel.rd, {
      anchor: sel.anchor,
      selectedText: sel.anchor.exact,
      category: pick === 'card' ? 'yellow' : pick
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

  // Expose public API
  window.SWM_READING = {
    render: renderReadingView,
    openImport: openReadingImportModal,
    openPassageForDictation(passageId) {
      if (passageId) activePassageId = passageId;
      activeTab = 'listening';
      dictActive = true; dictReveal = false; dictLastResult = null;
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
