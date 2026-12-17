/* ===== StudywithMinYeol: YouTube Listening & Dictation Studio (Dual Mode) ===== */
(() => {
  const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5];
  const STATUS_LABEL = {
    not_started: 'Chưa bắt đầu',
    in_progress: 'Đang học',
    completed: 'Hoàn thành'
  };

  let dictTab = 'studio'; // 'studio' | 'new' | 'history'
  let dictMode = 'transcript'; // 'listening' (Mode 1) | 'transcript' (Mode 2)
  let activeLessonId = '';
  let currentSentenceIdx = 0;
  let maskTranscript = false;
  let showShortcutsHelp = false;
  let shortcutsEnabled = localStorage.getItem('swmDictShortcuts') !== '0';
  let ytPlayer = null;
  let ytApiLoading = false;
  let mountedVideoId = '';
  let pollTimer = null;
  let currentSpeed = 1;
  let currentVolume = 100;
  let isMuted = false;
  let lastTickMs = 0;
  let unsavedStudySec = 0;
  let pendingSelection = null;

  // Floating selection popover
  const selMenu = document.createElement('div');
  selMenu.className = 'dict-sel-menu hidden';
  selMenu.id = 'dictSelMenu';
  selMenu.innerHTML = `
    <button type="button" data-dsel="vocab">＋ Vocabulary Notes</button>
    <button type="button" data-dsel="sentence">💬 Sentence Notes</button>
    <button type="button" data-dsel="learned">✓ Mark as Learned</button>
  `;
  document.body.appendChild(selMenu);

  const dictDlg = document.createElement('dialog');
  dictDlg.id = 'swmDictDlg';
  document.body.appendChild(dictDlg);

  // ===== URL & Timestamp Helpers =====
  function extractVideoId(input) {
    const s = String(input || '').trim();
    if (!s) return '';
    if (/^[a-zA-Z0-9_-]{11}$/.test(s)) return s;
    const patterns = [
      /[?&]v=([a-zA-Z0-9_-]{11})/,
      /youtu\.be\/([a-zA-Z0-9_-]{11})/,
      /youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/,
      /youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/,
      /youtube\.com\/live\/([a-zA-Z0-9_-]{11})/
    ];
    for (const re of patterns) {
      const m = s.match(re);
      if (m) return m[1];
    }
    return '';
  }

  function extractStartSeconds(input) {
    const s = String(input || '');
    const m = s.match(/[?&#](?:t|start)=([0-9hms]+)/i);
    if (!m) return 0;
    const v = m[1];
    if (/^\d+$/.test(v)) return Number(v);
    let total = 0;
    const h = v.match(/(\d+)h/i), mn = v.match(/(\d+)m/i), sc = v.match(/(\d+)s/i);
    if (h) total += Number(h[1]) * 3600;
    if (mn) total += Number(mn[1]) * 60;
    if (sc) total += Number(sc[1]);
    return total;
  }

  function fmtTime(sec) {
    sec = Math.max(0, Math.floor(Number(sec) || 0));
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function parseTimestamp(str) {
    const clean = String(str || '').trim().replace(',', '.');
    const parts = clean.split(':').map(Number);
    if (parts.some(isNaN)) return 0;
    if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
    if (parts.length === 2) return parts[0] * 60 + parts[1];
    return parts[0] || 0;
  }

  function parseTranscript(raw) {
    const text = String(raw || '').replace(/^\ufeff/, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
    if (!text) return [];
    const lines = text.split('\n');
    const out = [];

    // 1. SRT / VTT
    const arrowRe = /(\d{1,2}:\d{2}(?::\d{2})?(?:[.,]\d{1,3})?)\s*-->\s*(\d{1,2}:\d{2}(?::\d{2})?(?:[.,]\d{1,3})?)/;
    if (lines.some(l => arrowRe.test(l))) {
      let cur = null;
      for (const rawLine of lines) {
        const l = rawLine.trim();
        if (!l || l === 'WEBVTT' || /^\d+$/.test(l) || l.startsWith('NOTE ')) continue;
        const m = l.match(arrowRe);
        if (m) {
          if (cur && cur.text) out.push(cur);
          cur = { id: 's-' + (out.length + 1), start: Math.floor(parseTimestamp(m[1])), end: Math.floor(parseTimestamp(m[2])), text: '', done: false };
        } else if (cur) {
          const clean = l.replace(/<[^>]+>/g, '').trim();
          if (clean) cur.text = cur.text ? cur.text + ' ' + clean : clean;
        }
      }
      if (cur && cur.text) out.push(cur);
      if (out.length) return out;
    }

    // 2. YouTube Transcript copy-paste or inline timestamps
    const tsOnlyRe = /^\[?(\d{1,2}:\d{2}(?::\d{2})?)\]?$/;
    const tsInlineRe = /^\[?(\d{1,2}:\d{2}(?::\d{2})?)\]?\s+(.+)$/;
    if (lines.some(l => tsOnlyRe.test(l.trim()) || tsInlineRe.test(l.trim()))) {
      let pendingTs = null;
      for (const rawLine of lines) {
        const l = rawLine.trim();
        if (!l) continue;
        const mOnly = l.match(tsOnlyRe);
        if (mOnly) { pendingTs = Math.floor(parseTimestamp(mOnly[1])); continue; }
        const mIn = l.match(tsInlineRe);
        if (mIn) {
          out.push({ id: 's-' + (out.length + 1), start: Math.floor(parseTimestamp(mIn[1])), end: 0, text: mIn[2].trim(), done: false });
          pendingTs = null;
        } else if (pendingTs !== null) {
          out.push({ id: 's-' + (out.length + 1), start: pendingTs, end: 0, text: l, done: false });
          pendingTs = null;
        } else if (out.length) {
          out[out.length - 1].text += ' ' + l;
        } else {
          out.push({ id: 's-' + (out.length + 1), start: 0, end: 0, text: l, done: false });
        }
      }
      if (out.length) return out;
    }

    // 3. Plain text split into sentences
    const chunks = [];
    for (const rawLine of lines) {
      const l = rawLine.trim();
      if (!l) continue;
      if (l.length > 140) {
        const parts = l.match(/[^.!?。！？]+[.!?。！？]+|[^.!?。！？]+$/g) || [l];
        parts.forEach(p => { if (p.trim()) chunks.push(p.trim()); });
      } else chunks.push(l);
    }
    return chunks.map((t, i) => ({ id: 's-' + (i + 1), start: 0, end: 0, text: t, done: false }));
  }

  // Attempt auto-fetch via Apps Script (if backend supports action=ytTranscript) or YouTube timedtext
  async function tryFetchYouTubeTranscript(videoId, langCode = 'en') {
    // 1. Optional Google Apps Script proxy (bypasses browser CORS if deployed)
    if (typeof url === 'function' && url()) {
      try {
        const r = await fetch(`${url()}?action=ytTranscript&v=${encodeURIComponent(videoId)}&lang=${encodeURIComponent(langCode)}&token=${encodeURIComponent(typeof tok === 'function' ? tok() : '')}`);
        if (r.ok) {
          const d = await r.json();
          if (d && d.ok && d.transcript) return { ok: true, transcript: d.transcript };
        }
      } catch (e) {}
    }
    // 2. Direct YouTube timedtext (works when CORS allows)
    const candidates = [
      `https://www.youtube.com/api/timedtext?v=${encodeURIComponent(videoId)}&lang=${encodeURIComponent(langCode)}&fmt=json3`,
      `https://www.youtube.com/api/timedtext?v=${encodeURIComponent(videoId)}&lang=en&fmt=json3`
    ];
    for (const u of candidates) {
      try {
        const r = await fetch(u, { mode: 'cors' });
        if (!r.ok) continue;
        const data = await r.json();
        if (data && Array.isArray(data.events)) {
          const lines = data.events
            .filter(ev => Array.isArray(ev.segs))
            .map(ev => {
              const txt = ev.segs.map(s => s.utf8 || '').join('').replace(/\s+/g, ' ').trim();
              if (!txt) return null;
              return `${fmtTime(Math.floor((ev.tStartMs || 0) / 1000))} ${txt}`;
            }).filter(Boolean);
          if (lines.length) return { ok: true, transcript: lines.join('\n') };
        }
      } catch (e) {}
    }
    return { ok: false };
  }

  // ===== Persistence & Sync =====
  function getLesson(id) {
    return SWM.getDictations().find(l => l.id === id) || null;
  }

  function updateLesson(id, mutator, syncSheets = false) {
    const list = SWM.getDictations();
    const l = list.find(x => x.id === id);
    if (!l) return null;
    mutator(l);
    const total = (l.sentences || []).length;
    const done = (l.sentences || []).filter(s => s.done).length;
    if (total > 0 && done >= total) l.status = 'completed';
    else if (done > 0 || l.lastTime > 0 || l.studySeconds > 0 || l.status === 'in_progress') l.status = 'in_progress';
    else l.status = 'not_started';
    l.updatedAt = new Date().toISOString();
    SWM.saveDictations(list);
    if (syncSheets && typeof url === 'function' && url()) {
      fetch(url(), {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'saveRec', table: 'dictation', token: typeof tok === 'function' ? tok() : '', rec: l })
      }).catch(() => {});
    }
    return l;
  }

  function flushStudySession(lesson) {
    if (!lesson || unsavedStudySec < 30) return;
    const mins = Math.max(1, Math.round(unsavedStudySec / 60));
    unsavedStudySec = 0;
    SWM.addSession({
      date: SWM.todayKey(),
      minutes: mins,
      lang: lesson.lang || 'en',
      skill: 'listening',
      note: 'Dictation: ' + lesson.title
    });
  }

  // ===== Direct Clickable YouTube IFrame + IFrame Player API =====
  function ensureYouTubeApi(cb) {
    if (window.YT && window.YT.Player) { cb(); return; }
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prev === 'function') prev();
      cb();
    };
    if (!ytApiLoading) {
      ytApiLoading = true;
      const s = document.createElement('script');
      s.src = 'https://www.youtube.com/iframe_api';
      document.head.appendChild(s);
    }
  }

  function mountPlayer(lesson) {
    const mount = document.getElementById('dictYtMount');
    if (!mount || !lesson || !lesson.videoId) return;
    if (mountedVideoId === lesson.videoId && mount.querySelector('iframe')) return;
    mountedVideoId = lesson.videoId;
    const errBox = document.getElementById('dictEmbedErr');
    if (errBox) errBox.classList.add('hidden');

    // Render real clickable iframe IMMEDIATELY so user can click & play even before YT API loads
    const startSec = Math.floor(lesson.lastTime || 0);
    const originParam = location.protocol.startsWith('http') ? `&origin=${encodeURIComponent(location.origin)}` : '';
    const src = `https://www.youtube.com/embed/${encodeURIComponent(lesson.videoId)}?enablejsapi=1&rel=0&modestbranding=1&playsinline=1${startSec > 0 ? `&start=${startSec}` : ''}${originParam}`;
    mount.innerHTML = `<iframe id="dictYtIframe" src="${src}" title="${esc(lesson.title)}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;

    ensureYouTubeApi(() => {
      const iframe = document.getElementById('dictYtIframe');
      if (!iframe) return;
      try {
        ytPlayer = new YT.Player('dictYtIframe', {
          events: {
            onReady: e => {
              try {
                e.target.setPlaybackRate(currentSpeed);
                e.target.setVolume(currentVolume);
              } catch (_) {}
              startPoll();
            },
            onError: e => {
              const code = e.data;
              const reasons = {
                2: 'Video ID không hợp lệ.',
                5: 'Trình duyệt không phát được trình phát HTML5 cho video này.',
                100: 'Video không tồn tại hoặc đang ở chế độ riêng tư.',
                101: 'Chủ kênh YouTube tắt quyền nhúng (embed) cho video này.',
                150: 'Chủ kênh YouTube tắt quyền nhúng (embed) hoặc giới hạn khu vực cho video này.'
              };
              const box = document.getElementById('dictEmbedErr');
              if (box) {
                box.innerHTML = `⚠️ <b>Không thể phát nhúng trực tiếp:</b> ${reasons[code] || 'Lỗi trình phát YouTube (' + code + ').'} <a href="${esc(lesson.youtubeUrl)}" target="_blank" rel="noopener noreferrer" style="font-weight:700;margin-left:6px">↗ Mở trên YouTube</a>`;
                box.classList.remove('hidden');
              }
            },
            onStateChange: e => {
              if (e.data === YT.PlayerState.PLAYING) {
                lastTickMs = Date.now();
                const cur = getLesson(activeLessonId);
                if (cur && cur.status === 'not_started') {
                  updateLesson(activeLessonId, x => { x.status = 'in_progress'; }, true);
                  updateHeaderBadges();
                }
              } else {
                flushStudySession(getLesson(activeLessonId));
                savePlaybackProgress();
              }
            }
          }
        });
      } catch (err) {
        // Iframe remains directly clickable even if YT.Player wrapper fails
      }
    });
  }

  function startPoll() {
    if (pollTimer) clearInterval(pollTimer);
    pollTimer = setInterval(() => {
      if (view !== 'dictation' || !ytPlayer || typeof ytPlayer.getCurrentTime !== 'function') return;
      let cur = 0, dur = 0;
      try { cur = ytPlayer.getCurrentTime() || 0; dur = ytPlayer.getDuration() || 0; } catch (_) { return; }
      const tEl = document.getElementById('dictTimeDisp');
      if (tEl) tEl.textContent = `${fmtTime(cur)} / ${fmtTime(dur)}`;
      if (ytPlayer.getPlayerState && ytPlayer.getPlayerState() === YT.PlayerState.PLAYING) {
        const nowMs = Date.now();
        if (lastTickMs) {
          const dt = Math.min(2, (nowMs - lastTickMs) / 1000);
          unsavedStudySec += dt;
          if (Math.floor(cur) % 5 === 0) savePlaybackProgress(dt);
        }
        lastTickMs = nowMs;
        const lesson = getLesson(activeLessonId);
        if (lesson && lesson.sentences.some(s => s.start > 0)) {
          let idx = -1;
          for (let i = 0; i < lesson.sentences.length; i++) {
            if (lesson.sentences[i].start <= cur + 0.3) idx = i;
          }
          if (idx >= 0 && idx !== currentSentenceIdx) {
            currentSentenceIdx = idx;
            highlightActiveSentence(false);
          }
        }
      }
    }, 500);
  }

  function savePlaybackProgress(extraSec = 0) {
    if (!activeLessonId) return;
    let t = 0;
    try { if (ytPlayer && typeof ytPlayer.getCurrentTime === 'function') t = Math.floor(ytPlayer.getCurrentTime() || 0); } catch (_) {}
    updateLesson(activeLessonId, l => {
      if (t > 0) l.lastTime = t;
      l.lastSentenceIndex = currentSentenceIdx;
      if (extraSec > 0) l.studySeconds = (Number(l.studySeconds) || 0) + Math.round(extraSec);
    }, false);
  }

  function currentVideoSec() {
    try { if (ytPlayer && typeof ytPlayer.getCurrentTime === 'function') return Math.floor(ytPlayer.getCurrentTime() || 0); } catch (_) {}
    const l = getLesson(activeLessonId);
    return l ? Math.floor(l.lastTime || 0) : 0;
  }

  // ===== Controls =====
  function togglePlay() {
    if (!ytPlayer || typeof ytPlayer.getPlayerState !== 'function') {
      SWM.toast('Hãy bấm trực tiếp nút Play trên khung video YouTube để kích hoạt trình phát.');
      return;
    }
    if (ytPlayer.getPlayerState() === YT.PlayerState.PLAYING) ytPlayer.pauseVideo();
    else ytPlayer.playVideo();
  }

  function seekBy(delta) {
    if (!ytPlayer || typeof ytPlayer.getCurrentTime !== 'function') return;
    ytPlayer.seekTo(Math.max(0, (ytPlayer.getCurrentTime() || 0) + delta), true);
  }

  function setSpeed(sp) {
    currentSpeed = sp;
    try { if (ytPlayer && typeof ytPlayer.setPlaybackRate === 'function') ytPlayer.setPlaybackRate(sp); } catch (_) {}
    document.querySelectorAll('[data-dspeed]').forEach(b => b.classList.toggle('on', Number(b.dataset.dspeed) === sp));
    SWM.toast(`Tốc độ phát: ${sp}x`);
  }

  function stepSpeed(dir) {
    const idx = SPEEDS.indexOf(currentSpeed);
    setSpeed(SPEEDS[Math.min(SPEEDS.length - 1, Math.max(0, (idx < 0 ? 2 : idx) + dir))]);
  }

  function jumpToSentence(idx, autoPlay = true) {
    const lesson = getLesson(activeLessonId);
    if (!lesson || !lesson.sentences.length) return;
    currentSentenceIdx = Math.min(lesson.sentences.length - 1, Math.max(0, idx));
    const s = lesson.sentences[currentSentenceIdx];
    updateLesson(activeLessonId, l => {
      l.lastSentenceIndex = currentSentenceIdx;
      if (s.start > 0) l.lastTime = s.start;
      if (l.status === 'not_started') l.status = 'in_progress';
    }, false);
    try {
      if (ytPlayer && typeof ytPlayer.seekTo === 'function') {
        ytPlayer.seekTo(s.start || 0, true);
        if (autoPlay && ytPlayer.playVideo) ytPlayer.playVideo();
      }
    } catch (_) {}
    highlightActiveSentence(true);
    updateHeaderBadges();
  }

  function highlightActiveSentence(scrollIntoView = false) {
    document.querySelectorAll('.dict-sent').forEach((el, i) => {
      el.classList.toggle('active', i === currentSentenceIdx);
      if (scrollIntoView && i === currentSentenceIdx) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
    const lbl = document.getElementById('dictCurSentLbl');
    const lesson = getLesson(activeLessonId);
    if (lbl && lesson && lesson.sentences[currentSentenceIdx]) {
      const s = lesson.sentences[currentSentenceIdx];
      lbl.textContent = `Câu ${currentSentenceIdx + 1}/${lesson.sentences.length} (${fmtTime(s.start)})`;
    }
  }

  function updateHeaderBadges() {
    const lesson = getLesson(activeLessonId);
    if (!lesson) return;
    const total = lesson.sentences.length;
    const done = lesson.sentences.filter(s => s.done).length;
    const pct = total ? Math.round((done / total) * 100) : 0;
    const progTxt = document.getElementById('dictProgTxt');
    const progBar = document.getElementById('dictProgBar');
    const statusPill = document.getElementById('dictStatusPill');
    const vocabPill = document.getElementById('dictVocabPill');
    if (progTxt) progTxt.textContent = total ? `${done}/${total} câu (${pct}%)` : 'Chế độ nghe tự do (chưa có transcript)';
    if (progBar) progBar.style.width = pct + '%';
    if (statusPill) {
      statusPill.textContent = STATUS_LABEL[lesson.status] || lesson.status;
      statusPill.className = 'pill ' + (lesson.status === 'completed' ? 'sentence' : lesson.status === 'in_progress' ? 'pending' : '');
    }
    if (vocabPill) vocabPill.textContent = `📚 ${(lesson.savedWordIds || []).length} từ đã lưu`;
  }

  function checkDictationInput() {
    const lesson = getLesson(activeLessonId);
    const inp = document.getElementById('dictTypeIn');
    const out = document.getElementById('dictCheckOut');
    if (!lesson || !inp || !out) return;
    const s = lesson.sentences[currentSentenceIdx];
    if (!s) return;
    const normWord = w => w.toLowerCase().replace(/[^\p{L}\p{N}']/gu, '');
    const targetWords = s.text.split(/\s+/).filter(Boolean);
    const userWords = new Set(inp.value.split(/\s+/).map(normWord).filter(Boolean));
    let matched = 0;
    const html = targetWords.map(w => {
      const ok = userWords.has(normWord(w));
      if (ok) matched++;
      return `<span class="${ok ? 'dict-diff-ok' : 'dict-diff-miss'}">${esc(w)}</span>`;
    }).join(' ');
    const pct = targetWords.length ? Math.round((matched / targetWords.length) * 100) : 0;
    out.innerHTML = `<div class="notice" style="margin-top:8px"><b>Độ khớp: ${pct}% (${matched}/${targetWords.length} từ)</b><div style="margin-top:4px;line-height:1.7">${html}</div></div>`;
  }

  // ===== Highlight & Save to Unified Vocabulary/Sentence Notes =====
  function showSelectionMenu() {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed) { selMenu.classList.add('hidden'); return; }
    const text = sel.toString().trim();
    if (!text || text.length > 260) { selMenu.classList.add('hidden'); return; }
    const anchorEl = sel.anchorNode && (sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentElement);
    const sentEl = anchorEl && anchorEl.closest('.dict-sent-text');
    if (!sentEl) { selMenu.classList.add('hidden'); return; }
    const sentRow = sentEl.closest('.dict-sent');
    const idx = Number(sentRow?.dataset.sidx);
    const rect = sel.getRangeAt(0).getBoundingClientRect();
    pendingSelection = { text, idx };
    selMenu.classList.remove('hidden');
    selMenu.style.top = Math.max(10, rect.top - 48) + 'px';
    selMenu.style.left = Math.max(10, Math.min(rect.left, window.innerWidth - 360)) + 'px';
  }

  function openSaveVocabModal(mode, customText = '') {
    selMenu.classList.add('hidden');
    const lesson = getLesson(activeLessonId);
    if (!lesson) return;
    const hasSent = pendingSelection && lesson.sentences[pendingSelection.idx];
    const idx = hasSent ? pendingSelection.idx : currentSentenceIdx;
    const s = lesson.sentences[idx];
    const prevS = lesson.sentences[idx - 1];
    const nextS = lesson.sentences[idx + 1];
    const context = s ? [prevS?.text, s?.text, nextS?.text].filter(Boolean).join(' ') : (lesson.listeningNotes || '');
    const sec = s && s.start > 0 ? s.start : currentVideoSec();
    const ts = fmtTime(sec);
    const ytUrl = `https://www.youtube.com/watch?v=${lesson.videoId}&t=${sec}s`;
    const phrase = customText || (mode === 'sentence' ? (s?.text || '') : (pendingSelection?.text || ''));
    const lang = lesson.lang || (detect(phrase) || 'en');
    const existing = phrase ? items.find(x => x.lang === lang && norm(x.phrase) === norm(phrase)) : null;

    dictDlg.innerHTML = `
      <div class="d-head">
        <h3>${mode === 'sentence' ? '💬 Lưu vào Sentence Notes' : mode === 'learned' ? '✓ Đánh dấu đã học' : '📚 Lưu vào Vocabulary Notes'}</h3>
        <button type="button" class="icon" id="ddX">✕</button>
      </div>
      ${existing ? `<div class="notice" style="margin:8px 0">⚠️ Mục <b>"${esc(existing.phrase)}"</b> đã có trong Vocabulary Notes — lưu sẽ cập nhật ghi chú & thêm ngữ cảnh mới.</div>` : ''}
      <div class="grid2" style="margin-top:8px">
        <div class="field full"><label>Vocabulary / Cụm từ / Câu *</label><input id="dvPhrase" value="${esc(phrase)}" placeholder="Nhập từ, cụm từ hoặc câu..."></div>
        <div class="field"><label>Ngôn ngữ</label>
          <select id="dvLang">${Object.entries(langs).map(([k, v]) => `<option value="${k}" ${k === lang ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select>
        </div>
        <div class="field"><label>Timestamp</label><input id="dvTs" value="${esc(ts)}"></div>
        <div class="field full"><label>Original sentence (Câu gốc)</label><textarea id="dvSent" rows="2">${esc(s?.text || phrase)}</textarea></div>
        <div class="field full"><label>Context (Ngữ cảnh video)</label><textarea id="dvCtx" rows="2">${esc(context)}</textarea></div>
        <div class="field full"><label>YouTube URL</label><input id="dvUrl" value="${esc(ytUrl)}"></div>
        <div class="field full"><label>Vietnamese Meaning (để trống nếu chưa có nghĩa — không tự dịch)</label><input id="dvMean" value="${esc(existing ? existing.meaning : '')}"></div>
        <div class="field full"><label>Personal Note & Tags (tự gắn tag #Listening #Dictation)</label><textarea id="dvNote" rows="2">${esc(existing ? existing.notes : '#Listening #Dictation')}</textarea></div>
      </div>
      <div class="formactions">
        <button type="button" class="secondary" id="ddCancel">Hủy</button>
        <button type="button" id="ddSave">${existing ? 'Cập nhật ghi chú' : '💾 Lưu vào Notes'}</button>
      </div>
    `;
    dictDlg.showModal();
    document.getElementById('ddX').onclick = document.getElementById('ddCancel').onclick = () => dictDlg.close();
    document.getElementById('ddSave').onclick = () => {
      const ph = document.getElementById('dvPhrase').value.trim();
      const lg = document.getElementById('dvLang').value;
      const origSent = document.getElementById('dvSent').value.trim();
      const ctxVal = document.getElementById('dvCtx').value.trim();
      const tsVal = document.getElementById('dvTs').value.trim();
      const urlVal = document.getElementById('dvUrl').value.trim();
      const meanVal = document.getElementById('dvMean').value.trim();
      let noteVal = document.getElementById('dvNote').value.trim();
      if (!/Listening/i.test(noteVal)) noteVal = (noteVal ? noteVal + ' ' : '') + '#Listening #Dictation';
      if (!ph) return SWM.toast('Nội dung không được để trống.', 'err');

      const kind = mode === 'sentence' ? 'Mẫu câu' : 'Từ / cụm từ';
      const nowIso = new Date().toISOString();
      let savedItem = items.find(x => x.lang === lg && norm(x.phrase) === norm(ph));
      if (savedItem) {
        if (meanVal && !savedItem.meaning) savedItem.meaning = meanVal;
        if (noteVal) savedItem.notes = noteVal;
        if (origSent && !(savedItem.example || '').includes(origSent)) {
          savedItem.example = savedItem.example ? savedItem.example + '\n' + origSent : origSent;
        }
        if (mode === 'learned') savedItem.status = 'done';
        if (window.V6 && V6.addSense) {
          V6.addSense(savedItem, { text: ph, context: ctxVal || origSent, meaning: meanVal, source: 'Phim / Video', title: lesson.title, chapter: tsVal, url: urlVal });
        }
        savedItem.updatedAt = nowIso;
        persist(); send(savedItem);
      } else {
        savedItem = {
          id: makeId(), lang: lg, kind, phrase: ph, meaning: meanVal, pronunciation: '',
          source: 'Phim / Video', title: lesson.title, chapter: tsVal,
          context: ctxVal || origSent, example: origSent, url: urlVal, notes: noteVal,
          status: (mode === 'learned' || meanVal) ? 'done' : 'pending',
          createdAt: nowIso, updatedAt: nowIso
        };
        items.unshift(savedItem); persist(); send(savedItem);
        if (typeof logEv === 'function') {
          logEv(savedItem.id, { type: 'listening', result: mode === 'learned' ? 'ok' : 'none', original: origSent, note: `Dictation · ${lesson.title} · ${tsVal}`, url: urlVal });
        }
      }
      updateLesson(lesson.id, l => {
        if (!Array.isArray(l.savedWordIds)) l.savedWordIds = [];
        if (!l.savedWordIds.includes(savedItem.id)) l.savedWordIds.push(savedItem.id);
      }, true);
      dictDlg.close();
      SWM.toast(existing ? 'Đã cập nhật ghi chú vào Vocabulary Notes ♡' : 'Đã lưu vào Vocabulary Notes ♡', 'ok');
      updateHeaderBadges();
      render();
    };
  }

  function openSavedWordsModal(lessonId) {
    const lesson = getLesson(lessonId);
    if (!lesson) return;
    const saved = (lesson.savedWordIds || []).map(id => items.find(x => x.id === id)).filter(Boolean);
    dictDlg.innerHTML = `
      <div class="d-head"><h3>📚 Từ vựng đã lưu — ${esc(lesson.title)}</h3><button type="button" class="icon" id="ddX">✕</button></div>
      ${saved.length ? saved.map(w => `
        <div class="item-card"><div class="body">
          <p><strong class="lnk" data-open="${esc(w.id)}">${esc(w.phrase)}</strong> <span class="pill">${esc(w.chapter || '')}</span> <span class="pill ${w.status === 'done' ? 'sentence' : 'pending'}">${w.status === 'done' ? 'Đã xử lý' : 'Chưa xử lý'}</span></p>
          ${w.meaning ? `<p>${esc(w.meaning)}</p>` : '<p class="small">(Chưa điền nghĩa tiếng Việt)</p>'}
          ${w.example ? `<p class="small">💬 ${esc(w.example)}</p>` : ''}
        </div></div>
      `).join('') : '<div class="empty">Chưa lưu từ vựng nào từ video này.</div>'}
      <div class="formactions"><button type="button" class="secondary" id="ddCancel">Đóng</button></div>
    `;
    dictDlg.showModal();
    document.getElementById('ddX').onclick = document.getElementById('ddCancel').onclick = () => dictDlg.close();
  }

  // ===== Render Dictation View =====
  function renderDictation() {
    const el = document.getElementById('dictationView');
    if (!el) return;
    const all = SWM.getDictations().sort((a, b) => String(b.updatedAt || b.createdAt).localeCompare(String(a.updatedAt || a.createdAt)));
    if (!activeLessonId && all.length) {
      activeLessonId = all[0].id;
      currentSentenceIdx = all[0].lastSentenceIndex || 0;
    }
    const lesson = getLesson(activeLessonId);
    if (dictTab === 'studio' && !lesson) dictTab = 'new';

    const stats = SWM.dictationStats();
    let body = '';

    if (dictTab === 'new') {
      body = `
        <div class="panel">
          <h3>➕ Mở video YouTube & Tạo bài Dictation</h3>
          <p class="small"><b>Không bắt buộc phải có transcript!</b> Chỉ cần dán link YouTube là bạn có thể nghe ngay ở <b>Mode 1 – Video Listening</b>, hoặc thêm transcript/file .SRT/.VTT để chuyển sang <b>Mode 2 – Transcript Dictation</b>.</p>
          <div class="grid2" style="margin-top:10px">
            <div class="field full"><label>YouTube URL hoặc Video ID *</label>
              <div class="row">
                <input id="dnUrl" placeholder="https://www.youtube.com/watch?v=... hoặc https://youtu.be/..." style="flex:1;min-width:220px">
                <button type="button" class="soft" id="dnFetchSub">🔎 Thử lấy phụ đề tự động</button>
              </div>
              <div id="dnFetchMsg" class="status"></div>
            </div>
            <div class="field"><label>Tên bài học (tùy chọn)</label><input id="dnTitle" placeholder="VD: IELTS Listening · Environment Talk"></div>
            <div class="field"><label>Ngôn ngữ</label>
              <select id="dnLang"><option value="en">🇬🇧 Tiếng Anh</option><option value="zh">🇨🇳 Tiếng Trung</option><option value="ja">🇯🇵 Tiếng Nhật</option><option value="ko">🇰🇷 Tiếng Hàn</option><option value="other">🌐 Khác</option></select>
            </div>
            <div class="field"><label>Ngày học</label><input id="dnDate" type="date" value="${SWM.todayKey()}"></div>
            <div class="field"><label>Hoặc tải file phụ đề (.SRT / .VTT)</label>
              <input id="dnSubFile" type="file" accept=".srt,.vtt,.txt">
            </div>
            <div class="field full">
              <label>Transcript / Phụ đề (tùy chọn — để trống để nghe ngay ở Mode 1)</label>
              <textarea id="dnTranscript" rows="6" placeholder="Để trống nếu bạn muốn nghe video ngay ở Mode 1 (Video Listening).&#10;Hoặc dán transcript từ YouTube (0:00 ...), SRT, VTT để dùng Mode 2 (Transcript Dictation)..."></textarea>
            </div>
          </div>
          <div class="formactions">
            <button type="button" id="dnCreate">▶ Mở trình phát & Bắt đầu học</button>
          </div>
        </div>
      `;
    } else if (dictTab === 'history') {
      body = `
        <div class="panel">
          <div class="panel-head">
            <h3>📚 Lịch sử bài học Dictation (${all.length})</h3>
            <button type="button" data-dtab="new">＋ Mở video mới</button>
          </div>
          ${all.length ? all.map(l => {
            const total = (l.sentences || []).length;
            const done = (l.sentences || []).filter(s => s.done).length;
            const pct = total ? Math.round((done / total) * 100) : 0;
            const mins = Math.round((Number(l.studySeconds) || 0) / 60);
            return `<div class="item-card"><div class="body">
              <p>
                <strong class="lnk" data-dopen="${esc(l.id)}">${esc(l.title)}</strong>
                <span class="pill ${l.status === 'completed' ? 'sentence' : l.status === 'in_progress' ? 'pending' : ''}">${STATUS_LABEL[l.status] || l.status}</span>
                <span class="pill">${total ? `📜 ${total} câu` : '🎧 Video Listening'}</span>
              </p>
              <p class="small">📅 ${esc(l.date || '')} · ${total ? `✅ ${done}/${total} câu (${pct}%) · ` : ''}⏱ ${mins} phút · 📚 ${(l.savedWordIds || []).length} từ đã lưu</p>
              ${total ? `<div class="swm-prog" style="margin:6px 0"><i style="width:${pct}%"></i></div>` : ''}
              <div class="row">
                <button type="button" class="soft" data-dopen="${esc(l.id)}">▶ ${l.status === 'completed' ? 'Mở lại' : 'Tiếp tục học'}</button>
                <button type="button" class="secondary" data-dwords="${esc(l.id)}">📚 Từ đã lưu (${(l.savedWordIds || []).length})</button>
                <button type="button" class="danger" data-ddel="${esc(l.id)}">Xóa</button>
              </div>
            </div></div>`;
          }).join('') : '<div class="empty">Chưa có bài Dictation nào. Dán một link YouTube để bắt đầu luyện nghe ngay nhé ♡</div>'}
        </div>
      `;
    } else if (lesson) {
      const total = (lesson.sentences || []).length;
      const done = (lesson.sentences || []).filter(s => s.done).length;
      const pct = total ? Math.round((done / total) * 100) : 0;
      const curSent = lesson.sentences[currentSentenceIdx] || { start: 0, text: '' };

      const rightPanel = dictMode === 'listening' ? `
        <div class="panel" style="margin-bottom:0">
          <div class="panel-head">
            <h3 style="font-size:19px">🎧 Mode 1 — Video Listening</h3>
            <button type="button" class="soft" data-dmode="transcript" style="padding:5px 11px;font-size:12px">📜 Sang Mode 2 (Transcript)</button>
          </div>
          <p class="small">Nghe trực tiếp video bên trái (không cần transcript). Ghi chú những gì bạn nghe được, hoặc bấm nút bên dưới để lưu nhanh từ/câu kèm timestamp hiện tại.</p>
          <div class="field" style="margin-top:8px">
            <label>✍️ Ghi chú nghe hiểu / Chép chính tả tự do (tự động lưu)</label>
            <textarea id="dictFreeNotes" rows="9" placeholder="Gõ những câu hoặc ý chính bạn nghe được từ video...">${esc(lesson.listeningNotes || '')}</textarea>
          </div>
          <div class="row" style="margin-top:10px">
            <button type="button" id="dcQuickVocab">＋ Lưu từ vựng (kèm timestamp)</button>
            <button type="button" class="soft" id="dcQuickSent">💬 Lưu câu mẫu</button>
          </div>
        </div>
      ` : `
        <div class="panel" style="margin-bottom:0">
          <div class="panel-head" style="margin-bottom:6px">
            <h3 style="font-size:19px">📜 Mode 2 — Transcript (${total} câu)</h3>
            <div class="row">
              <button type="button" class="secondary" id="dcEditTr" style="padding:4px 10px;font-size:12px">✎ Thêm / Sửa transcript</button>
              <button type="button" class="secondary" data-dmode="listening" style="padding:4px 10px;font-size:12px">🎧 Mode 1</button>
            </div>
          </div>
          ${total ? `
            <p class="small" style="margin-top:0">Bôi đen bất kỳ từ/cụm từ nào để lưu vào Vocabulary Notes. Nhấn timestamp để nhảy video tới câu đó.</p>
            <div class="dict-transcript ${maskTranscript ? 'masked' : ''}" id="dictTranscriptBox">
              ${lesson.sentences.map((s, i) => `
                <div class="dict-sent ${i === currentSentenceIdx ? 'active' : ''} ${s.done ? 'done' : ''}" data-sidx="${i}">
                  <button type="button" class="dict-sent-ts" data-djump="${i}" title="Nhảy đến ${fmtTime(s.start)}">${fmtTime(s.start)}</button>
                  <div class="dict-sent-text">${esc(s.text)}</div>
                  <div class="dict-sent-actions">
                    ${s.start === 0 ? `<button type="button" class="icon" data-dstamp="${i}" title="Gán thời điểm video hiện tại">⏱</button>` : ''}
                    <button type="button" class="habit-check ${s.done ? 'on' : ''}" data-dsent-done="${i}" title="Đánh dấu hoàn thành">✓</button>
                  </div>
                </div>
              `).join('')}
            </div>
          ` : `
            <div class="notice">
              Video này chưa có transcript. Bạn vẫn có thể nghe video bình thường bên trái! Để dùng chế độ chép chính tả theo câu, hãy thử tải phụ đề tự động, tải file <b>.SRT/.VTT</b>, hoặc dán transcript thủ công bên dưới:
              <div class="row" style="margin-top:8px">
                <button type="button" class="soft" id="dcAutoSubInLesson">🔎 Thử lấy phụ đề tự động</button>
                <label class="secondary" style="padding:6px 12px;border:1px solid var(--swm-border);border-radius:999px;cursor:pointer;font-size:12.5px;font-weight:700">📂 Tải .SRT / .VTT<input id="dcSubFileInline" type="file" accept=".srt,.vtt,.txt" hidden></label>
              </div>
              <div id="dcInlineSubMsg" class="status"></div>
              <textarea id="dcInlineTr" rows="5" style="margin-top:8px" placeholder="Dán transcript (YouTube 0:00, SRT, VTT hoặc văn bản thường)..."></textarea>
              <div class="formactions"><button type="button" id="dcSaveInlineTr">💾 Lưu transcript cho bài này</button></div>
            </div>
          `}
        </div>
      `;

      body = `
        <div class="panel" style="padding:14px 18px">
          <div class="panel-head" style="margin-bottom:8px">
            <div>
              <h3 style="font-size:20px;margin:0">${esc(lesson.title)}</h3>
              <div class="small">📅 ${esc(lesson.date)} · <a href="${esc(lesson.youtubeUrl)}" target="_blank" rel="noopener noreferrer">↗ Mở trên YouTube</a></div>
            </div>
            <div class="row">
              <div class="seg" style="width:auto">
                <button type="button" class="${dictMode === 'listening' ? 'on' : ''}" data-dmode="listening" style="min-width:0;padding:5px 11px;font-size:12px">🎧 Mode 1: Nghe</button>
                <button type="button" class="${dictMode === 'transcript' ? 'on' : ''}" data-dmode="transcript" style="min-width:0;padding:5px 11px;font-size:12px">📜 Mode 2: Transcript</button>
              </div>
              <span id="dictStatusPill" class="pill ${lesson.status === 'completed' ? 'sentence' : lesson.status === 'in_progress' ? 'pending' : ''}">${STATUS_LABEL[lesson.status] || lesson.status}</span>
              <button type="button" class="secondary" id="dictVocabPill" data-dwords="${esc(lesson.id)}" style="padding:5px 11px;font-size:12px">📚 ${(lesson.savedWordIds || []).length} từ</button>
              ${total ? `<button type="button" class="secondary" id="dictMaskBtn" style="padding:5px 11px;font-size:12px">${maskTranscript ? '👁 Hiện (H)' : '🙈 Ẩn (H)'}</button>` : ''}
              <button type="button" class="secondary" id="dictHelpBtn" style="padding:5px 11px;font-size:12px">⌨️ Phím tắt</button>
            </div>
          </div>
          <div class="row" style="justify-content:space-between;font-size:12px;margin-bottom:4px">
            <span>Tiến độ Dictation</span>
            <b id="dictProgTxt">${total ? `${done}/${total} câu (${pct}%)` : 'Chế độ nghe tự do (chưa có transcript)'}</b>
          </div>
          <div class="swm-prog"><i id="dictProgBar" style="width:${pct}%"></i></div>
          <div id="dictHelpBox" class="${showShortcutsHelp ? '' : 'hidden'}" style="margin-top:12px;padding-top:10px;border-top:1px dashed var(--swm-border)">
            <div class="row" style="justify-content:space-between">
              <b class="small">⌨️ Phím tắt điều khiển nhanh (tự tắt khi đang gõ)</b>
              <label class="chk" style="margin:0;font-size:12.5px"><input type="checkbox" id="dictKbdToggle" ${shortcutsEnabled ? 'checked' : ''}> Bật phím tắt</label>
            </div>
            <div class="dict-kbd-grid">
              <div class="dict-kbd-item"><span>Play / Pause</span><kbd>Space</kbd></div>
              <div class="dict-kbd-item"><span>Tua lại 5s</span><kbd>←</kbd></div>
              <div class="dict-kbd-item"><span>Tua tới 5s</span><kbd>→</kbd></div>
              <div class="dict-kbd-item"><span>Tua lại 10s</span><kbd>Shift + ←</kbd></div>
              <div class="dict-kbd-item"><span>Tua tới 10s</span><kbd>Shift + →</kbd></div>
              <div class="dict-kbd-item"><span>Tăng tốc độ</span><kbd>↑</kbd></div>
              <div class="dict-kbd-item"><span>Giảm tốc độ</span><kbd>↓</kbd></div>
              <div class="dict-kbd-item"><span>Nghe lại câu hiện tại</span><kbd>R</kbd></div>
              <div class="dict-kbd-item"><span>Câu tiếp theo</span><kbd>N</kbd></div>
              <div class="dict-kbd-item"><span>Câu trước</span><kbd>P</kbd></div>
              <div class="dict-kbd-item"><span>Ẩn / hiện transcript</span><kbd>H</kbd></div>
            </div>
          </div>
        </div>

        <div class="dict-layout">
          <div class="panel dict-left" style="margin-bottom:0">
            <div class="dict-video-wrap"><div id="dictYtMount"></div></div>
            <div id="dictEmbedErr" class="notice hidden" style="margin-bottom:10px"></div>
            <div class="dict-controls">
              <button type="button" id="dcPlay">⏯ Play/Pause</button>
              <button type="button" class="secondary" data-dseek="-10">-10s</button>
              <button type="button" class="secondary" data-dseek="-5">-5s</button>
              <button type="button" class="secondary" data-dseek="5">+5s</button>
              <button type="button" class="secondary" data-dseek="10">+10s</button>
              <span class="dict-time" id="dictTimeDisp">00:00 / 00:00</span>
            </div>
            <div class="row" style="justify-content:space-between;margin-bottom:10px">
              <div class="dict-speeds">
                ${SPEEDS.map(sp => `<button type="button" data-dspeed="${sp}" class="${sp === currentSpeed ? 'on' : ''}">${sp}x</button>`).join('')}
              </div>
              <div class="row" style="gap:6px">
                <button type="button" class="icon" id="dcMute" title="Tắt/bật tiếng">${isMuted ? '🔇' : '🔊'}</button>
                <input type="range" id="dcVol" min="0" max="100" value="${currentVolume}" style="width:76px;padding:0;border:0" aria-label="Âm lượng">
                ${total ? `<button type="button" class="soft" id="dcPrev" title="Câu trước (P)">‹ P</button><button type="button" class="soft" id="dcReplay" title="Nghe lại câu (R)">↻ R</button><button type="button" class="soft" id="dcNext" title="Câu tiếp (N)">N ›</button>` : ''}
              </div>
            </div>
            ${total ? `
              <div class="quickbox">
                <div class="row" style="justify-content:space-between;margin-bottom:6px">
                  <b class="small">✍️ Chép chính tả · <span id="dictCurSentLbl">Câu ${currentSentenceIdx + 1}/${total} (${fmtTime(curSent.start)})</span></b>
                </div>
                <textarea id="dictTypeIn" rows="2" placeholder="Nghe và gõ lại câu bạn nghe được tại đây..."></textarea>
                <div class="row" style="margin-top:8px">
                  <button type="button" class="soft" id="dcCheck">✓ Kiểm tra chính tả</button>
                  <button type="button" id="dcMarkNext">✅ Hoàn thành & Câu tiếp →</button>
                </div>
                <div id="dictCheckOut"></div>
              </div>
            ` : ''}
          </div>
          ${rightPanel}
        </div>
      `;
    }

    el.innerHTML = `
      <div class="panel">
        <div class="panel-head">
          <h3>🎧 YouTube Listening & Dictation</h3>
          <div class="seg" style="max-width:580px">
            <button type="button" class="${dictTab === 'studio' ? 'on' : ''}" data-dtab="studio">🎧 Luyện nghe</button>
            <button type="button" class="${dictTab === 'new' ? 'on' : ''}" data-dtab="new">➕ Mở video mới</button>
            <button type="button" class="${dictTab === 'history' ? 'on' : ''}" data-dtab="history">📚 Lịch sử (${stats.totalLessons})</button>
            <button type="button" data-dtab="reading-dict">📖 Reading Audio Dictation</button>
          </div>
        </div>
      </div>
      ${body}
    `;

    if (dictTab === 'studio' && lesson) {
      mountedVideoId = '';
      mountPlayer(lesson);
    }
  }

  // ===== Events =====
  document.addEventListener('mouseup', () => { if (view === 'dictation') setTimeout(showSelectionMenu, 10); });
  document.addEventListener('touchend', () => { if (view === 'dictation') setTimeout(showSelectionMenu, 60); });

  document.addEventListener('input', e => {
    if (e.target.id === 'dictFreeNotes' && activeLessonId) {
      updateLesson(activeLessonId, l => { l.listeningNotes = e.target.value; }, false);
    }
    if (e.target.id === 'dcVol') {
      currentVolume = Number(e.target.value);
      isMuted = currentVolume === 0;
      try { if (ytPlayer && ytPlayer.setVolume) { ytPlayer.unMute(); ytPlayer.setVolume(currentVolume); } } catch (_) {}
      const mb = document.getElementById('dcMute');
      if (mb) mb.textContent = isMuted ? '🔇' : '🔊';
    }
  });

  document.addEventListener('change', async e => {
    if (e.target.id === 'dictKbdToggle') {
      shortcutsEnabled = e.target.checked;
      localStorage.setItem('swmDictShortcuts', shortcutsEnabled ? '1' : '0');
      SWM.toast(shortcutsEnabled ? 'Đã bật phím tắt Dictation ⌨️' : 'Đã tắt phím tắt Dictation');
    }
    if (e.target.id === 'dnSubFile' || e.target.id === 'dcSubFileInline') {
      const f = e.target.files[0];
      if (!f) return;
      const txt = await f.text();
      if (e.target.id === 'dnSubFile') {
        document.getElementById('dnTranscript').value = txt;
        SWM.toast(`Đã nạp file phụ đề ${f.name} ♡`, 'ok');
      } else {
        const sents = parseTranscript(txt);
        if (!sents.length) return SWM.toast('Không đọc được câu nào từ file phụ đề.', 'err');
        updateLesson(activeLessonId, l => { l.sentences = sents; }, true);
        dictMode = 'transcript';
        SWM.toast(`Đã nạp ${sents.length} câu từ ${f.name} ♡`, 'ok');
        renderDictation();
      }
      e.target.value = '';
    }
  });

  document.addEventListener('click', async e => {
    const selBtn = e.target.closest('[data-dsel]');
    if (selBtn) { openSaveVocabModal(selBtn.dataset.dsel); return; }
    if (!e.target.closest('#dictSelMenu') && !e.target.closest('.dict-sent-text')) selMenu.classList.add('hidden');

    const tabBtn = e.target.closest('[data-dtab]');
    if (tabBtn) {
      if (tabBtn.dataset.dtab === 'reading-dict') {
        if (window.SWM_IELTS_PRACTICE) window.SWM_IELTS_PRACTICE.openMode('dictation');
        else if (window.SWM_READING) window.SWM_READING.openPassageForDictation();
        return;
      }
      dictTab = tabBtn.dataset.dtab; renderDictation(); return;
    }

    const modeBtn = e.target.closest('[data-dmode]');
    if (modeBtn) { dictMode = modeBtn.dataset.dmode; renderDictation(); return; }

    if (e.target.id === 'dnFetchSub') {
      const vid = extractVideoId(document.getElementById('dnUrl')?.value);
      if (!vid) return status('dnFetchMsg', 'URL YouTube chưa hợp lệ.', 'err');
      status('dnFetchMsg', 'Đang kiểm tra phụ đề YouTube…');
      const res = await tryFetchYouTubeTranscript(vid, document.getElementById('dnLang')?.value || 'en');
      if (res.ok) {
        document.getElementById('dnTranscript').value = res.transcript;
        status('dnFetchMsg', 'Đã tải phụ đề thành công ✓', 'ok');
      } else {
        status('dnFetchMsg', 'Không thể lấy tự động do giới hạn CORS của YouTube trên trình duyệt tĩnh. Bạn vẫn có thể bấm “▶ Mở trình phát” để nghe ngay (Mode 1), hoặc tải file .SRT/.VTT / dán transcript thủ công.', 'err');
      }
      return;
    }

    if (e.target.id === 'dcAutoSubInLesson') {
      const l = getLesson(activeLessonId);
      if (!l) return;
      status('dcInlineSubMsg', 'Đang kiểm tra phụ đề YouTube…');
      const res = await tryFetchYouTubeTranscript(l.videoId, l.lang || 'en');
      if (res.ok) {
        const sents = parseTranscript(res.transcript);
        updateLesson(l.id, x => { x.sentences = sents; }, true);
        SWM.toast(`Đã tải ${sents.length} câu phụ đề ♡`, 'ok');
        renderDictation();
      } else {
        status('dcInlineSubMsg', 'YouTube chặn CORS trực tiếp trên trình duyệt tĩnh. Hãy tải file .SRT/.VTT hoặc dán bản chép lời vào ô bên dưới.', 'err');
      }
      return;
    }

    if (e.target.id === 'dcSaveInlineTr') {
      const raw = document.getElementById('dcInlineTr')?.value.trim();
      const sents = parseTranscript(raw);
      if (!sents.length) return SWM.toast('Hãy dán nội dung transcript trước.', 'err');
      updateLesson(activeLessonId, l => { l.sentences = sents; }, true);
      SWM.toast(`Đã lưu ${sents.length} câu transcript ♡`, 'ok');
      renderDictation();
      return;
    }

    if (e.target.id === 'dcEditTr') {
      const l = getLesson(activeLessonId);
      if (!l) return;
      const rawExisting = (l.sentences || []).map(s => `${fmtTime(s.start)} ${s.text}`).join('\n');
      dictDlg.innerHTML = `
        <div class="d-head"><h3>✎ Thêm / Chỉnh sửa Transcript</h3><button type="button" class="icon" id="ddX">✕</button></div>
        <p class="small">Dán transcript định dạng YouTube (0:00 ...), SRT, VTT hoặc văn bản thường.</p>
        <textarea id="ddTrIn" rows="9">${esc(rawExisting)}</textarea>
        <div class="formactions"><button type="button" class="secondary" id="ddCancel">Hủy</button><button type="button" id="ddTrSave">Lưu transcript</button></div>
      `;
      dictDlg.showModal();
      document.getElementById('ddX').onclick = document.getElementById('ddCancel').onclick = () => dictDlg.close();
      document.getElementById('ddTrSave').onclick = () => {
        const sents = parseTranscript(document.getElementById('ddTrIn').value);
        updateLesson(activeLessonId, x => { x.sentences = sents; }, true);
        dictDlg.close();
        SWM.toast(`Đã cập nhật ${sents.length} câu transcript ♡`, 'ok');
        renderDictation();
      };
      return;
    }

    if (e.target.id === 'dnCreate') {
      const rawUrl = document.getElementById('dnUrl').value.trim();
      const vid = extractVideoId(rawUrl);
      if (!vid) return SWM.toast('Hãy nhập URL hoặc Video ID YouTube hợp lệ.', 'err');
      const title = document.getElementById('dnTitle').value.trim() || ('YouTube Video · ' + vid);
      const rawT = document.getElementById('dnTranscript').value.trim();
      const lang = document.getElementById('dnLang').value;
      const date = document.getElementById('dnDate').value || SWM.todayKey();
      const startSec = extractStartSeconds(rawUrl);
      const sentences = parseTranscript(rawT);
      const list = SWM.getDictations();
      const lesson = {
        id: 'dict-' + Date.now(),
        title,
        youtubeUrl: `https://www.youtube.com/watch?v=${vid}`,
        videoId: vid,
        lang,
        date,
        status: 'not_started',
        sentences,
        listeningNotes: '',
        lastSentenceIndex: 0,
        lastTime: startSec,
        studySeconds: 0,
        savedWordIds: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      list.unshift(lesson);
      SWM.saveDictations(list);
      activeLessonId = lesson.id;
      currentSentenceIdx = 0;
      dictMode = sentences.length ? 'transcript' : 'listening';
      dictTab = 'studio';
      SWM.toast(sentences.length ? `Đã mở bài Dictation (${sentences.length} câu) ♡` : 'Đã mở video ở Mode 1 (Video Listening) ♡', 'ok');
      renderDictation();
      // Auto-attempt transcript fetch in background if none provided (never blocks playback!)
      if (!sentences.length) {
        tryFetchYouTubeTranscript(vid, lang).then(res => {
          if (res.ok) {
            const autoSents = parseTranscript(res.transcript);
            if (autoSents.length) {
              updateLesson(lesson.id, l => { if (!l.sentences.length) l.sentences = autoSents; }, true);
              SWM.toast(`Đã tự động tìm thấy ${autoSents.length} câu phụ đề — bạn có thể chuyển sang Mode 2!`, 'ok');
              if (view === 'dictation' && activeLessonId === lesson.id) renderDictation();
            }
          }
        });
      }
      return;
    }

    const openBtn = e.target.closest('[data-dopen]');
    if (openBtn) {
      const l = getLesson(openBtn.dataset.dopen);
      if (l) {
        activeLessonId = l.id;
        currentSentenceIdx = l.lastSentenceIndex || 0;
        dictMode = (l.sentences && l.sentences.length) ? 'transcript' : 'listening';
        dictTab = 'studio';
        if (view !== 'dictation') setView('dictation');
        else renderDictation();
      }
      return;
    }

    const wordsBtn = e.target.closest('[data-dwords]');
    if (wordsBtn) { openSavedWordsModal(wordsBtn.dataset.dwords); return; }

    const delBtn = e.target.closest('[data-ddel]');
    if (delBtn) {
      if (!confirm('Xóa bài Dictation này? (Từ vựng đã lưu vào Notes không bị ảnh hưởng.)')) return;
      const next = SWM.getDictations().filter(x => x.id !== delBtn.dataset.ddel);
      SWM.saveDictations(next);
      if (activeLessonId === delBtn.dataset.ddel) activeLessonId = next[0]?.id || '';
      SWM.toast('Đã xóa bài Dictation.');
      renderDictation();
      return;
    }

    if (e.target.id === 'dcPlay') { togglePlay(); return; }
    if (e.target.id === 'dcMute') {
      isMuted = !isMuted;
      try { if (ytPlayer) { if (isMuted) ytPlayer.mute(); else ytPlayer.unMute(); } } catch (_) {}
      e.target.textContent = isMuted ? '🔇' : '🔊';
      return;
    }
    const sk = e.target.closest('[data-dseek]');
    if (sk) { seekBy(Number(sk.dataset.dseek)); return; }
    const sp = e.target.closest('[data-dspeed]');
    if (sp) { setSpeed(Number(sp.dataset.dspeed)); return; }
    if (e.target.id === 'dcPrev') { jumpToSentence(currentSentenceIdx - 1); return; }
    if (e.target.id === 'dcReplay') { jumpToSentence(currentSentenceIdx); return; }
    if (e.target.id === 'dcNext') { jumpToSentence(currentSentenceIdx + 1); return; }
    if (e.target.id === 'dcQuickVocab') { openSaveVocabModal('vocab'); return; }
    if (e.target.id === 'dcQuickSent') { openSaveVocabModal('sentence'); return; }

    if (e.target.id === 'dictMaskBtn') {
      maskTranscript = !maskTranscript;
      document.getElementById('dictTranscriptBox')?.classList.toggle('masked', maskTranscript);
      e.target.textContent = maskTranscript ? '👁 Hiện (H)' : '🙈 Ẩn (H)';
      return;
    }
    if (e.target.id === 'dictHelpBtn') {
      showShortcutsHelp = !showShortcutsHelp;
      document.getElementById('dictHelpBox')?.classList.toggle('hidden', !showShortcutsHelp);
      return;
    }
    if (e.target.id === 'dcCheck') { checkDictationInput(); return; }
    if (e.target.id === 'dcMarkNext') {
      const lesson = getLesson(activeLessonId);
      if (!lesson) return;
      updateLesson(activeLessonId, l => { if (l.sentences[currentSentenceIdx]) l.sentences[currentSentenceIdx].done = true; }, true);
      const row = document.querySelector(`.dict-sent[data-sidx="${currentSentenceIdx}"]`);
      if (row) { row.classList.add('done'); row.querySelector('.habit-check')?.classList.add('on'); }
      const inp = document.getElementById('dictTypeIn'), out = document.getElementById('dictCheckOut');
      if (inp) inp.value = ''; if (out) out.innerHTML = '';
      updateHeaderBadges();
      if (currentSentenceIdx + 1 < lesson.sentences.length) jumpToSentence(currentSentenceIdx + 1);
      else SWM.toast('🎉 Hoàn thành toàn bộ bài Dictation ♡', 'ok');
      return;
    }
    const jmp = e.target.closest('[data-djump]');
    if (jmp) { jumpToSentence(Number(jmp.dataset.djump)); return; }
    const stmp = e.target.closest('[data-dstamp]');
    if (stmp) {
      const idx = Number(stmp.dataset.dstamp);
      const t = currentVideoSec();
      updateLesson(activeLessonId, l => { if (l.sentences[idx]) l.sentences[idx].start = t; }, true);
      SWM.toast(`Đã gán timestamp ${fmtTime(t)} cho câu ${idx + 1}`, 'ok');
      renderDictation();
      return;
    }
    const sd = e.target.closest('[data-dsent-done]');
    if (sd) {
      const idx = Number(sd.dataset.dsentDone);
      const l = updateLesson(activeLessonId, x => { if (x.sentences[idx]) x.sentences[idx].done = !x.sentences[idx].done; }, true);
      if (l) {
        const isDone = !!l.sentences[idx]?.done;
        sd.classList.toggle('on', isDone);
        sd.closest('.dict-sent')?.classList.toggle('done', isDone);
        updateHeaderBadges();
      }
      return;
    }
    const sentTxt = e.target.closest('.dict-sent-text');
    if (sentTxt && maskTranscript) sentTxt.closest('.dict-sent')?.classList.toggle('peek');
  });

  // ===== Keyboard Shortcuts =====
  document.addEventListener('keydown', e => {
    if (view !== 'dictation' || dictTab !== 'studio' || !shortcutsEnabled) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const tag = e.target && e.target.tagName;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag) || (e.target && e.target.isContentEditable)) return;
    if (document.querySelector('dialog[open]')) return;

    const k = e.key;
    if (k === ' ') { e.preventDefault(); togglePlay(); }
    else if (k === 'ArrowLeft') { e.preventDefault(); seekBy(e.shiftKey ? -10 : -5); }
    else if (k === 'ArrowRight') { e.preventDefault(); seekBy(e.shiftKey ? 10 : 5); }
    else if (k === 'ArrowUp') { e.preventDefault(); stepSpeed(1); }
    else if (k === 'ArrowDown') { e.preventDefault(); stepSpeed(-1); }
    else if (k === 'r' || k === 'R') { e.preventDefault(); jumpToSentence(currentSentenceIdx); }
    else if (k === 'n' || k === 'N') { e.preventDefault(); jumpToSentence(currentSentenceIdx + 1); }
    else if (k === 'p' || k === 'P') { e.preventDefault(); jumpToSentence(currentSentenceIdx - 1); }
    else if (k === 'h' || k === 'H') { e.preventDefault(); document.getElementById('dictMaskBtn')?.click(); }
  });

  SWM.registerView('dictation', renderDictation);
  window.SWMDictation = {
    openLesson: id => {
      activeLessonId = id;
      const l = getLesson(id);
      currentSentenceIdx = l ? (l.lastSentenceIndex || 0) : 0;
      dictMode = (l && l.sentences && l.sentences.length) ? 'transcript' : 'listening';
      dictTab = 'studio';
      setView('dictation');
    },
    openNew: () => { dictTab = 'new'; setView('dictation'); }
  };
})();
