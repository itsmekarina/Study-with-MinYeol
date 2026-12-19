/* ===== StudywithMinYeol sm-v32: Mobile-Reliable Shared TTS Engine (iOS Safari, iPhone PWA, Android & Desktop) =====
 * Fixes for iOS Safari / iPhone PWA / Android Chrome:
 *   1. Synchronous speechSynthesis.speak() directly inside user tap call stack (never deferred behind await/setTimeout).
 *   2. Conditional speechSynthesis.cancel() ONLY when speaking/pending (prevents iOS first-tap utterance drop!).
 *   3. Strong module-level reference `currentUtterance` (prevents iOS/Android GC mid-utterance cutoffs).
 *   4. Automatic fallback to OS default voice if a preferred/online voice errors or getVoices() is initially empty.
 *   5. Strips IPA /.../ and Vietnamese explanations from English pronunciation so English never reads Vietnamese.
 *   6. Full Play, Pause, Resume, Stop + active button playback indicator (.swm-speaking) + anti-overlap deduplication.
 * 100% Free browser/OS Web Speech API (zero paid APIs, zero billing, works offline).
 */
(() => {
  const DEFAULT_TTS_PREFS = {
    accent: 'en-US',
    gender: 'auto',
    style: 'news',
    voiceUS: '',
    voiceGB: '',
    rate: 0.95,
    pitch: 1.0,
    pause: 'normal',
    customRules: []
  };

  const PAUSE_MS = {
    short:  { sentence: 200, paragraph: 450 },
    normal: { sentence: 360, paragraph: 760 },
    long:   { sentence: 560, paragraph: 1150 }
  };

  const MALE_VOICE_RE = /\b(daniel|alex|arthur|oliver|ryan|guy|christopher|steffan|david|mark|george|james|thomas|eric|andrew|brian|roger|male)\b/i;
  const FEMALE_VOICE_RE = /\b(samantha|ava|allison|serena|martha|kate|zoe|nicky|aria|jenny|libby|sonia|maisie|michelle|ana|zira|hazel|susan|karen|moira|tessa|victoria|female)\b/i;
  const VI_DIACRITIC_RE = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;

  const BASE_RULES = [
    { id: 'sb-sth',      label: 'sb/sth → somebody or something',   re: /\bsb\s*\/\s*sth\b/gi,      rep: 'somebody or something' },
    { id: 'sth-sb',      label: 'sth/sb → something or somebody',   re: /\bsth\s*\/\s*sb\b/gi,      rep: 'something or somebody' },
    { id: 'sbs',         label: "sb's → somebody's",                re: /\bsb['’]s\b/gi,            rep: "somebody's" },
    { id: 'sths',        label: "sth's → something's",              re: /\bsth['’]s\b/gi,           rep: "something's" },
    { id: 'sb',          label: 'sb → somebody',                    re: /\bsb\b/gi,                 rep: 'somebody' },
    { id: 'sth',         label: 'sth → something',                  re: /\bsth\b/gi,                rep: 'something' },
    { id: 'ones',        label: "one's → one's",                    re: /\bone['’]s\b/gi,           rep: "one's" },
    { id: 'plus-n-ving', label: '+ N/V-ing → noun or verb-ing',     re: /\+\s*N\s*\/\s*V-?ing\b/g,  rep: 'noun or verb-ing' },
    { id: 'plus-ving-n', label: '+ V-ing/N → verb-ing or noun',     re: /\+\s*V-?ing\s*\/\s*N\b/g,  rep: 'verb-ing or noun' },
    { id: 'plus-n',      label: '+ N → noun',                       re: /\+\s*N\b(?!\w)/g,          rep: 'noun' },
    { id: 'plus-ving',   label: '+ V-ing → verb-ing',               re: /\+\s*V-?ing\b/g,           rep: 'verb-ing' },
    { id: 'plus-tov',    label: '+ to V → to verb',                 re: /\+\s*to\s+V\b(?!\w)/g,     rep: 'to verb' },
    { id: 'to-v',        label: 'to V → to verb',                   re: /\bto\s+V\b(?!\w)/g,        rep: 'to verb' },
    { id: 'plus-v',      label: '+ V → verb',                       re: /\+\s*V\b(?!\w)/g,          rep: 'verb' },
    { id: 'plus-adj',    label: '+ adj → adjective',                re: /\+\s*adj\.?\b/gi,          rep: 'adjective' },
    { id: 'plus-adv',    label: '+ adv → adverb',                   re: /\+\s*adv\.?\b/gi,          rep: 'adverb' },
    { id: 'plus-clause', label: '+ clause → clause',                re: /\+\s*clause\b/gi,          rep: 'clause' },
    { id: 'n-ving',      label: 'N/V-ing → noun or verb-ing',       re: /\bN\s*\/\s*V-?ing\b/g,     rep: 'noun or verb-ing' },
    { id: 'ving',        label: 'V-ing → verb-ing',                 re: /\bV-?ing\b/g,              rep: 'verb-ing' },
    { id: 'subj-be',     label: 'S + be + → be',                    re: /\bS\s*\+\s*be\s*\+/g,      rep: 'be' },
    { id: 'eg',          label: 'e.g. → for example',               re: /\be\.g\.,?/gi,             rep: 'for example,' },
    { id: 'ie',          label: 'i.e. → that is',                   re: /\bi\.e\.,?/gi,             rep: 'that is,' },
    { id: 'etc',         label: 'etc. → and so on',                 re: /\betc\.?(?=\s|$|[.,;!?])/gi, rep: 'and so on' },
    { id: 'vs',          label: 'vs. → versus',                     re: /\bvs\.?(?=\s|$)/gi,        rep: 'versus' }
  ];

  const IPA_SEGMENT_RE = /\/[^/\n]{1,60}[əɪʃθðŋˈˌːɑɔʊæɛʌɜʒʤʧ][^/\n]{0,60}\//g;

  let cachedVoices = [];
  let activeQueueId = 0;
  let activePauseTimer = null;
  let resumeWatchdog = null;
  let currentUtterance = null; // Strong ref prevents iOS/Android GC mid-utterance!
  let activeBtnEl = null;
  let isCurrentlyPlaying = false;
  let isCurrentlyPaused = false;
  let lastTapAt = 0;
  let lastTapText = '';

  function clearWatchdog() {
    if (resumeWatchdog) { clearInterval(resumeWatchdog); resumeWatchdog = null; }
  }
  function startWatchdog() {
    clearWatchdog();
    // Prevents Chrome/iOS Safari silent pause stall on longer utterances
    resumeWatchdog = setInterval(() => {
      if (!isCurrentlyPlaying || isCurrentlyPaused) return;
      try {
        if (window.speechSynthesis && window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
      } catch (_) {}
    }, 5000);
  }

  function isSupported() {
    return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
  }

  function getPrefs() {
    const p = (window.SWM && SWM.getPrefs) ? SWM.getPrefs() : {};
    return Object.assign({}, DEFAULT_TTS_PREFS, p.tts || {});
  }

  function savePrefs(patch) {
    const p = (window.SWM && SWM.getPrefs) ? SWM.getPrefs() : {};
    const nextTts = Object.assign({}, DEFAULT_TTS_PREFS, p.tts || {}, patch);
    if (window.SWM && typeof SWM.setPrefs === 'function') {
      SWM.setPrefs({ tts: nextTts });
    } else {
      try {
        const cur = JSON.parse(localStorage.getItem('swmPrefsV1') || '{}');
        cur.tts = nextTts;
        localStorage.setItem('swmPrefsV1', JSON.stringify(cur));
      } catch (_) {}
    }
    document.dispatchEvent(new CustomEvent('swm:tts-changed', { detail: nextTts }));
  }

  function refreshVoices() {
    if (!isSupported()) return [];
    try {
      const v = window.speechSynthesis.getVoices() || [];
      if (v.length) cachedVoices = v;
    } catch (_) {}
    return cachedVoices;
  }

  if (isSupported()) {
    refreshVoices();
    try { window.speechSynthesis.addEventListener('voiceschanged', refreshVoices); }
    catch (_) { window.speechSynthesis.onvoiceschanged = refreshVoices; }
    let tries = 0;
    const iv = setInterval(() => {
      tries++;
      if (refreshVoices().length || tries >= 15) clearInterval(iv);
    }, 300);
  }

  function detectGender(v) {
    const n = v && v.name ? v.name : '';
    if (MALE_VOICE_RE.test(n)) return 'male';
    if (FEMALE_VOICE_RE.test(n)) return 'female';
    return 'unknown';
  }

  function scoreVoice(v, targetAccent, preferredGender = 'auto') {
    const name = (v.name || '').toLowerCase();
    const lang = (v.lang || '').replace('_', '-').toLowerCase();
    const target = (targetAccent || 'en-US').toLowerCase();
    let score = 0;

    if (lang === target) score += 60;
    else if (lang.startsWith(target.slice(0, 2))) score += 20;
    else return -1000;

    if (/(natural|neural|premium|enhanced|online)/i.test(v.name)) score += 120;
    if (/microsoft\s+(aria|jenny|guy|libby|sonia|ryan|christopher|steffan|maisie|andrew|brian|ava|emma|hoaimy|namminh|xiaoxiao|yunxi|xiaoyi|yunyang)/i.test(v.name)) score += 110;
    if (/\b(siri|ava|allison|samantha|alex|daniel|serena|martha|oliver|kate|arthur|zoe|linh|ting-?ting|meijia|sinji)\b/i.test(v.name)) score += 92;
    if (/google\s+(us|uk)\s+english|google\s+tiếng\s+việt|google\s+普通话/i.test(v.name)) score += 95;
    if (v.localService) score += 12; // Prefer reliable local voices on iOS/Android

    if (preferredGender === 'male' || preferredGender === 'female') {
      const g = detectGender(v);
      if (g === preferredGender) score += 75;
      else if (g !== 'unknown') score -= 45;
    }

    if (/(compact|espeak|fred|bells|boing|bubbles|cellos|whisper|trinoids|zarvox|bad news|good news|albert|jester|organ|superstar|wobble)/i.test(name)) {
      score -= 160;
    }
    return score;
  }

  function getVoicesForAccent(accent, gender = 'auto') {
    const all = refreshVoices();
    const target = (accent || 'en-US').toLowerCase();
    const exact = all.filter(v => (v.lang || '').replace('_', '-').toLowerCase() === target);
    const list = exact.length ? exact : all.filter(v => (v.lang || '').toLowerCase().startsWith(target.slice(0, 2)));
    return list.slice().sort((a, b) => scoreVoice(b, accent, gender) - scoreVoice(a, accent, gender));
  }

  function pickVoice(langCode, accentOverride, genderOverride) {
    const all = refreshVoices();
    if (!all.length) return null;
    const prefs = getPrefs();

    if (!langCode || langCode === 'en' || langCode.startsWith('en')) {
      const acc = accentOverride || (langCode && langCode.includes('-') ? langCode : prefs.accent) || 'en-US';
      const gen = genderOverride || prefs.gender || 'auto';
      const savedName = acc === 'en-GB' ? prefs.voiceGB : prefs.voiceUS;
      if (savedName && !genderOverride) {
        const found = all.find(v => v.voiceURI === savedName || v.name === savedName);
        if (found) return found;
      }
      const ranked = getVoicesForAccent(acc, gen);
      return ranked[0] || all.find(v => (v.lang || '').toLowerCase().startsWith('en')) || null;
    }

    const target = (typeof TTS !== 'undefined' && TTS[langCode]) ? TTS[langCode] : langCode;
    const exact = all.filter(v => (v.lang || '').replace('_', '-').toLowerCase() === target.toLowerCase());
    if (exact.length) return exact.sort((a, b) => scoreVoice(b, target) - scoreVoice(a, target))[0];
    return all.find(v => (v.lang || '').toLowerCase().startsWith(langCode.slice(0, 2).toLowerCase())) || null;
  }

  // Strip Vietnamese glosses/explanations when speaking English so English TTS NEVER reads Vietnamese!
  function stripVietnameseFromEnglish(rawText) {
    const lines = String(rawText || '').replace(/\r\n/g, '\n').split('\n');
    const kept = [];
    for (let line of lines) {
      line = line.replace(/^[-•*▪●◦]\s*/, '').trim();
      if (!line) continue;
      // Remove parenthetical Vietnamese notes e.g. "sustainable (bền vững)"
      line = line.replace(/\([^)]*[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ][^)]*\)/gi, ' ');
      // If a separator (—, –, ->, =>, →) precedes a Vietnamese translation, keep only the English left half
      const splitIdx = line.search(/\s+(?:—|–|=>|→|->)\s+/);
      if (splitIdx > 0) {
        const left = line.slice(0, splitIdx).trim();
        const right = line.slice(splitIdx).trim();
        if (VI_DIACRITIC_RE.test(right) && !VI_DIACRITIC_RE.test(left)) {
          line = left;
        }
      }
      if (!VI_DIACRITIC_RE.test(line) && /[A-Za-z]/.test(line)) {
        kept.push(line);
      }
    }
    return kept.join(' ').trim();
  }

  function normalizeForSpeech(rawText, mode = 'auto') {
    const src = String(rawText || '').replace(IPA_SEGMENT_RE, ' ').trim();
    if (!src) return '';
    let text = stripVietnameseFromEnglish(src);
    if (!text) {
      // Never read pure-Vietnamese explanations/meanings with an English voice!
      if (VI_DIACRITIC_RE.test(src)) return '';
      text = src;
    }
    if (!text) return '';

    text = text.replace(IPA_SEGMENT_RE, ' ');
    for (const rule of BASE_RULES) {
      text = text.replace(rule.re, rule.rep);
    }

    const prefs = getPrefs();
    if (Array.isArray(prefs.customRules)) {
      for (const cr of prefs.customRules) {
        if (!cr || !cr.find) continue;
        try {
          const escaped = String(cr.find).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          text = text.replace(new RegExp(`\\b${escaped}\\b`, 'gi'), String(cr.replace || ''));
        } catch (_) {}
      }
    }

    text = text.replace(/([A-Za-z])\s*\/\s*([A-Za-z])/g, '$1 or $2');
    text = text.replace(/\s*\+\s*/g, ' ');
    text = text.replace(/[•▪●◦→⇒]+/g, ', ').replace(/\s+/g, ' ').replace(/\s+([.,!?;:])/g, '$1').trim();

    const effectiveMode = detectMode(text, mode);
    if ((effectiveMode === 'phrase' || effectiveMode === 'sentence') && text && !/[.!?。！？]$/.test(text)) {
      text += '.';
    }
    return text;
  }

  function detectMode(text, mode) {
    if (mode && mode !== 'auto') return mode;
    const words = String(text || '').trim().split(/\s+/).filter(Boolean);
    if (words.length <= 1) return 'word';
    if (words.length <= 5 && !/[.!?]/.test(text)) return 'phrase';
    return 'sentence';
  }

  function splitLongChunk(text, maxLen = 190) {
    const t = String(text || '').trim();
    if (t.length <= maxLen) return t ? [t] : [];
    const out = [];
    let rest = t;
    while (rest.length > maxLen) {
      let cut = -1;
      const slice = rest.slice(0, maxLen);
      for (const sep of ['; ', ', ', ' — ', ' - ', ': ', ' ']) {
        const i = slice.lastIndexOf(sep);
        if (i >= Math.floor(maxLen * 0.45)) { cut = i + sep.length; break; }
      }
      if (cut < 0) cut = maxLen;
      out.push(rest.slice(0, cut).trim());
      rest = rest.slice(cut).trim();
    }
    if (rest) out.push(rest);
    return out;
  }

  function splitIntoSentences(text) {
    const clean = String(text || '').replace(/\s+/g, ' ').trim();
    if (!clean) return [];
    const raw = clean.match(/[^.!?]+(?:[.!?]+["”’)]*|$)/g) || [clean];
    const merged = [];
    for (const part of raw) {
      const t = part.trim();
      if (!t) continue;
      if (merged.length && /\b(Mr|Mrs|Ms|Dr|Prof|St|vs|etc|e\.g|i\.e|Fig|No)\.$/i.test(merged[merged.length - 1])) {
        merged[merged.length - 1] += ' ' + t;
      } else {
        merged.push(t);
      }
    }
    const chunked = [];
    merged.forEach(s => splitLongChunk(s, 190).forEach(c => chunked.push(c)));
    return chunked;
  }

  function setActiveIndicator(btn) {
    if (activeBtnEl && activeBtnEl !== btn) activeBtnEl.classList.remove('swm-speaking');
    activeBtnEl = btn || null;
    if (activeBtnEl) activeBtnEl.classList.add('swm-speaking');
  }

  function clearActiveIndicator() {
    if (activeBtnEl) { activeBtnEl.classList.remove('swm-speaking'); activeBtnEl = null; }
    hideFloatingStopBar();
  }

  let floatingStopBar = null;
  function ensureFloatingStopBar() {
    if (floatingStopBar || !document.body) return floatingStopBar;
    const bar = document.createElement('div');
    bar.id = 'swmTtsStopBar';
    bar.className = 'swm-tts-stop-bar hidden';
    bar.innerHTML = `<span class="swm-tts-stop-lbl">🔊 Đang đọc…</span><button type="button" class="swm-tts-stop-btn" id="swmTtsStopNowBtn">⏹ Dừng</button>`;
    document.body.appendChild(bar);
    bar.querySelector('#swmTtsStopNowBtn').onclick = () => {
      stop();
      document.querySelectorAll('audio').forEach(a => { try { a.pause(); a.currentTime = 0; } catch (_) {} });
    };
    floatingStopBar = bar;
    return bar;
  }
  function showFloatingStopBar(preview) {
    const bar = ensureFloatingStopBar();
    if (!bar) return;
    const lbl = bar.querySelector('.swm-tts-stop-lbl');
    if (lbl) {
      const clean = String(preview || '').replace(/\s+/g, ' ').trim();
      lbl.textContent = clean ? `🔊 ${clean.slice(0, 34)}${clean.length > 34 ? '…' : ''}` : '🔊 Đang đọc…';
    }
    bar.classList.remove('hidden');
  }
  function hideFloatingStopBar() {
    if (floatingStopBar) floatingStopBar.classList.add('hidden');
  }

  function safeCancelSynthesis() {
    if (!isSupported()) return;
    try {
      // CRITICAL iOS Safari/PWA fix: only cancel when something is actually speaking/pending!
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel();
      }
    } catch (_) {}
  }

  function stop() {
    activeQueueId++;
    if (activePauseTimer) { clearTimeout(activePauseTimer); activePauseTimer = null; }
    clearWatchdog();
    currentUtterance = null;
    isCurrentlyPlaying = false;
    isCurrentlyPaused = false;
    clearActiveIndicator();
    safeCancelSynthesis();
  }

  function pause() {
    if (!isSupported() || !isCurrentlyPlaying) return;
    try {
      window.speechSynthesis.pause();
      isCurrentlyPaused = true;
    } catch (_) {}
  }

  function resume() {
    if (!isSupported() || !isCurrentlyPaused) return;
    try {
      window.speechSynthesis.resume();
      isCurrentlyPaused = false;
    } catch (_) {}
  }

  function speakText(rawText, opts = {}) {
    if (!isSupported()) {
      const msg = 'Trình duyệt trên thiết bị này không hỗ trợ phát âm Web Speech API.';
      if (window.SWM && SWM.toast) SWM.toast(msg, 'err');
      else alert(msg);
      return;
    }
    const lang = opts.lang || 'en';
    const isEn = !lang || lang === 'en' || String(lang).startsWith('en');
    const mode = detectMode(rawText, opts.mode || 'auto');
    const spoken = isEn ? normalizeForSpeech(rawText, mode) : String(rawText || '').trim();
    if (!spoken) return;

    // Prevent rapid duplicate double-tap speech from event bubbling
    const now = Date.now();
    if (!opts.allowRepeat && spoken === lastTapText && (now - lastTapAt) < 180) return;
    lastTapAt = now;
    lastTapText = spoken;

    const prefs = getPrefs();
    const accent = opts.accent || (isEn ? prefs.accent : ((typeof TTS !== 'undefined' && TTS[lang]) || lang));
    const gender = opts.gender || prefs.gender || 'auto';
    const style = opts.style || prefs.style || 'news';
    const voice = pickVoice(lang, isEn ? accent : null, isEn ? gender : null);
    const baseRate = Number(opts.rate || prefs.rate || 0.95);
    const volume = opts.volume != null ? Math.max(0, Math.min(1, Number(opts.volume))) : 1.0;
    const pauseCfg = PAUSE_MS[opts.pause || prefs.pause || 'normal'] || PAUSE_MS.normal;

    let rate = baseRate;
    let pitch = 1.0;
    if (mode === 'word') rate = Math.max(0.65, Math.min(1.25, baseRate - 0.08));
    else if (mode === 'phrase') rate = Math.max(0.70, Math.min(1.25, baseRate - 0.04));
    else if (style === 'news') { rate = Math.max(0.75, Math.min(1.35, baseRate)); pitch = 0.99; }
    else if (style === 'calm') { rate = Math.max(0.70, Math.min(1.20, baseRate - 0.05)); pitch = 0.98; }

    stop();
    const qId = activeQueueId;
    isCurrentlyPlaying = true;
    isCurrentlyPaused = false;
    if (opts.triggerEl) setActiveIndicator(opts.triggerEl);

    const sentences = splitIntoSentences(spoken);
    let idx = 0;

    const playNext = (fallbackDefaultVoice = false) => {
      if (qId !== activeQueueId || idx >= sentences.length) {
        if (qId === activeQueueId) {
          isCurrentlyPlaying = false;
          isCurrentlyPaused = false;
          currentUtterance = null;
          clearActiveIndicator();
          if (typeof opts.onEnd === 'function') opts.onEnd();
        }
        return;
      }
      const sent = sentences[idx];
      const u = new SpeechSynthesisUtterance(sent);
      currentUtterance = u; // Hold strong reference for iOS Safari / Android Chrome!

      if (!fallbackDefaultVoice && voice) {
        u.voice = voice;
        u.lang = voice.lang;
      } else {
        u.lang = accent || 'en-US';
      }
      u.rate = (style === 'news' && idx === 0 && sentences.length > 1) ? Math.max(0.75, rate - 0.02) : rate;
      u.pitch = pitch;
      u.volume = volume;

      u.onend = () => {
        if (qId !== activeQueueId) return;
        idx++;
        if (idx >= sentences.length) {
          clearWatchdog();
          isCurrentlyPlaying = false;
          isCurrentlyPaused = false;
          currentUtterance = null;
          clearActiveIndicator();
          if (typeof opts.onEnd === 'function') opts.onEnd();
          return;
        }
        activePauseTimer = setTimeout(() => playNext(fallbackDefaultVoice), pauseCfg.sentence);
      };
      u.onerror = ev => {
        if (qId !== activeQueueId) return;
        const errCode = (ev && ev.error) ? String(ev.error) : '';
        if (errCode === 'canceled' || errCode === 'interrupted') return;
        // If specific voice failed on mobile (e.g. unavailable remote voice), retry ONCE with OS default voice!
        if (!fallbackDefaultVoice && voice) {
          playNext(true);
          return;
        }
        clearWatchdog();
        isCurrentlyPlaying = false;
        isCurrentlyPaused = false;
        currentUtterance = null;
        clearActiveIndicator();
        if (window.SWM && SWM.toast) {
          const msg = (errCode === 'not-allowed' || errCode === 'audio-busy')
            ? 'Trình duyệt chặn phát âm — hãy chạm trực tiếp vào nút 🔊 để nghe.'
            : `Thiết bị chưa thể phát âm (${errCode || 'lỗi giọng đọc'}). Hãy kiểm tra âm lượng hoặc cài giọng tiếng Anh trong Cài đặt thiết bị.`;
          SWM.toast(msg, 'err');
        }
      };
      try {
        if (window.speechSynthesis.paused) window.speechSynthesis.resume();
        showFloatingStopBar(sent);
        startWatchdog();
        window.speechSynthesis.speak(u);
      } catch (err) {
        clearWatchdog();
        isCurrentlyPlaying = false;
        clearActiveIndicator();
        if (window.SWM && SWM.toast) SWM.toast('Không thể phát âm: ' + err.message, 'err');
      }
    };

    // Call synchronously inside user gesture call stack for iOS Safari / PWA compatibility!
    playNext(false);
  }

  function createBroadcastPlayer(paragraphs, options = {}) {
    const cleanParas = (Array.isArray(paragraphs) ? paragraphs : [])
      .map(p => String(p || '').trim())
      .filter(Boolean);

    const state = {
      paragraphs: cleanParas,
      pIdx: 0,
      sIdx: 0,
      playing: false,
      paused: false,
      repeatParagraph: false,
      repeatFull: false,
      rate: Number(options.rate || getPrefs().rate || 0.95),
      volume: options.volume != null ? Number(options.volume) : 1.0,
      accent: options.accent || getPrefs().accent || 'en-US',
      gender: options.gender || getPrefs().gender || 'auto',
      style: options.style || getPrefs().style || 'news',
      pause: options.pause || getPrefs().pause || 'normal'
    };

    const paraSentences = cleanParas.map(p => splitIntoSentences(p));
    const totalWords = cleanParas.join(' ').split(/\s+/).filter(Boolean).length;
    const totalSentences = paraSentences.reduce((sum, a) => sum + a.length, 0);
    let sessionId = 0;
    let timer = null;

    function emit() {
      let doneSent = 0;
      for (let i = 0; i < state.pIdx && i < paraSentences.length; i++) doneSent += paraSentences[i].length;
      doneSent += state.sIdx;
      const pct = totalSentences ? Math.min(100, Math.round((doneSent / totalSentences) * 100)) : 0;
      const estTotalSec = Math.max(1, Math.round((totalWords / (155 * state.rate)) * 60));
      const estCurSec = Math.round((pct / 100) * estTotalSec);
      if (typeof options.onUpdate === 'function') {
        options.onUpdate({ ...state, pct, estCurSec, estTotalSec, totalParagraphs: cleanParas.length });
      }
    }

    function clearLocal() {
      sessionId++;
      if (timer) { clearTimeout(timer); timer = null; }
      currentUtterance = null;
      safeCancelSynthesis();
    }

    function speakStep(fallbackDefault = false) {
      const sid = sessionId;
      if (!state.playing || state.paused) return;
      if (state.pIdx >= cleanParas.length) {
        if (state.repeatFull && cleanParas.length) {
          state.pIdx = 0; state.sIdx = 0;
        } else {
          state.playing = false; state.paused = false; state.pIdx = 0; state.sIdx = 0;
          emit();
          if (typeof options.onComplete === 'function') options.onComplete();
          return;
        }
      }
      const sents = paraSentences[state.pIdx] || [];
      if (state.sIdx >= sents.length) {
        const pMs = (PAUSE_MS[state.pause] || PAUSE_MS.normal).paragraph;
        if (state.repeatParagraph) state.sIdx = 0;
        else { state.pIdx++; state.sIdx = 0; }
        emit();
        timer = setTimeout(() => { if (sid === sessionId) speakStep(fallbackDefault); }, pMs);
        return;
      }

      emit();
      const text = sents[state.sIdx];
      const voice = pickVoice('en', state.accent, state.gender);
      const u = new SpeechSynthesisUtterance(text);
      currentUtterance = u;
      if (!fallbackDefault && voice) { u.voice = voice; u.lang = voice.lang; }
      else u.lang = state.accent || 'en-US';
      u.rate = Math.max(0.70, Math.min(1.50, state.rate));
      u.pitch = state.style === 'news' ? 0.99 : 1.0;
      u.volume = Math.max(0, Math.min(1, state.volume));

      const sMs = (PAUSE_MS[state.pause] || PAUSE_MS.normal).sentence;
      u.onend = () => {
        if (sid !== sessionId || !state.playing || state.paused) return;
        state.sIdx++;
        timer = setTimeout(() => { if (sid === sessionId) speakStep(fallbackDefault); }, sMs);
      };
      u.onerror = ev => {
        if (sid !== sessionId || !state.playing || state.paused) return;
        if (!fallbackDefault && voice && ev && ev.error !== 'canceled' && ev.error !== 'interrupted') {
          speakStep(true);
          return;
        }
        state.sIdx++;
        speakStep(fallbackDefault);
      };
      try {
        if (window.speechSynthesis.paused) window.speechSynthesis.resume();
        window.speechSynthesis.speak(u);
      } catch (_) {}
    }

    return {
      state,
      play(fromParagraphIdx) {
        if (!isSupported()) return SWM.toast('Trình duyệt không hỗ trợ phát âm.', 'err');
        if (!cleanParas.length) return;
        if (fromParagraphIdx != null) {
          state.pIdx = Math.max(0, Math.min(cleanParas.length - 1, fromParagraphIdx));
          state.sIdx = 0;
        }
        clearLocal();
        state.playing = true;
        state.paused = false;
        speakStep(false);
      },
      pause() {
        if (!state.playing) return;
        clearLocal();
        state.paused = true;
        state.playing = false;
        emit();
      },
      resume() {
        if (!cleanParas.length) return;
        clearLocal();
        state.playing = true;
        state.paused = false;
        speakStep(false);
      },
      stop() {
        clearLocal();
        state.playing = false;
        state.paused = false;
        state.pIdx = 0;
        state.sIdx = 0;
        emit();
      },
      prevParagraph() { this.play(Math.max(0, state.pIdx - 1)); },
      nextParagraph() { this.play(Math.min(cleanParas.length - 1, state.pIdx + 1)); },
      setSettings(patch) {
        Object.assign(state, patch || {});
        if (state.playing) this.play(state.pIdx);
        else emit();
      },
      getStats() {
        const estTotalSec = Math.max(1, Math.round((totalWords / (155 * state.rate)) * 60));
        return { totalParagraphs: cleanParas.length, totalWords, totalSentences, estTotalSec };
      }
    };
  }

  window.speak = function (x, opts) {
    if (typeof x === 'string') return speakText(x, opts || {});
    if (!x) return;
    return speakText(x.phrase || x.word || '', Object.assign({ lang: x.lang || 'en', mode: 'auto' }, opts || {}));
  };

  // Unified capture-phase handler for BOTH [data-say] AND [data-speak] (prevents double-speaking & adds indicator!)
  document.addEventListener('click', e => {
    const sayBtn = e.target.closest('[data-say]');
    if (sayBtn) {
      e.stopImmediatePropagation();
      e.preventDefault();
      if (activeBtnEl === sayBtn && isCurrentlyPlaying) { stop(); return; }
      speakText(sayBtn.dataset.say || '', {
        lang: sayBtn.dataset.lang || 'en',
        accent: sayBtn.dataset.accent || undefined,
        mode: sayBtn.dataset.ttsMode || 'auto',
        allowRepeat: true,
        triggerEl: sayBtn
      });
      return;
    }
    const spkBtn = e.target.closest('[data-speak]');
    if (spkBtn) {
      e.stopImmediatePropagation();
      e.preventDefault();
      if (activeBtnEl === spkBtn && isCurrentlyPlaying) { stop(); return; }
      const id = spkBtn.dataset.speak;
      const item = (typeof items !== 'undefined' && Array.isArray(items)) ? items.find(a => a.id === id) : null;
      if (item) {
        speakText(item.phrase || '', {
          lang: item.lang || 'en',
          mode: 'auto',
          allowRepeat: true,
          triggerEl: spkBtn
        });
      }
    }
  }, true);

  function openSettings() {
    let dlg = document.getElementById('swmTtsDlg');
    if (!dlg) { dlg = document.createElement('dialog'); dlg.id = 'swmTtsDlg'; document.body.appendChild(dlg); }

    const prefs = getPrefs();
    const usVoices = getVoicesForAccent('en-US', prefs.gender);
    const gbVoices = getVoicesForAccent('en-GB', prefs.gender);
    const escH = s => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

    const optHtml = (voices, selected) => {
      const autoName = voices[0] ? `${voices[0].name} (${voices[0].lang})` : 'Mặc định hệ thống';
      return `<option value="">✨ Tự động chọn tốt nhất (${escH(autoName)})</option>` +
        voices.map(v => {
          const val = v.voiceURI || v.name;
          const isSel = selected === val || selected === v.name;
          const g = detectGender(v);
          const gLabel = g === 'male' ? ' · Nam' : g === 'female' ? ' · Nữ' : '';
          const badge = /(natural|neural|premium|enhanced|siri|google)/i.test(v.name) ? ' ★ Tự nhiên' : '';
          return `<option value="${escH(val)}" ${isSel ? 'selected' : ''}>${escH(v.name)}${gLabel}${badge}</option>`;
        }).join('');
    };

    dlg.innerHTML = `
      <div class="d-head">
        <h3>🎙️ Cài đặt giọng đọc (iPhone / Android / PC)</h3>
        <button type="button" class="icon" id="ttsDlgClose" aria-label="Đóng">✕</button>
      </div>
      <p class="small">Dùng Web Speech API miễn phí trên thiết bị (đã tối ưu cho iPhone Safari, iPhone PWA & Android). Nếu máy đang bật chế độ Im lặng (nút gạt bên cạnh iPhone), hãy mở chuông để nghe rõ giọng đọc.</p>

      <div class="swm-grid-2">
        <div class="field">
          <label>Giọng tiếng Anh (Accent)</label>
          <div class="chips" style="margin:4px 0">
            <button type="button" class="${prefs.accent === 'en-US' ? '' : 'secondary'}" data-tts-acc="en-US">🇺🇸 Anh-Mỹ (US)</button>
            <button type="button" class="${prefs.accent === 'en-GB' ? '' : 'secondary'}" data-tts-acc="en-GB">🇬🇧 Anh-Anh (UK)</button>
          </div>
        </div>
        <div class="field">
          <label>Giới tính giọng ưu tiên</label>
          <select id="ttsGender">
            <option value="auto" ${prefs.gender === 'auto' ? 'selected' : ''}>✨ Tự động (Tốt nhất)</option>
            <option value="female" ${prefs.gender === 'female' ? 'selected' : ''}>👩 Giọng Nữ</option>
            <option value="male" ${prefs.gender === 'male' ? 'selected' : ''}>👨 Giọng Nam</option>
          </select>
        </div>
      </div>

      <div class="swm-grid-2">
        <div class="field">
          <label>Phong cách (Style)</label>
          <select id="ttsStyle">
            <option value="news" ${prefs.style === 'news' ? 'selected' : ''}>🎙️ News Presenter (MC Thời sự)</option>
            <option value="clear" ${prefs.style === 'clear' ? 'selected' : ''}>📘 Clear Academic</option>
            <option value="calm" ${prefs.style === 'calm' ? 'selected' : ''}>🌿 Calm Storytelling</option>
          </select>
        </div>
        <div class="field">
          <label>Nhịp nghỉ (Pause)</label>
          <select id="ttsPause">
            <option value="short" ${prefs.pause === 'short' ? 'selected' : ''}>Short</option>
            <option value="normal" ${prefs.pause === 'normal' ? 'selected' : ''}>Normal (Mặc định)</option>
            <option value="long" ${prefs.pause === 'long' ? 'selected' : ''}>Long</option>
          </select>
        </div>
      </div>

      <div class="swm-grid-2">
        <div class="field"><label>Giọng Anh-Mỹ (${usVoices.length})</label><select id="ttsVoiceUS">${optHtml(usVoices, prefs.voiceUS)}</select></div>
        <div class="field"><label>Giọng Anh-Anh (${gbVoices.length})</label><select id="ttsVoiceGB">${optHtml(gbVoices, prefs.voiceGB)}</select></div>
      </div>

      <div class="field">
        <label>Tốc độ đọc: <strong id="ttsRateVal">${Number(prefs.rate).toFixed(2)}x</strong></label>
        <input type="range" id="ttsRate" min="0.75" max="1.25" step="0.05" value="${Number(prefs.rate).toFixed(2)}" style="width:100%">
      </div>

      <div class="swm-tts-testbox">
        <div class="small" style="font-weight:700;margin-bottom:6px">🎧 Preview Voice & Kiểm tra chuẩn hóa</div>
        <input id="ttsTestInput" value="Depend on sb/sth · Be rich in + N" style="margin-bottom:6px">
        <div class="small" id="ttsTestPreview" style="margin-bottom:8px;color:var(--accent,#A52A42)"></div>
        <div class="row" style="gap:6px;flex-wrap:wrap">
          <button type="button" id="ttsPreviewNews">🎙️ Preview MC</button>
          <button type="button" class="soft" id="ttsTestUS">🔊 US</button>
          <button type="button" class="secondary" id="ttsTestGB">🔊 UK</button>
          <button type="button" class="secondary" id="ttsStopBtn">⏹️ Dừng</button>
        </div>
      </div>

      <div class="row" style="justify-content:flex-end;margin-top:14px">
        <button type="button" id="ttsDlgDone">Xong</button>
      </div>
    `;

    const updatePreview = () => {
      const v = dlg.querySelector('#ttsTestInput').value;
      dlg.querySelector('#ttsTestPreview').textContent = 'TTS sẽ đọc: "' + normalizeForSpeech(v, 'phrase') + '"';
    };
    updatePreview();

    dlg.querySelector('#ttsDlgClose').onclick = () => { stop(); dlg.close(); };
    dlg.querySelector('#ttsDlgDone').onclick = () => { stop(); dlg.close(); };
    dlg.querySelector('#ttsTestInput').oninput = updatePreview;
    dlg.querySelectorAll('[data-tts-acc]').forEach(btn => { btn.onclick = () => { savePrefs({ accent: btn.dataset.ttsAcc }); openSettings(); }; });
    dlg.querySelector('#ttsGender').onchange = e => { savePrefs({ gender: e.target.value, voiceUS: '', voiceGB: '' }); openSettings(); };
    dlg.querySelector('#ttsStyle').onchange = e => savePrefs({ style: e.target.value });
    dlg.querySelector('#ttsPause').onchange = e => savePrefs({ pause: e.target.value });
    dlg.querySelector('#ttsVoiceUS').onchange = e => savePrefs({ voiceUS: e.target.value });
    dlg.querySelector('#ttsVoiceGB').onchange = e => savePrefs({ voiceGB: e.target.value });
    dlg.querySelector('#ttsRate').oninput = e => {
      const r = parseFloat(e.target.value);
      dlg.querySelector('#ttsRateVal').textContent = r.toFixed(2) + 'x';
      savePrefs({ rate: r });
    };
    dlg.querySelector('#ttsPreviewNews').onclick = () => {
      speakText('Good evening. Researchers highlight how sustainable urban design is transforming major cities across the globe.', { lang: 'en', mode: 'sentence', style: 'news', allowRepeat: true });
    };
    dlg.querySelector('#ttsTestUS').onclick = () => speakText(dlg.querySelector('#ttsTestInput').value, { lang: 'en', accent: 'en-US', mode: 'phrase', allowRepeat: true });
    dlg.querySelector('#ttsTestGB').onclick = () => speakText(dlg.querySelector('#ttsTestInput').value, { lang: 'en', accent: 'en-GB', mode: 'phrase', allowRepeat: true });
    dlg.querySelector('#ttsStopBtn').onclick = stop;

    if (!dlg.open) dlg.showModal();
  }

  const setViewEl = document.getElementById('settingsView');
  if (setViewEl && !document.getElementById('swmTtsSettingsCard')) {
    const card = document.createElement('div');
    card.id = 'swmTtsSettingsCard';
    card.className = 'panel';
    card.innerHTML = `
      <h3>🎙️ Giọng đọc tiếng Anh (Text-to-Speech)</h3>
      <p class="small">Tối ưu cho iPhone Safari, iPhone PWA & Android. Hỗ trợ Anh-Mỹ / Anh-Anh, tốc độ đọc và chuẩn hóa ký hiệu từ điển.</p>
      <div class="row" style="margin-top:8px">
        <button type="button" class="soft" id="swmOpenTtsBtn">⚙️ Mở cài đặt giọng đọc</button>
      </div>
    `;
    setViewEl.insertBefore(card, setViewEl.firstChild);
    card.querySelector('#swmOpenTtsBtn').onclick = openSettings;
  }

  // ===== sm-v40: Smart Trilingual Language Segmenter (VI / EN / ZH native voice switching) =====
  const CJK_RUN_RE = /[\u4e00-\u9fff\u3400-\u4dbf]+(?:[\s、，。！？；：·…—\-]+[\u4e00-\u9fff\u3400-\u4dbf]+)*/g;
  const VI_COMMON_ASCII = new Set(['khong','nhung','trong','nhieu','nguoi','truoc','chinh','thuong','duong','nhanh','thich','chung','khac','cung','theo','ngay','tung','cach','nhom','tu','cau','bai','hoc','thi','cho','khi','voi','nay','day','hay','nen','rat','tot','ban','minh','tai','sao','nhu','the','nao','va','la','co','de','ma','ra','di','ve','vi','do','se','da','bo','so']);

  function cleanEmojiForSpeech(s) {
    return String(s || '')
      .replace(/[\u{1F1E6}-\u{1F1FF}]{2}/gu, ' ')
      .replace(/\p{Extended_Pictographic}/gu, ' ')
      .replace(/[•▪●◦→⇒↔=]+/g, ', ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function classifyLatinClause(clause) {
    const c = clause.trim();
    if (!c) return null;
    if (VI_DIACRITIC_RE.test(c)) return 'vi-VN';
    const words = c.toLowerCase().match(/[a-z]+/g) || [];
    if (!words.length) return null;
    const viHits = words.filter(w => VI_COMMON_ASCII.has(w)).length;
    if (viHits > 0 && viHits / words.length >= 0.5) return 'vi-VN';
    return 'en-US';
  }

  function segmentTrilingual(rawText) {
    const cleaned = cleanEmojiForSpeech(rawText);
    if (!cleaned) return [];
    const rawRuns = [];
    let last = 0;
    for (const m of cleaned.matchAll(CJK_RUN_RE)) {
      if (m.index > last) rawRuns.push({ lang: 'latin', text: cleaned.slice(last, m.index) });
      rawRuns.push({ lang: 'zh-CN', text: m[0].trim() });
      last = m.index + m[0].length;
    }
    if (last < cleaned.length) rawRuns.push({ lang: 'latin', text: cleaned.slice(last) });

    const out = [];
    const pushSeg = (lang, txt) => {
      const t = txt.replace(/^[\s,.:;·—\-/()]+|[\s·—\-/]+$/g, '').trim();
      if (!t || !/[\p{L}\p{N}]/u.test(t)) return;
      if (out.length && out[out.length - 1].lang === lang) {
        out[out.length - 1].text += '. ' + t;
      } else {
        out.push({ lang, text: t });
      }
    };

    for (const run of rawRuns) {
      if (run.lang === 'zh-CN') {
        pushSeg('zh-CN', run.text);
        continue;
      }
      // Split Latin run on sentence boundaries, quotes, parentheses, colons, or dashes so embedded English phrases switch cleanly!
      const parts = run.text.split(/(?<=[.!?;:\n])\s+|\s*(?:—|–|\||·|\(|\)|"|“|”)\s*/);
      for (const p of parts) {
        const trimmed = p.trim();
        if (!trimmed) continue;
        // If a Vietnamese clause contains an embedded English phrase of 2+ ASCII words (e.g. "dùng cụm crucial role trong câu"), split it cleanly!
        if (VI_DIACRITIC_RE.test(trimmed)) {
          const enEmbedRe = /\b([A-Za-z][A-Za-z'-]{1,}(?:\s+[A-Za-z][A-Za-z'-]{1,}){1,})\b/g;
          let pLast = 0;
          let matched = false;
          for (const em of trimmed.matchAll(enEmbedRe)) {
            const cand = em[1].trim();
            if (classifyLatinClause(cand) === 'en-US') {
              matched = true;
              if (em.index > pLast) pushSeg('vi-VN', trimmed.slice(pLast, em.index));
              pushSeg('en-US', cand);
              pLast = em.index + em[0].length;
            }
          }
          if (matched) {
            if (pLast < trimmed.length) pushSeg('vi-VN', trimmed.slice(pLast));
          } else {
            pushSeg('vi-VN', trimmed);
          }
        } else {
          const l = classifyLatinClause(trimmed);
          if (l) pushSeg(l, trimmed);
        }
      }
    }
    return out;
  }

  function speakTrilingual(rawText, opts = {}) {
    if (!isSupported()) return false;
    const segs = segmentTrilingual(rawText);
    if (!segs.length) {
      if (typeof opts.onEnd === 'function') opts.onEnd();
      return false;
    }
    const prefs = getPrefs();
    const rate = Number(opts.rate || prefs.rate || 0.95);
    const volume = opts.volume != null ? Math.max(0, Math.min(1, Number(opts.volume))) : 1.0;

    stop();
    const qId = activeQueueId;
    isCurrentlyPlaying = true;
    isCurrentlyPaused = false;
    if (opts.triggerEl || opts.btnEl) setActiveIndicator(opts.triggerEl || opts.btnEl);

    let i = 0;
    const playStep = (fallbackDefault = false) => {
      if (qId !== activeQueueId || i >= segs.length) {
        if (qId === activeQueueId) {
          clearWatchdog();
          isCurrentlyPlaying = false;
          isCurrentlyPaused = false;
          currentUtterance = null;
          clearActiveIndicator();
          if (typeof opts.onEnd === 'function') opts.onEnd();
        }
        return;
      }
      const seg = segs[i];
      const langCode = seg.lang === 'en-US' ? (prefs.accent || 'en-US') : seg.lang;
      const voice = pickVoice(langCode, seg.lang === 'en-US' ? langCode : null);
      const u = new SpeechSynthesisUtterance(seg.text);
      currentUtterance = u;
      if (!fallbackDefault && voice) {
        u.voice = voice;
        u.lang = voice.lang;
      } else {
        u.lang = langCode;
      }
      u.rate = seg.lang === 'zh-CN' ? Math.max(0.75, rate - 0.05) : rate;
      u.pitch = 1.0;
      u.volume = volume;
      u.onend = () => {
        if (qId !== activeQueueId) return;
        i++;
        activePauseTimer = setTimeout(() => playStep(false), 260);
      };
      u.onerror = ev => {
        if (qId !== activeQueueId) return;
        const errCode = (ev && ev.error) ? String(ev.error) : '';
        if (errCode === 'canceled' || errCode === 'interrupted') return;
        if (!fallbackDefault && voice) { playStep(true); return; }
        i++;
        activePauseTimer = setTimeout(() => playStep(false), 180);
      };
      try {
        if (window.speechSynthesis.paused) window.speechSynthesis.resume();
        showFloatingStopBar(sent);
        startWatchdog();
        window.speechSynthesis.speak(u);
      } catch (_) {
        i++;
        activePauseTimer = setTimeout(() => playStep(false), 180);
      }
    };
    playStep(false);
    return true;
  }

  window.SWM_TTS = {
    BASE_RULES,
    PAUSE_MS,
    isSupported,
    isPlaying: () => isCurrentlyPlaying,
    isPaused: () => isCurrentlyPaused,
    getPrefs,
    savePrefs,
    getVoicesForAccent,
    pickVoice,
    stripVietnameseFromEnglish,
    normalizeForSpeech,
    splitIntoSentences,
    segmentTrilingual,
    speak: speakText,
    speakLong: (txt, opts) => speakText(txt, Object.assign({ mode: 'sentence' }, opts)),
    speakTrilingual,
    pause,
    resume,
    stop,
    createBroadcastPlayer,
    openSettings
  };
})();
