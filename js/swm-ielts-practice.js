/* ===== StudywithMinYeol sm-v29: Unified IELTS Practice Workspace =====
 * Integrates:
 *   1. 📖 Reading          (preserves 100% of sm-v28 swm-reading.js)
 *   2. 🎧 Listening        (NEW: Original MP3/M4A/WAV audio via IndexedDB — NEVER uses TTS!)
 *   3. ✍️ Dictation Center (NEW: Shared engine for Source A: Reading TTS & Source B: Listening Original Audio)
 *   4. 📊 Practice History (NEW: Unified filterable history for Reading & Listening, backward-compatible with sm-v28)
 *
 * Firebase Spark Plan Compliance:
 *   - Original audio blobs stay in local IndexedDB (never stored in Firestore; zero Cloud Storage / Blaze).
 *   - Firestore syncs only lightweight metadata, test/part structure, questions, optional transcripts & history
 *     via existing whitelisted collections ('ielts' and 'reading_practice') — ZERO firestore.rules changes needed!
 */
(() => {
  const LST_KEY = 'swmListeningV1';
  const RP_KEY  = 'swmReadingPracticeV1'; // Shared unified Practice History store (backward-compatible with sm-v28)
  const IDB_NAME = 'swmListeningAudioDb';
  const IDB_STORE = 'files';

  let workspaceMode = 'exercises'; // 'exercises' | 'qbank' | 'reading' | 'listening' | 'dictation' | 'tips' | 'history'
  let activeTestId = '';
  let activePartIdx = 0; // 0..3 (Part 1..4) or -1 (Full Test audio)
  let revealAnswers = false;
  let revealLstTranscript = false;
  let activeAudioUrl = '';

  // Shared Dictation Center state (transcript ALWAYS hidden on start!)
  let dcSource = 'reading'; // 'reading' | 'listening'
  let dcReadingId = '';
  let dcListeningId = '';
  let dcPartIdx = 0;
  let dcMode = 'part'; // 'full' | 'part' | 'sentence'
  let dcParaIdx = 0;
  let dcSentIdx = 0;
  let dcInput = '';
  let dcReveal = false;
  let dcResult = null;
  let dcStartMs = 0;
  let dcReadingPlayer = null;
  let dcAudioUrl = '';
  let dcRepeat = false;

  // Practice History filters
  let histSourceFilter = 'all'; // 'all' | 'reading' | 'listening'
  let histTimeFilter = 'all';   // 'all' | 'today' | '7d' | '30d'

  const escH = s => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = p => p + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
  const fmtClock = sec => {
    sec = Math.max(0, Math.floor(Number(sec) || 0));
    const m = Math.floor(sec / 60), s = sec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };
  const fmtBytes = b => {
    b = Number(b) || 0;
    if (b >= 1048576) return (b / 1048576).toFixed(1) + ' MB';
    if (b >= 1024) return Math.round(b / 1024) + ' KB';
    return b + ' B';
  };

  function loadArr(k) {
    try { const a = JSON.parse(localStorage.getItem(k) || '[]'); return Array.isArray(a) ? a : []; }
    catch (_) { return []; }
  }
  function saveArr(k, a) {
    try { localStorage.setItem(k, JSON.stringify(a)); } catch (_) {}
  }

  function getListeningTests() { return loadArr(LST_KEY).filter(x => !x.deleted); }
  function saveListeningTests(a) { saveArr(LST_KEY, a); }
  function getHistory() { return loadArr(RP_KEY).filter(x => !x.deleted); }
  function saveHistory(a) { saveArr(RP_KEY, a); }

  function getActiveTest() {
    const list = getListeningTests();
    if (!list.length) return null;
    let found = list.find(t => t.id === activeTestId);
    if (!found) { found = list[0]; activeTestId = found.id; }
    return found;
  }

  function revokeUrl(u) { if (u) { try { URL.revokeObjectURL(u); } catch (_) {} } }

  // ===== 1. INDEXEDDB LOCAL AUDIO STORE (MP3 / M4A / WAV — NEVER STORED IN FIRESTORE) =====
  function openAudioDb() {
    return new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) return reject(new Error('Trình duyệt không hỗ trợ IndexedDB.'));
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE, { keyPath: 'audioKey' });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function idbPutAudio(audioKey, file, durationSec) {
    const db = await openAudioDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put({
        audioKey,
        blob: file,
        fileName: file.name || 'audio',
        fileSize: file.size || 0,
        mimeType: file.type || 'audio/mpeg',
        durationSec: Number(durationSec) || 0,
        savedAt: new Date().toISOString()
      });
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  }

  async function idbGetAudio(audioKey) {
    if (!audioKey) return null;
    try {
      const db = await openAudioDb();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, 'readonly');
        const req = tx.objectStore(IDB_STORE).get(audioKey);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
    } catch (_) { return null; }
  }

  async function idbDeleteAudio(audioKey) {
    if (!audioKey) return;
    try {
      const db = await openAudioDb();
      await new Promise(resolve => {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).delete(audioKey);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
    } catch (_) {}
  }

  function probeAudioDuration(file) {
    return new Promise(resolve => {
      try {
        const u = URL.createObjectURL(file);
        const a = new Audio();
        a.preload = 'metadata';
        const done = sec => { URL.revokeObjectURL(u); resolve(Number.isFinite(sec) ? Math.round(sec) : 0); };
        a.onloadedmetadata = () => done(a.duration);
        a.onerror = () => done(0);
        setTimeout(() => done(0), 2500);
        a.src = u;
      } catch (_) { resolve(0); }
    });
  }

  // ===== 2. 4-CATEGORY WORD DIFF ENGINE (CORRECT / WRONG / MISSED / EXTRA) =====
  function diffDictation4(userStr, origStr) {
    const cleanW = s => String(s || '').toLowerCase().replace(/[^a-z0-9'’-]+/g, '').trim();
    const orig = String(origStr || '').trim().split(/\s+/).filter(Boolean);
    const user = String(userStr || '').trim().split(/\s+/).filter(Boolean);
    const oClean = orig.map(cleanW);
    const uClean = user.map(cleanW);

    let oi = 0, ui = 0, correct = 0;
    const wrongWords = [], missedWords = [], extraWords = [], parts = [];

    while (oi < orig.length || ui < user.length) {
      if (oi < orig.length && ui < user.length && oClean[oi] === uClean[ui]) {
        correct++;
        parts.push(`<span class="dict-ok">${escH(orig[oi])}</span>`);
        oi++; ui++;
      } else if (oi < orig.length && ui < user.length) {
        const nextOInU = uClean.slice(ui + 1, ui + 5).indexOf(oClean[oi]);
        const nextUInO = oClean.slice(oi + 1, oi + 5).indexOf(uClean[ui]);
        if (nextOInU >= 0 && (nextUInO < 0 || nextOInU <= nextUInO)) {
          // User inserted extra word(s) not in original
          for (let k = 0; k <= nextOInU; k++) {
            extraWords.push(user[ui + k]);
            parts.push(`<span class="dict-extra" title="Từ thêm vào">${escH(user[ui + k])}</span>`);
          }
          ui += nextOInU + 1;
        } else if (nextUInO >= 0) {
          // User missed word(s) from original
          for (let k = 0; k <= nextUInO; k++) {
            missedWords.push(orig[oi + k]);
            parts.push(`<mark class="dict-miss" title="Từ bỏ sót">${escH(orig[oi + k])}</mark>`);
          }
          oi += nextUInO + 1;
        } else {
          // Substituted / wrong word
          wrongWords.push(user[ui]);
          missedWords.push(orig[oi]);
          parts.push(`<del class="dict-wrong" title="Bạn gõ sai">${escH(user[ui])}</del><mark class="dict-miss" title="Từ đúng">${escH(orig[oi])}</mark>`);
          oi++; ui++;
        }
      } else if (oi < orig.length) {
        missedWords.push(orig[oi]);
        parts.push(`<mark class="dict-miss" title="Từ bỏ sót">${escH(orig[oi])}</mark>`);
        oi++;
      } else {
        extraWords.push(user[ui]);
        parts.push(`<span class="dict-extra" title="Từ thêm vào">${escH(user[ui])}</span>`);
        ui++;
      }
    }

    const accuracy = orig.length ? Math.round((correct / orig.length) * 100) : 0;
    return { accuracy, correctWords: correct, totalWords: orig.length, wrongWords, missedWords, extraWords, diffHtml: parts.join(' ') };
  }

  // ===== 3. LISTENING TEST CREATE / EDIT MODAL =====
  function openListeningTestModal(existing = null) {
    let dlg = document.getElementById('swmLstDlg');
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'swmLstDlg';
      dlg.className = 'swm-rd-dlg';
      dlg.addEventListener('close', () => { dlg.innerHTML = ''; });
      document.body.appendChild(dlg);
    }
    const isEdit = !!(existing && existing.id);
    const d = isEdit ? JSON.parse(JSON.stringify(existing)) : {
      source: 'Cambridge IELTS',
      book: 'Cambridge IELTS 18',
      testNumber: 'Test 1',
      title: ''
    };

    dlg.innerHTML = `
      <div class="d-head">
        <h3>${isEdit ? '✏️ Sửa Listening Test' : '🎧 Tạo IELTS Listening Test mới'}</h3>
        <button type="button" class="icon" id="ltClose">✕</button>
      </div>
      <p class="small" style="margin:4px 0 10px">Mỗi Listening Test tự động tạo sẵn 4 phần độc lập (Part 1 – Part 4) với ID ổn định để bạn tải lên file audio gốc (MP3/M4A/WAV), câu hỏi, đáp án và transcript riêng.</p>
      <div class="swm-grid-2">
        <div class="field"><label>Nguồn sách / Tài liệu</label><input id="ltSource" placeholder="VD: Cambridge IELTS, British Council..." value="${escH(d.source)}"></div>
        <div class="field"><label>Tên sách (Book) *</label><input id="ltBook" placeholder="VD: Cambridge IELTS 18" value="${escH(d.book)}"></div>
      </div>
      <div class="swm-grid-2">
        <div class="field"><label>Test Number *</label><input id="ltTest" placeholder="VD: Test 1" value="${escH(d.testNumber)}"></div>
        <div class="field"><label>Tên hiển thị (tùy chọn)</label><input id="ltTitle" placeholder="Mặc định: Book · Test" value="${escH(d.title)}"></div>
      </div>
      <div class="row" style="justify-content:flex-end;margin-top:12px">
        <button type="button" class="secondary" id="ltCancel">Hủy</button>
        <button type="button" id="ltSave">💾 Lưu Listening Test</button>
      </div>
    `;

    dlg.querySelector('#ltClose').onclick = () => dlg.close();
    dlg.querySelector('#ltCancel').onclick = () => dlg.close();
    dlg.querySelector('#ltSave').onclick = () => {
      const book = dlg.querySelector('#ltBook').value.trim();
      const testNumber = dlg.querySelector('#ltTest').value.trim();
      if (!book || !testNumber) return alert('Vui lòng nhập Tên sách và Test Number.');
      const title = dlg.querySelector('#ltTitle').value.trim() || `${book} · ${testNumber}`;
      const now = new Date().toISOString();
      const id = isEdit ? existing.id : uid('lst');
      const parts = isEdit && Array.isArray(existing.parts) && existing.parts.length === 4
        ? existing.parts
        : [1, 2, 3, 4].map(n => ({
            partId: `${id}-p${n}`,
            partNumber: n,
            label: `Listening Part ${n}`,
            title: '',
            audioMeta: null,
            questionsText: '',
            optionsText: '',
            answerKeyText: '',
            explanationsText: '',
            transcriptText: '',
            notes: ''
          }));

      const rec = {
        id,
        source: dlg.querySelector('#ltSource').value.trim() || 'Cambridge IELTS',
        book,
        testNumber,
        title,
        fullAudioMeta: isEdit ? (existing.fullAudioMeta || null) : null,
        parts,
        createdAt: isEdit ? (existing.createdAt || now) : now,
        updatedAt: now
      };
      const all = getListeningTests();
      saveListeningTests(isEdit ? all.map(x => x.id === id ? rec : x) : [rec, ...all]);
      activeTestId = id;
      activePartIdx = 0;
      revealAnswers = false;
      revealLstTranscript = false;
      dlg.close();
      renderWorkspace();
      SWM.toast(isEdit ? 'Đã cập nhật Listening Test ✓' : 'Đã tạo Listening Test (Part 1–4) ✓', 'ok');
    };
    if (!dlg.open) dlg.showModal();
  }

  // ===== 4. PART QUESTIONS / ANSWERS / TRANSCRIPT EDITOR MODAL =====
  function openPartContentModal(test, partIdx) {
    const part = test.parts[partIdx];
    if (!part) return;
    let dlg = document.getElementById('swmLstDlg');
    if (!dlg) { dlg = document.createElement('dialog'); dlg.id = 'swmLstDlg'; dlg.className = 'swm-rd-dlg'; dlg.addEventListener('close', () => { dlg.innerHTML = ''; }); document.body.appendChild(dlg); }

    dlg.innerHTML = `
      <div class="d-head">
        <h3>📝 Nội dung ${escH(part.label)} — ${escH(test.title)}</h3>
        <button type="button" class="icon" id="lpClose">✕</button>
      </div>
      <div class="field"><label>Tiêu đề Part (tùy chọn)</label><input id="lpTitle" placeholder="VD: Booking a hotel room" value="${escH(part.title)}"></div>
      <div class="field"><label>Câu hỏi (Questions — tách biệt hoàn toàn khỏi Transcript)</label><textarea id="lpQ" rows="4" placeholder="Questions 1-10...">${escH(part.questionsText)}</textarea></div>
      <div class="field"><label>Lựa chọn trắc nghiệm (Multiple-choice options — tùy chọn)</label><textarea id="lpOpt" rows="3" placeholder="A. ...&#10;B. ...&#10;C. ...">${escH(part.optionsText)}</textarea></div>
      <div class="swm-grid-2">
        <div class="field"><label>Đáp án (Answer Key — ẩn khi làm bài)</label><textarea id="lpAns" rows="3" placeholder="1. library&#10;2. B...">${escH(part.answerKeyText)}</textarea></div>
        <div class="field"><label>Giải thích (Explanations — ẩn khi làm bài)</label><textarea id="lpExp" rows="3">${escH(part.explanationsText)}</textarea></div>
      </div>
      <div class="field">
        <label>Transcript gốc (tùy chọn — chỉ dùng khi bạn tự dán, hệ thống KHÔNG tự tạo)</label>
        <textarea id="lpTr" rows="5" placeholder="Dán transcript gốc của Part ${part.partNumber} nếu muốn chấm điểm Dictation...">${escH(part.transcriptText)}</textarea>
      </div>
      <div class="row" style="justify-content:flex-end;margin-top:12px">
        <button type="button" class="secondary" id="lpCancel">Hủy</button>
        <button type="button" id="lpSave">💾 Lưu nội dung Part ${part.partNumber}</button>
      </div>
    `;

    dlg.querySelector('#lpClose').onclick = () => dlg.close();
    dlg.querySelector('#lpCancel').onclick = () => dlg.close();
    dlg.querySelector('#lpSave').onclick = () => {
      const all = getListeningTests();
      const cur = all.find(t => t.id === test.id);
      if (!cur || !cur.parts[partIdx]) return;
      const p = cur.parts[partIdx];
      p.title = dlg.querySelector('#lpTitle').value.trim();
      p.questionsText = dlg.querySelector('#lpQ').value.trim();
      p.optionsText = dlg.querySelector('#lpOpt').value.trim();
      p.answerKeyText = dlg.querySelector('#lpAns').value.trim();
      p.explanationsText = dlg.querySelector('#lpExp').value.trim();
      p.transcriptText = dlg.querySelector('#lpTr').value.trim();
      cur.updatedAt = new Date().toISOString();
      saveListeningTests(all);
      dlg.close();
      renderWorkspace();
      SWM.toast(`Đã lưu nội dung ${p.label} ✓`, 'ok');
    };
    if (!dlg.open) dlg.showModal();
  }

  // ===== 5. RENDER LISTENING WORKSPACE (ORIGINAL AUDIO ONLY — ZERO TTS!) =====
  async function renderListeningMode(body) {
    const tests = getListeningTests();
    const test = getActiveTest();

    if (!test) {
      body.innerHTML = `
        <div class="panel">
          <div class="row" style="justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
            <div>
              <h3 style="margin:0">🎧 IELTS Listening Workspace (Audio gốc)</h3>
              <p class="small" style="margin:3px 0 0">Luyện nghe bằng file audio gốc (MP3, M4A, WAV) lưu cục bộ trong IndexedDB — <b>tuyệt đối không dùng TTS thay thế audio gốc</b>.</p>
            </div>
            <button type="button" id="lstNewBtn">＋ Tạo Listening Test</button>
          </div>
          <div class="empty" style="margin-top:14px">
            <p style="margin:0 0 10px">Chưa có IELTS Listening Test nào. Tạo Test (gồm sẵn Part 1–4) và tải file audio gốc của bạn lên nhé ♡</p>
            <button type="button" id="lstNewEmptyBtn">🎧 Tạo Listening Test đầu tiên</button>
          </div>
        </div>
      `;
      body.querySelector('#lstNewBtn').onclick = () => openListeningTestModal();
      body.querySelector('#lstNewEmptyBtn').onclick = () => openListeningTestModal();
      return;
    }

    const isFull = activePartIdx === -1;
    const part = !isFull ? test.parts[activePartIdx] : null;
    const audioKey = isFull ? `${test.id}__full` : `${test.id}__${part.partId}`;
    const audioMeta = isFull ? test.fullAudioMeta : part.audioMeta;
    const idbRec = audioMeta ? await idbGetAudio(audioKey) : null;

    if (activeAudioUrl && activeAudioUrl.startsWith('blob:')) revokeUrl(activeAudioUrl);
    activeAudioUrl = (idbRec && idbRec.blob) ? URL.createObjectURL(idbRec.blob) : ((!isFull && part && part.staticAudioUrl) ? part.staticAudioUrl : '');

    body.innerHTML = `
      <div class="panel" style="margin-bottom:12px">
        <div class="row" style="justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
          <div class="row" style="gap:8px;align-items:center;flex-wrap:wrap">
            <select id="lstTestSel" style="max-width:320px">
              ${tests.map(t => `<option value="${escH(t.id)}" ${t.id === test.id ? 'selected' : ''}>${escH(t.title)}</option>`).join('')}
            </select>
            <span class="small">${escH(test.source)}</span>
          </div>
          <div class="row" style="gap:6px">
            <button type="button" id="lstNewBtn">＋ Test mới</button>
            <button type="button" class="secondary" id="lstEditTestBtn">✏️ Sửa Test</button>
            <button type="button" class="danger" id="lstDelTestBtn" title="Xóa Test này">🗑️</button>
          </div>
        </div>

        <div class="swm-vhub-tabs" style="margin:10px 0 0">
          ${test.parts.map((p, idx) => `
            <button type="button" class="swm-vhub-tab ${activePartIdx === idx ? 'active' : ''}" data-lpart="${idx}">
              🎧 Part ${p.partNumber} ${p.audioMeta ? '●' : ''}
            </button>
          `).join('')}
          <button type="button" class="swm-vhub-tab ${activePartIdx === -1 ? 'active' : ''}" data-lpart="-1">
            💿 Full Test Audio ${test.fullAudioMeta ? '●' : ''}
          </button>
        </div>
      </div>

      <div class="panel">
        <div class="row" style="justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
          <div>
            <h3 style="margin:0">${isFull ? `💿 Full Test Audio — ${escH(test.title)}` : `🎧 ${escH(part.label)}${part.title ? ' · ' + escH(part.title) : ''}`}</h3>
            <p class="small" style="margin:2px 0 0">Phát trực tiếp file audio gốc (MP3 / M4A / WAV) lưu cục bộ trong IndexedDB — không gọi TTS, không tốn băng thông Firebase.</p>
          </div>
          <div class="row" style="gap:6px;flex-wrap:wrap">
            <label class="soft" style="padding:7px 12px;border-radius:999px;cursor:pointer;font-size:13px;font-weight:700;display:inline-flex;align-items:center;gap:5px">
              📤 ${audioMeta ? 'Thay file audio' : 'Upload audio gốc'}
              <input id="lstAudioUpload" type="file" accept="audio/*,.mp3,.m4a,.wav,.ogg,.aac" hidden>
            </label>
            ${audioMeta ? '<button type="button" class="danger" id="lstDelAudioBtn" style="padding:7px 11px;font-size:12.5px">🗑️ Xóa audio</button>' : ''}
            ${!isFull ? `<button type="button" class="secondary" id="lstEditPartBtn">📝 Sửa Câu hỏi / Đáp án / Transcript</button>` : ''}
            <button type="button" id="lstGoDictBtn">✍️ Luyện Dictation bài này</button>
          </div>
        </div>

        ${audioMeta ? `
          <div class="swm-rd-player" style="margin-bottom:12px">
            <div class="row" style="justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px">
              <div class="small"><b>🎵 File gốc:</b> ${escH(audioMeta.fileName)}${audioMeta.fileSize ? ` · <b>Dung lượng:</b> ${fmtBytes(audioMeta.fileSize)}` : ''}${audioMeta.durationSec ? ` · <b>Thời lượng:</b> ${fmtClock(audioMeta.durationSec)}` : ''}</div>
              <span class="pill">${isFull ? 'Full Test' : `Part ${part.partNumber}`}</span>
            </div>

            ${activeAudioUrl ? `
              <audio id="lstAudioEl" src="${activeAudioUrl}" preload="metadata" style="display:none"></audio>
              <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center">
                <button type="button" id="laPlayBtn">▶ Phát</button>
                <button type="button" class="secondary" id="laStopBtn">⏹ Dừng</button>
                <button type="button" class="secondary" id="laBack5">⏪ -5s</button>
                <button type="button" class="secondary" id="laFwd5">⏩ +5s</button>
                <span class="small" id="laTimeText">0:00 / ${fmtClock(audioMeta.durationSec || 0)}</span>
                <div class="row" style="gap:6px;align-items:center;margin-left:auto">
                  <span class="small">🔊</span>
                  <input type="range" id="laVol" min="0" max="1" step="0.05" value="1" style="width:70px">
                  <select id="laSpeed" class="swm-mini-sel" title="Tốc độ phát">
                    <option value="0.75">0.75x</option>
                    <option value="1" selected>1x</option>
                    <option value="1.25">1.25x</option>
                    <option value="1.5">1.5x</option>
                  </select>
                </div>
              </div>
              <input type="range" id="laSeek" min="0" max="100" step="0.2" value="0" style="width:100%;margin-top:8px">
              <div id="laWarn" class="small" style="margin-top:4px;color:#A52A42"></div>
            ` : `
              <div class="notice" style="margin:6px 0 0">
                📱 File audio gốc <b>${escH(audioMeta.fileName)}</b> được lưu trong IndexedDB của thiết bị đã tải lên trước đó (không tự đồng bộ file nặng qua Firebase Spark Plan). Hãy bấm <b>Upload audio gốc</b> ở trên để chọn lại đúng file này trên thiết bị hiện tại.
              </div>
            `}
          </div>
        ` : `
          <div class="empty" style="margin-bottom:12px">
            Chưa có file audio gốc cho ${isFull ? 'Full Test' : part.label}. Bấm <b>📤 Upload audio gốc</b> (MP3, M4A, WAV…) để bắt đầu luyện nghe!
          </div>
        `}

        ${!isFull ? `
          <div class="swm-grid-2" style="margin-top:10px">
            <div class="swm-linked-box" style="margin:0">
              <h4 style="margin:0 0 6px">📝 Câu hỏi & Lựa chọn (${escH(part.label)})</h4>
              ${part.questionsText ? `<p class="pre">${escH(part.questionsText)}</p>` : '<p class="small">Chưa nhập câu hỏi. Bấm "Sửa Câu hỏi / Đáp án / Transcript" để thêm.</p>'}
              ${part.optionsText ? `<div style="margin-top:6px"><b class="small">Options:</b><p class="pre">${escH(part.optionsText)}</p></div>` : ''}
            </div>
            <div class="swm-linked-box" style="margin:0">
              <h4 style="margin:0 0 6px">✏️ Ghi chú trong lúc nghe (tự động lưu)</h4>
              <textarea id="lstPartNote" rows="5" placeholder="Ghi chú từ khóa, bẫy nghe, ý chính của Part ${part.partNumber}...">${escH(part.notes || '')}</textarea>
            </div>
          </div>

          <div class="row" style="gap:8px;margin-top:12px;flex-wrap:wrap">
            ${(part.answerKeyText || part.explanationsText) ? `<button type="button" class="secondary" id="lstToggleAnsBtn">${revealAnswers ? '🙈 Ẩn Answer Key' : '👁️ Reveal Answers'}</button>` : ''}
            ${part.transcriptText ? `<button type="button" class="secondary" id="lstToggleTrBtn">${revealLstTranscript ? '🙈 Ẩn Transcript' : '👁️ Reveal Transcript'}</button>` : ''}
          </div>

          ${revealAnswers && (part.answerKeyText || part.explanationsText) ? `
            <div class="notice" style="margin-top:10px">
              ${part.answerKeyText ? `<b>✅ Answer Key (${escH(part.label)}):</b><p class="pre" style="margin:4px 0 8px">${escH(part.answerKeyText)}</p>` : ''}
              ${part.explanationsText ? `<b>💡 Explanations:</b><p class="pre" style="margin:4px 0 0">${escH(part.explanationsText)}</p>` : ''}
            </div>
          ` : ''}

          ${revealLstTranscript && part.transcriptText ? `
            <div class="notice" style="margin-top:10px">
              <b>📄 Listening Transcript (${escH(part.label)}):</b>
              <p class="pre" style="margin:4px 0 0">${escH(part.transcriptText)}</p>
            </div>
          ` : ''}
        ` : ''}
      </div>
    `;

    body.querySelector('#lstTestSel').onchange = e => { activeTestId = e.target.value; activePartIdx = 0; revealAnswers = false; revealLstTranscript = false; renderWorkspace(); };
    body.querySelector('#lstNewBtn').onclick = () => openListeningTestModal();
    body.querySelector('#lstEditTestBtn').onclick = () => openListeningTestModal(test);
    body.querySelector('#lstDelTestBtn').onclick = async () => {
      if (!confirm(`Xóa Listening Test "${test.title}" và các file audio cục bộ của test này?`)) return;
      await idbDeleteAudio(`${test.id}__full`);
      for (const p of test.parts) await idbDeleteAudio(`${test.id}__${p.partId}`);
      saveListeningTests(getListeningTests().filter(x => x.id !== test.id));
      activeTestId = '';
      renderWorkspace();
      SWM.toast('Đã xóa Listening Test.');
    };
    body.querySelectorAll('[data-lpart]').forEach(b => {
      b.onclick = () => { activePartIdx = Number(b.dataset.lpart); revealAnswers = false; revealLstTranscript = false; renderWorkspace(); };
    });

    const editPBtn = body.querySelector('#lstEditPartBtn');
    if (editPBtn) editPBtn.onclick = () => openPartContentModal(test, activePartIdx);

    const goDictBtn = body.querySelector('#lstGoDictBtn');
    if (goDictBtn) goDictBtn.onclick = () => {
      dcSource = 'listening';
      dcListeningId = test.id;
      dcPartIdx = isFull ? 0 : activePartIdx;
      dcReveal = false; dcResult = null; dcInput = ''; dcStartMs = Date.now();
      workspaceMode = 'dictation';
      renderWorkspace();
    };

    const upInput = body.querySelector('#lstAudioUpload');
    if (upInput) upInput.onchange = async e => {
      const f = e.target.files[0];
      if (!f) return;
      try {
        const dur = await probeAudioDuration(f);
        await idbPutAudio(audioKey, f, dur);
        const all = getListeningTests();
        const cur = all.find(t => t.id === test.id);
        const meta = { audioKey, fileName: f.name, fileSize: f.size, mimeType: f.type || 'audio/mpeg', durationSec: dur, uploadedAt: new Date().toISOString() };
        if (isFull) cur.fullAudioMeta = meta;
        else cur.parts[activePartIdx].audioMeta = meta;
        cur.updatedAt = new Date().toISOString();
        saveListeningTests(all);
        renderWorkspace();
        SWM.toast(`Đã tải audio gốc "${f.name}" (${fmtBytes(f.size)}) vào thiết bị ✓`, 'ok');
      } catch (err) {
        SWM.toast('Lỗi lưu audio: ' + err.message, 'err');
      }
      e.target.value = '';
    };

    const delAudioBtn = body.querySelector('#lstDelAudioBtn');
    if (delAudioBtn) delAudioBtn.onclick = async () => {
      if (!confirm('Xóa file audio gốc khỏi phần này?')) return;
      await idbDeleteAudio(audioKey);
      const all = getListeningTests();
      const cur = all.find(t => t.id === test.id);
      if (isFull) cur.fullAudioMeta = null;
      else cur.parts[activePartIdx].audioMeta = null;
      cur.updatedAt = new Date().toISOString();
      saveListeningTests(all);
      renderWorkspace();
      SWM.toast('Đã xóa audio.');
    };

    // Wire HTML5 Original <audio> player controls
    const audioEl = body.querySelector('#lstAudioEl');
    if (audioEl) {
      const playBtn = body.querySelector('#laPlayBtn');
      const seekEl = body.querySelector('#laSeek');
      const timeTxt = body.querySelector('#laTimeText');
      const warnEl = body.querySelector('#laWarn');

      const syncTime = () => {
        const cur = audioEl.currentTime || 0;
        const dur = Number.isFinite(audioEl.duration) ? audioEl.duration : (audioMeta.durationSec || 0);
        if (dur > 0) seekEl.value = String((cur / dur) * 100);
        timeTxt.textContent = `${fmtClock(cur)} / ${fmtClock(dur)}`;
      };
      audioEl.addEventListener('timeupdate', syncTime);
      audioEl.addEventListener('loadedmetadata', syncTime);
      audioEl.addEventListener('ended', () => { playBtn.textContent = '▶ Phát'; });
      audioEl.addEventListener('error', () => { warnEl.textContent = '⚠️ Trình duyệt không hỗ trợ định dạng audio này. Hãy thử MP3 hoặc M4A.'; });

      playBtn.onclick = () => {
        if (audioEl.paused) {
          audioEl.play().then(() => { playBtn.textContent = '⏸ Tạm dừng'; }).catch(err => { warnEl.textContent = 'Không thể phát audio: ' + err.message; });
        } else {
          audioEl.pause();
          playBtn.textContent = '▶ Phát';
        }
      };
      body.querySelector('#laStopBtn').onclick = () => { audioEl.pause(); audioEl.currentTime = 0; playBtn.textContent = '▶ Phát'; syncTime(); };
      body.querySelector('#laBack5').onclick = () => { audioEl.currentTime = Math.max(0, (audioEl.currentTime || 0) - 5); syncTime(); };
      body.querySelector('#laFwd5').onclick = () => { audioEl.currentTime = Math.min(audioEl.duration || 99999, (audioEl.currentTime || 0) + 5); syncTime(); };
      body.querySelector('#laVol').oninput = e => { audioEl.volume = parseFloat(e.target.value); };
      body.querySelector('#laSpeed').onchange = e => {
        try { audioEl.playbackRate = parseFloat(e.target.value); }
        catch (_) { warnEl.textContent = 'Trình duyệt không hỗ trợ đổi tốc độ với file này.'; }
      };
      seekEl.oninput = e => {
        const dur = Number.isFinite(audioEl.duration) ? audioEl.duration : 0;
        if (dur > 0) audioEl.currentTime = (parseFloat(e.target.value) / 100) * dur;
      };
    }

    const noteEl = body.querySelector('#lstPartNote');
    if (noteEl) {
      let noteTimer = null;
      noteEl.oninput = () => {
        clearTimeout(noteTimer);
        noteTimer = setTimeout(() => {
          const all = getListeningTests();
          const cur = all.find(t => t.id === test.id);
          if (cur && cur.parts[activePartIdx]) {
            cur.parts[activePartIdx].notes = noteEl.value;
            cur.updatedAt = new Date().toISOString();
            saveListeningTests(all);
          }
        }, 500);
      };
    }

    const ansBtn = body.querySelector('#lstToggleAnsBtn');
    if (ansBtn) ansBtn.onclick = () => { revealAnswers = !revealAnswers; renderWorkspace(); };
    const trBtn = body.querySelector('#lstToggleTrBtn');
    if (trBtn) trBtn.onclick = () => { revealLstTranscript = !revealLstTranscript; renderWorkspace(); };
  }

  // ===== 6. SHARED DICTATION CENTER (SOURCE A: READING TTS · SOURCE B: LISTENING ORIGINAL AUDIO) =====
  async function renderDictationCenter(body) {
    const readings = window.SWM_READING ? SWM_READING.getReadings() : [];
    const listenings = getListeningTests();

    if (dcSource === 'reading' && !dcReadingId && readings.length) dcReadingId = readings[0].id;
    if (dcSource === 'listening' && !dcListeningId && listenings.length) dcListeningId = listenings[0].id;

    const curRd = readings.find(r => r.id === dcReadingId) || readings[0] || null;
    const curLst = listenings.find(t => t.id === dcListeningId) || listenings[0] || null;

    let targetTranscript = '';
    let hasTranscript = false;
    let sourceLabel = '';
    let parasOrSents = [];
    let lstAudioRecord = null;
    let lstAudioMeta = null;

    if (dcSource === 'reading' && curRd) {
      const paras = String(curRd.originalReadingText || '').split(/\n\s*\n+/).map(x => x.trim()).filter(Boolean);
      const sents = window.SWM_TTS ? SWM_TTS.splitIntoSentences(curRd.originalReadingText || '') : paras;
      if (dcMode === 'full') { targetTranscript = paras.join('\n\n'); parasOrSents = [targetTranscript]; }
      else if (dcMode === 'sentence') { dcSentIdx = Math.max(0, Math.min(sents.length - 1, dcSentIdx)); targetTranscript = sents[dcSentIdx] || ''; parasOrSents = sents; }
      else { dcParaIdx = Math.max(0, Math.min(paras.length - 1, dcParaIdx)); targetTranscript = paras[dcParaIdx] || ''; parasOrSents = paras; }
      hasTranscript = !!targetTranscript;
      sourceLabel = `${curRd.testNumber || curRd.source} · ${curRd.passageNumber} — ${curRd.title}`;
    } else if (dcSource === 'listening' && curLst) {
      const p = curLst.parts[dcPartIdx] || curLst.parts[0];
      const key = p && p.audioMeta ? `${curLst.id}__${p.partId}` : (curLst.fullAudioMeta ? `${curLst.id}__full` : '');
      lstAudioMeta = (p && p.audioMeta) || curLst.fullAudioMeta || null;
      lstAudioRecord = key ? await idbGetAudio(key) : null;
      if (dcAudioUrl && dcAudioUrl.startsWith('blob:')) revokeUrl(dcAudioUrl);
      dcAudioUrl = (lstAudioRecord && lstAudioRecord.blob) ? URL.createObjectURL(lstAudioRecord.blob) : ((p && p.staticAudioUrl) ? p.staticAudioUrl : '');
      const rawTr = (p && p.transcriptText) ? p.transcriptText.trim() : '';
      if (rawTr) {
        const sents = window.SWM_TTS ? SWM_TTS.splitIntoSentences(rawTr) : [rawTr];
        if (dcMode === 'sentence') { dcSentIdx = Math.max(0, Math.min(sents.length - 1, dcSentIdx)); targetTranscript = sents[dcSentIdx] || ''; parasOrSents = sents; }
        else { targetTranscript = rawTr; parasOrSents = [rawTr]; }
        hasTranscript = true;
      }
      sourceLabel = `${curLst.title} · ${p ? p.label : 'Full Test'}`;
    }

    body.innerHTML = `
      <div class="panel">
        <div class="row" style="justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
          <div>
            <h3 style="margin:0">✍️ Dictation Center (Dùng chung Reading & Listening)</h3>
            <p class="small" style="margin:2px 0 0">Reading dùng giọng MC Thời sự (TTS) · Listening dùng <b>100% file audio gốc</b>. Transcript luôn ẩn mặc định.</p>
          </div>
          <div class="chips" style="margin:0">
            <button type="button" class="swm-mini-btn ${dcSource === 'reading' ? 'active' : ''}" data-dcsrc="reading">📖 Source A: Reading Audio</button>
            <button type="button" class="swm-mini-btn ${dcSource === 'listening' ? 'active' : ''}" data-dcsrc="listening">🎧 Source B: Listening Original</button>
          </div>
        </div>

        <div class="swm-audio-settings-grid">
          ${dcSource === 'reading' ? (readings.length ? `
            <select id="dcRdSel" class="swm-mini-sel" style="max-width:280px">
              ${readings.map(r => `<option value="${escH(r.id)}" ${curRd && r.id === curRd.id ? 'selected' : ''}>${escH((r.testNumber || r.source) + ' · ' + r.passageNumber + ' — ' + r.title)}</option>`).join('')}
            </select>
            <select id="dcModeSel" class="swm-mini-sel">
              <option value="part" ${dcMode === 'part' ? 'selected' : ''}>Đoạn văn (Paragraph)</option>
              <option value="sentence" ${dcMode === 'sentence' ? 'selected' : ''}>Từng câu (Sentence)</option>
              <option value="full" ${dcMode === 'full' ? 'selected' : ''}>Toàn bài (Full Audio)</option>
            </select>
            ${dcMode !== 'full' ? `
              <select id="dcIdxSel" class="swm-mini-sel">
                ${parasOrSents.map((_, i) => `<option value="${i}" ${(dcMode === 'sentence' ? dcSentIdx : dcParaIdx) === i ? 'selected' : ''}>${dcMode === 'sentence' ? 'Câu' : 'Đoạn'} ${i + 1}/${parasOrSents.length}</option>`).join('')}
              </select>
            ` : ''}
          ` : '<span class="small">Chưa có bài Reading nào — sang tab 📖 Reading để Import.</span>') : (listenings.length ? `
            <select id="dcLstSel" class="swm-mini-sel" style="max-width:260px">
              ${listenings.map(t => `<option value="${escH(t.id)}" ${curLst && t.id === curLst.id ? 'selected' : ''}>${escH(t.title)}</option>`).join('')}
            </select>
            <select id="dcPartSel" class="swm-mini-sel">
              ${curLst.parts.map((p, i) => `<option value="${i}" ${dcPartIdx === i ? 'selected' : ''}>${escH(p.label)}${p.audioMeta ? ' 🎵' : ''}${p.transcriptText ? ' 📄' : ''}</option>`).join('')}
            </select>
            ${hasTranscript ? `
              <select id="dcModeSel" class="swm-mini-sel">
                <option value="part" ${dcMode === 'part' ? 'selected' : ''}>Cả Part</option>
                <option value="sentence" ${dcMode === 'sentence' ? 'selected' : ''}>Từng câu (Sentence)</option>
              </select>
            ` : ''}
          ` : '<span class="small">Chưa có Listening Test nào — sang tab 🎧 Listening để tạo và tải audio gốc.</span>')}
        </div>

        ${(dcSource === 'reading' && curRd) || (dcSource === 'listening' && curLst) ? `
          <div class="swm-rd-player" style="margin-bottom:12px">
            ${dcSource === 'reading' ? `
              <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center">
                <button type="button" id="dcPlayRdBtn">▶ Phát Reading Audio</button>
                <button type="button" class="secondary" id="dcStopRdBtn">⏹ Dừng</button>
                <button type="button" class="swm-mini-btn ${dcRepeat ? 'active' : ''}" id="dcRepBtn">🔂 Lặp lại</button>
                <span class="small">${escH(sourceLabel)}</span>
              </div>
            ` : (dcAudioUrl ? `
              <audio id="dcLstAudio" src="${dcAudioUrl}" controls style="width:100%;height:38px" ${dcRepeat ? 'loop' : ''}></audio>
              <div class="row" style="justify-content:space-between;align-items:center;margin-top:6px">
                <span class="small">🎵 Audio gốc: <b>${escH(lstAudioMeta.fileName)}</b></span>
                <button type="button" class="swm-mini-btn ${dcRepeat ? 'active' : ''}" id="dcRepBtn">🔂 Lặp lại</button>
              </div>
            ` : `
              <div class="notice" style="margin:0">⚠️ Part này chưa có file audio gốc trên thiết bị. Sang tab <b>🎧 Listening</b> để upload file MP3/M4A/WAV trước khi luyện nghe.</div>
            `)}
          </div>

          <p class="small" style="margin:0 0 6px">
            ${hasTranscript
              ? '🔒 Transcript gốc đang ẩn. Nghe audio, gõ lại nội dung rồi bấm <b>Submit & Chấm điểm</b>.'
              : '📝 Part này chưa có Transcript gốc — bạn vẫn có thể nghe audio gốc, tự gõ và lưu bài luyện tập (hệ thống <b>không tự chấm điểm giả</b> khi chưa có transcript).'}
          </p>
          <textarea id="dcTextarea" rows="5" placeholder="Gõ lại nội dung bạn nghe được...">${escH(dcInput)}</textarea>
          <div class="row" style="gap:8px;margin-top:8px;flex-wrap:wrap">
            <button type="button" id="dcSubmitBtn">✓ ${hasTranscript ? 'Submit & Chấm điểm' : 'Lưu bài Dictation (chưa chấm điểm)'}</button>
            ${hasTranscript ? `<button type="button" class="secondary" id="dcRevealBtn">${dcReveal ? '🙈 Ẩn Transcript' : '👁️ Reveal Transcript'}</button>` : ''}
            ${dcResult && dcResult.hasTranscript && (dcResult.missedWords.length || dcResult.wrongWords.length) ? '<button type="button" class="soft" id="dcReplayWrongBtn">🔁 Nghe lại phần vừa làm</button>' : ''}
          </div>

          ${dcResult ? `
            <div class="swm-admin-card" style="margin-top:12px">
              ${dcResult.hasTranscript ? `
                <div><b>🎯 Độ chính xác:</b> <strong style="color:var(--accent,#A52A42)">${dcResult.accuracy}%</strong> (${dcResult.correctWords}/${dcResult.totalWords} từ đúng)</div>
                <div style="margin-top:6px;line-height:1.85">${dcResult.diffHtml}</div>
                <div class="small" style="margin-top:6px">
                  <span class="dict-ok">Đúng (${dcResult.correctWords})</span> ·
                  <del class="dict-wrong">Sai (${dcResult.wrongWords.length})</del> ·
                  <mark class="dict-miss">Bỏ sót (${dcResult.missedWords.length})</mark> ·
                  <span class="dict-extra">Thêm vào (${dcResult.extraWords.length})</span>
                </div>
              ` : `
                <div>✅ <b>Đã lưu bài chép chính tả vào Practice History!</b> (Không chấm điểm vì Part này chưa có Transcript gốc.)</div>
              `}
            </div>
          ` : ''}

          ${dcReveal && hasTranscript ? `
            <div class="notice" style="margin-top:10px">
              <b>📄 Original Transcript:</b>
              <p class="pre" style="margin:6px 0 0">${escH(targetTranscript)}</p>
            </div>
          ` : ''}
        ` : ''}
      </div>
    `;

    body.querySelectorAll('[data-dcsrc]').forEach(b => {
      b.onclick = () => {
        if (dcReadingPlayer) { try { dcReadingPlayer.stop(); } catch (_) {} dcReadingPlayer = null; }
        dcSource = b.dataset.dcsrc;
        dcReveal = false; dcResult = null; dcInput = ''; dcStartMs = Date.now();
        renderWorkspace();
      };
    });
    const rdSel = body.querySelector('#dcRdSel');
    if (rdSel) rdSel.onchange = e => { dcReadingId = e.target.value; dcParaIdx = 0; dcSentIdx = 0; dcReveal = false; dcResult = null; dcInput = ''; renderWorkspace(); };
    const lstSel = body.querySelector('#dcLstSel');
    if (lstSel) lstSel.onchange = e => { dcListeningId = e.target.value; dcPartIdx = 0; dcReveal = false; dcResult = null; dcInput = ''; renderWorkspace(); };
    const partSel = body.querySelector('#dcPartSel');
    if (partSel) partSel.onchange = e => { dcPartIdx = Number(e.target.value); dcReveal = false; dcResult = null; dcInput = ''; renderWorkspace(); };
    const modeSel = body.querySelector('#dcModeSel');
    if (modeSel) modeSel.onchange = e => { dcMode = e.target.value; dcParaIdx = 0; dcSentIdx = 0; dcReveal = false; dcResult = null; renderWorkspace(); };
    const idxSel = body.querySelector('#dcIdxSel');
    if (idxSel) idxSel.onchange = e => {
      if (dcMode === 'sentence') dcSentIdx = Number(e.target.value);
      else dcParaIdx = Number(e.target.value);
      dcReveal = false; dcResult = null; dcInput = ''; renderWorkspace();
    };

    const ta = body.querySelector('#dcTextarea');
    if (ta) ta.oninput = e => { if (!dcStartMs) dcStartMs = Date.now(); dcInput = e.target.value; };

    const playRdBtn = body.querySelector('#dcPlayRdBtn');
    if (playRdBtn && window.SWM_TTS) {
      playRdBtn.onclick = () => {
        if (dcReadingPlayer) { try { dcReadingPlayer.stop(); } catch (_) {} }
        dcReadingPlayer = SWM_TTS.createBroadcastPlayer([targetTranscript], { repeatFull: dcRepeat });
        dcReadingPlayer.play(0);
      };
    }
    const stopRdBtn = body.querySelector('#dcStopRdBtn');
    if (stopRdBtn) stopRdBtn.onclick = () => { if (dcReadingPlayer) dcReadingPlayer.stop(); if (window.SWM_TTS) SWM_TTS.stop(); };

    const repBtn = body.querySelector('#dcRepBtn');
    if (repBtn) repBtn.onclick = () => { dcRepeat = !dcRepeat; renderWorkspace(); };

    const revBtn = body.querySelector('#dcRevealBtn');
    if (revBtn) revBtn.onclick = () => { dcReveal = !dcReveal; renderWorkspace(); };

    const replayWrong = body.querySelector('#dcReplayWrongBtn');
    if (replayWrong) replayWrong.onclick = () => {
      if (dcSource === 'reading' && playRdBtn) playRdBtn.click();
      else {
        const a = body.querySelector('#dcLstAudio');
        if (a) { a.currentTime = 0; a.play().catch(() => {}); }
      }
    };

    const subBtn = body.querySelector('#dcSubmitBtn');
    if (subBtn) subBtn.onclick = () => {
      if (!dcInput.trim()) return SWM.toast('Vui lòng gõ nội dung bạn nghe được trước khi gửi.', 'err');
      const now = new Date().toISOString();
      const durSec = dcStartMs ? Math.max(1, Math.round((Date.now() - dcStartMs) / 1000)) : 0;

      if (hasTranscript) {
        const diff = diffDictation4(dcInput, targetTranscript);
        dcResult = { ...diff, hasTranscript: true };
        const rec = {
          id: uid('rp'),
          practiceId: uid('rp'),
          sourceType: dcSource,
          sourceId: dcSource === 'reading' ? curRd.id : curLst.id,
          readingId: dcSource === 'reading' ? curRd.id : '',
          passageId: dcSource === 'reading' ? curRd.id : '',
          partId: dcSource === 'listening' ? curLst.parts[dcPartIdx].partId : '',
          bookTest: dcSource === 'reading' ? (curRd.testNumber || curRd.source) : curLst.title,
          passageOrPart: dcSource === 'reading' ? `${curRd.passageNumber} · ${dcMode === 'sentence' ? 'Câu ' + (dcSentIdx + 1) : dcMode === 'full' ? 'Full' : 'Đoạn ' + (dcParaIdx + 1)}` : curLst.parts[dcPartIdx].label,
          mode: dcSource === 'reading' ? 'reading_dictation' : 'listening_dictation',
          hasTranscript: true,
          accuracy: diff.accuracy,
          correctWords: diff.correctWords,
          totalWords: diff.totalWords,
          wrongWords: diff.wrongWords.slice(0, 40),
          missedWords: diff.missedWords.slice(0, 40),
          extraWords: diff.extraWords.slice(0, 40),
          userText: dcInput,
          durationSec: durSec,
          completedAt: now,
          createdAt: now,
          updatedAt: now
        };
        saveHistory([rec, ...getHistory()]);
        SWM.toast(`Hoàn tất Dictation (${diff.accuracy}%) — đã lưu vào Practice History ♡`, 'ok');
      } else {
        dcResult = { hasTranscript: false };
        const rec = {
          id: uid('rp'),
          practiceId: uid('rp'),
          sourceType: 'listening',
          sourceId: curLst.id,
          readingId: '',
          passageId: '',
          partId: curLst.parts[dcPartIdx].partId,
          bookTest: curLst.title,
          passageOrPart: curLst.parts[dcPartIdx].label,
          mode: 'listening_dictation',
          hasTranscript: false,
          accuracy: null,
          correctWords: 0,
          totalWords: 0,
          wrongWords: [],
          missedWords: [],
          extraWords: [],
          userText: dcInput,
          durationSec: durSec,
          completedAt: now,
          createdAt: now,
          updatedAt: now
        };
        saveHistory([rec, ...getHistory()]);
        SWM.toast('Đã lưu bài luyện nghe (chưa chấm điểm do chưa có transcript) ✓', 'ok');
      }
      dcStartMs = Date.now();
      renderWorkspace();
    };
  }

  // ===== 7. UNIFIED PRACTICE HISTORY (READING + LISTENING, BACKWARD-COMPATIBLE WITH sm-v28) =====
  function renderUnifiedHistory(body) {
    const all = getHistory().map(r => Object.assign({ sourceType: r.sourceType || 'reading' }, r));
    const nowMs = Date.now();
    const todayIso = new Date().toISOString().slice(0, 10);

    const list = all.filter(r => {
      if (histSourceFilter !== 'all' && r.sourceType !== histSourceFilter) return false;
      const t = Date.parse(r.completedAt || r.createdAt || 0) || 0;
      if (histTimeFilter === 'today' && String(r.completedAt || '').slice(0, 10) !== todayIso) return false;
      if (histTimeFilter === '7d' && (nowMs - t) > 7 * 86400000) return false;
      if (histTimeFilter === '30d' && (nowMs - t) > 30 * 86400000) return false;
      return true;
    });

    body.innerHTML = `
      <div class="panel">
        <div class="row" style="justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
          <h3 style="margin:0">📊 Practice History — Lịch sử luyện IELTS (${list.length})</h3>
          <div class="row" style="gap:6px">
            <select id="histSrcSel" class="swm-mini-sel">
              <option value="all" ${histSourceFilter === 'all' ? 'selected' : ''}>Tất cả nguồn</option>
              <option value="reading" ${histSourceFilter === 'reading' ? 'selected' : ''}>📖 Reading</option>
              <option value="listening" ${histSourceFilter === 'listening' ? 'selected' : ''}>🎧 Listening</option>
            </select>
            <select id="histTimeSel" class="swm-mini-sel">
              <option value="all" ${histTimeFilter === 'all' ? 'selected' : ''}>Mọi thời điểm</option>
              <option value="today" ${histTimeFilter === 'today' ? 'selected' : ''}>Hôm nay</option>
              <option value="7d" ${histTimeFilter === '7d' ? 'selected' : ''}>7 ngày qua</option>
              <option value="30d" ${histTimeFilter === '30d' ? 'selected' : ''}>30 ngày qua</option>
            </select>
          </div>
        </div>

        ${list.length ? `<div style="display:flex;flex-direction:column;gap:10px">${list.map(h => `
          <article class="swm-hub-card">
            <div class="row" style="justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px">
              <div>
                <span class="pill">${h.sourceType === 'listening' ? '🎧 Listening' : '📖 Reading'}</span>
                <strong style="margin-left:6px">${escH(h.bookTest || 'IELTS Practice')} · ${escH(h.passageOrPart || ('Đoạn ' + ((h.paragraphIndex || 0) + 1)))}</strong>
              </div>
              <span class="small">${escH((h.completedAt || '').slice(0, 16).replace('T', ' '))}${h.durationSec ? ` · ${fmtClock(h.durationSec)}` : ''}</span>
            </div>
            <div style="margin-top:6px">
              ${h.hasTranscript === false || h.accuracy == null
                ? '<span class="small">📝 Bài tự gõ (chưa có transcript gốc để chấm điểm)</span>'
                : `<b>🎯 ${h.accuracy}%</b> <span class="small">(${h.correctWords || 0}/${h.totalWords || 0} đúng · ${(h.wrongWords || []).length} sai · ${(h.missedWords || []).length} bỏ sót · ${(h.extraWords || []).length} thừa)</span>`}
            </div>
            ${h.userText ? `<div class="small" style="margin-top:5px;background:#FFF9F7;padding:6px 8px;border-radius:8px">“${escH(h.userText.slice(0, 220))}${h.userText.length > 220 ? '…' : ''}”</div>` : ''}
          </article>
        `).join('')}</div>` : '<div class="empty">Chưa có lịch sử luyện tập nào khớp bộ lọc.</div>'}
      </div>
    `;

    body.querySelector('#histSrcSel').onchange = e => { histSourceFilter = e.target.value; renderWorkspace(); };
    body.querySelector('#histTimeSel').onchange = e => { histTimeFilter = e.target.value; renderWorkspace(); };
  }

  // ===== 8. UNIFIED WORKSPACE SHELL WRAPPING #readingView =====
  function renderWorkspace() {
    const root = document.getElementById('readingView');
    if (!root) return;

    const rdCnt = window.SWM_READING ? SWM_READING.getReadings().length : 0;
    const lstCnt = getListeningTests().length;
    const exCnt = window.SWM_IELTS_EXERCISES ? (typeof SWM_IELTS_EXERCISES.getCount === 'function' ? SWM_IELTS_EXERCISES.getCount() : SWM_IELTS_EXERCISES.count) : 0;
    const qbCnt = window.SWM_QUESTION_BANK ? SWM_QUESTION_BANK.count : 0;
    const histCnt = getHistory().length;

    // Hide empty IELTS tabs cleanly so the workspace stays uncluttered
    if (workspaceMode === 'history' && histCnt === 0) workspaceMode = 'exercises';

    const modeBarHtml = `
      <div class="swm-practice-switcher" id="swmPracticeBar">
        <button type="button" class="swm-vhub-tab ${workspaceMode === 'exercises' ? 'active' : ''}" data-pmode="exercises">📚 Kho Bài Tập <span class="swm-tab-cnt">${exCnt}</span></button>
        <button type="button" class="swm-vhub-tab ${workspaceMode === 'qbank' ? 'active' : ''}" data-pmode="qbank">❓ Question Bank <span class="swm-tab-cnt">${qbCnt}</span></button>
        ${rdCnt > 0 ? `<button type="button" class="swm-vhub-tab ${workspaceMode === 'reading' ? 'active' : ''}" data-pmode="reading">📖 Reading <span class="swm-tab-cnt">${rdCnt}</span></button>` : ''}
        ${lstCnt > 0 ? `<button type="button" class="swm-vhub-tab ${workspaceMode === 'listening' ? 'active' : ''}" data-pmode="listening">🎧 Listening <span class="swm-tab-cnt">${lstCnt}</span></button>` : ''}
        <button type="button" class="swm-vhub-tab ${workspaceMode === 'dictation' ? 'active' : ''}" data-pmode="dictation">✍️ Dictation</button>
        <button type="button" class="swm-vhub-tab ${workspaceMode === 'tips' ? 'active' : ''}" data-pmode="tips">🎯 IELTS Tips</button>
        ${histCnt > 0 ? `<button type="button" class="swm-vhub-tab ${workspaceMode === 'history' ? 'active' : ''}" data-pmode="history">📊 History <span class="swm-tab-cnt">${histCnt}</span></button>` : ''}
      </div>
    `;

    if (workspaceMode === 'reading') {
      if (window.SWM_READING && typeof SWM_READING.render === 'function') SWM_READING.render();
      if (!document.getElementById('swmPracticeBar')) root.insertAdjacentHTML('afterbegin', modeBarHtml);
    } else {
      root.innerHTML = modeBarHtml + '<div id="swmPracticeBody"></div>';
      const body = root.querySelector('#swmPracticeBody');
      if (workspaceMode === 'exercises' && window.SWM_IELTS_EXERCISES) SWM_IELTS_EXERCISES.renderExercises(body);
      else if (workspaceMode === 'qbank' && window.SWM_QUESTION_BANK) SWM_QUESTION_BANK.renderQuestionBank(body);
      else if (workspaceMode === 'tips' && window.SWM_IELTS_EXERCISES) SWM_IELTS_EXERCISES.renderIeltsTipsTab(body);
      else if (workspaceMode === 'listening') renderListeningMode(body);
      else if (workspaceMode === 'dictation') renderDictationCenter(body);
      else if (workspaceMode === 'history') renderUnifiedHistory(body);
    }

    root.querySelectorAll('#swmPracticeBar [data-pmode]').forEach(b => {
      b.onclick = () => {
        workspaceMode = b.dataset.pmode;
        renderWorkspace();
      };
    });
  }

  // Override 'reading' view registration so clicking IELTS Reading / Listening / Dictation Center renders unified workspace!
  if (window.SWM && typeof SWM.registerView === 'function') {
    SWM.registerView('reading', renderWorkspace);
  }

  window.SWM_IELTS_PRACTICE = {
    openMode(mode) {
      workspaceMode = mode || 'reading';
      if (typeof setView === 'function') setView('reading');
      renderWorkspace();
    },
    openDictationForListening(testId, partIdx = 0) {
      dcSource = 'listening';
      dcListeningId = testId || '';
      dcPartIdx = Number(partIdx) || 0;
      dcInput = '';
      dcReveal = false;
      dcResult = null;
      dcStartMs = Date.now();
      workspaceMode = 'dictation';
      if (typeof setView === 'function') setView('reading');
      renderWorkspace();
    },
    render: renderWorkspace,
    getListeningTests,
    getHistory,
    diffDictation4
  };
})();
