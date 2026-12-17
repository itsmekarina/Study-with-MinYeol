/* ===== StudywithMinYeol: Natural Text-to-Speech (US/UK) & Dictionary Abbreviation Normalizer =====
 * 100% Free browser/device Web Speech API (zero paid TTS APIs, zero billing).
 * Features:
 *  - Natural voice ranking (US & UK) using real device voices (iOS Safari, Chrome, Edge, macOS, Windows)
 *  - Extensible dictionary abbreviation normalizer (sb, sth, sb/sth, + N, + V-ing, etc.)
 *    ONLY applied to text sent to TTS — never mutates stored user content.
 *  - Mode-aware prosody (single word vs phrase/structure vs example sentence).
 *  - Safe IPA stripping so phonetic symbols are never read aloud as gibberish.
 */
(() => {
  const DEFAULT_TTS_PREFS = {
    accent: 'en-US',      // 'en-US' | 'en-GB'
    voiceUS: '',          // Voice name/URI chosen by user (empty = auto best natural)
    voiceGB: '',          // Voice name/URI chosen by user (empty = auto best natural)
    rate: 0.94,           // 0.60 .. 1.30
    customRules: []       // [{ pattern: '...', replace: '...' }] extensible user rules
  };

  // Ordered, word-boundary-safe dictionary abbreviation & structure pattern rules
  const BASE_RULES = [
    // Compound pronouns first so they don't get partially matched
    { id: 'sb-sth',   label: 'sb/sth → somebody or something',      re: /\bsb\s*\/\s*sth\b/gi,      rep: 'somebody or something' },
    { id: 'sth-sb',   label: 'sth/sb → something or somebody',      re: /\bsth\s*\/\s*sb\b/gi,      rep: 'something or somebody' },
    { id: 'sbs',      label: "sb's → somebody's",                   re: /\bsb['’]s\b/gi,            rep: "somebody's" },
    { id: 'sths',     label: "sth's → something's",                 re: /\bsth['’]s\b/gi,           rep: "something's" },
    { id: 'sb',       label: 'sb → somebody',                       re: /\bsb\b/gi,                 rep: 'somebody' },
    { id: 'sth',      label: 'sth → something',                     re: /\bsth\b/gi,                rep: 'something' },
    { id: 'ones',     label: "one's → one's",                       re: /\bone['’]s\b/gi,           rep: "one's" },

    // Structure grammar placeholders (+ N, + V-ing, + N/V-ing, + to V, + V, + adj, + adv)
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
    { id: 'subj-be',     label: 'S + be + → subject + be',          re: /\bS\s*\+\s*be\s*\+/g,      rep: 'be' },

    // Common academic / dictionary Latin abbreviations
    { id: 'eg',       label: 'e.g. → for example',                  re: /\be\.g\.,?/gi,             rep: 'for example,' },
    { id: 'ie',       label: 'i.e. → that is',                      re: /\bi\.e\.,?/gi,             rep: 'that is,' },
    { id: 'etc',      label: 'etc. → and so on',                    re: /\betc\.?(?=\s|$|[.,;!?])/gi, rep: 'and so on' },
    { id: 'vs',       label: 'vs. → versus',                        re: /\bvs\.?(?=\s|$)/gi,        rep: 'versus' }
  ];

  // IPA detection regex (matches /.../ containing phonetic symbols so we skip reading raw IPA)
  const IPA_SEGMENT_RE = /\/[^/\n]{1,60}[əɪʃθðŋˈˌːɑɔʊæɛʌɜʒʤʧ][^/\n]{0,60}\//g;

  let cachedVoices = [];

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
    if (!('speechSynthesis' in window)) return [];
    const v = window.speechSynthesis.getVoices() || [];
    if (v.length) cachedVoices = v;
    return cachedVoices;
  }

  // Load voices eagerly + handle iOS Safari / Chrome async voice list population
  if ('speechSynthesis' in window) {
    refreshVoices();
    try {
      window.speechSynthesis.addEventListener('voiceschanged', refreshVoices);
    } catch (_) {
      window.speechSynthesis.onvoiceschanged = refreshVoices;
    }
    let tries = 0;
    const iv = setInterval(() => {
      tries++;
      if (refreshVoices().length || tries >= 12) clearInterval(iv);
    }, 300);
  }

  function scoreVoice(v, targetAccent) {
    const name = (v.name || '').toLowerCase();
    const lang = (v.lang || '').replace('_', '-').toLowerCase();
    const target = (targetAccent || 'en-US').toLowerCase();
    let score = 0;

    if (lang === target) score += 60;
    else if (lang.startsWith(target.slice(0, 2))) score += 20;
    else return -1000;

    // High-quality natural / neural / enhanced voices across iOS, macOS, Windows, Chrome
    if (/(natural|neural|premium|enhanced|online)/i.test(v.name)) score += 110;
    if (/\b(siri|ava|allison|samantha|alex|zoe|nicky|aaron|daniel|serena|martha|oliver|kate|arthur)\b/i.test(v.name)) score += 85;
    if (/google\s+(us|uk)\s+english/i.test(v.name)) score += 90;
    if (/microsoft\s+(aria|jenny|guy|ana|libby|sonia|ryan|maisie|christopher|michelle|steffan)/i.test(v.name)) score += 95;
    if (v.localService) score += 8; // Works reliably offline on iPhone/desktop

    // Penalize novelty / robotic voices
    if (/(compact|espeak|fred|bells|boing|bubbles|cellos|whisper|trinoids|zarvox|bad news|good news|albert|jester|organ|superstar|wobble)/i.test(name)) {
      score -= 140;
    }
    return score;
  }

  function getVoicesForAccent(accent) {
    const all = refreshVoices();
    const target = (accent || 'en-US').toLowerCase();
    const exact = all.filter(v => (v.lang || '').replace('_', '-').toLowerCase() === target);
    const list = exact.length ? exact : all.filter(v => (v.lang || '').toLowerCase().startsWith(target.slice(0, 2)));
    return list.slice().sort((a, b) => scoreVoice(b, accent) - scoreVoice(a, accent));
  }

  function pickVoice(langCode, accentOverride) {
    const all = refreshVoices();
    if (!all.length) return null;
    const prefs = getPrefs();

    if (!langCode || langCode === 'en' || langCode.startsWith('en')) {
      const acc = accentOverride || (langCode && langCode.includes('-') ? langCode : prefs.accent) || 'en-US';
      const savedName = acc === 'en-GB' ? prefs.voiceGB : prefs.voiceUS;
      if (savedName) {
        const found = all.find(v => v.voiceURI === savedName || v.name === savedName);
        if (found) return found;
      }
      const ranked = getVoicesForAccent(acc);
      return ranked[0] || all.find(v => (v.lang || '').toLowerCase().startsWith('en')) || null;
    }

    // Non-English languages (Chinese, Japanese, Korean, French...)
    const target = (typeof TTS !== 'undefined' && TTS[langCode]) ? TTS[langCode] : langCode;
    const exact = all.filter(v => (v.lang || '').replace('_', '-').toLowerCase() === target.toLowerCase());
    if (exact.length) return exact.sort((a, b) => scoreVoice(b, target) - scoreVoice(a, target))[0];
    return all.find(v => (v.lang || '').toLowerCase().startsWith(langCode.slice(0, 2).toLowerCase())) || null;
  }

  /**
   * Normalize dictionary text for natural speech WITHOUT mutating original data.
   * @param {string} rawText
   * @param {'auto'|'word'|'phrase'|'sentence'} mode
   * @returns {string}
   */
  function normalizeForSpeech(rawText, mode = 'auto') {
    let text = String(rawText || '').trim();
    if (!text) return '';

    // 1. Strip raw IPA phonetic notation so TTS never reads phonetic glyphs
    text = text.replace(IPA_SEGMENT_RE, ' ');

    // 2. Apply built-in dictionary & structure rules
    for (const rule of BASE_RULES) {
      text = text.replace(rule.re, rule.rep);
    }

    // 3. Apply extensible user custom rules (if any)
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

    // 4. Replace remaining slashes between words (e.g. "make/do" → "make or do")
    text = text.replace(/([A-Za-z])\s*\/\s*([A-Za-z])/g, '$1 or $2');

    // 5. Clean stray "+" connectors between words so TTS doesn't say "plus" awkwardly
    text = text.replace(/\s*\+\s*/g, ' ');

    // 6. Normalize bullets, arrows, and repeated whitespace
    text = text.replace(/[•▪●◦→⇒]+/g, ', ').replace(/\s+/g, ' ').replace(/\s+([.,!?;:])/g, '$1').trim();

    // 7. Add gentle terminal period for structures/phrases for natural falling intonation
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

  function splitSentences(text) {
    if (text.length <= 180) return [text];
    const parts = text.match(/[^.!?]+[.!?]*/g) || [text];
    return parts.map(p => p.trim()).filter(Boolean);
  }

  /**
   * Speak text naturally using upgraded voice selection & abbreviation normalization.
   * @param {string} rawText
   * @param {object} opts { lang, accent, mode: 'auto'|'word'|'phrase'|'sentence', rate }
   */
  function speakText(rawText, opts = {}) {
    if (!('speechSynthesis' in window)) {
      if (window.SWM && SWM.toast) SWM.toast('Trình duyệt chưa hỗ trợ phát âm.', 'err');
      else alert('Trình duyệt chưa hỗ trợ phát âm.');
      return;
    }
    const lang = opts.lang || 'en';
    const isEn = !lang || lang === 'en' || String(lang).startsWith('en');
    const mode = detectMode(rawText, opts.mode || 'auto');
    const spoken = isEn ? normalizeForSpeech(rawText, mode) : String(rawText || '').trim();
    if (!spoken) return;

    const prefs = getPrefs();
    const accent = opts.accent || (isEn ? prefs.accent : ((typeof TTS !== 'undefined' && TTS[lang]) || lang));
    const voice = pickVoice(lang, isEn ? accent : null);
    const baseRate = Number(opts.rate || prefs.rate || 0.94);

    // Subtle prosody tuning: single words slightly slower & crisp; sentences smooth & natural
    let rate = baseRate;
    let pitch = 1.0;
    if (mode === 'word') {
      rate = Math.max(0.55, Math.min(1.25, baseRate - 0.08));
      pitch = 1.0;
    } else if (mode === 'phrase') {
      rate = Math.max(0.60, Math.min(1.25, baseRate - 0.04));
      pitch = 1.0;
    } else {
      rate = Math.max(0.65, Math.min(1.30, baseRate));
      pitch = 1.02;
    }

    try {
      window.speechSynthesis.cancel();
    } catch (_) {}

    const chunks = splitSentences(spoken);
    chunks.forEach(chunk => {
      const u = new SpeechSynthesisUtterance(chunk);
      if (voice) {
        u.voice = voice;
        u.lang = voice.lang;
      } else {
        u.lang = accent || 'en-US';
      }
      u.rate = rate;
      u.pitch = pitch;
      u.volume = 1.0;
      window.speechSynthesis.speak(u);
    });
  }

  function stop() {
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
  }

  // Override legacy global window.speak(itemOrText) seamlessly
  window.speak = function (x, opts) {
    if (typeof x === 'string') return speakText(x, opts || {});
    if (!x) return;
    return speakText(x.phrase || x.word || '', Object.assign({ lang: x.lang || 'en', mode: 'auto' }, opts || {}));
  };

  // Intercept [data-say] globally in capture phase so all lesson/example/structure audio uses natural TTS
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-say]');
    if (!b) return;
    e.stopImmediatePropagation();
    e.preventDefault();
    speakText(b.dataset.say || '', {
      lang: b.dataset.lang || 'en',
      accent: b.dataset.accent || undefined,
      mode: b.dataset.ttsMode || 'auto'
    });
  }, true);

  // ===== Audio Settings Dialog (Choose real device US/UK voices, speed, test sb/sth normalization) =====
  function openSettings() {
    let dlg = document.getElementById('swmTtsDlg');
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'swmTtsDlg';
      document.body.appendChild(dlg);
    }
    const prefs = getPrefs();
    const usVoices = getVoicesForAccent('en-US');
    const gbVoices = getVoicesForAccent('en-GB');
    const escH = s => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

    const optHtml = (voices, selected) => {
      const autoName = voices[0] ? `${voices[0].name} (${voices[0].lang})` : 'Mặc định hệ thống';
      return `<option value="">✨ Tự động chọn tốt nhất (${escH(autoName)})</option>` +
        voices.map(v => {
          const val = v.voiceURI || v.name;
          const isSel = selected === val || selected === v.name;
          const badge = /(natural|neural|premium|enhanced|siri|google)/i.test(v.name) ? ' ★ Tự nhiên' : '';
          return `<option value="${escH(val)}" ${isSel ? 'selected' : ''}>${escH(v.name)} (${escH(v.lang)})${badge}</option>`;
        }).join('');
    };

    dlg.innerHTML = `
      <div class="d-head">
        <h3>🔊 Cài đặt giọng đọc tự nhiên (TTS)</h3>
        <button type="button" class="icon" id="ttsDlgClose" aria-label="Đóng">✕</button>
      </div>
      <p class="small">Sử dụng giọng đọc miễn phí có sẵn trên thiết bị (Windows / macOS / iPhone) — không tốn phí API, hoạt động cả khi offline.</p>

      <div class="field">
        <label>Giọng tiếng Anh mặc định</label>
        <div class="chips" style="margin:4px 0">
          <button type="button" class="${prefs.accent === 'en-US' ? '' : 'secondary'}" data-tts-acc="en-US">🇺🇸 Anh-Mỹ (US)</button>
          <button type="button" class="${prefs.accent === 'en-GB' ? '' : 'secondary'}" data-tts-acc="en-GB">🇬🇧 Anh-Anh (UK)</button>
        </div>
      </div>

      <div class="field">
        <label>Giọng Anh-Mỹ (en-US) — ${usVoices.length} giọng khả dụng trên máy</label>
        <select id="ttsVoiceUS">${optHtml(usVoices, prefs.voiceUS)}</select>
      </div>

      <div class="field">
        <label>Giọng Anh-Anh (en-GB) — ${gbVoices.length} giọng khả dụng trên máy</label>
        <select id="ttsVoiceGB">${optHtml(gbVoices, prefs.voiceGB)}</select>
      </div>

      <div class="field">
        <label>Tốc độ đọc: <strong id="ttsRateVal">${Number(prefs.rate).toFixed(2)}x</strong> <span class="small">(Từ đơn tự động đọc chậm hơn nhẹ để nghe rõ trọng âm)</span></label>
        <input type="range" id="ttsRate" min="0.65" max="1.25" step="0.05" value="${Number(prefs.rate).toFixed(2)}" style="width:100%">
      </div>

      <div class="swm-tts-testbox">
        <div class="small" style="font-weight:700;margin-bottom:6px">🎧 Nghe thử & kiểm tra chuẩn hóa ký hiệu từ điển (sb/sth, + N)</div>
        <input id="ttsTestInput" value="Depend on sb/sth · Be rich in + N" style="margin-bottom:6px">
        <div class="small" id="ttsTestPreview" style="margin-bottom:8px;color:var(--accent,#A52A42)"></div>
        <div class="row">
          <button type="button" class="soft" id="ttsTestUS">🔊 Thử Anh-Mỹ</button>
          <button type="button" class="secondary" id="ttsTestGB">🔊 Thử Anh-Anh</button>
          <button type="button" class="secondary" id="ttsTestSent">🔊 Thử câu IELTS</button>
        </div>
      </div>

      <details style="margin-top:12px">
        <summary class="small" style="cursor:pointer;font-weight:700">📖 Bộ quy tắc chuẩn hóa từ viết tắt (${BASE_RULES.length} quy tắc có sẵn)</summary>
        <div class="small" style="margin-top:6px;line-height:1.7">
          ${BASE_RULES.map(r => `<span class="chip" style="margin:2px">${escH(r.label)}</span>`).join('')}
        </div>
        <p class="small" style="margin-top:6px">Chỉ chuyển đổi lúc phát âm — tuyệt đối không làm thay đổi nội dung gốc bạn đã lưu.</p>
      </details>

      <div class="row" style="justify-content:flex-end;margin-top:14px">
        <button type="button" id="ttsDlgDone">Xong</button>
      </div>
    `;

    const updatePreview = () => {
      const v = dlg.querySelector('#ttsTestInput').value;
      dlg.querySelector('#ttsTestPreview').textContent = 'TTS sẽ đọc: "' + normalizeForSpeech(v, 'phrase') + '"';
    };
    updatePreview();

    dlg.querySelector('#ttsDlgClose').onclick = () => dlg.close();
    dlg.querySelector('#ttsDlgDone').onclick = () => dlg.close();
    dlg.querySelector('#ttsTestInput').oninput = updatePreview;

    dlg.querySelectorAll('[data-tts-acc]').forEach(btn => {
      btn.onclick = () => {
        savePrefs({ accent: btn.dataset.ttsAcc });
        openSettings();
      };
    });
    dlg.querySelector('#ttsVoiceUS').onchange = e => savePrefs({ voiceUS: e.target.value });
    dlg.querySelector('#ttsVoiceGB').onchange = e => savePrefs({ voiceGB: e.target.value });
    dlg.querySelector('#ttsRate').oninput = e => {
      const r = parseFloat(e.target.value);
      dlg.querySelector('#ttsRateVal').textContent = r.toFixed(2) + 'x';
      savePrefs({ rate: r });
    };
    dlg.querySelector('#ttsTestUS').onclick = () => {
      speakText(dlg.querySelector('#ttsTestInput').value, { lang: 'en', accent: 'en-US', mode: 'phrase' });
    };
    dlg.querySelector('#ttsTestGB').onclick = () => {
      speakText(dlg.querySelector('#ttsTestInput').value, { lang: 'en', accent: 'en-GB', mode: 'phrase' });
    };
    dlg.querySelector('#ttsTestSent').onclick = () => {
      speakText('This region is rich in natural resources, which significantly affects local economic development.', { lang: 'en', mode: 'sentence' });
    };

    if (!dlg.open) dlg.showModal();
  }

  // Inject quick button into Settings view if present
  const setViewEl = document.getElementById('settingsView');
  if (setViewEl && !document.getElementById('swmTtsSettingsCard')) {
    const card = document.createElement('div');
    card.id = 'swmTtsSettingsCard';
    card.className = 'panel';
    card.innerHTML = `
      <h3>🔊 Giọng đọc tiếng Anh (Text-to-Speech)</h3>
      <p class="small">Chọn giọng Anh-Mỹ / Anh-Anh tự nhiên có sẵn trên thiết bị, chỉnh tốc độ đọc và tự động đọc chuẩn các ký hiệu từ điển như <code>sb/sth</code>, <code>+ N</code>, <code>+ V-ing</code>.</p>
      <div class="row" style="margin-top:8px">
        <button type="button" class="soft" id="swmOpenTtsBtn">⚙️ Mở cài đặt giọng đọc</button>
      </div>
    `;
    setViewEl.insertBefore(card, setViewEl.firstChild);
    card.querySelector('#swmOpenTtsBtn').onclick = openSettings;
  }

  window.SWM_TTS = {
    BASE_RULES,
    getPrefs,
    savePrefs,
    getVoicesForAccent,
    pickVoice,
    normalizeForSpeech,
    speak: speakText,
    stop,
    openSettings
  };
})();
