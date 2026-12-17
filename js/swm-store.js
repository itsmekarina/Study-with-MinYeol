/* ===== StudywithMinYeol Additive Store, Icons, Theme & View Registry ===== */
(() => {
  const K = {
    habits: 'swmHabitsV1',
    habitLogs: 'swmHabitLogsV1',
    goals: 'swmGoalsV1',
    sessions: 'swmSessionsV1',
    journal: 'swmJournalV1',
    balance: 'swmBalanceV1',
    chinese: 'swmChineseV1',
    langs: 'swmLangsV1',
    prefs: 'swmPrefsV1',
    ieltsMeta: 'swmIeltsMetaV1',
    dictation: 'swmDictationV1',
    notes: 'swmNotesV1',
    blogs: 'swmBlogsV1',
    ieltsTests: 'swmIeltsTestsV1',
    questionBank: 'swmQuestionBankV1',
    importLog: 'swmImportLogV1'
  };

  const MONTHS = [
    { m: 1,  name: 'Tháng 1',  en: 'Winter Blue',    color: '#4A6FA5' },
    { m: 2,  name: 'Tháng 2',  en: 'Rose Pink',      color: '#C9506E' },
    { m: 3,  name: 'Tháng 3',  en: 'Spring Sage',    color: '#5E8A3A' },
    { m: 4,  name: 'Tháng 4',  en: 'Lavender',       color: '#8A5BB0' },
    { m: 5,  name: 'Tháng 5',  en: 'Golden Mustard', color: '#B08A1E' },
    { m: 6,  name: 'Tháng 6',  en: 'Ocean Teal',     color: '#2E7D9A' },
    { m: 7,  name: 'Tháng 7',  en: 'Summer Orange',  color: '#D2691E' },
    { m: 8,  name: 'Tháng 8',  en: 'Coral',          color: '#D9534F' },
    { m: 9,  name: 'Tháng 9',  en: 'Autumn Brown',   color: '#8B5A2B' },
    { m: 10, name: 'Tháng 10', en: 'Pumpkin',        color: '#C8641E' },
    { m: 11, name: 'Tháng 11', en: 'Cocoa Taupe',    color: '#8A7563' },
    { m: 12, name: 'Tháng 12', en: 'Christmas Red',  color: '#A52A42' }
  ];

  const DEFAULT_HABITS = [
    { id: 'hb-en-listen', title: 'Luyện IELTS Listening', lang: 'en', skill: 'listening', icon: '🎧', targetMin: 30, freq: 'daily', archived: false },
    { id: 'hb-en-read',   title: 'Đọc IELTS Reading',     lang: 'en', skill: 'reading',   icon: '📖', targetMin: 30, freq: 'daily', archived: false },
    { id: 'hb-en-write',  title: 'Luyện IELTS Writing',   lang: 'en', skill: 'writing',   icon: '✍️', targetMin: 30, freq: 'daily', archived: false },
    { id: 'hb-en-speak',  title: 'Luyện IELTS Speaking',  lang: 'en', skill: 'speaking',  icon: '🗣️', targetMin: 20, freq: 'daily', archived: false },
    { id: 'hb-en-vocab',  title: 'Học 15 từ vựng tiếng Anh', lang: 'en', skill: 'vocab',  icon: '📘', targetMin: 20, freq: 'daily', archived: false },
    { id: 'hb-zh-vocab',  title: 'Học 10 từ vựng tiếng Trung', lang: 'zh', skill: 'vocab', icon: '🀄', targetMin: 20, freq: 'daily', archived: false },
    { id: 'hb-zh-gram',   title: 'Ôn ngữ pháp tiếng Trung', lang: 'zh', skill: 'grammar', icon: '🧩', targetMin: 20, freq: 'daily', archived: false },
    { id: 'hb-zh-listen', title: 'Luyện nghe tiếng Trung', lang: 'zh', skill: 'listening', icon: '🎵', targetMin: 20, freq: 'daily', archived: false }
  ];

  const DEFAULT_LANGS = [
    { code: 'en', name: 'Tiếng Anh', native: 'English', flag: '🇬🇧', system: 'IELTS', current: '6.0', target: '7.0', active: true },
    { code: 'zh', name: 'Tiếng Trung', native: '中文', flag: '🇨🇳', system: 'HSK', current: 'HSK 2', target: 'HSK 4', active: true },
    { code: 'ja', name: 'Tiếng Nhật', native: '日本語', flag: '🇯🇵', system: 'JLPT', current: 'N5', target: 'N4', active: false },
    { code: 'ko', name: 'Tiếng Hàn', native: '한국어', flag: '🇰🇷', system: 'TOPIK', current: 'TOPIK 1', target: 'TOPIK 2', active: false },
    { code: 'fr', name: 'Tiếng Pháp', native: 'Français', flag: '🇫🇷', system: 'CEFR', current: 'A1', target: 'B1', active: false }
  ];

  const DEFAULT_PREFS = {
    displayName: 'MinYeol',
    monthTheme: 'auto', // 'auto' or 1..12
    dailyStudyTargetMin: 60,
    dailyReviewGoal: 25,
    ieltsTarget: 7.0,
    ieltsCurrent: 6.0,
    hskCurrent: 2,
    hskTarget: 4
  };

  function load(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (raw == null) return JSON.parse(JSON.stringify(fallback));
      return JSON.parse(raw);
    } catch (e) {
      return JSON.parse(JSON.stringify(fallback));
    }
  }
  function save(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {
      toast('Bộ nhớ trình duyệt đã đầy — hãy xuất JSON sao lưu!', 'err');
    }
  }

  function todayKey(d = new Date()) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function dateKeyOffset(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return todayKey(d);
  }

  // Crisp Lucide-style inline SVG icons (zero external dependency, works offline)
  const SVG_PATHS = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/><path d="m9 16 2 2 4-4"/>',
    journal: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"/><path d="M9 7h6M9 11h6"/>',
    vocab: '<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>',
    layers: '<path d="m12 2 9 5-9 5-9-5 9-5z"/><path d="m3 12 9 5 9-5"/><path d="m3 17 9 5 9-5"/>',
    grad: '<path d="m22 10-10-5L2 10l10 5 10-5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
    languages: '<path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
    chart: '<path d="M3 3v18h18"/><rect x="7" y="10" width="3" height="7" rx="1"/><rect x="12" y="6" width="3" height="11" rx="1"/><rect x="17" y="13" width="3" height="4" rx="1"/>',
    radar: '<polygon points="12 2 21 8.5 18 20 6 20 3 8.5"/><polygon points="12 7 16.5 10.2 15 16 9 16 7.5 10.2"/>',
    zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    inbox: '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
    compass: '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    menu: '<line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>',
    more: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>',
    star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
    headphones: '<path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/>'
  };

  function icon(name, size = 18) {
    const p = SVG_PATHS[name] || SVG_PATHS.home;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  }

  // Toast helper
  let toastWrap;
  function toast(msg, type = '') {
    if (!toastWrap) {
      toastWrap = document.createElement('div');
      toastWrap.className = 'swm-toast-wrap';
      document.body.appendChild(toastWrap);
    }
    const el = document.createElement('div');
    el.className = 'swm-toast ' + type;
    el.textContent = msg;
    toastWrap.appendChild(el);
    setTimeout(() => el.remove(), 2800);
  }

  // Monthly theme controller
  function getPrefs() {
    return Object.assign({}, DEFAULT_PREFS, load(K.prefs, DEFAULT_PREFS));
  }
  function setPrefs(patch) {
    const next = Object.assign(getPrefs(), patch);
    save(K.prefs, next);
    applyMonthTheme();
    return next;
  }
  function activeMonth() {
    const p = getPrefs();
    if (p.monthTheme && p.monthTheme !== 'auto') return Math.min(12, Math.max(1, Number(p.monthTheme) || 12));
    return new Date().getMonth() + 1;
  }
  function applyMonthTheme() {
    const m = activeMonth();
    document.documentElement.dataset.month = String(m);
    document.querySelectorAll('.month-dot').forEach(b => b.classList.toggle('on', Number(b.dataset.month) === m));
    const lbl = document.getElementById('monthLabel');
    const info = MONTHS[m - 1];
    if (lbl && info) lbl.textContent = info.name;
  }

  // Habits & logs helpers
  function getHabits() {
    let h = load(K.habits, null);
    if (!Array.isArray(h)) {
      h = DEFAULT_HABITS.map(x => Object.assign({}, x));
      save(K.habits, h);
    }
    return h;
  }
  function saveHabits(list) { save(K.habits, list); }

  function getHabitLogs() { return load(K.habitLogs, {}); } // { 'YYYY-MM-DD': { [habitId]: true } }
  function toggleHabit(habitId, dateStr = todayKey()) {
    const logs = getHabitLogs();
    if (!logs[dateStr]) logs[dateStr] = {};
    const next = !logs[dateStr][habitId];
    if (next) logs[dateStr][habitId] = true;
    else delete logs[dateStr][habitId];
    save(K.habitLogs, logs);
    // Also log a study session automatically when completing a habit with targetMin
    if (next) {
      const h = getHabits().find(x => x.id === habitId);
      if (h && h.targetMin > 0) {
        addSession({ date: dateStr, minutes: h.targetMin, lang: h.lang || 'en', skill: h.skill || 'general', note: h.title, habitId: h.id });
      }
    }
    return next;
  }

  function getGoals() { return load(K.goals, []); }
  function saveGoals(list) { save(K.goals, list); }

  function getSessions() { return load(K.sessions, []); }
  function addSession(s) {
    const list = getSessions();
    list.unshift({
      id: typeof makeId === 'function' ? makeId() : String(Date.now()),
      date: s.date || todayKey(),
      minutes: Math.max(1, Number(s.minutes) || 15),
      lang: s.lang || 'en',
      skill: s.skill || 'general',
      note: s.note || '',
      habitId: s.habitId || '',
      createdAt: new Date().toISOString()
    });
    save(K.sessions, list);
    return list;
  }

  function getJournal() { return load(K.journal, []); }
  function saveJournal(list) { save(K.journal, list); }

  function getBalance() { return load(K.balance, {}); } // { 'YYYY-MM': { en_listen: 7, ... , note: '' } }
  function saveBalance(obj) { save(K.balance, obj); }

  function getChinese() {
    return load(K.chinese, {
      grammar: [
        { id: 'zh-g1', level: 'HSK 2', pattern: '把 + Tân ngữ + Động từ + Thành phần khác', meaning: 'Câu chữ 把: nhấn mạnh sự tác động lên tân ngữ làm thay đổi trạng thái/vị trí.', example: '我把作业做完了。(Wǒ bǎ zuòyè zuò wán le.) — Tôi đã làm xong bài tập.', mistake: 'Quên bổ ngữ sau động từ (sai: 我把书看 → đúng: 我把书看完了).', note: '' },
        { id: 'zh-g2', level: 'HSK 3', pattern: '越来越 + Tính từ / Động từ tâm lý', meaning: 'Càng ngày càng...', example: '你的中文越来越好了。(Nǐ de Zhōngwén yuèláiyuè hǎo le.) — Tiếng Trung của bạn càng ngày càng tốt.', mistake: 'Không dùng thêm 很 trước tính từ (sai: 越来越很好).', note: '' },
        { id: 'zh-g3', level: 'HSK 4', pattern: '虽然……，但是……', meaning: 'Tuy rằng... nhưng...', example: '虽然汉字有点难，但是很有意思。— Tuy chữ Hán hơi khó nhưng rất thú vị.', mistake: 'Trong tiếng Trung cần cặp liên từ đầy đủ để câu tự nhiên.', note: '' }
      ],
      reading: [],
      listening: [],
      speaking: [],
      writing: [],
      mistakes: []
    });
  }
  function saveChinese(obj) { save(K.chinese, obj); }

  function getLanguages() {
    let list = load(K.langs, null);
    if (!Array.isArray(list) || !list.length) {
      list = DEFAULT_LANGS.map(x => Object.assign({}, x));
      save(K.langs, list);
    }
    return list;
  }
  function saveLanguages(list) { save(K.langs, list); }

  function getIeltsMeta() {
    return load(K.ieltsMeta, {
      listening: [], reading: [], writing: [], speaking: [], grammar: []
    });
  }
  function saveIeltsMeta(obj) { save(K.ieltsMeta, obj); }

  function getDictations() {
    const list = load(K.dictation, []);
    return Array.isArray(list) ? list : [];
  }
  function saveDictations(list) {
    save(K.dictation, Array.isArray(list) ? list : []);
  }
  function getNotes() {
    const list = load(K.notes, []);
    return Array.isArray(list) ? list : [];
  }
  function saveNotes(list) {
    save(K.notes, Array.isArray(list) ? list : []);
  }
  function getBlogs() {
    const list = load(K.blogs, []);
    return Array.isArray(list) ? list : [];
  }
  function saveBlogs(list) { save(K.blogs, Array.isArray(list) ? list : []); }
  function getIeltsTests() {
    const list = load(K.ieltsTests, []);
    return Array.isArray(list) ? list : [];
  }
  function saveIeltsTests(list) { save(K.ieltsTests, Array.isArray(list) ? list : []); }
  function getQuestionBank() {
    let list = load(K.questionBank, null);
    if (!Array.isArray(list)) {
      list = [];
      ['Cambridge IELTS 15', 'Cambridge IELTS 16', 'Cambridge IELTS 17', 'Cambridge IELTS 18', 'Cambridge IELTS 19', 'Cambridge IELTS 20'].forEach(book => {
        for (let t = 1; t <= 4; t++) {
          list.push({ id: `qb-${book.slice(-2)}-t${t}-l`, book, testNum: `Test ${t}`, skill: 'Listening', totalQuestions: 40, status: 'not_started' });
          list.push({ id: `qb-${book.slice(-2)}-t${t}-r`, book, testNum: `Test ${t}`, skill: 'Reading', totalQuestions: 40, status: 'not_started' });
        }
      });
      save(K.questionBank, list);
    }
    return list;
  }
  function saveQuestionBank(list) { save(K.questionBank, Array.isArray(list) ? list : []); }
  function getImportLog() { return load(K.importLog, null); }
  function saveImportLog(obj) { save(K.importLog, obj); }
  function dictationStats() {
    const list = getDictations();
    const totalLessons = list.length;
    const completedLessons = list.filter(l => l.status === 'completed').length;
    const inProgressLessons = list.filter(l => l.status === 'in_progress').length;
    const totalSentences = list.reduce((a, l) => a + (Array.isArray(l.sentences) ? l.sentences.length : 0), 0);
    const completedSentences = list.reduce((a, l) => a + (Array.isArray(l.sentences) ? l.sentences.filter(s => s.done).length : 0), 0);
    const totalVocabSaved = list.reduce((a, l) => a + (Array.isArray(l.savedWordIds) ? l.savedWordIds.length : 0), 0);
    const totalMinutes = Math.round(list.reduce((a, l) => a + (Number(l.studySeconds) || 0), 0) / 60);
    const completionRate = totalSentences ? Math.round((completedSentences / totalSentences) * 100) : 0;
    return { totalLessons, completedLessons, inProgressLessons, totalSentences, completedSentences, totalVocabSaved, totalMinutes, completionRate };
  }

  // Streak calculator (combines habit completions, study sessions, vocab additions, and review events)
  function activeDatesSet() {
    const s = new Set();
    const logs = getHabitLogs();
    Object.keys(logs).forEach(d => { if (Object.keys(logs[d] || {}).length) s.add(d); });
    getSessions().forEach(x => { if (x.date) s.add(x.date); });
    getJournal().forEach(j => { if (j.date) s.add(j.date); });
    getDictations().forEach(d => { if (d.date && d.status !== 'not_started') s.add(d.date); });
    if (typeof events !== 'undefined' && Array.isArray(events)) {
      events.forEach(e => { if (e && !e.deleted && e.at) s.add(e.at.slice(0, 10)); });
    }
    if (typeof items !== 'undefined' && Array.isArray(items)) {
      items.forEach(x => { if (x && x.createdAt && x.title !== 'Dữ liệu gốc') s.add(x.createdAt.slice(0, 10)); });
    }
    return s;
  }

  function calcStreak() {
    const active = activeDatesSet();
    let streak = 0;
    let d = new Date();
    if (!active.has(todayKey(d))) {
      d.setDate(d.getDate() - 1);
    }
    while (active.has(todayKey(d))) {
      streak++;
      d.setDate(d.getDate() - 1);
    }
    return streak;
  }

  // View Registry for new views so they integrate cleanly with setView() & render()
  const extraViews = new Map(); // id -> renderFn
  function registerView(id, renderFn) {
    extraViews.set(id, renderFn);
  }

  function exportExtraData() {
    return {
      swmHabitsV1: getHabits(),
      swmHabitLogsV1: getHabitLogs(),
      swmGoalsV1: getGoals(),
      swmSessionsV1: getSessions(),
      swmJournalV1: getJournal(),
      swmBalanceV1: getBalance(),
      swmChineseV1: getChinese(),
      swmLangsV1: getLanguages(),
      swmPrefsV1: getPrefs(),
      swmIeltsMetaV1: getIeltsMeta(),
      swmDictationV1: getDictations(),
      swmNotesV1: getNotes(),
      swmBlogsV1: getBlogs(),
      swmIeltsTestsV1: getIeltsTests(),
      swmQuestionBankV1: getQuestionBank()
    };
  }

  function importExtraData(data) {
    if (!data || typeof data !== 'object') return 0;
    let n = 0;
    Object.values(K).forEach(key => {
      if (data[key] != null) {
        save(key, data[key]);
        n++;
      }
    });
    if (n) applyMonthTheme();
    return n;
  }

  window.SWM = {
    K, MONTHS, icon, toast, todayKey, dateKeyOffset,
    load, save,
    getPrefs, setPrefs, activeMonth, applyMonthTheme,
    getHabits, saveHabits, getHabitLogs, toggleHabit,
    getGoals, saveGoals,
    getSessions, addSession,
    getJournal, saveJournal,
    getBalance, saveBalance,
    getChinese, saveChinese,
    getLanguages, saveLanguages,
    getIeltsMeta, saveIeltsMeta,
    getDictations, saveDictations, dictationStats,
    getNotes, saveNotes,
    getBlogs, saveBlogs,
    getIeltsTests, saveIeltsTests,
    getQuestionBank, saveQuestionBank,
    getImportLog, saveImportLog,
    activeDatesSet, calcStreak,
    registerView, extraViews,
    exportExtraData, importExtraData
  };

  applyMonthTheme();
})();
