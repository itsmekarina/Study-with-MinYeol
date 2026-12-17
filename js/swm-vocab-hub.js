/* ===== StudywithMinYeol: English Structures Hub, Confusing Words Hub & Bidirectional ID Linking =====
 * Stores (synced automatically via swm-autosync.js & swm-firebase-sync.js on Spark Plan):
 *   - swmStructuresV1: English Structures with 12 fields + IELTS 4-skill tags + ID links
 *   - swmConfusingV1:  Confusing Words groups with side-by-side comparison + memory tips + ID links
 * Zero unsolicited sample data; existing Vocabulary & 5-tab Bottom Nav remain untouched.
 */
(() => {
  const STR_KEY = 'swmStructuresV1';
  const CNF_KEY = 'swmConfusingV1';

  const STRUCTURE_TYPES = [
    { id: 'adj_prep',      label: 'Adj + Preposition' },
    { id: 'verb_prep',     label: 'Verb + Preposition' },
    { id: 'verb_pattern',  label: 'Verb Pattern (V-ing / to V)' },
    { id: 'noun_phrase',   label: 'Noun Phrase / Collocation' },
    { id: 'cause_effect',  label: 'Cause & Effect' },
    { id: 'linking',       label: 'Academic Linking' },
    { id: 'speaking_frame',label: 'Speaking Frame' },
    { id: 'other',         label: 'Khác' }
  ];

  const CONFUSING_CATEGORIES = [
    { id: 'confusing_words',         label: 'Confusing Words' },
    { id: 'similar_meaning',         label: 'Similar Meaning' },
    { id: 'different_word_forms',    label: 'Different Word Forms' },
    { id: 'common_grammar_mistakes', label: 'Common Grammar Mistakes' },
    { id: 'confused_prepositions',   label: 'Easily Confused Prepositions' },
    { id: 'commonly_misused',        label: 'Commonly Misused Words' }
  ];

  const IELTS_SKILLS = [
    { id: 'writing',   label: 'Writing useful',   cls: 'sk-w' },
    { id: 'speaking',  label: 'Speaking useful',  cls: 'sk-s' },
    { id: 'reading',   label: 'Reading useful',   cls: 'sk-r' },
    { id: 'listening', label: 'Listening useful', cls: 'sk-l' }
  ];

  let activeSubTab = 'vocab'; // 'vocab' | 'structures' | 'confusing'
  let strFilter = { q: '', topic: '', type: '', skill: '', freq: false };
  let cnfFilter = { q: '', cat: '', skill: '' };

  const escH = s => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const normKey = s => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
  const uid = prefix => prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);

  function loadArr(key) {
    try {
      const a = JSON.parse(localStorage.getItem(key) || '[]');
      return Array.isArray(a) ? a : [];
    } catch (_) { return []; }
  }
  function saveArr(key, arr) {
    try { localStorage.setItem(key, JSON.stringify(arr)); } catch (_) {}
  }

  function getStructures() { return loadArr(STR_KEY).filter(x => !x.deleted); }
  function saveStructures(arr) { saveArr(STR_KEY, arr); }

  function getConfusing() { return loadArr(CNF_KEY).filter(x => !x.deleted); }
  function saveConfusing(arr) { saveArr(CNF_KEY, arr); }

  function getVocabList() { return (typeof items !== 'undefined' && Array.isArray(items)) ? items : []; }
  function findVocabById(id) { return getVocabList().find(v => v.id === id) || null; }

  function skillBadgesHtml(skills, freq) {
    const arr = Array.isArray(skills) ? skills : [];
    const html = arr.map(id => {
      const sk = IELTS_SKILLS.find(s => s.id === id);
      return sk ? `<span class="swm-sk-badge ${sk.cls}">${escH(sk.label)}</span>` : '';
    }).join('');
    return html + (freq ? '<span class="swm-sk-badge sk-freq">⭐ IELTS Frequent</span>' : '');
  }

  function sayBtn(text, mode = 'phrase', label = '🔊', accent = '') {
    const accAttr = accent ? ` data-accent="${escH(accent)}"` : '';
    return `<button type="button" class="icon swm-say-btn" data-say="${escH(text)}" data-lang="en" data-tts-mode="${escH(mode)}"${accAttr} title="Nghe phát âm">${label}</button>`;
  }

  // ===== 1. INJECT AUDIO QUICK BAR & HUB TABS INTO #libraryView =====
  function ensureHubChrome() {
    const libView = document.getElementById('libraryView');
    if (!libView || document.getElementById('swmVHubMainTabs')) return;

    const topWrap = document.createElement('div');
    topWrap.id = 'swmVHubChrome';
    topWrap.innerHTML = `
      <div class="swm-vhub-tabs" id="swmVHubMainTabs" role="tablist">
        <button type="button" class="swm-vhub-tab active" data-vsub="vocab">📚 Từ vựng</button>
        <button type="button" class="swm-vhub-tab" data-vsub="structures">🧩 Structures <span class="swm-tab-cnt" id="swmStrCnt">0</span></button>
        <button type="button" class="swm-vhub-tab" data-vsub="confusing">⚖️ Confusing Words <span class="swm-tab-cnt" id="swmCnfCnt">0</span></button>
        <button type="button" class="swm-vhub-tab" data-vsub="flashcards">🧠 Flashcards</button>
      </div>
      <div class="swm-audio-bar" id="swmAudioBar"></div>
    `;

    const secPanel = document.createElement('div');
    secPanel.id = 'swmVHubSection';
    secPanel.className = 'hidden';

    libView.insertBefore(topWrap, libView.firstChild);
    libView.appendChild(secPanel);

    topWrap.addEventListener('click', e => {
      const t = e.target.closest('[data-vsub]');
      if (!t) return;
      const tab = t.dataset.vsub;
      if (tab === 'flashcards') {
        if (typeof setView === 'function') setView('review');
        return;
      }
      setSubTab(tab);
    });

    renderAudioBar();
    document.addEventListener('swm:tts-changed', renderAudioBar);
  }

  function renderAudioBar() {
    const bar = document.getElementById('swmAudioBar');
    if (!bar || !window.SWM_TTS) return;
    const p = SWM_TTS.getPrefs();
    bar.innerHTML = `
      <span class="small" style="font-weight:700">🔊 Giọng đọc:</span>
      <button type="button" class="swm-mini-btn ${p.accent === 'en-US' ? 'active' : ''}" data-qa-acc="en-US">🇺🇸 US</button>
      <button type="button" class="swm-mini-btn ${p.accent === 'en-GB' ? 'active' : ''}" data-qa-acc="en-GB">🇬🇧 UK</button>
      <select id="swmQaRate" class="swm-mini-sel" aria-label="Tốc độ đọc">
        ${[0.75, 0.85, 0.94, 1.0, 1.1, 1.2].map(r => `<option value="${r}" ${Math.abs(Number(p.rate) - r) < 0.03 ? 'selected' : ''}>${r}x</option>`).join('')}
      </select>
      <button type="button" class="swm-mini-btn" id="swmQaVocabPlay" title="Chế độ nghe từ vựng nhanh">🎧 Nghe nhanh</button>
      <button type="button" class="swm-mini-btn" id="swmQaStop" title="Dừng đọc">⏹️</button>
      <button type="button" class="swm-mini-btn" id="swmQaSettings">⚙️ Chọn giọng</button>
    `;
    bar.querySelectorAll('[data-qa-acc]').forEach(b => {
      b.onclick = () => SWM_TTS.savePrefs({ accent: b.dataset.qaAcc });
    });
    const sel = bar.querySelector('#swmQaRate');
    if (sel) sel.onchange = () => SWM_TTS.savePrefs({ rate: parseFloat(sel.value) });
    const vpBtn = bar.querySelector('#swmQaVocabPlay');
    if (vpBtn) vpBtn.onclick = toggleVocabQuickPlayer;
    const stp = bar.querySelector('#swmQaStop');
    if (stp) stp.onclick = () => SWM_TTS.stop();
    const cfg = bar.querySelector('#swmQaSettings');
    if (cfg) cfg.onclick = () => SWM_TTS.openSettings();
  }

  // Compact Vocabulary Quick Playback Mode (opt-in, never auto-plays on page open!)
  let vpOpen = false;
  let vpIdx = 0;
  function getPlayableVocab() {
    return getVocabList().filter(x => x && x.phrase && x.kind !== 'Mẫu câu');
  }
  function toggleVocabQuickPlayer() {
    vpOpen = !vpOpen;
    renderVocabQuickPlayer();
  }
  function renderVocabQuickPlayer() {
    const chrome = document.getElementById('swmVHubChrome');
    if (!chrome) return;
    let box = document.getElementById('swmVocabQuickPlayer');
    if (!vpOpen) {
      if (box) box.remove();
      return;
    }
    if (!box) {
      box = document.createElement('div');
      box.id = 'swmVocabQuickPlayer';
      box.className = 'swm-vocab-player';
      chrome.appendChild(box);
    }
    const list = getPlayableVocab();
    if (!list.length) {
      box.innerHTML = '<div class="small">Chưa có từ vựng nào để phát.</div>';
      return;
    }
    vpIdx = ((vpIdx % list.length) + list.length) % list.length;
    const cur = list[vpIdx];
    const ex0 = String(cur.example || '').split('\n').map(s => s.trim()).filter(Boolean)[0] || '';
    box.innerHTML = `
      <div class="row" style="justify-content:space-between;align-items:center;gap:6px">
        <div style="min-width:0">
          <strong style="color:var(--accent,#A52A42);font-size:15px">${escH(cur.phrase)}</strong>
          ${cur.pronunciation ? `<span class="small" style="margin-left:5px">${escH(cur.pronunciation)}</span>` : ''}
          ${cur.pos ? `<span class="pill" style="margin-left:4px">${escH(cur.pos)}</span>` : ''}
          <div class="small" style="margin-top:2px">${escH(cur.meaning || 'Chưa có nghĩa tiếng Việt')} · <span>${vpIdx + 1}/${list.length}</span></div>
        </div>
        <button type="button" class="icon" id="vpCloseBtn" aria-label="Đóng">✕</button>
      </div>
      <div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap">
        <button type="button" class="swm-mini-btn" id="vpPrevBtn">⏮ Trước</button>
        <button type="button" id="vpWordBtn" style="padding:6px 12px;font-size:12.5px">🔊 Nghe từ</button>
        ${ex0 ? '<button type="button" class="soft" id="vpExBtn" style="padding:6px 11px;font-size:12.5px">💬 Ví dụ</button>' : ''}
        <button type="button" class="swm-mini-btn" id="vpRepBtn" title="Lặp lại từ này">🔂 Lặp</button>
        <button type="button" class="swm-mini-btn" id="vpNextBtn">⏭ Tiếp</button>
      </div>
    `;
    box.querySelector('#vpCloseBtn').onclick = () => { vpOpen = false; if (window.SWM_TTS) SWM_TTS.stop(); renderVocabQuickPlayer(); };
    box.querySelector('#vpPrevBtn').onclick = () => { vpIdx--; renderVocabQuickPlayer(); };
    box.querySelector('#vpNextBtn').onclick = () => { vpIdx++; renderVocabQuickPlayer(); };
    box.querySelector('#vpWordBtn').onclick = e => {
      if (window.SWM_TTS) SWM_TTS.speak(cur.phrase, { lang: cur.lang || 'en', mode: 'word', allowRepeat: true, triggerEl: e.currentTarget });
    };
    box.querySelector('#vpRepBtn').onclick = e => {
      if (window.SWM_TTS) SWM_TTS.speak(cur.phrase, { lang: cur.lang || 'en', mode: 'word', allowRepeat: true, triggerEl: e.currentTarget });
    };
    const exBtn = box.querySelector('#vpExBtn');
    if (exBtn) exBtn.onclick = e => {
      if (window.SWM_TTS) SWM_TTS.speak(ex0, { lang: cur.lang || 'en', mode: 'sentence', allowRepeat: true, triggerEl: e.currentTarget });
    };
  }

  function updateTabCounts() {
    const sc = document.getElementById('swmStrCnt');
    const cc = document.getElementById('swmCnfCnt');
    if (sc) sc.textContent = getStructures().length;
    if (cc) cc.textContent = getConfusing().length;
  }

  function setSubTab(tab) {
    activeSubTab = tab;
    const libView = document.getElementById('libraryView');
    if (!libView) return;

    document.querySelectorAll('#swmVHubMainTabs [data-vsub]').forEach(b => {
      b.classList.toggle('active', b.dataset.vsub === tab);
    });

    const secPanel = document.getElementById('swmVHubSection');
    // Toggle existing vocab children vs our dedicated section
    Array.from(libView.children).forEach(ch => {
      if (ch.id === 'swmVHubChrome' || ch.id === 'swmVHubSection') return;
      ch.classList.toggle('hidden', tab !== 'vocab');
    });

    if (tab === 'vocab') {
      secPanel.classList.add('hidden');
      if (typeof render === 'function') render();
    } else if (tab === 'structures') {
      secPanel.classList.remove('hidden');
      renderStructuresHub();
    } else if (tab === 'confusing') {
      secPanel.classList.remove('hidden');
      renderConfusingHub();
    }
    updateTabCounts();
  }

  // ===== 2. ENGLISH STRUCTURES HUB =====
  function renderStructuresHub() {
    const box = document.getElementById('swmVHubSection');
    if (!box) return;
    const all = getStructures();
    const topics = [...new Set(all.map(s => s.topic).filter(Boolean))].sort();

    const q = strFilter.q.toLowerCase();
    const list = all.filter(s =>
      (!q || [s.pattern, s.meaningVi, s.grammarNote, s.followingType, s.ieltsWriting, s.ieltsSpeaking, s.commonMistakes, s.topic, (s.tags || []).join(' '), (s.examples || []).join(' '), s.notes].some(v => String(v || '').toLowerCase().includes(q))) &&
      (!strFilter.topic || s.topic === strFilter.topic) &&
      (!strFilter.type || s.structureType === strFilter.type) &&
      (!strFilter.skill || (Array.isArray(s.ieltsSkills) && s.ieltsSkills.includes(strFilter.skill))) &&
      (!strFilter.freq || !!s.ieltsFrequent)
    );

    box.innerHTML = `
      <div class="panel">
        <div class="row" style="justify-content:space-between;align-items:center;margin-bottom:10px">
          <div>
            <h3 style="margin:0">🧩 English Structures (${all.length})</h3>
            <p class="small" style="margin:2px 0 0">Thư viện cấu trúc câu tiếng Anh ứng dụng IELTS Writing, Speaking, Reading & Listening.</p>
          </div>
          <div class="row">
            <button type="button" id="swmAddStrBtn">＋ Thêm cấu trúc</button>
          </div>
        </div>

        <div class="toolbar" style="margin-bottom:10px">
          <input id="swmStrQ" type="search" placeholder="Tìm cấu trúc, nghĩa, lỗi sai, ví dụ…" value="${escH(strFilter.q)}">
          <select id="swmStrTopic">
            <option value="">Tất cả chủ đề</option>
            ${topics.map(t => `<option value="${escH(t)}" ${strFilter.topic === t ? 'selected' : ''}>${escH(t)}</option>`).join('')}
          </select>
          <select id="swmStrType">
            <option value="">Tất cả loại cấu trúc</option>
            ${STRUCTURE_TYPES.map(t => `<option value="${t.id}" ${strFilter.type === t.id ? 'selected' : ''}>${escH(t.label)}</option>`).join('')}
          </select>
          <select id="swmStrSkill">
            <option value="">Tất cả kỹ năng IELTS</option>
            ${IELTS_SKILLS.map(sk => `<option value="${sk.id}" ${strFilter.skill === sk.id ? 'selected' : ''}>${escH(sk.label)}</option>`).join('')}
          </select>
          <label class="chk" style="margin:0;white-space:nowrap">
            <input type="checkbox" id="swmStrFreq" ${strFilter.freq ? 'checked' : ''}> ⭐ IELTS Frequent
          </label>
        </div>

        ${list.length ? `<div class="swm-card-grid">${list.map(s => structureCardHtml(s)).join('')}</div>` : `
          <div class="empty">
            <p style="margin:0 0 8px">${all.length ? 'Không tìm thấy cấu trúc phù hợp bộ lọc.' : 'Chưa có cấu trúc nào. Bạn có thể thêm mới hoặc nhấn "+ Save Structure" ngay khi xem bất kỳ từ vựng nào!'}</p>
            <div class="row" style="justify-content:center">
              <button type="button" id="swmEmptyAddStr">＋ Thêm cấu trúc đầu tiên</button>
              ${!all.length ? '<button type="button" class="secondary" id="swmSeedStrBtn">✨ Nạp 2 ví dụ mẫu (tùy chọn)</button>' : ''}
            </div>
          </div>
        `}
      </div>
    `;

    box.querySelector('#swmAddStrBtn').onclick = () => openStructureEditor();
    const emptyAdd = box.querySelector('#swmEmptyAddStr');
    if (emptyAdd) emptyAdd.onclick = () => openStructureEditor();
    const seedBtn = box.querySelector('#swmSeedStrBtn');
    if (seedBtn) seedBtn.onclick = seedSampleStructures;

    box.querySelector('#swmStrQ').oninput = e => { strFilter.q = e.target.value; renderStructuresHub(); };
    box.querySelector('#swmStrTopic').onchange = e => { strFilter.topic = e.target.value; renderStructuresHub(); };
    box.querySelector('#swmStrType').onchange = e => { strFilter.type = e.target.value; renderStructuresHub(); };
    box.querySelector('#swmStrSkill').onchange = e => { strFilter.skill = e.target.value; renderStructuresHub(); };
    box.querySelector('#swmStrFreq').onchange = e => { strFilter.freq = e.target.checked; renderStructuresHub(); };
  }

  function structureCardHtml(s) {
    const typeObj = STRUCTURE_TYPES.find(t => t.id === s.structureType);
    const linkedV = (s.relatedVocabIds || []).map(findVocabById).filter(Boolean);
    const ex0 = (s.examples || [])[0] || '';
    return `
      <article class="swm-hub-card">
        <div class="row" style="justify-content:space-between;align-items:flex-start;gap:6px">
          <div>
            <strong class="lnk swm-card-title" data-str-open="${escH(s.id)}">${escH(s.pattern)}</strong>
            ${s.followingType ? `<span class="pill" style="margin-left:4px">+ ${escH(s.followingType)}</span>` : ''}
          </div>
          <div class="row" style="gap:4px;flex-shrink:0">
            ${sayBtn(s.pattern, 'phrase')}
            <button type="button" class="secondary" style="padding:4px 9px;font-size:12px" data-str-edit="${escH(s.id)}">Sửa</button>
          </div>
        </div>
        ${s.meaningVi ? `<p style="margin:6px 0 4px;font-weight:600">${escH(s.meaningVi)}</p>` : ''}
        ${s.grammarNote ? `<div class="small">📐 ${escH(s.grammarNote)}</div>` : ''}
        ${ex0 ? `<div class="swm-ex-line"><span>“${escH(ex0)}”</span> ${sayBtn(ex0, 'sentence')}</div>` : ''}
        ${s.commonMistakes ? `<div class="swm-warn-line">⚠️ ${escH(s.commonMistakes)}</div>` : ''}
        <div class="chips" style="margin:6px 0 0">
          ${typeObj ? `<span class="chip">${escH(typeObj.label)}</span>` : ''}
          ${s.topic ? `<span class="chip topic">${escH(s.topic)}</span>` : ''}
          ${skillBadgesHtml(s.ieltsSkills, s.ieltsFrequent)}
          ${linkedV.length ? `<span class="chip syn">🔗 ${linkedV.length} từ vựng</span>` : ''}
        </div>
      </article>
    `;
  }

  function openStructureDetail(id) {
    const s = getStructures().find(x => x.id === id);
    if (!s) return;
    let dlg = document.getElementById('swmHubDlg');
    if (!dlg) { dlg = document.createElement('dialog'); dlg.id = 'swmHubDlg'; document.body.appendChild(dlg); }

    const linkedVocabs = (s.relatedVocabIds || []).map(findVocabById).filter(Boolean);
    const linkedStrs = (s.relatedStructureIds || []).map(rid => getStructures().find(x => x.id === rid)).filter(Boolean);
    const linkedCnfs = getConfusing().filter(c => (c.relatedStructureIds || []).includes(s.id) || (s.relatedConfusingIds || []).includes(c.id));
    const typeObj = STRUCTURE_TYPES.find(t => t.id === s.structureType);

    dlg.innerHTML = `
      <div class="d-head">
        <div>
          <div class="d-phrase">${escH(s.pattern)}</div>
          <div class="chips" style="margin:4px 0 0">
            ${typeObj ? `<span class="chip">${escH(typeObj.label)}</span>` : ''}
            ${s.followingType ? `<span class="chip">Theo sau: ${escH(s.followingType)}</span>` : ''}
            ${s.topic ? `<span class="chip topic">${escH(s.topic)}</span>` : ''}
            ${skillBadgesHtml(s.ieltsSkills, s.ieltsFrequent)}
          </div>
        </div>
        <div class="row" style="gap:4px">
          ${sayBtn(s.pattern, 'phrase', '🇺🇸', 'en-US')}
          ${sayBtn(s.pattern, 'phrase', '🇬🇧', 'en-GB')}
          <button type="button" class="icon" id="hubDlgClose">✕</button>
        </div>
      </div>

      ${s.meaningVi ? `<div class="sec"><h4>Nghĩa tiếng Việt</h4><p>${escH(s.meaningVi)}</p></div>` : ''}
      ${s.grammarNote ? `<div class="sec"><h4>Giải thích ngữ pháp & công thức</h4><p class="pre">${escH(s.grammarNote)}</p></div>` : ''}
      ${(s.examples || []).length ? `<div class="sec"><h4>Câu ví dụ</h4>${s.examples.map(ex => `<div class="swm-ex-line"><span>${escH(ex)}</span> ${sayBtn(ex, 'sentence')}</div>`).join('')}</div>` : ''}
      ${s.ieltsWriting ? `<div class="sec"><h4>✍️ Ứng dụng IELTS Writing</h4><p class="pre">${escH(s.ieltsWriting)}</p></div>` : ''}
      ${s.ieltsSpeaking ? `<div class="sec"><h4>🗣️ Ứng dụng IELTS Speaking</h4><p class="pre">${escH(s.ieltsSpeaking)}</p></div>` : ''}
      ${s.commonMistakes ? `<div class="sec"><h4>⚠️ Lỗi thường gặp</h4><div class="swm-warn-line">${escH(s.commonMistakes)}</div></div>` : ''}
      ${s.notes ? `<div class="sec"><h4>Ghi chú cá nhân</h4><p class="pre">${escH(s.notes)}</p></div>` : ''}

      <div class="sec">
        <h4>🔗 Từ vựng liên quan (${linkedVocabs.length})</h4>
        <div class="chips" style="margin:4px 0">
          ${linkedVocabs.length ? linkedVocabs.map(v => `<button type="button" class="chip syn" data-jump-vocab="${escH(v.id)}">📘 ${escH(v.phrase)}</button>`).join('') : '<span class="small">Chưa liên kết từ vựng nào.</span>'}
        </div>
      </div>

      ${linkedStrs.length ? `<div class="sec"><h4>🧩 Cấu trúc liên quan</h4><div class="chips">${linkedStrs.map(rs => `<button type="button" class="chip" data-str-open="${escH(rs.id)}">${escH(rs.pattern)}</button>`).join('')}</div></div>` : ''}
      ${linkedCnfs.length ? `<div class="sec"><h4>⚖️ Nhóm từ dễ nhầm liên quan</h4><div class="chips">${linkedCnfs.map(c => `<button type="button" class="chip ant" data-cnf-open="${escH(c.id)}">${escH(c.title)}</button>`).join('')}</div></div>` : ''}

      <div class="row" style="justify-content:space-between;margin-top:16px">
        <button type="button" class="danger" id="strDelBtn">Xóa</button>
        <div class="row">
          <button type="button" class="secondary" id="hubDlgClose2">Đóng</button>
          <button type="button" id="strEditBtn">✏️ Chỉnh sửa</button>
        </div>
      </div>
    `;

    dlg.querySelector('#hubDlgClose').onclick = () => dlg.close();
    dlg.querySelector('#hubDlgClose2').onclick = () => dlg.close();
    dlg.querySelector('#strEditBtn').onclick = () => { dlg.close(); openStructureEditor(s); };
    dlg.querySelector('#strDelBtn').onclick = () => {
      if (!confirm(`Xóa cấu trúc "${s.pattern}"?`)) return;
      saveStructures(getStructures().filter(x => x.id !== s.id));
      dlg.close();
      if (activeSubTab === 'structures') renderStructuresHub();
      updateTabCounts();
      if (window.SWM && SWM.toast) SWM.toast('Đã xóa cấu trúc.', 'ok');
    };
    if (!dlg.open) dlg.showModal();
  }

  /**
   * Open Structure Create/Edit Modal.
   * Supports prefill from Vocabulary (`+ Save Structure`) and detects duplicates to offer linking!
   */
  function openStructureEditor(existing = null, prefill = null) {
    let dlg = document.getElementById('swmHubDlg');
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'swmHubDlg';
      dlg.addEventListener('close', () => { dlg.innerHTML = ''; });
      document.body.appendChild(dlg);
    }

    const isEdit = !!(existing && existing.id);
    // Deep-clone so editing or creating NEVER reuses object references or previous form state!
    const freshDefaults = {
      pattern: '', meaningVi: '', grammarNote: '', followingType: '', structureType: 'adj_prep',
      examples: [], ieltsWriting: '', ieltsSpeaking: '', commonMistakes: '',
      relatedVocabIds: [], relatedStructureIds: [], ieltsSkills: ['writing'], ieltsFrequent: false,
      topic: '', tags: [], notes: ''
    };
    const data = isEdit
      ? JSON.parse(JSON.stringify(Object.assign({}, freshDefaults, existing)))
      : JSON.parse(JSON.stringify(Object.assign({}, freshDefaults, prefill || {})));

    const vocabList = getVocabList().slice(0, 300);
    const otherStrs = getStructures().filter(s => !isEdit || s.id !== existing.id);

    dlg.innerHTML = `
      <div class="d-head">
        <h3>${isEdit ? '✏️ Sửa cấu trúc tiếng Anh' : '🧩 Lưu English Structure mới'}</h3>
        <button type="button" class="icon" id="strFormClose">✕</button>
      </div>
      <div id="strDupeBox" class="hidden"></div>

      <div class="field">
        <label>1. Cấu trúc / Pattern *</label>
        <input id="sfPattern" placeholder="VD: Be rich in + N · Depend on sb/sth" value="${escH(data.pattern)}">
      </div>
      <div class="swm-grid-2">
        <div class="field">
          <label>2. Nghĩa tiếng Việt</label>
          <input id="sfMeaning" placeholder="VD: chứa nhiều, giàu về..." value="${escH(data.meaningVi)}">
        </div>
        <div class="field">
          <label>4. Loại từ theo sau</label>
          <input id="sfFollow" placeholder="VD: N, V-ing, N/V-ing, to V, Clause" value="${escH(data.followingType)}">
        </div>
      </div>
      <div class="swm-grid-2">
        <div class="field">
          <label>Loại cấu trúc</label>
          <select id="sfType">
            ${STRUCTURE_TYPES.map(t => `<option value="${t.id}" ${data.structureType === t.id ? 'selected' : ''}>${escH(t.label)}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label>11. Chủ đề (Topic)</label>
          <input id="sfTopic" placeholder="VD: Environment, Education, Economy" value="${escH(data.topic)}">
        </div>
      </div>
      <div class="field">
        <label>3. Giải thích ngữ pháp / Công thức</label>
        <input id="sfGrammar" placeholder="VD: S + be + rich in + noun" value="${escH(data.grammarNote)}">
      </div>
      <div class="field">
        <label>5. Câu ví dụ (mỗi câu 1 dòng)</label>
        <textarea id="sfExamples" rows="3" placeholder="This region is rich in natural resources.">${escH((data.examples || []).join('\n'))}</textarea>
      </div>
      <div class="swm-grid-2">
        <div class="field">
          <label>6. Ứng dụng IELTS Writing</label>
          <textarea id="sfWriting" rows="2" placeholder="Writing Task 2 – Environment, Economy...">${escH(data.ieltsWriting)}</textarea>
        </div>
        <div class="field">
          <label>7. Ứng dụng IELTS Speaking</label>
          <textarea id="sfSpeaking" rows="2" placeholder="Speaking Part 2/3 – mô tả địa phương...">${escH(data.ieltsSpeaking)}</textarea>
        </div>
      </div>
      <div class="field">
        <label>8. Lỗi thường gặp (Common mistakes)</label>
        <input id="sfMistake" placeholder="VD: Sai: rich of something → Đúng: rich in something" value="${escH(data.commonMistakes)}">
      </div>
      <div class="field">
        <label>Nhãn ứng dụng 4 kỹ năng IELTS</label>
        <div class="chips" style="margin:4px 0">
          ${IELTS_SKILLS.map(sk => `
            <label class="chk" style="margin:0"><input type="checkbox" name="sfSkill" value="${sk.id}" ${(data.ieltsSkills || []).includes(sk.id) ? 'checked' : ''}> ${escH(sk.label)}</label>
          `).join('')}
          <label class="chk" style="margin:0"><input type="checkbox" id="sfFreq" ${data.ieltsFrequent ? 'checked' : ''}> ⭐ Thường gặp IELTS</label>
        </div>
      </div>
      <div class="swm-grid-2">
        <div class="field">
          <label>10. Liên kết Từ vựng (giữ Ctrl/chạm để chọn)</label>
          <select id="sfVocabs" multiple size="4">
            ${vocabList.map(v => `<option value="${escH(v.id)}" ${(data.relatedVocabIds || []).includes(v.id) ? 'selected' : ''}>${escH(v.phrase)}${v.meaning ? ' — ' + escH(v.meaning.slice(0, 32)) : ''}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label>9. Cấu trúc liên quan</label>
          <select id="sfRelStr" multiple size="4">
            ${otherStrs.map(os => `<option value="${escH(os.id)}" ${(data.relatedStructureIds || []).includes(os.id) ? 'selected' : ''}>${escH(os.pattern)}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="swm-grid-2">
        <div class="field">
          <label>Tags (phân cách bằng dấu phẩy)</label>
          <input id="sfTags" placeholder="environment, resources, band7" value="${escH((data.tags || []).join(', '))}">
        </div>
        <div class="field">
          <label>12. Ghi chú cá nhân</label>
          <input id="sfNotes" placeholder="Ghi chú riêng..." value="${escH(data.notes)}">
        </div>
      </div>
      <div class="row" style="justify-content:flex-end;margin-top:12px">
        <button type="button" class="secondary" id="strFormCancel">Hủy</button>
        <button type="button" id="strFormSave">💾 Lưu cấu trúc</button>
      </div>
    `;

    const checkDupe = () => {
      const pVal = normKey(dlg.querySelector('#sfPattern').value);
      const dupeBox = dlg.querySelector('#strDupeBox');
      if (!pVal) { dupeBox.classList.add('hidden'); return; }
      const hit = getStructures().find(s => normKey(s.pattern) === pVal && (!isEdit || s.id !== existing.id));
      if (!hit) { dupeBox.classList.add('hidden'); return; }
      const sourceVocabId = prefill && prefill._sourceVocabId;
      dupeBox.classList.remove('hidden');
      dupeBox.innerHTML = `
        <div class="notice" style="margin:0 0 10px">
          ⚠️ Cấu trúc <strong>${escH(hit.pattern)}</strong> đã tồn tại trong thư viện!
          ${sourceVocabId ? `<div style="margin-top:6px"><button type="button" class="soft" id="strLinkExistingBtn">🔗 Liên kết cấu trúc này với từ vựng hiện tại (không tạo trùng)</button></div>` : ''}
        </div>
      `;
      const linkBtn = dupeBox.querySelector('#strLinkExistingBtn');
      if (linkBtn && sourceVocabId) {
        linkBtn.onclick = () => {
          linkVocabToStructure(sourceVocabId, hit.id);
          dlg.close();
          if (window.SWM && SWM.toast) SWM.toast(`Đã liên kết "${hit.pattern}" với từ vựng ✓`, 'ok');
          refreshOpenVocabDialog(sourceVocabId);
        };
      }
    };

    dlg.querySelector('#sfPattern').oninput = checkDupe;
    checkDupe();

    dlg.querySelector('#strFormClose').onclick = () => dlg.close();
    dlg.querySelector('#strFormCancel').onclick = () => dlg.close();
    dlg.querySelector('#strFormSave').onclick = () => {
      const pattern = dlg.querySelector('#sfPattern').value.trim();
      if (!pattern) { alert('Vui lòng nhập Cấu trúc / Pattern.'); return; }

      const all = getStructures();
      const dup = all.find(s => normKey(s.pattern) === normKey(pattern) && (!isEdit || s.id !== existing.id));
      if (dup) {
        if (prefill && prefill._sourceVocabId) {
          linkVocabToStructure(prefill._sourceVocabId, dup.id);
          dlg.close();
          if (window.SWM && SWM.toast) SWM.toast(`Cấu trúc đã tồn tại — đã tự động liên kết với từ vựng ✓`, 'ok');
          refreshOpenVocabDialog(prefill._sourceVocabId);
          return;
        }
        if (!confirm(`Cấu trúc "${dup.pattern}" đã tồn tại. Bạn vẫn muốn lưu thêm?`)) return;
      }

      const now = new Date().toISOString();
      const selMulti = sel => Array.from(dlg.querySelector(sel).selectedOptions).map(o => o.value);
      const rec = {
        id: isEdit ? existing.id : uid('str'),
        pattern,
        meaningVi: dlg.querySelector('#sfMeaning').value.trim(),
        grammarNote: dlg.querySelector('#sfGrammar').value.trim(),
        followingType: dlg.querySelector('#sfFollow').value.trim(),
        structureType: dlg.querySelector('#sfType').value,
        examples: dlg.querySelector('#sfExamples').value.split('\n').map(x => x.trim()).filter(Boolean),
        ieltsWriting: dlg.querySelector('#sfWriting').value.trim(),
        ieltsSpeaking: dlg.querySelector('#sfSpeaking').value.trim(),
        commonMistakes: dlg.querySelector('#sfMistake').value.trim(),
        relatedVocabIds: selMulti('#sfVocabs'),
        relatedStructureIds: selMulti('#sfRelStr'),
        relatedConfusingIds: (existing && existing.relatedConfusingIds) || [],
        ieltsSkills: Array.from(dlg.querySelectorAll('input[name="sfSkill"]:checked')).map(c => c.value),
        ieltsFrequent: dlg.querySelector('#sfFreq').checked,
        topic: dlg.querySelector('#sfTopic').value.trim(),
        tags: dlg.querySelector('#sfTags').value.split(',').map(x => x.trim()).filter(Boolean),
        notes: dlg.querySelector('#sfNotes').value.trim(),
        createdAt: isEdit ? (existing.createdAt || now) : now,
        updatedAt: now
      };

      const next = isEdit ? all.map(x => x.id === rec.id ? rec : x) : [rec, ...all];
      saveStructures(next);
      dlg.close();
      updateTabCounts();
      if (activeSubTab === 'structures') renderStructuresHub();
      if (prefill && prefill._sourceVocabId) refreshOpenVocabDialog(prefill._sourceVocabId);
      if (window.SWM && SWM.toast) SWM.toast(isEdit ? 'Đã cập nhật cấu trúc ✓' : 'Đã lưu cấu trúc mới ✓', 'ok');
    };

    if (!dlg.open) dlg.showModal();
  }

  function linkVocabToStructure(vocabId, structureId) {
    const all = getStructures();
    const s = all.find(x => x.id === structureId);
    if (!s) return;
    s.relatedVocabIds = Array.isArray(s.relatedVocabIds) ? s.relatedVocabIds : [];
    if (!s.relatedVocabIds.includes(vocabId)) {
      s.relatedVocabIds.push(vocabId);
      s.updatedAt = new Date().toISOString();
      saveStructures(all);
    }
  }

  function seedSampleStructures() {
    if (!confirm('Thêm 2 cấu trúc mẫu ("Be rich in + N" và "Depend on sb/sth") để tham khảo? Bạn có thể sửa hoặc xóa bất cứ lúc nào.')) return;
    const now = new Date().toISOString();
    const samples = [
      {
        id: uid('str'),
        pattern: 'Be rich in + N',
        meaningVi: 'chứa nhiều, giàu về một thành phần nào đó',
        grammarNote: 'S + be + rich in + noun',
        followingType: 'N',
        structureType: 'adj_prep',
        examples: ['This region is rich in natural resources.', 'Green vegetables are rich in vitamins and minerals.'],
        ieltsWriting: 'Writing Task 2 – Environment, Economy, Natural Resources, Health.',
        ieltsSpeaking: 'Speaking Part 2 – Describe a place or local food.',
        commonMistakes: 'Không dùng "rich of something" — luôn đi với giới từ "in".',
        relatedVocabIds: [],
        relatedStructureIds: [],
        relatedConfusingIds: [],
        ieltsSkills: ['writing', 'speaking', 'reading'],
        ieltsFrequent: true,
        topic: 'Environment',
        tags: ['environment', 'resources', 'health'],
        notes: 'Mẫu tham khảo',
        createdAt: now, updatedAt: now
      },
      {
        id: uid('str'),
        pattern: 'Depend on sb/sth',
        meaningVi: 'phụ thuộc vào ai hoặc cái gì',
        grammarNote: 'S + depend(s) on + somebody / something',
        followingType: 'N/V-ing',
        structureType: 'verb_prep',
        examples: ['Many developing economies depend heavily on tourism.', 'Whether we travel abroad depends on our budget.'],
        ieltsWriting: 'Writing Task 2 – Economy, Technology, Education.',
        ieltsSpeaking: 'Speaking Part 1/3 – "It depends on the situation."',
        commonMistakes: 'Không dùng "depend of" hoặc "depend in"; luôn dùng "depend on/upon".',
        relatedVocabIds: [],
        relatedStructureIds: [],
        relatedConfusingIds: [],
        ieltsSkills: ['writing', 'speaking', 'listening'],
        ieltsFrequent: true,
        topic: 'General',
        tags: ['verb-prep', 'speaking'],
        notes: 'Mẫu tham khảo (dùng thử TTS đọc sb/sth)',
        createdAt: now, updatedAt: now
      }
    ];
    saveStructures([...samples, ...getStructures()]);
    updateTabCounts();
    renderStructuresHub();
    if (window.SWM && SWM.toast) SWM.toast('Đã thêm 2 cấu trúc mẫu ✓', 'ok');
  }

  // ===== 3. CONFUSING WORDS HUB =====
  function renderConfusingHub() {
    const box = document.getElementById('swmVHubSection');
    if (!box) return;
    const all = getConfusing();
    const q = cnfFilter.q.toLowerCase();

    const list = all.filter(c =>
      (!q || [c.title, c.difference, c.memoryTip, c.commonMistakes, c.ieltsWriting, c.ieltsSpeaking, c.topic, (c.tags || []).join(' '), (c.words || []).map(w => `${w.word} ${w.meaningVi} ${w.pattern} ${w.example}`).join(' ')].some(v => String(v || '').toLowerCase().includes(q))) &&
      (!cnfFilter.cat || c.category === cnfFilter.cat) &&
      (!cnfFilter.skill || (Array.isArray(c.ieltsSkills) && c.ieltsSkills.includes(cnfFilter.skill)))
    );

    box.innerHTML = `
      <div class="panel">
        <div class="row" style="justify-content:space-between;align-items:center;margin-bottom:10px">
          <div>
            <h3 style="margin:0">⚖️ Confusing Words — Các từ dễ nhầm lẫn (${all.length})</h3>
            <p class="small" style="margin:2px 0 0">Phân biệt từ dễ nhầm về nghĩa, từ loại, giới từ, ngữ pháp kèm mẹo nhớ & ví dụ IELTS.</p>
          </div>
          <button type="button" id="swmAddCnfBtn">＋ Thêm nhóm từ dễ nhầm</button>
        </div>

        <div class="toolbar" style="margin-bottom:10px">
          <input id="swmCnfQ" type="search" placeholder="Tìm từ (affect, effect...), chủ đề, mẹo nhớ…" value="${escH(cnfFilter.q)}">
          <select id="swmCnfCat">
            <option value="">Tất cả phân loại</option>
            ${CONFUSING_CATEGORIES.map(ct => `<option value="${ct.id}" ${cnfFilter.cat === ct.id ? 'selected' : ''}>${escH(ct.label)}</option>`).join('')}
          </select>
          <select id="swmCnfSkill">
            <option value="">Tất cả kỹ năng IELTS</option>
            ${IELTS_SKILLS.map(sk => `<option value="${sk.id}" ${cnfFilter.skill === sk.id ? 'selected' : ''}>${escH(sk.label)}</option>`).join('')}
          </select>
        </div>

        ${list.length ? `<div class="swm-cnf-list">${list.map(c => confusingCardHtml(c)).join('')}</div>` : `
          <div class="empty">
            <p style="margin:0 0 8px">${all.length ? 'Không tìm thấy nhóm từ dễ nhầm phù hợp.' : 'Chưa có nhóm từ dễ nhầm lẫn nào.'}</p>
            <div class="row" style="justify-content:center">
              <button type="button" id="swmEmptyAddCnf">＋ Tạo nhóm đầu tiên</button>
              ${!all.length ? '<button type="button" class="secondary" id="swmSeedCnfBtn">✨ Nạp 2 nhóm mẫu (Affect/Effect, Economic/Economical)</button>' : ''}
            </div>
          </div>
        `}
      </div>
    `;

    box.querySelector('#swmAddCnfBtn').onclick = () => openConfusingEditor();
    const emptyAdd = box.querySelector('#swmEmptyAddCnf');
    if (emptyAdd) emptyAdd.onclick = () => openConfusingEditor();
    const seedBtn = box.querySelector('#swmSeedCnfBtn');
    if (seedBtn) seedBtn.onclick = seedSampleConfusing;

    box.querySelector('#swmCnfQ').oninput = e => { cnfFilter.q = e.target.value; renderConfusingHub(); };
    box.querySelector('#swmCnfCat').onchange = e => { cnfFilter.cat = e.target.value; renderConfusingHub(); };
    box.querySelector('#swmCnfSkill').onchange = e => { cnfFilter.skill = e.target.value; renderConfusingHub(); };
  }

  function confusingCardHtml(c) {
    const catObj = CONFUSING_CATEGORIES.find(x => x.id === c.category);
    const words = Array.isArray(c.words) ? c.words : [];
    return `
      <article class="swm-hub-card swm-cnf-card">
        <div class="row" style="justify-content:space-between;align-items:center;margin-bottom:8px">
          <div>
            <strong class="lnk swm-card-title" data-cnf-open="${escH(c.id)}">${escH(c.title)}</strong>
            ${catObj ? `<span class="pill" style="margin-left:6px">${escH(catObj.label)}</span>` : ''}
          </div>
          <button type="button" class="secondary" style="padding:4px 9px;font-size:12px" data-cnf-edit="${escH(c.id)}">Sửa</button>
        </div>

        <div class="swm-cnf-cols">
          ${words.map(w => `
            <div class="swm-cnf-word">
              <div class="row" style="justify-content:space-between;align-items:center">
                <div>
                  <strong style="color:var(--accent,#A52A42);font-size:15px">${escH(w.word)}</strong>
                  ${w.pos ? `<span class="pill" style="margin-left:4px">${escH(w.pos)}</span>` : ''}
                </div>
                ${sayBtn(w.word, 'word')}
              </div>
              ${w.meaningVi ? `<div style="margin-top:4px;font-weight:600">${escH(w.meaningVi)}</div>` : ''}
              ${w.pattern ? `<div class="small" style="margin-top:3px">📐 ${escH(w.pattern)} ${sayBtn(w.pattern, 'phrase')}</div>` : ''}
              ${w.example ? `<div class="swm-ex-line"><span>“${escH(w.example)}”</span> ${sayBtn(w.example, 'sentence')}</div>` : ''}
            </div>
          `).join('')}
        </div>

        ${c.memoryTip ? `<div class="swm-tip-line">💡 <strong>Mẹo nhớ:</strong> ${escH(c.memoryTip)}</div>` : ''}
        <div class="chips" style="margin:6px 0 0">
          ${c.topic ? `<span class="chip topic">${escH(c.topic)}</span>` : ''}
          ${skillBadgesHtml(c.ieltsSkills, c.ieltsFrequent)}
        </div>
      </article>
    `;
  }

  function openConfusingDetail(id) {
    const c = getConfusing().find(x => x.id === id);
    if (!c) return;
    let dlg = document.getElementById('swmHubDlg');
    if (!dlg) { dlg = document.createElement('dialog'); dlg.id = 'swmHubDlg'; document.body.appendChild(dlg); }

    const catObj = CONFUSING_CATEGORIES.find(x => x.id === c.category);
    const vocabIds = new Set([...(c.relatedVocabIds || []), ...(c.words || []).map(w => w.vocabId).filter(Boolean)]);
    const linkedVocabs = [...vocabIds].map(findVocabById).filter(Boolean);
    const linkedStrs = (c.relatedStructureIds || []).map(sid => getStructures().find(s => s.id === sid)).filter(Boolean);

    dlg.innerHTML = `
      <div class="d-head">
        <div>
          <div class="d-phrase">${escH(c.title)}</div>
          <div class="chips" style="margin:4px 0 0">
            ${catObj ? `<span class="chip">${escH(catObj.label)}</span>` : ''}
            ${c.topic ? `<span class="chip topic">${escH(c.topic)}</span>` : ''}
            ${skillBadgesHtml(c.ieltsSkills, c.ieltsFrequent)}
          </div>
        </div>
        <button type="button" class="icon" id="hubDlgClose">✕</button>
      </div>

      <div class="swm-cnf-cols" style="margin:10px 0">
        ${(c.words || []).map(w => `
          <div class="swm-cnf-word">
            <div class="row" style="justify-content:space-between;align-items:center">
              <div>
                <strong style="color:var(--accent,#A52A42);font-size:16px">${escH(w.word)}</strong>
                ${w.pos ? `<span class="pill" style="margin-left:4px">${escH(w.pos)}</span>` : ''}
              </div>
              <div class="row" style="gap:3px">${sayBtn(w.word, 'word', '🇺🇸', 'en-US')}${sayBtn(w.word, 'word', '🇬🇧', 'en-GB')}</div>
            </div>
            ${w.meaningVi ? `<p style="margin:5px 0 3px;font-weight:600">${escH(w.meaningVi)}</p>` : ''}
            ${w.pattern ? `<div class="small">📐 Pattern: <strong>${escH(w.pattern)}</strong> ${sayBtn(w.pattern, 'phrase')}</div>` : ''}
            ${w.example ? `<div class="swm-ex-line"><span>“${escH(w.example)}”</span> ${sayBtn(w.example, 'sentence')}</div>` : ''}
          </div>
        `).join('')}
      </div>

      ${c.difference ? `<div class="sec"><h4>Sự khác nhau về cách dùng</h4><p class="pre">${escH(c.difference)}</p></div>` : ''}
      ${c.memoryTip ? `<div class="sec"><h4>💡 Mẹo ghi nhớ</h4><div class="swm-tip-line">${escH(c.memoryTip)}</div></div>` : ''}
      ${c.commonMistakes ? `<div class="sec"><h4>⚠️ Lỗi người học thường mắc</h4><div class="swm-warn-line">${escH(c.commonMistakes)}</div></div>` : ''}
      ${c.ieltsWriting ? `<div class="sec"><h4>✍️ Ví dụ IELTS Writing</h4><div class="swm-ex-line"><span>${escH(c.ieltsWriting)}</span> ${sayBtn(c.ieltsWriting, 'sentence')}</div></div>` : ''}
      ${c.ieltsSpeaking ? `<div class="sec"><h4>🗣️ Ví dụ IELTS Speaking</h4><div class="swm-ex-line"><span>${escH(c.ieltsSpeaking)}</span> ${sayBtn(c.ieltsSpeaking, 'sentence')}</div></div>` : ''}
      ${c.notes ? `<div class="sec"><h4>Ghi chú cá nhân</h4><p class="pre">${escH(c.notes)}</p></div>` : ''}

      <div class="sec">
        <h4>🔗 Từ vựng liên kết (${linkedVocabs.length})</h4>
        <div class="chips" style="margin:4px 0">
          ${linkedVocabs.length ? linkedVocabs.map(v => `<button type="button" class="chip syn" data-jump-vocab="${escH(v.id)}">📘 ${escH(v.phrase)}</button>`).join('') : '<span class="small">Chưa liên kết từ vựng.</span>'}
        </div>
      </div>

      <div class="sec">
        <h4>🧩 Cấu trúc liên quan (${linkedStrs.length})</h4>
        <div class="chips" style="margin:4px 0">
          ${linkedStrs.length ? linkedStrs.map(s => `<button type="button" class="chip" data-str-open="${escH(s.id)}">🧩 ${escH(s.pattern)}</button>`).join('') : '<span class="small">Chưa liên kết cấu trúc.</span>'}
        </div>
      </div>

      <div class="row" style="justify-content:space-between;margin-top:16px">
        <button type="button" class="danger" id="cnfDelBtn">Xóa</button>
        <div class="row">
          <button type="button" class="secondary" id="hubDlgClose2">Đóng</button>
          <button type="button" id="cnfEditBtn">✏️ Chỉnh sửa</button>
        </div>
      </div>
    `;

    dlg.querySelector('#hubDlgClose').onclick = () => dlg.close();
    dlg.querySelector('#hubDlgClose2').onclick = () => dlg.close();
    dlg.querySelector('#cnfEditBtn').onclick = () => { dlg.close(); openConfusingEditor(c); };
    dlg.querySelector('#cnfDelBtn').onclick = () => {
      if (!confirm(`Xóa nhóm "${c.title}"?`)) return;
      saveConfusing(getConfusing().filter(x => x.id !== c.id));
      dlg.close();
      if (activeSubTab === 'confusing') renderConfusingHub();
      updateTabCounts();
      if (window.SWM && SWM.toast) SWM.toast('Đã xóa nhóm từ dễ nhầm.', 'ok');
    };
    if (!dlg.open) dlg.showModal();
  }

  function openConfusingEditor(existing = null, prefill = null) {
    let dlg = document.getElementById('swmHubDlg');
    if (!dlg) { dlg = document.createElement('dialog'); dlg.id = 'swmHubDlg'; document.body.appendChild(dlg); }

    const isEdit = !!(existing && existing.id);
    const data = isEdit ? existing : Object.assign({
      title: '', category: 'confusing_words',
      words: [
        { word: '', pos: '', meaningVi: '', pattern: '', example: '', vocabId: '' },
        { word: '', pos: '', meaningVi: '', pattern: '', example: '', vocabId: '' }
      ],
      difference: '', commonMistakes: '', memoryTip: '', ieltsWriting: '', ieltsSpeaking: '',
      ieltsSkills: ['writing'], ieltsFrequent: false, topic: '', tags: [],
      relatedVocabIds: [], relatedStructureIds: [], notes: ''
    }, prefill || {});

    const vocabList = getVocabList().slice(0, 300);
    const strList = getStructures();

    const wordRowHtml = (w, i) => `
      <div class="swm-cnf-word-edit" data-widx="${i}">
        <div class="row" style="justify-content:space-between;margin-bottom:4px">
          <strong class="small">Từ #${i + 1}</strong>
          ${i >= 2 ? `<button type="button" class="icon" data-rm-wrow="${i}">✕</button>` : ''}
        </div>
        <div class="swm-grid-2">
          <input class="cw-word" placeholder="Từ (VD: Affect)" value="${escH(w.word)}">
          <input class="cw-pos" placeholder="Từ loại (Verb / Noun / Adj)" value="${escH(w.pos)}">
        </div>
        <div class="swm-grid-2" style="margin-top:6px">
          <input class="cw-mean" placeholder="Nghĩa tiếng Việt" value="${escH(w.meaningVi)}">
          <input class="cw-pat" placeholder="Cấu trúc đi kèm (VD: affect + noun)" value="${escH(w.pattern)}">
        </div>
        <input class="cw-ex" style="margin-top:6px" placeholder="Ví dụ tiếng Anh" value="${escH(w.example)}">
      </div>
    `;

    dlg.innerHTML = `
      <div class="d-head">
        <h3>${isEdit ? '✏️ Sửa nhóm từ dễ nhầm' : '⚖️ Thêm nhóm Confusing Words'}</h3>
        <button type="button" class="icon" id="cnfFormClose">✕</button>
      </div>
      <div class="swm-grid-2">
        <div class="field">
          <label>Tên nhóm *</label>
          <input id="cfTitle" placeholder="VD: Affect vs Effect" value="${escH(data.title)}">
        </div>
        <div class="field">
          <label>Phân loại</label>
          <select id="cfCat">
            ${CONFUSING_CATEGORIES.map(ct => `<option value="${ct.id}" ${data.category === ct.id ? 'selected' : ''}>${escH(ct.label)}</option>`).join('')}
          </select>
        </div>
      </div>

      <div class="field">
        <label>Các từ trong nhóm</label>
        <div id="cfWordRows">${(data.words || []).map((w, i) => wordRowHtml(w, i)).join('')}</div>
        <button type="button" class="secondary" id="cfAddWordRow" style="margin-top:6px">＋ Thêm từ thứ 3/4</button>
      </div>

      <div class="field">
        <label>Sự khác nhau về cách dùng</label>
        <textarea id="cfDiff" rows="2" placeholder="Giải thích ngắn gọn điểm khác biệt...">${escH(data.difference)}</textarea>
      </div>
      <div class="swm-grid-2">
        <div class="field">
          <label>💡 Mẹo ghi nhớ ngắn gọn</label>
          <input id="cfTip" placeholder="VD: Affect = Action (động từ); Effect = End result (danh từ)" value="${escH(data.memoryTip)}">
        </div>
        <div class="field">
          <label>⚠️ Lỗi người học thường mắc</label>
          <input id="cfMistake" placeholder="VD: Nhầm effect thành động từ..." value="${escH(data.commonMistakes)}">
        </div>
      </div>
      <div class="swm-grid-2">
        <div class="field">
          <label>✍️ Ví dụ IELTS Writing</label>
          <textarea id="cfWriting" rows="2">${escH(data.ieltsWriting)}</textarea>
        </div>
        <div class="field">
          <label>🗣️ Ví dụ IELTS Speaking</label>
          <textarea id="cfSpeaking" rows="2">${escH(data.ieltsSpeaking)}</textarea>
        </div>
      </div>
      <div class="field">
        <label>Nhãn ứng dụng IELTS</label>
        <div class="chips" style="margin:4px 0">
          ${IELTS_SKILLS.map(sk => `
            <label class="chk" style="margin:0"><input type="checkbox" name="cfSkill" value="${sk.id}" ${(data.ieltsSkills || []).includes(sk.id) ? 'checked' : ''}> ${escH(sk.label)}</label>
          `).join('')}
          <label class="chk" style="margin:0"><input type="checkbox" id="cfFreq" ${data.ieltsFrequent ? 'checked' : ''}> ⭐ Thường gặp IELTS</label>
        </div>
      </div>
      <div class="swm-grid-2">
        <div class="field">
          <label>Liên kết Từ vựng (ID)</label>
          <select id="cfVocabs" multiple size="4">
            ${vocabList.map(v => `<option value="${escH(v.id)}" ${(data.relatedVocabIds || []).includes(v.id) ? 'selected' : ''}>${escH(v.phrase)}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label>Liên kết Structures (ID)</label>
          <select id="cfStrs" multiple size="4">
            ${strList.map(s => `<option value="${escH(s.id)}" ${(data.relatedStructureIds || []).includes(s.id) ? 'selected' : ''}>${escH(s.pattern)}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="swm-grid-2">
        <div class="field"><label>Chủ đề</label><input id="cfTopic" value="${escH(data.topic)}"></div>
        <div class="field"><label>Ghi chú cá nhân</label><input id="cfNotes" value="${escH(data.notes)}"></div>
      </div>
      <div class="row" style="justify-content:flex-end;margin-top:12px">
        <button type="button" class="secondary" id="cnfFormCancel">Hủy</button>
        <button type="button" id="cnfFormSave">💾 Lưu nhóm từ</button>
      </div>
    `;

    dlg.querySelector('#cnfFormClose').onclick = () => dlg.close();
    dlg.querySelector('#cnfFormCancel').onclick = () => dlg.close();
    dlg.querySelector('#cfAddWordRow').onclick = () => {
      const container = dlg.querySelector('#cfWordRows');
      const idx = container.querySelectorAll('.swm-cnf-word-edit').length;
      container.insertAdjacentHTML('beforeend', wordRowHtml({ word: '', pos: '', meaningVi: '', pattern: '', example: '' }, idx));
    };
    dlg.querySelector('#cfWordRows').addEventListener('click', e => {
      const rm = e.target.closest('[data-rm-wrow]');
      if (rm) rm.closest('.swm-cnf-word-edit').remove();
    });

    dlg.querySelector('#cnfFormSave').onclick = () => {
      const words = Array.from(dlg.querySelectorAll('.swm-cnf-word-edit')).map(row => {
        const w = row.querySelector('.cw-word').value.trim();
        const matchV = w ? getVocabList().find(v => normKey(v.phrase) === normKey(w)) : null;
        return {
          word: w,
          pos: row.querySelector('.cw-pos').value.trim(),
          meaningVi: row.querySelector('.cw-mean').value.trim(),
          pattern: row.querySelector('.cw-pat').value.trim(),
          example: row.querySelector('.cw-ex').value.trim(),
          vocabId: matchV ? matchV.id : ''
        };
      }).filter(w => w.word);

      let title = dlg.querySelector('#cfTitle').value.trim();
      if (!title && words.length >= 2) title = words.map(w => w.word).join(' vs ');
      if (!title) { alert('Vui lòng nhập Tên nhóm hoặc ít nhất 2 từ dễ nhầm.'); return; }

      const selMulti = sel => Array.from(dlg.querySelector(sel).selectedOptions).map(o => o.value);
      const relVocabs = new Set(selMulti('#cfVocabs'));
      words.forEach(w => { if (w.vocabId) relVocabs.add(w.vocabId); });

      const now = new Date().toISOString();
      const rec = {
        id: isEdit ? existing.id : uid('cnf'),
        title,
        category: dlg.querySelector('#cfCat').value,
        words,
        difference: dlg.querySelector('#cfDiff').value.trim(),
        commonMistakes: dlg.querySelector('#cfMistake').value.trim(),
        memoryTip: dlg.querySelector('#cfTip').value.trim(),
        ieltsWriting: dlg.querySelector('#cfWriting').value.trim(),
        ieltsSpeaking: dlg.querySelector('#cfSpeaking').value.trim(),
        ieltsSkills: Array.from(dlg.querySelectorAll('input[name="cfSkill"]:checked')).map(c => c.value),
        ieltsFrequent: dlg.querySelector('#cfFreq').checked,
        topic: dlg.querySelector('#cfTopic').value.trim(),
        tags: [],
        relatedVocabIds: [...relVocabs],
        relatedStructureIds: selMulti('#cfStrs'),
        notes: dlg.querySelector('#cfNotes').value.trim(),
        createdAt: isEdit ? (existing.createdAt || now) : now,
        updatedAt: now
      };

      const all = getConfusing();
      const next = isEdit ? all.map(x => x.id === rec.id ? rec : x) : [rec, ...all];
      saveConfusing(next);
      dlg.close();
      updateTabCounts();
      if (activeSubTab === 'confusing') renderConfusingHub();
      if (prefill && prefill._sourceVocabId) refreshOpenVocabDialog(prefill._sourceVocabId);
      if (window.SWM && SWM.toast) SWM.toast(isEdit ? 'Đã cập nhật nhóm từ dễ nhầm ✓' : 'Đã lưu nhóm từ dễ nhầm ✓', 'ok');
    };

    if (!dlg.open) dlg.showModal();
  }

  function seedSampleConfusing() {
    if (!confirm('Thêm 2 nhóm mẫu (Affect vs Effect và Economic vs Economical) để tham khảo?')) return;
    const now = new Date().toISOString();
    const samples = [
      {
        id: uid('cnf'),
        title: 'Affect vs Effect',
        category: 'different_word_forms',
        words: [
          { word: 'Affect', pos: 'Verb', meaningVi: 'Ảnh hưởng đến, tác động đến', pattern: 'affect + noun', example: "Climate change affects people's lives.", vocabId: '' },
          { word: 'Effect', pos: 'Noun', meaningVi: 'Ảnh hưởng, tác động, kết quả', pattern: 'have an effect on + noun', example: "Climate change has a serious effect on people's lives.", vocabId: '' }
        ],
        difference: 'Affect là động từ (tác động lên điều gì), còn Effect là danh từ (kết quả hoặc tác động của hành động).',
        commonMistakes: 'Dùng "effect" như động từ thay cho "affect" trong IELTS Writing.',
        memoryTip: 'Affect thường là động từ (Action). Effect thường là danh từ (End result).',
        ieltsWriting: 'Rapid urbanization significantly affects air quality and has a long-term effect on public health.',
        ieltsSpeaking: 'Social media affects how young people communicate with their friends.',
        ieltsSkills: ['writing', 'reading'],
        ieltsFrequent: true,
        topic: 'Academic',
        tags: ['word-form', 'writing'],
        relatedVocabIds: [],
        relatedStructureIds: [],
        notes: 'Mẫu tham khảo',
        createdAt: now, updatedAt: now
      },
      {
        id: uid('cnf'),
        title: 'Economic vs Economical',
        category: 'similar_meaning',
        words: [
          { word: 'Economic', pos: 'Adjective', meaningVi: 'Thuộc về kinh tế', pattern: 'economic + growth / crisis / policy', example: 'Tourism contributes significantly to economic growth.', vocabId: '' },
          { word: 'Economical', pos: 'Adjective', meaningVi: 'Tiết kiệm, ít tốn kém', pattern: 'be economical with + N / an economical car', example: 'Public transport is more economical than driving a private car.', vocabId: '' }
        ],
        difference: 'Economic nói về nền kinh tế vĩ mô/tài chính; Economical nghĩa là tiết kiệm tiền, nhiên liệu hoặc thời gian.',
        commonMistakes: 'Viết "economical growth" thay vì "economic growth".',
        memoryTip: 'Economic = kinh tế; Economical (có thêm "-al") = tiết kiệm chi phí.',
        ieltsWriting: 'Investing in renewable energy brings long-term economic benefits and makes electricity more economical.',
        ieltsSpeaking: 'Riding a motorbike is quite economical for university students.',
        ieltsSkills: ['writing', 'speaking', 'reading'],
        ieltsFrequent: true,
        topic: 'Economy',
        tags: ['economy', 'adjectives'],
        relatedVocabIds: [],
        relatedStructureIds: [],
        notes: 'Mẫu tham khảo',
        createdAt: now, updatedAt: now
      }
    ];
    saveConfusing([...samples, ...getConfusing()]);
    updateTabCounts();
    renderConfusingHub();
    if (window.SWM && SWM.toast) SWM.toast('Đã thêm 2 nhóm mẫu ✓', 'ok');
  }

  // ===== 4. BIDIRECTIONAL LINKING INSIDE VOCABULARY DETAIL (#dlg) =====
  function extractCandidatePatterns(x) {
    const out = [];
    const push = s => {
      const t = String(s || '').replace(/^[-•*▪]\s*/, '').trim();
      if (t && t.length >= 4 && t.length <= 70 && !out.some(o => normKey(o) === normKey(t))) out.push(t);
    };
    [x.idioms, x.speaking, x.writing].forEach(field => {
      String(field || '').split(/\n|;/).forEach(line => {
        if (line.trim()) push(line.trim());
      });
    });
    if (x.phrase && x.phrase.trim().split(/\s+/).length >= 2) push(x.phrase);
    return out.slice(0, 4);
  }

  function refreshOpenVocabDialog(vocabId) {
    const dlg = document.getElementById('dlg');
    if (!dlg || !dlg.open || dlg.dataset.id !== vocabId) return;
    const x = findVocabById(vocabId);
    if (x && typeof window.detailHtml === 'function') {
      dlg.innerHTML = window.detailHtml(x);
    }
  }

  if (typeof window.detailHtml === 'function') {
    const origDetailHtml = window.detailHtml;
    window.detailHtml = function (x) {
      let html = origDetailHtml(x);
      if (!x || !x.id) return html;

      const linkedStrs = getStructures().filter(s => (s.relatedVocabIds || []).includes(x.id));
      const linkedCnfs = getConfusing().filter(c =>
        (c.relatedVocabIds || []).includes(x.id) ||
        (c.words || []).some(w => w.vocabId === x.id || normKey(w.word) === normKey(x.phrase))
      );

      // Related vocab via synonyms/antonyms present in Vocabulary Bank
      const relWords = [...new Set([...String(x.synonyms || '').split(/[,;]/), ...String(x.antonyms || '').split(/[,;]/)].map(s => s.trim()).filter(Boolean))];
      const matchedVocabs = relWords.map(w => getVocabList().find(v => v.id !== x.id && normKey(v.phrase) === normKey(w))).filter(Boolean);

      const candidates = extractCandidatePatterns(x);
      const exLines = String(x.example || '').split('\n').map(l => l.trim()).filter(Boolean);

      const extraBlock = `
        <div class="sec swm-linked-box">
          <div class="row" style="justify-content:space-between;align-items:center">
            <h4 style="margin:0">🔊 Phát âm nhanh (Anh-Mỹ / Anh-Anh)</h4>
            <div class="row" style="gap:4px">
              ${sayBtn(x.phrase, 'auto', '🇺🇸 US', 'en-US')}
              ${sayBtn(x.phrase, 'auto', '🇬🇧 UK', 'en-GB')}
              <button type="button" class="swm-mini-btn" data-open-tts>⚙️</button>
            </div>
          </div>
          ${exLines.length ? `<div style="margin-top:6px">${exLines.slice(0, 3).map(ex => `<div class="swm-ex-line"><span>${escH(ex)}</span> ${sayBtn(ex, 'sentence')}</div>`).join('')}</div>` : ''}
        </div>

        <div class="sec swm-linked-box">
          <div class="row" style="justify-content:space-between;align-items:center">
            <h4 style="margin:0">🧩 Cấu trúc tiếng Anh (${linkedStrs.length})</h4>
            <button type="button" class="soft" style="padding:5px 10px;font-size:12px" data-save-str-from="${escH(x.id)}">＋ Save Structure</button>
          </div>
          <div class="chips" style="margin:6px 0 0">
            ${linkedStrs.length ? linkedStrs.map(s => `<button type="button" class="chip" data-str-open="${escH(s.id)}">🧩 ${escH(s.pattern)}</button>`).join('') : '<span class="small">Chưa liên kết cấu trúc nào.</span>'}
          </div>
          ${candidates.length ? `
            <div class="small" style="margin-top:6px">Gợi ý lưu nhanh cấu trúc từ mục này:
              <div class="chips" style="margin:4px 0 0">
                ${candidates.map(c => `<button type="button" class="chip link" data-save-str-from="${escH(x.id)}" data-save-str-pat="${escH(c)}">＋ ${escH(c.slice(0, 48))}</button>`).join('')}
              </div>
            </div>
          ` : ''}
        </div>

        <div class="sec swm-linked-box">
          <div class="row" style="justify-content:space-between;align-items:center">
            <h4 style="margin:0">⚖️ Từ dễ nhầm lẫn (${linkedCnfs.length})</h4>
            <button type="button" class="secondary" style="padding:5px 10px;font-size:12px" data-add-cnf-from="${escH(x.id)}">＋ Tạo nhóm dễ nhầm</button>
          </div>
          <div class="chips" style="margin:6px 0 0">
            ${linkedCnfs.length ? linkedCnfs.map(c => `<button type="button" class="chip ant" data-cnf-open="${escH(c.id)}">⚖️ ${escH(c.title)}</button>`).join('') : '<span class="small">Chưa có nhóm từ dễ nhầm liên quan.</span>'}
          </div>
        </div>

        ${matchedVocabs.length ? `
          <div class="sec swm-linked-box">
            <h4 style="margin:0 0 6px">🔗 Từ vựng liên quan trong kho</h4>
            <div class="chips" style="margin:0">${matchedVocabs.map(v => `<button type="button" class="chip syn" data-jump-vocab="${escH(v.id)}">📘 ${escH(v.phrase)}</button>`).join('')}</div>
          </div>
        ` : ''}

        ${x.sourceBlogId ? `
          <div class="sec swm-linked-box">
            <div class="row" style="justify-content:space-between;align-items:center">
              <span class="small">📝 Nguồn Blog: <b>${escH(x.sourceBlogTitle || x.title || 'Bài Blog gốc')}</b></span>
              <button type="button" class="soft" style="padding:5px 10px;font-size:12px" data-view-orig-blog="${escH(x.sourceBlogId)}">📖 View Original Blog</button>
            </div>
          </div>
        ` : ''}
      `;

      // Inject right before the final action row
      const idx = html.lastIndexOf('<div class="row" style="margin-top:16px');
      if (idx >= 0) return html.slice(0, idx) + extraBlock + html.slice(idx);
      return html + extraBlock;
    };
  }

  // ===== 5. GLOBAL DELEGATED EVENTS FOR CROSS-MODULE NAVIGATION =====
  document.addEventListener('click', e => {
    const openTts = e.target.closest('[data-open-tts]');
    if (openTts && window.SWM_TTS) { SWM_TTS.openSettings(); return; }

    const origBlogBtn = e.target.closest('[data-view-orig-blog]');
    if (origBlogBtn && window.SWM_BLOG) {
      const d = document.getElementById('dlg');
      if (d && d.open) d.close();
      SWM_BLOG.openBlog(origBlogBtn.dataset.viewOrigBlog);
      return;
    }

    const strOpen = e.target.closest('[data-str-open]');
    if (strOpen) { openStructureDetail(strOpen.dataset.strOpen); return; }

    const strEdit = e.target.closest('[data-str-edit]');
    if (strEdit) {
      const s = getStructures().find(x => x.id === strEdit.dataset.strEdit);
      if (s) openStructureEditor(s);
      return;
    }

    const cnfOpen = e.target.closest('[data-cnf-open]');
    if (cnfOpen) { openConfusingDetail(cnfOpen.dataset.cnfOpen); return; }

    const cnfEdit = e.target.closest('[data-cnf-edit]');
    if (cnfEdit) {
      const c = getConfusing().find(x => x.id === cnfEdit.dataset.cnfEdit);
      if (c) openConfusingEditor(c);
      return;
    }

    const saveStr = e.target.closest('[data-save-str-from]');
    if (saveStr) {
      const vid = saveStr.dataset.saveStrFrom;
      const v = findVocabById(vid);
      const pat = saveStr.dataset.saveStrPat || (v ? v.phrase : '');
      openStructureEditor(null, {
        _sourceVocabId: vid,
        pattern: pat,
        meaningVi: v ? (v.meaning || '') : '',
        examples: v && v.example ? String(v.example).split('\n').map(s => s.trim()).filter(Boolean) : [],
        topic: v && typeof topicOf === 'function' ? topicOf(v) : '',
        relatedVocabIds: vid ? [vid] : []
      });
      return;
    }

    const addCnf = e.target.closest('[data-add-cnf-from]');
    if (addCnf) {
      const vid = addCnf.dataset.addCnfFrom;
      const v = findVocabById(vid);
      openConfusingEditor(null, {
        _sourceVocabId: vid,
        title: v ? `${v.phrase} vs ` : '',
        words: [
          { word: v ? v.phrase : '', pos: v ? (v.pos || '') : '', meaningVi: v ? (v.meaning || '') : '', pattern: '', example: v ? (v.example || '').split('\n')[0] || '' : '', vocabId: vid || '' },
          { word: '', pos: '', meaningVi: '', pattern: '', example: '', vocabId: '' }
        ],
        relatedVocabIds: vid ? [vid] : []
      });
      return;
    }

    const jumpV = e.target.closest('[data-jump-vocab]');
    if (jumpV) {
      const hubDlg = document.getElementById('swmHubDlg');
      if (hubDlg && hubDlg.open) hubDlg.close();
      const v = findVocabById(jumpV.dataset.jumpVocab);
      const dlg = document.getElementById('dlg');
      if (v && dlg && typeof window.detailHtml === 'function') {
        dlg.dataset.id = v.id;
        dlg.innerHTML = window.detailHtml(v);
        if (!dlg.open) dlg.showModal();
      }
      return;
    }
  });

  // Hook into render() so tabs & counts stay synced
  ensureHubChrome();
  updateTabCounts();

  const origRender = window.render;
  if (typeof origRender === 'function') {
    window.render = function () {
      origRender();
      ensureHubChrome();
      updateTabCounts();
      if (typeof view !== 'undefined' && view === 'library') {
        if (activeSubTab === 'structures') renderStructuresHub();
        else if (activeSubTab === 'confusing') renderConfusingHub();
      }
    };
  }

  // Sync UI cleanly across multiple open browser tabs without creating duplicates
  window.addEventListener('storage', e => {
    if (e.key === STR_KEY || e.key === CNF_KEY) {
      updateTabCounts();
      if (typeof view !== 'undefined' && view === 'library') {
        if (activeSubTab === 'structures') renderStructuresHub();
        else if (activeSubTab === 'confusing') renderConfusingHub();
      }
    }
  });

  window.SWM_VOCAB_HUB = {
    getStructures,
    saveStructures,
    getConfusing,
    saveConfusing,
    setSubTab,
    openStructureEditor,
    openStructureDetail,
    openConfusingEditor,
    openConfusingDetail
  };
})();
