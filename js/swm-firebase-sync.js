/* ===== StudywithMinYeol: Firebase Spark Plan (100% Free) Auth + Incremental Firestore Sync =====
 * CHỈ SỬ DỤNG 2 DỊCH VỤ MIỄN PHÍ TRÊN SPARK PLAN:
 *   1. Firebase Authentication (Google Sign-In / Email & Password — không dùng SMS/Phone Auth)
 *   2. Cloud Firestore (1 GiB lưu trữ, 50.000 reads/ngày, 20.000 writes/ngày — KHÔNG dùng Cloud Functions / Cloud Storage)
 * TỐI ƯU QUOTA SPARK:
 *   - Chỉ tải thay đổi mới qua truy vấn `where('updatedAt', '>', lastCursor)` (không đọc lại toàn bộ DB mỗi lần mở trang).
 *   - Tự tạm dừng listener khi ẩn tab, chỉ đẩy các bản ghi thực sự thay đổi sau debounce 2.5 giây.
 *   - Khóa đăng ký công khai trên giao diện; chỉ tài khoản chủ sở hữu được phép truy cập qua firestore.rules.
 */
(() => {
  const FB_VER = '11.1.0';
  const ADMIN_EMAIL = 'maithuatwork@gmail.com';
  const ADMIN_UID = 'yrYMGSkXXVV4svPgCTxf1d5qWg33';
  const FB_CFG_KEY = 'swmFirebaseConfigV1';
  const FB_CURSOR_KEY = 'swmPublicCursorV1';
  const FB_MIGRATED_KEY = 'swmPublicMigratedV1';
  const FB_PENDING_KEY = 'swmFbPendingStoresV1';
  const FB_LAST_FULL_KEY = 'swmPublicLastFullSyncV1';
  const FB_CREATED_AT_KEY = 'swmFbCreatedAtV1';
  const FB_VERSIONS_KEY = 'swmFbVersionsV1';
  const FB_HYDRATION_KEY = 'swmPublicHydrationV1';
  const FB_SYNCED_HASHES_KEY = 'swmFbSyncedHashesV1';
  const FB_PENDING_DELETES_KEY = 'swmFbPendingDeletesV1';
  const TOMBSTONE_KEY = 'swmTombstonesV1';
  const DEVICE_KEY = 'swmDeviceIdV1';
  const CONFLICT_KEY = 'swmConflictsV1';
  const CURSOR_OVERLAP_MS = 60000;
  const FULL_RECONCILE_MS = 24 * 60 * 60 * 1000;
  const RETRY_BACKOFF_MS = [5000, 15000, 30000, 60000];
  let retryAttempt = 0;
  let retryTimer = null;
  let lastSyncError = '';
  let hydratedColsThisSession = new Set();

  // Official Shared Public Community DB Sync States
  const SYNC_LABELS = {
    local:          '🌐 Dữ liệu Public',
    loading:        '☁️ Đang tải dữ liệu Public...',
    pending:        '🕓 Chờ đồng bộ Cloud',
    syncing:        '☁️ Đang đồng bộ...',
    synced:         '☁️ Đã đồng bộ',
    offline:        '📴 Offline',
    auth_required:  '🔐 Cần đăng nhập để đồng bộ',
    error:          '⚠️ Lỗi đồng bộ'
  };

  // Everyone Can Contribute: ANY authenticated user can add, edit, delete shared study data!
  function canContribute(u) {
    return !!u;
  }
  // Admin check is ONLY for system/legacy-migration tools, NEVER for study CRUD!
  function isAdminUser(u) {
    return !!(u && u.uid === ADMIN_UID && u.emailVerified && String(u.email || '').toLowerCase() === ADMIN_EMAIL);
  }
  function getVersionsMap() { return safeParse(rawGetItem.call(localStorage, FB_VERSIONS_KEY), {}); }
  function setRecordMeta(hKey, patch) {
    const map = getVersionsMap();
    map[hKey] = Object.assign({}, map[hKey] || {}, patch || {});
    try { rawSetItem.call(localStorage, FB_VERSIONS_KEY, JSON.stringify(map)); } catch (_) {}
  }

  const ARRAY_STORE_COLLECTION = {
    englishPocketV3:  'items',
    swmNotesV1:       'notes',
    swmBlogsV1:       'blogs',
    swmStructuresV1:  'structures',
    swmConfusingV1:   'confusing',
    swmReadingsV1:    'readings',
    swmReadingVocabV1:'reading_vocab',
    swmHabitsV1:      'planner',
    swmGoalsV1:       'planner',
    swmSessionsV1:    'planner',
    swmDictationV1:   'dictation',
    swmIeltsTestsV1:  'ielts',
    swmQuestionBankV1:'ielts',
    swmListeningV1:   'ielts',
    swmJournalV1:     'journal',
    swmLangsV1:       'languages',
    spmEventsV1:      'legacy',
    spmLessonsV1:     'legacy',
    spmSentsV1:       'legacy',
    spmLogsV1:        'legacy',
    spmIdeasV1:       'legacy',
    spmIdeaLinksV1:   'legacy',
    spmVersionsV1:    'legacy',
    spmVLogsV1:       'legacy',
    spmKL:            'legacy',
    spmLNotes:        'legacy'
  };

  // Strictly User-Scoped Private Stores -> users/{authenticatedUid}/{collection}/{docId}
  // NEVER synced to public/master!
  const PRIVATE_ARRAY_STORE_COLLECTION = {
    swmReadingAnnotationsV1: 'reading_vocab',
    swmReadingPracticeV1:    'reading_practice'
  };

  // Strictly User-Scoped Private Preferences -> users/{authenticatedUid}/preferences/{prefId}
  const PRIVATE_PREFS_DOC = {
    swmReadingViewPrefsV1: 'reading_view'
  };

  const META_STORE_DOC = {
    swmPrefsV1:     'profile',
    spmTheme:       'profile',
    swmIeltsMetaV1: 'profile',
    swmHabitLogsV1: 'maps',
    swmBalanceV1:   'maps',
    swmChineseV1:   'maps'
  };

  const ALL_ARRAY_KEYS = Object.keys(ARRAY_STORE_COLLECTION);
  const ALL_META_KEYS = Object.keys(META_STORE_DOC);
  const UNIQUE_COLLECTIONS = [...new Set(Object.values(ARRAY_STORE_COLLECTION))];

  const ALL_PRIVATE_ARRAY_KEYS = Object.keys(PRIVATE_ARRAY_STORE_COLLECTION);
  const ALL_PRIVATE_PREFS_KEYS = Object.keys(PRIVATE_PREFS_DOC);
  const ALL_PRIVATE_KEYS = ALL_PRIVATE_ARRAY_KEYS.concat(ALL_PRIVATE_PREFS_KEYS);
  const UNIQUE_PRIVATE_COLLECTIONS = [...new Set(Object.values(PRIVATE_ARRAY_STORE_COLLECTION))];
  const ALL_BACKUP_KEYS = ALL_ARRAY_KEYS.concat(ALL_META_KEYS, ALL_PRIVATE_KEYS);

  const PRIV_OWNER_UID_KEY = 'swmPrivateOwnerUidV1';
  const PRIV_PENDING_KEY = 'swmPrivatePendingV1';
  const PRIV_PENDING_DEL_KEY = 'swmPrivatePendingDeletesV1';
  const PRIV_STASH_PREFIX = 'swmPrivateStashV1:';
  const PRIV_HYDRATED_KEY = 'swmPrivateHydratedV1';

  let fbApp = null, fbAuth = null, fbDb = null, fbMod = null;
  let currentUser = null;
  let unsubscribers = [];
  let privateUnsubscribers = [];
  let activePrivateUid = '';
  let isApplyingCloud = false;
  let pushTimers = {};
  let privatePushTimers = {};
  const lastRecordHash = {};
  const privateLastRecordHash = {};
  let hydratedPrivateColsThisSession = new Set();

  const rawSetItem = Storage.prototype.setItem;
  const rawGetItem = Storage.prototype.getItem;
  const rawRemoveItem = Storage.prototype.removeItem;

  function getDeviceId() {
    let d = rawGetItem.call(localStorage, DEVICE_KEY);
    if (!d) { d = 'dev-' + Math.random().toString(36).slice(2, 10); rawSetItem.call(localStorage, DEVICE_KEY, d); }
    return d;
  }

  function getFirebaseConfig() {
    try {
      const saved = JSON.parse(rawGetItem.call(localStorage, FB_CFG_KEY) || 'null');
      if (saved && saved.apiKey && saved.projectId) return saved;
    } catch (_) {}
    const c = window.SWM_FIREBASE_CONFIG;
    return (c && c.apiKey && c.projectId) ? c : null;
  }

  function getCursors() { return safeParse(rawGetItem.call(localStorage, FB_CURSOR_KEY), {}); }
  function setCursor(colName, iso) {
    if (!iso) return;
    const c = getCursors();
    if (!c[colName] || iso > c[colName]) {
      c[colName] = iso;
      rawSetItem.call(localStorage, FB_CURSOR_KEY, JSON.stringify(c));
    }
  }
  function getPendingStores() { return new Set(safeParse(rawGetItem.call(localStorage, FB_PENDING_KEY), [])); }
  function markStorePending(storeKey) {
    const s = getPendingStores(); s.add(storeKey);
    rawSetItem.call(localStorage, FB_PENDING_KEY, JSON.stringify([...s]));
  }
  function clearStorePending(storeKey) {
    const s = getPendingStores();
    if (s.delete(storeKey)) rawSetItem.call(localStorage, FB_PENDING_KEY, JSON.stringify([...s]));
  }
  function fastHash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(36) + ':' + str.length;
  }
  function getSyncedHashes() { return safeParse(rawGetItem.call(localStorage, FB_SYNCED_HASHES_KEY), {}); }
  function saveSyncedHashes(map) {
    try { rawSetItem.call(localStorage, FB_SYNCED_HASHES_KEY, JSON.stringify(map)); } catch (_) {}
  }
  function getPendingDeletes() { return safeParse(rawGetItem.call(localStorage, FB_PENDING_DELETES_KEY), {}); }
  function savePendingDeletes(map) {
    try { rawSetItem.call(localStorage, FB_PENDING_DELETES_KEY, JSON.stringify(map)); } catch (_) {}
  }
  function addPendingDelete(storeKey, recId, deletedAtIso) {
    const pd = getPendingDeletes();
    pd[`${storeKey}:${recId}`] = deletedAtIso || new Date().toISOString();
    savePendingDeletes(pd);
  }
  function removePendingDelete(storeKey, recId) {
    const pd = getPendingDeletes();
    const k = `${storeKey}:${recId}`;
    if (k in pd) { delete pd[k]; savePendingDeletes(pd); }
  }
  function computeSignedOutState() {
    if (!navigator.onLine) return 'offline';
    return isCloudHydrated() ? 'synced' : 'local';
  }
  function recordLocalTombstone(storeKey, recId, deletedAtIso) {
    const tb = safeParse(rawGetItem.call(localStorage, TOMBSTONE_KEY), {});
    tb[`${storeKey}:${recId}`] = deletedAtIso || new Date().toISOString();
    rawSetItem.call(localStorage, TOMBSTONE_KEY, JSON.stringify(tb));
  }
  function isValidIso(val) {
    return typeof val === 'string' && val.trim().length >= 1 && val.trim().length <= 64 && Number.isFinite(Date.parse(val));
  }
  function getCreatedAtMap() { return safeParse(rawGetItem.call(localStorage, FB_CREATED_AT_KEY), {}); }
  function setKnownCreatedAt(storeKey, recId, iso) {
    if (!isValidIso(iso)) return;
    const map = getCreatedAtMap();
    const k = `${storeKey}:${recId}`;
    if (map[k] !== iso) {
      map[k] = iso;
      rawSetItem.call(localStorage, FB_CREATED_AT_KEY, JSON.stringify(map));
    }
  }
  function clearKnownCreatedAt(storeKey, recId) {
    const map = getCreatedAtMap();
    const k = `${storeKey}:${recId}`;
    if (k in map) {
      delete map[k];
      rawSetItem.call(localStorage, FB_CREATED_AT_KEY, JSON.stringify(map));
    }
  }
  // Authoritative createdAt resolution:
  // 1) Existing Firestore createdAt (cached in swmFbCreatedAtV1) -> immutable on active updates
  // 2) Valid rec.createdAt
  // 3) Valid rec.at (legacy stores like spmEventsV1, spmKL)
  // 4) Generate nowIso once and stamp back into the local record before syncing (never a fake fixed date)
  function resolveRecordCreatedAt(storeKey, rec, nowIso) {
    const idStr = String(rec.id);
    const known = getCreatedAtMap()[`${storeKey}:${idStr}`];
    let resolved = '';
    if (isValidIso(known)) resolved = known;
    else if (isValidIso(rec.createdAt)) resolved = String(rec.createdAt).trim();
    else if (isValidIso(rec.at)) resolved = String(rec.at).trim();
    else resolved = nowIso;

    let mutatedLocal = false;
    if (rec.createdAt !== resolved) {
      rec.createdAt = resolved;
      mutatedLocal = true;
    }
    return { createdAt: resolved, mutatedLocal };
  }
  function scheduleRetry() {
    if (retryTimer) return;
    const wait = RETRY_BACKOFF_MS[Math.min(retryAttempt, RETRY_BACKOFF_MS.length - 1)];
    retryAttempt++;
    retryTimer = setTimeout(() => {
      retryTimer = null;
      flushPendingStores();
    }, wait);
  }
  async function flushPendingStores() {
    if (!canContribute(currentUser) || !navigator.onLine) return;
    const pending = [...getPendingStores()];
    for (const k of pending) {
      await pushStoreDiff(k);
    }
    await flushPrivatePendingStores(currentUser.uid);
  }
  window.addEventListener('online', () => { retryAttempt = 0; flushPendingStores(); });

  function getHydration() {
    return safeParse(rawGetItem.call(localStorage, FB_HYDRATION_KEY), { hydrated: false, lastSyncAt: '' });
  }
  function saveHydration(patch) {
    const next = Object.assign(getHydration(), patch || {});
    rawSetItem.call(localStorage, FB_HYDRATION_KEY, JSON.stringify(next));
    return next;
  }
  function isCloudHydrated() { return !!getHydration().hydrated; }

  // Ensure sole Firebase Sync Status pill + visible Header Account/Login button exist in header
  function ensureSyncPill() {
    let pill = document.getElementById('swmSyncPill');
    if (!pill) {
      pill = document.createElement('button');
      pill.id = 'swmSyncPill';
      pill.type = 'button';
      pill.className = 'swm-sync-pill';
      pill.title = 'Trạng thái đồng bộ dữ liệu Public (nhấn để xem chi tiết)';
      const hdrRight = document.querySelector('header .header-right');
      if (hdrRight) hdrRight.insertBefore(pill, hdrRight.firstChild);
    }
    pill.onclick = openSyncStatusModal;
    ensureAccountButton();
    return pill;
  }

  function ensureAccountButton() {
    let btn = document.getElementById('swmAccountBtn');
    if (!btn) {
      btn = document.createElement('button');
      btn.id = 'swmAccountBtn';
      btn.type = 'button';
      btn.className = 'swm-account-btn';
      btn.onclick = openAdminModal;
      const hdrRight = document.querySelector('header .header-right');
      if (hdrRight) hdrRight.appendChild(btn);
    }
    if (canContribute(currentUser)) {
      const shortName = currentUser.displayName || String(currentUser.email || currentUser.uid || 'User').split('@')[0];
      btn.classList.add('is-admin');
      btn.title = `Đã đăng nhập: ${currentUser.email || currentUser.uid} (có quyền đóng góp dữ liệu chung)`;
      btn.innerHTML = `<span class="swm-acc-av">${isAdminUser(currentUser) ? '🌸' : '👤'}</span><span class="swm-acc-lbl">${esc(shortName.slice(0, 14))}</span>`;
    } else {
      btn.classList.remove('is-admin');
      btn.title = 'Đăng nhập hoặc tạo tài khoản để đóng góp dữ liệu chung';
      btn.innerHTML = `<span class="swm-acc-av">👤</span><span class="swm-acc-lbl">Đăng nhập</span>`;
    }
    return btn;
  }

  function applyRoleClasses() {
    const signedIn = canContribute(currentUser);
    const admin = isAdminUser(currentUser);
    document.body.classList.toggle('swm-signed-in', signedIn);
    document.body.classList.toggle('swm-guest', !signedIn);
    document.body.classList.toggle('swm-admin', admin);
    document.body.classList.remove('swm-readonly');
    ensureAccountButton();
  }
  applyRoleClasses();

  // Unified Guest Write-Guard: buttons stay visible, clicking any add/edit/delete prompts login!
  const WRITE_GUARD_SEL = [
    '#quickAddNoteBtn', '#mQuickSaveBtn', '[data-edit]', '[data-done]',
    '[data-hb-new]', '[data-hb-edit]', '[data-goal-new]', '[data-goal-inc]',
    '[data-goal-done]', '[data-goal-del]', '[data-vflag]', '[data-ev]',
    '#eSave', '#eDel', '#saveBtn', '#ssAdd', '#swmAddStructBtn', '#swmAddConfBtn',
    '#blNewBtn', '#blSaveBtn', '#blDelBtn', '#rdNewBtn', '#lstNewBtn',
    '#trAddBtn', '#qbAddBtn', '#nbNewBtn', '#dictNewBtn', '#jnNewBtn',
    '#lgAddBtn', '#zhAddBtn', '[data-view="quick"]', '[data-view="inbox"]'
  ].join(',');

  function requireLoginForContribute(e) {
    if (canContribute(currentUser)) return false;
    if (e) { e.preventDefault(); e.stopImmediatePropagation(); }
    if (window.SWM && SWM.toast) {
      SWM.toast('Bạn cần đăng nhập để đóng góp hoặc chỉnh sửa dữ liệu.', 'err');
    }
    openAdminModal('Bạn cần đăng nhập để đóng góp hoặc chỉnh sửa dữ liệu.');
    return true;
  }

  document.addEventListener('click', e => {
    if (canContribute(currentUser)) return;
    if (e.target.closest('#swmAdminDlg') || e.target.closest('#swmSyncStatusDlg')) return;
    const hit = e.target.closest(WRITE_GUARD_SEL);
    if (hit) requireLoginForContribute(e);
  }, true);

  let lastSyncState = 'local';
  let lastSyncStatusText = SYNC_LABELS.local;
  function setPill(state, customText = '') {
    lastSyncState = state;
    const text = customText || SYNC_LABELS[state] || SYNC_LABELS.local;
    lastSyncStatusText = text;
    const pill = ensureSyncPill();
    if (!pill) return;
    pill.dataset.state = state;
    pill.textContent = text;
    const admStat = document.getElementById('swmAdmSyncState');
    if (admStat) admStat.textContent = text;
  }

  function openSyncStatusModal() {
    let dlg = document.getElementById('swmSyncStatusDlg');
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'swmSyncStatusDlg';
      dlg.className = 'swm-admin-dlg';
      dlg.addEventListener('close', () => { dlg.innerHTML = ''; });
      document.body.appendChild(dlg);
    }
    const cfg = getFirebaseConfig();
    const hyd = getHydration();
    const pendingCnt = getPendingStores().size;
    const pendingDelCnt = Object.keys(getPendingDeletes()).length;
    const isSignedIn = canContribute(currentUser);

    dlg.innerHTML = `
      <div class="d-head">
        <h3 style="margin:0;color:var(--accent,#A52A42)">🌐 Trạng thái Dữ liệu Public & Đồng bộ</h3>
        <button type="button" class="icon" id="ssCloseBtn" aria-label="Đóng">✕</button>
      </div>
      <div class="swm-admin-card" style="margin-top:10px">
        <div><b>Trạng thái hiện tại:</b> ${esc(lastSyncStatusText)}</div>
        <div><b>Mô hình dữ liệu:</b> Shared Public Master DB (<code>public/master</code>) · Cộng đồng cùng đóng góp</div>
        <div><b>Quyền truy cập:</b> ${isSignedIn ? '✅ Đã đăng nhập (Đọc + Thêm/Sửa/Xóa dữ liệu chung)' : '👁️ Khách truy cập (Đọc dữ liệu Public, đăng nhập để đóng góp)'}</div>
        ${isSignedIn ? `<div><b>Tài khoản:</b> ${esc(currentUser.email || currentUser.uid)}</div>` : ''}
        <div><b>Cập nhật từ Cloud gần nhất:</b> ${hyd.lastSyncAt ? esc(hyd.lastSyncAt.slice(0, 19).replace('T', ' ')) : 'Chưa có'}</div>
        ${(isSignedIn || pendingCnt || pendingDelCnt) ? `<div><b>Thay đổi chờ đẩy (Pending):</b> ${pendingCnt} kho${pendingDelCnt ? ` · ${pendingDelCnt} mục xóa mềm` : ''}</div>` : ''}
        <div><b>Dữ liệu Public:</b> ${hyd.hydrated ? '✅ Đã đồng bộ mới nhất' : '⏳ Đang tải từ Firestore...'}</div>
        ${lastSyncError ? `<div style="color:#B22D45"><b>Lỗi gần nhất:</b> ${esc(lastSyncError)}</div>` : ''}
      </div>
      <div class="row" style="justify-content:space-between;margin-top:14px;gap:8px;flex-wrap:wrap">
        ${isSignedIn
          ? '<button type="button" id="ssRetryBtn">🔄 Đồng bộ ngay</button>'
          : '<button type="button" class="soft" id="ssLoginBtn">🔐 Đăng nhập / Tạo tài khoản</button>'}
        <button type="button" class="secondary" id="ssCloseBtn2">Đóng</button>
      </div>
    `;
    dlg.querySelector('#ssCloseBtn').onclick = dlg.querySelector('#ssCloseBtn2').onclick = () => dlg.close();
    const loginBtn = dlg.querySelector('#ssLoginBtn');
    if (loginBtn) {
      loginBtn.onclick = () => { dlg.close(); openAdminModal(); };
    }
    const retryBtn = dlg.querySelector('#ssRetryBtn');
    if (retryBtn) {
      retryBtn.onclick = async () => {
        lastSyncError = '';
        setPill('syncing');
        await flushPendingStores();
        if (!unsubscribers.length) startPublicListeners();
        dlg.close();
        SWM.toast('Đã kích hoạt đồng bộ lại với Firebase ♡', 'ok');
      };
    }
    if (!dlg.open) dlg.showModal();
  }

  // Record immediate local-first bootstrap timing (UI already rendered from localStorage!)
  if (window.SWM_PERF) {
    window.SWM_PERF.localBootstrapMs = Math.round(performance.now() - window.SWM_PERF.navStart);
  }
  setPill(computeSignedOutState());
  window.addEventListener('offline', () => setPill('offline'));
  window.addEventListener('online', () => {
    retryAttempt = 0;
    if (canContribute(currentUser)) {
      setPill(getPendingStores().size ? 'syncing' : 'synced');
      flushPendingStores();
    } else {
      setPill(computeSignedOutState());
    }
  });

  function safeParse(raw, fb) {
    try { return raw == null ? fb : JSON.parse(raw); } catch (_) { return fb; }
  }

  function docSafeId(storeKey, id) {
    const clean = String(id).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 90);
    return `${storeKey}__${clean}`;
  }

  function seedLocalHashes() {
    const saved = getSyncedHashes();
    const isFirstSeed = Object.keys(saved).length === 0;
    const nextSaved = isFirstSeed ? {} : saved;
    ALL_ARRAY_KEYS.forEach(k => {
      const arr = safeParse(rawGetItem.call(localStorage, k), []);
      if (Array.isArray(arr)) {
        arr.forEach(r => {
          if (r && r.id) {
            const json = JSON.stringify(r);
            const hKey = `${k}:${r.id}`;
            lastRecordHash[hKey] = json;
            if (isFirstSeed) nextSaved[hKey] = fastHash(json);
          }
        });
      }
    });
    if (isFirstSeed && Object.keys(nextSaved).length > 0) saveSyncedHashes(nextSaved);
  }
  seedLocalHashes();

  async function loadFirebaseSdk() {
    if (fbMod) return fbMod;
    const base = `https://www.gstatic.com/firebasejs/${FB_VER}`;
    const [appMod, authMod, fsMod] = await Promise.all([
      import(`${base}/firebase-app.js`),
      import(`${base}/firebase-auth.js`),
      import(`${base}/firebase-firestore.js`)
    ]);
    fbMod = { ...appMod, ...authMod, ...fsMod };
    return fbMod;
  }

  async function ensureAuthPersistence() {
    if (!fbAuth || !fbMod || !fbMod.setPersistence) return;
    try {
      if (fbMod.indexedDBLocalPersistence) {
        await fbMod.setPersistence(fbAuth, fbMod.indexedDBLocalPersistence);
        return;
      }
    } catch (_) {}
    try {
      if (fbMod.browserLocalPersistence) {
        await fbMod.setPersistence(fbAuth, fbMod.browserLocalPersistence);
      }
    } catch (_) {}
  }

  let initPromise = null;
  async function initFirebase() {
    if (initPromise) return initPromise;
    initPromise = (async () => {
      const cfg = getFirebaseConfig();
      if (!cfg) return false;
      try {
        const m = await loadFirebaseSdk();
        if (!fbApp) {
          fbApp = m.getApps().length ? m.getApps()[0] : m.initializeApp(cfg);
          if (window.SWM_PERF && !window.SWM_PERF.firebaseSdkInitMs) {
            window.SWM_PERF.firebaseSdkInitMs = Math.round(performance.now() - window.SWM_PERF.navStart);
          }
          // Initialize Auth strictly once with durable persistence (IndexedDB -> LocalStorage) for PC & iPhone PWA
          if (!fbAuth) {
            try {
              fbAuth = m.initializeAuth(fbApp, {
                persistence: [m.indexedDBLocalPersistence, m.browserLocalPersistence].filter(Boolean),
                popupRedirectResolver: m.browserPopupRedirectResolver
              });
            } catch (_) {
              fbAuth = m.getAuth(fbApp);
              await ensureAuthPersistence();
            }
          }
          try {
            fbDb = m.initializeFirestore(fbApp, {
              localCache: m.persistentLocalCache({ tabManager: m.persistentMultipleTabManager() })
            });
          } catch (_) {
            fbDb = m.getFirestore(fbApp);
          }

          // Start Public Read realtime listeners IMMEDIATELY (NO login required!)
          if (navigator.onLine) setPill('loading');
          startPublicListeners();

          m.onAuthStateChanged(fbAuth, user => {
            if (window.SWM_PERF && !window.SWM_PERF.authRestoreMs) {
              window.SWM_PERF.authRestoreMs = Math.round(performance.now() - window.SWM_PERF.navStart);
            }
            const nextUid = user ? user.uid : '';
            currentUser = user;
            handlePrivateAccountTransition(nextUid);
            applyRoleClasses();
            if (canContribute(user)) {
              const hasPending = getPendingStores().size > 0 || Object.keys(getPendingDeletes()).length > 0 || getPrivatePendingStores(nextUid).size > 0;
              if (navigator.onLine && hasPending && isCloudHydrated()) {
                setPill('syncing');
                flushPendingStores();
              } else if (navigator.onLine) {
                setPill(isCloudHydrated() ? 'synced' : 'loading');
              }
            } else {
              // Guest: keep Public listeners running, private data cleared & isolated!
              lastSyncError = '';
              setPill(navigator.onLine ? (isCloudHydrated() ? 'synced' : 'local') : 'offline');
            }
            if (adminDlg && adminDlg.open) renderAdminModal();
            if (typeof render === 'function') render();
          });
        }
        return true;
      } catch (err) {
        initPromise = null;
        if (adminDlg && adminDlg.open) renderAdminModal('Không thể kết nối dịch vụ: ' + err.message);
        return false;
      }
    })();
    return initPromise;
  }

  function stopListeners() {
    unsubscribers.forEach(u => { try { u(); } catch (_) {} });
    unsubscribers = [];
  }

  function stopPrivateListeners() {
    privateUnsubscribers.forEach(u => { try { u(); } catch (_) {} });
    privateUnsubscribers = [];
    Object.keys(privatePushTimers).forEach(k => { clearTimeout(privatePushTimers[k]); delete privatePushTimers[k]; });
  }

  // Pause listeners when tab is hidden to save Spark Plan quota; resume on focus
  document.addEventListener('visibilitychange', () => {
    if (!fbDb || !fbMod) return;
    if (document.hidden) {
      stopListeners();
      stopPrivateListeners();
    } else {
      startPublicListeners();
      if (currentUser && currentUser.uid) startPrivateListeners(currentUser.uid);
    }
  });

  // ===== Shared Public Master DB Realtime Listeners (Public Read — NO login required!) =====
  function startPublicListeners(forceFullOverride = false) {
    if (!fbDb || !fbMod || unsubscribers.length) return;
    const m = fbMod;
    const lastFull = Number(rawGetItem.call(localStorage, FB_LAST_FULL_KEY) || 0);
    const forceFull = forceFullOverride || !lastFull || (Date.now() - lastFull) > FULL_RECONCILE_MS;
    const cursors = forceFull ? {} : getCursors();
    if (forceFull) rawSetItem.call(localStorage, FB_LAST_FULL_KEY, String(Date.now()));

    UNIQUE_COLLECTIONS.forEach(colName => {
      const colRef = m.collection(fbDb, 'public', 'master', colName);
      const since = cursors[colName] || '';
      let safeSince = '';
      if (since) {
        const ms = Date.parse(since);
        safeSince = Number.isFinite(ms) ? new Date(Math.max(0, ms - CURSOR_OVERLAP_MS)).toISOString() : since;
      }
      const qRef = safeSince ? m.query(colRef, m.where('updatedAt', '>=', safeSince)) : colRef;

      const unsub = m.onSnapshot(qRef, { includeMetadataChanges: true }, snap => {
        // Track server-confirmed cloud hydration per collection (never delete local data on incomplete cache snapshot)
        if (!snap.metadata.fromCache && !snap.metadata.hasPendingWrites) {
          hydratedColsThisSession.add(colName);
          if (hydratedColsThisSession.size >= UNIQUE_COLLECTIONS.length) {
            const wasHydrated = isCloudHydrated();
            saveHydration({ hydrated: true, lastSyncAt: new Date().toISOString() });
            if (window.SWM_PERF && !window.SWM_PERF.cloudHydrationMs) {
              window.SWM_PERF.cloudHydrationMs = Math.round(performance.now() - window.SWM_PERF.navStart);
            }
            if (!wasHydrated) flushPendingStores();
          }
        }
        if (snap.empty) {
          if (!navigator.onLine) setPill('offline');
          else if (getPendingStores().size) setPill('pending');
          else setPill('synced');
          return;
        }
        const byStore = {};
        let maxUpd = since;
        snap.docs.forEach(d => {
          const rec = d.data();
          if (!rec || !rec.storeKey) return;
          if (rec.updatedAt && rec.updatedAt > maxUpd) maxUpd = rec.updatedAt;
          if (!byStore[rec.storeKey]) byStore[rec.storeKey] = [];
          byStore[rec.storeKey].push(rec);
        });
        // Only advance cursor from server-confirmed snapshots (never from local cache or unconfirmed writes)
        if (!snap.metadata.fromCache && !snap.metadata.hasPendingWrites && maxUpd && maxUpd !== since) {
          setCursor(colName, maxUpd);
        }

        isApplyingCloud = true;
        let uiDirty = false;
        Object.entries(byStore).forEach(([storeKey, remoteDocs]) => {
          if (!ARRAY_STORE_COLLECTION[storeKey]) return;
          const localArr = safeParse(rawGetItem.call(localStorage, storeKey), []);
          const localMap = new Map((Array.isArray(localArr) ? localArr : []).filter(x => x && x.id).map(x => [String(x.id), x]));
          const conflicts = safeParse(rawGetItem.call(localStorage, CONFLICT_KEY), []);
          const localDev = getDeviceId();
          let changed = false, conflictAdded = 0;

          remoteDocs.forEach(rd => {
            const payload = rd.data;
            const recId = String((payload && payload.id) || rd.id || '');
            if (!recId) return;
            const cur = localMap.get(recId);
            const hKey = `${storeKey}:${recId}`;
            const serverMs = (rd.serverUpdatedAt && typeof rd.serverUpdatedAt.toMillis === 'function') ? rd.serverUpdatedAt.toMillis() : 0;
            const tRem = serverMs || (Date.parse(rd.updatedAt || (payload && payload.updatedAt) || 0) || 0);
            const locMeta = getVersionsMap()[hKey] || {};
            const tLoc = cur ? (Date.parse(cur.updatedAt || cur.createdAt || 0) || 0) : 0;
            const remVer = Number(rd.version) || 1;
            const remBy = String(rd.updatedBy || '');
            const remCreatedBy = String(rd.createdBy || '');

            if (rd.deleted) {
              const tDel = serverMs || (Date.parse(rd.deletedAt || rd.updatedAt || 0) || 0);
              recordLocalTombstone(storeKey, recId, rd.deletedAt || rd.updatedAt);
              clearKnownCreatedAt(storeKey, recId);
              removePendingDelete(storeKey, recId);
              setRecordMeta(hKey, { v: remVer, createdBy: remCreatedBy || locMeta.createdBy || '', serverMs });
              if (cur && tDel >= tLoc) {
                localMap.delete(recId);
                delete lastRecordHash[hKey];
                const sh = getSyncedHashes();
                if (hKey in sh) { delete sh[hKey]; saveSyncedHashes(sh); }
                changed = true;
              }
              return;
            }
            if (!payload) return;
            // Respect pending local tombstone: do not resurrect a record deleted while offline!
            const pendDelIso = getPendingDeletes()[hKey];
            if (pendDelIso && (Date.parse(pendDelIso) || 0) >= tRem) {
              return;
            }
            if (isValidIso(rd.createdAt)) {
              setKnownCreatedAt(storeKey, recId, rd.createdAt);
              if (!isValidIso(payload.createdAt)) payload.createdAt = rd.createdAt;
            }
            setRecordMeta(hKey, { v: remVer, createdBy: remCreatedBy || locMeta.createdBy || '', serverMs });

            const curJson = cur ? JSON.stringify(cur) : '';
            const remJson = JSON.stringify(payload);
            if (!cur) {
              localMap.set(recId, payload);
              lastRecordHash[hKey] = remJson;
              const sh = getSyncedHashes(); sh[hKey] = fastHash(remJson); saveSyncedHashes(sh);
              changed = true;
            } else if (curJson !== remJson) {
              const curDev = String(cur.deviceId || localDev);
              const remDev = String(rd.deviceId || payload.deviceId || '');
              const myUid = currentUser ? currentUser.uid : '';
              const differentContributor = !!(remBy && myUid && remBy !== myUid) || (curDev !== remDev);
              const hasLocalPending = getPendingStores().has(storeKey) && (getSyncedHashes()[hKey] !== fastHash(curJson));
              const remoteNewer = (remVer > (locMeta.v || 0)) || (serverMs && locMeta.serverMs && serverMs > locMeta.serverMs) || (tRem > tLoc) || (tRem === tLoc && remDev > curDev);
              // Protect unconfirmed local pending edits from being blindly overwritten by cloud!
              const remoteWins = !hasLocalPending && remoteNewer;
              if (remoteWins) {
                if (differentContributor) {
                  conflicts.unshift({
                    id: 'cf-' + Date.now() + '-' + recId,
                    storeKey, recordId: recId,
                    savedAt: new Date().toISOString(),
                    updatedBy: remBy,
                    backupCopy: cur
                  });
                  conflictAdded++;
                }
                localMap.set(recId, payload);
                lastRecordHash[hKey] = remJson;
                const sh = getSyncedHashes(); sh[hKey] = fastHash(remJson); saveSyncedHashes(sh);
                changed = true;
              } else if (differentContributor) {
                // Local wins, but preserve remote concurrent edit in conflict log so zero data is lost
                conflicts.unshift({
                  id: 'cf-' + Date.now() + '-' + recId,
                  storeKey, recordId: recId,
                  savedAt: new Date().toISOString(),
                  updatedBy: remBy,
                  backupCopy: payload
                });
                conflictAdded++;
              }
            } else {
              const sh = getSyncedHashes();
              if (sh[hKey] !== fastHash(remJson)) { sh[hKey] = fastHash(remJson); saveSyncedHashes(sh); }
            }
          });

          if (changed) {
            const mergedArr = [...localMap.values()];
            rawSetItem.call(localStorage, storeKey, JSON.stringify(mergedArr));
            if (storeKey === 'englishPocketV3' && typeof items !== 'undefined') {
              items.length = 0; mergedArr.forEach(x => items.push(x));
            } else if (storeKey === 'spmEventsV1' && typeof events !== 'undefined') {
              events.length = 0; mergedArr.forEach(x => events.push(x));
            }
            uiDirty = true;
          }
          if (conflictAdded) rawSetItem.call(localStorage, CONFLICT_KEY, JSON.stringify(conflicts.slice(0, 50)));
        });
        isApplyingCloud = false;

        if (!navigator.onLine) setPill('offline');
        else if (snap.metadata.hasPendingWrites) setPill('syncing');
        else if (getPendingStores().size) setPill('pending');
        else {
          lastSyncError = '';
          saveHydration({ lastSyncAt: new Date().toISOString() });
          setPill('synced');
        }

        if (uiDirty && typeof render === 'function') render();
      }, err => {
        lastSyncError = err && err.message ? err.message : 'Lỗi kết nối Firestore';
        setPill('error');
      });
      unsubscribers.push(unsub);
    });

    ['profile', 'maps'].forEach(metaId => {
      const ref = m.doc(fbDb, 'public', 'master', 'meta', metaId);
      const unsub = m.onSnapshot(ref, snap => {
        if (!snap.exists()) return;
        const d = snap.data();
        if (!d || !d.stores) return;
        isApplyingCloud = true;
        let uiDirty = false;
        Object.entries(d.stores).forEach(([k, val]) => {
          if (META_STORE_DOC[k] !== metaId || val == null) return;
          const str = k === 'spmTheme' ? String(val) : JSON.stringify(val);
          if (rawGetItem.call(localStorage, k) !== str) {
            rawSetItem.call(localStorage, k, str);
            uiDirty = true;
          }
        });
        isApplyingCloud = false;
        if (uiDirty) {
          if (typeof applyTheme === 'function') applyTheme();
          if (typeof SWM !== 'undefined' && SWM.applyMonthTheme) SWM.applyMonthTheme();
          if (typeof render === 'function') render();
        }
      });
      unsubscribers.push(unsub);
    });
  }

  // ===== Authenticated Contributor Diff-Based Auto-Save to Shared Public Master DB (public/master/...) =====
  async function pushStoreDiff(storeKey) {
    if (!canContribute(currentUser) || !fbDb || !fbMod) return;
    const m = fbMod;
    const uid = currentUser.uid;
    const devId = getDeviceId();
    const nowIso = new Date().toISOString();

    if (META_STORE_DOC[storeKey]) {
      const metaId = META_STORE_DOC[storeKey];
      const storesPatch = {};
      ALL_META_KEYS.filter(k => META_STORE_DOC[k] === metaId).forEach(k => {
        const raw = rawGetItem.call(localStorage, k);
        if (raw != null) storesPatch[k] = k === 'spmTheme' ? raw : safeParse(raw, {});
      });
      setPill(navigator.onLine ? 'syncing' : 'offline');
      try {
        await m.setDoc(m.doc(fbDb, 'public', 'master', 'meta', metaId), {
          updatedAt: nowIso, deviceId: devId, stores: storesPatch, serverUpdatedAt: m.serverTimestamp()
        }, { merge: true });
        clearStorePending(storeKey);
        retryAttempt = 0;
        lastSyncError = '';
        saveHydration({ lastSyncAt: new Date().toISOString() });
        if (navigator.onLine) setPill(getPendingStores().size ? 'pending' : 'synced');
      } catch (err) {
        lastSyncError = err && err.message ? err.message : 'Lỗi đồng bộ cài đặt';
        markStorePending(storeKey);
        setPill(navigator.onLine ? 'error' : 'offline');
        scheduleRetry();
      }
      return;
    }

    const colName = ARRAY_STORE_COLLECTION[storeKey];
    if (!colName) return;
    const arr = safeParse(rawGetItem.call(localStorage, storeKey), []);
    if (!Array.isArray(arr)) return;
    // Guard for new devices: never push an empty array before initial cloud hydration completes!
    if (!arr.length && !isCloudHydrated()) return;

    const currentIds = new Set();
    const ops = [];
    const syncedHashes = getSyncedHashes();
    const pendingDeletes = getPendingDeletes();
    let localArrStamped = false;
    arr.forEach(r => {
      if (!r || !r.id) return;
      const idStr = String(r.id);
      currentIds.add(idStr);
      const hKey = `${storeKey}:${idStr}`;
      const preJson = JSON.stringify(r);
      const preHash = fastHash(preJson);
      if (lastRecordHash[hKey] !== preJson || syncedHashes[hKey] !== preHash) {
        const { createdAt, mutatedLocal } = resolveRecordCreatedAt(storeKey, r, nowIso);
        if (mutatedLocal) localArrStamped = true;
        const json = mutatedLocal ? JSON.stringify(r) : preJson;
        ops.push({ type: 'upsert', id: idStr, data: r, createdAt, hKey, json, hash: fastHash(json) });
      }
    });

    if (localArrStamped) {
      // Persist newly stamped createdAt back to localStorage BEFORE syncing (via rawSetItem to avoid re-triggering debounce)
      rawSetItem.call(localStorage, storeKey, JSON.stringify(arr));
    }

    const delIds = new Set();
    Object.keys(lastRecordHash).forEach(hKey => {
      if (hKey.startsWith(storeKey + ':')) {
        const oldId = hKey.slice(storeKey.length + 1);
        if (!currentIds.has(oldId)) delIds.add(oldId);
      }
    });
    Object.keys(pendingDeletes).forEach(hKey => {
      if (hKey.startsWith(storeKey + ':')) {
        const oldId = hKey.slice(storeKey.length + 1);
        if (!currentIds.has(oldId)) delIds.add(oldId);
      }
    });
    delIds.forEach(oldId => {
      const hKey = `${storeKey}:${oldId}`;
      ops.push({ type: 'delete', id: oldId, hKey, deletedAt: pendingDeletes[hKey] || nowIso });
    });

    if (!ops.length) { clearStorePending(storeKey); return; }
    setPill(navigator.onLine ? 'syncing' : 'offline');

    try {
      const core = window.SWMSyncCore;
      if (!core || typeof core.runChunkedPublicTransactions !== 'function') {
        throw new Error('Thiếu module SWMSyncCore.');
      }
      const { conflicts: txConflicts } = await core.runChunkedPublicTransactions({
        db: fbDb,
        fsMod: m,
        uid,
        devId,
        colName,
        storeKey,
        ops,
        nowIso,
        docSafeId,
        chunkSize: 10,
        getBaseMeta: (hKey) => getVersionsMap()[hKey] || {},
        onChunkCommitted: (committedMeta) => {
          if (committedMeta.chunkConflicts && committedMeta.chunkConflicts.length) {
            // Persist chunk conflicts IMMEDIATELY after each committed chunk so a failure in a later chunk NEVER loses them!
            const prevC = safeParse(rawGetItem.call(localStorage, CONFLICT_KEY), []);
            rawSetItem.call(localStorage, CONFLICT_KEY, JSON.stringify(committedMeta.chunkConflicts.concat(prevC).slice(0, 50)));
          }
          const sh = getSyncedHashes();
          for (const { op, status, finalVer, finalCreatedBy, finalCreatedAt, cloudDoc } of (committedMeta.stepMeta || [])) {
            if (status === 'conflict_skipped' && cloudDoc) {
              // Keep newer Cloud doc authoritative; user's conflicting local edit is archived in swmConflictsV1!
              const cloudJson = JSON.stringify(cloudDoc.data || {});
              lastRecordHash[op.hKey] = cloudJson;
              sh[op.hKey] = fastHash(cloudJson);
              removePendingDelete(storeKey, op.id);
              setRecordMeta(op.hKey, { v: finalVer, createdBy: finalCreatedBy });
              continue;
            }
            if (op.type === 'delete') {
              delete lastRecordHash[op.hKey];
              delete sh[op.hKey];
              clearKnownCreatedAt(storeKey, op.id);
              removePendingDelete(storeKey, op.id);
              recordLocalTombstone(storeKey, op.id, op.deletedAt || nowIso);
            } else {
              lastRecordHash[op.hKey] = op.json;
              sh[op.hKey] = op.hash;
              removePendingDelete(storeKey, op.id);
              setKnownCreatedAt(storeKey, op.id, finalCreatedAt);
            }
            setRecordMeta(op.hKey, { v: finalVer, createdBy: finalCreatedBy });
          }
          saveSyncedHashes(sh);
        }
      });
      if (txConflicts.length) {
        if (window.SWM && SWM.toast) {
          SWM.toast(`⚠️ Phát hiện ${txConflicts.length} xung đột sửa đồng thời — bản trước đã được sao lưu trong Tài khoản.`, 'err');
        }
      }
      clearStorePending(storeKey);
      retryAttempt = 0;
      lastSyncError = '';
      saveHydration({ lastSyncAt: new Date().toISOString() });
      if (navigator.onLine) setPill(getPendingStores().size ? 'pending' : 'synced');
    } catch (err) {
      lastSyncError = err && err.message ? err.message : 'Lỗi ghi Firestore';
      markStorePending(storeKey);
      setPill(navigator.onLine ? 'error' : 'offline');
      scheduleRetry();
    }
  }

  // =========================================================================
  // STRICTLY USER-SCOPED PRIVATE SYNC ENGINE (users/{uid}/...)
  // Handles:
  //   - swmReadingAnnotationsV1 -> users/{uid}/reading_vocab/{docId}
  //   - swmReadingPracticeV1    -> users/{uid}/reading_practice/{docId}
  //   - swmReadingViewPrefsV1   -> users/{uid}/preferences/reading_view
  // Guarantees:
  //   - Zero private data written to public/master
  //   - Sign-out & account switching NEVER expose cached data from previous UID
  //   - Offline private edits stay stashed & bound to their original UID
  //   - Stale sessions CANNOT write to another user's Firestore path
  // =========================================================================

  function getPrivatePendingMap() { return safeParse(rawGetItem.call(localStorage, PRIV_PENDING_KEY), {}); }
  function getPrivatePendingStores(uid) {
    if (!uid) return new Set();
    const map = getPrivatePendingMap();
    return new Set(Array.isArray(map[uid]) ? map[uid] : []);
  }
  function markPrivateStorePending(uid, storeKey) {
    if (!uid) return;
    const map = getPrivatePendingMap();
    const s = new Set(Array.isArray(map[uid]) ? map[uid] : []);
    s.add(storeKey);
    map[uid] = [...s];
    rawSetItem.call(localStorage, PRIV_PENDING_KEY, JSON.stringify(map));
  }
  function clearPrivateStorePending(uid, storeKey) {
    if (!uid) return;
    const map = getPrivatePendingMap();
    const s = new Set(Array.isArray(map[uid]) ? map[uid] : []);
    if (s.delete(storeKey)) {
      map[uid] = [...s];
      rawSetItem.call(localStorage, PRIV_PENDING_KEY, JSON.stringify(map));
    }
  }
  function getPrivatePendingDeletes(uid) {
    if (!uid) return {};
    const map = safeParse(rawGetItem.call(localStorage, PRIV_PENDING_DEL_KEY), {});
    return (map[uid] && typeof map[uid] === 'object') ? map[uid] : {};
  }
  function addPrivatePendingDelete(uid, storeKey, recId, deletedAtIso) {
    if (!uid) return;
    const map = safeParse(rawGetItem.call(localStorage, PRIV_PENDING_DEL_KEY), {});
    if (!map[uid] || typeof map[uid] !== 'object') map[uid] = {};
    map[uid][`${storeKey}:${recId}`] = deletedAtIso || new Date().toISOString();
    rawSetItem.call(localStorage, PRIV_PENDING_DEL_KEY, JSON.stringify(map));
  }
  function removePrivatePendingDelete(uid, storeKey, recId) {
    if (!uid) return;
    const map = safeParse(rawGetItem.call(localStorage, PRIV_PENDING_DEL_KEY), {});
    if (map[uid] && (`${storeKey}:${recId}` in map[uid])) {
      delete map[uid][`${storeKey}:${recId}`];
      rawSetItem.call(localStorage, PRIV_PENDING_DEL_KEY, JSON.stringify(map));
    }
  }
  function isPrivateHydrated(uid) {
    if (!uid) return false;
    const map = safeParse(rawGetItem.call(localStorage, PRIV_HYDRATED_KEY), {});
    return !!map[uid];
  }
  function markPrivateHydrated(uid) {
    if (!uid) return;
    const map = safeParse(rawGetItem.call(localStorage, PRIV_HYDRATED_KEY), {});
    map[uid] = new Date().toISOString();
    rawSetItem.call(localStorage, PRIV_HYDRATED_KEY, JSON.stringify(map));
  }

  function stashPrivateStateForUid(uid) {
    if (!uid) return;
    const stores = {};
    ALL_PRIVATE_KEYS.forEach(k => {
      const raw = rawGetItem.call(localStorage, k);
      if (raw != null) stores[k] = raw;
    });
    try {
      rawSetItem.call(localStorage, PRIV_STASH_PREFIX + uid, JSON.stringify({
        uid,
        stashedAt: new Date().toISOString(),
        stores
      }));
    } catch (_) {}
  }

  function clearActivePrivateLocalStores() {
    isApplyingCloud = true;
    try {
      ALL_PRIVATE_KEYS.forEach(k => rawRemoveItem.call(localStorage, k));
      Object.keys(privateLastRecordHash).forEach(k => delete privateLastRecordHash[k]);
    } finally {
      isApplyingCloud = false;
    }
  }

  function restorePrivateStateForUid(uid) {
    if (!uid) return;
    const stash = safeParse(rawGetItem.call(localStorage, PRIV_STASH_PREFIX + uid), null);
    if (!stash || stash.uid !== uid || !stash.stores) return;
    isApplyingCloud = true;
    try {
      ALL_PRIVATE_KEYS.forEach(k => {
        if (typeof stash.stores[k] === 'string') {
          rawSetItem.call(localStorage, k, stash.stores[k]);
        }
      });
    } finally {
      isApplyingCloud = false;
    }
  }

  function seedPrivateHashes(uid) {
    Object.keys(privateLastRecordHash).forEach(k => delete privateLastRecordHash[k]);
    if (!uid) return;
    ALL_PRIVATE_ARRAY_KEYS.forEach(k => {
      const arr = safeParse(rawGetItem.call(localStorage, k), []);
      if (Array.isArray(arr)) {
        arr.forEach(r => {
          if (r && r.id) privateLastRecordHash[`${uid}:${k}:${r.id}`] = JSON.stringify(r);
        });
      }
    });
  }

  function handlePrivateAccountTransition(nextUid) {
    const cleanNext = String(nextUid || '');
    const storedOwner = String(rawGetItem.call(localStorage, PRIV_OWNER_UID_KEY) || '');
    const prevUid = activePrivateUid || storedOwner;

    if (prevUid && prevUid !== cleanNext) {
      // Stash outgoing user's local private state (including any offline edits) under their own UID, then WIPE active keys!
      stashPrivateStateForUid(prevUid);
      stopPrivateListeners();
      clearActivePrivateLocalStores();
      hydratedPrivateColsThisSession = new Set();
    }

    activePrivateUid = cleanNext;
    if (!cleanNext) {
      // Guest / signed out: ensure zero leftover private data from any previous user remains visible
      stopPrivateListeners();
      if (storedOwner) {
        clearActivePrivateLocalStores();
        rawRemoveItem.call(localStorage, PRIV_OWNER_UID_KEY);
      }
      return;
    }

    // Authenticated user signed in or switched accounts
    if (storedOwner !== cleanNext) {
      clearActivePrivateLocalStores();
      restorePrivateStateForUid(cleanNext);
      rawSetItem.call(localStorage, PRIV_OWNER_UID_KEY, cleanNext);
    }
    seedPrivateHashes(cleanNext);
    startPrivateListeners(cleanNext);
  }

  function startPrivateListeners(uid) {
    if (!fbDb || !fbMod || !uid) return;
    stopPrivateListeners();
    const m = fbMod;
    hydratedPrivateColsThisSession = new Set();

    UNIQUE_PRIVATE_COLLECTIONS.forEach(colName => {
      const colRef = m.collection(fbDb, 'users', uid, colName);
      const unsub = m.onSnapshot(colRef, { includeMetadataChanges: true }, snap => {
        // Stale-session guard: ignore snapshot if user signed out or switched accounts
        if (!currentUser || currentUser.uid !== uid || activePrivateUid !== uid) return;
        if (!snap.metadata.fromCache && !snap.metadata.hasPendingWrites) {
          hydratedPrivateColsThisSession.add(colName);
          if (hydratedPrivateColsThisSession.size >= UNIQUE_PRIVATE_COLLECTIONS.length) {
            markPrivateHydrated(uid);
            flushPrivatePendingStores(uid);
          }
        }
        if (snap.empty) return;
        const byStore = {};
        snap.docs.forEach(d => {
          const rec = d.data();
          if (!rec || !rec.storeKey || PRIVATE_ARRAY_STORE_COLLECTION[rec.storeKey] !== colName) return;
          if (!byStore[rec.storeKey]) byStore[rec.storeKey] = [];
          byStore[rec.storeKey].push(rec);
        });

        isApplyingCloud = true;
        let uiDirty = false;
        try {
          Object.entries(byStore).forEach(([storeKey, remoteDocs]) => {
            const localArr = safeParse(rawGetItem.call(localStorage, storeKey), []);
            const localMap = new Map((Array.isArray(localArr) ? localArr : []).filter(x => x && x.id).map(x => [String(x.id), x]));
            const pendDeletes = getPrivatePendingDeletes(uid);
            let changed = false;

            remoteDocs.forEach(rd => {
              const payload = rd.data;
              const recId = String((payload && payload.id) || rd.id || '');
              if (!recId) return;
              const hKey = `${uid}:${storeKey}:${recId}`;
              const metaKey = `u:${uid}:${storeKey}:${recId}`;
              const serverMs = (rd.serverUpdatedAt && typeof rd.serverUpdatedAt.toMillis === 'function') ? rd.serverUpdatedAt.toMillis() : 0;
              const tRem = serverMs || (Date.parse(rd.updatedAt || (payload && payload.updatedAt) || 0) || 0);
              const cur = localMap.get(recId);
              const tLoc = cur ? (Date.parse(cur.updatedAt || cur.createdAt || 0) || 0) : 0;
              const remVer = Number(rd.version) || 1;

              if (rd.deleted) {
                const tDel = serverMs || (Date.parse(rd.deletedAt || rd.updatedAt || 0) || 0);
                removePrivatePendingDelete(uid, storeKey, recId);
                setRecordMeta(metaKey, { v: remVer, createdBy: uid, serverMs });
                if (cur && tDel >= tLoc) {
                  localMap.delete(recId);
                  delete privateLastRecordHash[hKey];
                  changed = true;
                }
                return;
              }
              if (!payload) return;
              const pendDelIso = pendDeletes[`${storeKey}:${recId}`];
              if (pendDelIso && (Date.parse(pendDelIso) || 0) >= tRem) return;

              if (isValidIso(rd.createdAt)) {
                setKnownCreatedAt(`u:${uid}:${storeKey}`, recId, rd.createdAt);
                if (!isValidIso(payload.createdAt)) payload.createdAt = rd.createdAt;
              }
              setRecordMeta(metaKey, { v: remVer, createdBy: uid, serverMs });

              const curJson = cur ? JSON.stringify(cur) : '';
              const remJson = JSON.stringify(payload);
              const locMeta = getVersionsMap()[metaKey] || {};
              const remoteNewer = !cur || (remVer > (locMeta.v || 0)) || (tRem >= tLoc);
              if (curJson !== remJson && remoteNewer) {
                localMap.set(recId, payload);
                privateLastRecordHash[hKey] = remJson;
                changed = true;
              }
            });

            if (changed) {
              rawSetItem.call(localStorage, storeKey, JSON.stringify([...localMap.values()]));
              uiDirty = true;
            }
          });
        } finally {
          isApplyingCloud = false;
        }
        if (uiDirty && typeof render === 'function') render();
      }, err => {
        lastSyncError = err && err.message ? err.message : 'Lỗi đồng bộ dữ liệu cá nhân';
      });
      privateUnsubscribers.push(unsub);
    });

    ALL_PRIVATE_PREFS_KEYS.forEach(prefStoreKey => {
      const prefDocId = PRIVATE_PREFS_DOC[prefStoreKey];
      const ref = m.doc(fbDb, 'users', uid, 'preferences', prefDocId);
      const unsub = m.onSnapshot(ref, snap => {
        if (!currentUser || currentUser.uid !== uid || activePrivateUid !== uid) return;
        if (!snap.exists()) return;
        const d = snap.data();
        if (!d || !d.data || typeof d.data !== 'object') return;
        const str = JSON.stringify(d.data);
        if (rawGetItem.call(localStorage, prefStoreKey) !== str) {
          isApplyingCloud = true;
          try { rawSetItem.call(localStorage, prefStoreKey, str); } finally { isApplyingCloud = false; }
          if (typeof render === 'function') render();
        }
      });
      privateUnsubscribers.push(unsub);
    });
  }

  async function pushPrivateStoreDiff(storeKey, expectedUid) {
    // STRICT STALE-SESSION GUARD: verify live Firebase Auth UID matches expectedUid!
    const liveUid = (fbAuth && fbAuth.currentUser && fbAuth.currentUser.uid) || (currentUser && currentUser.uid) || '';
    const uid = expectedUid || liveUid;
    if (!uid || !liveUid || liveUid !== uid || activePrivateUid !== uid || !fbDb || !fbMod) return;
    const m = fbMod;
    const devId = getDeviceId();
    const nowIso = new Date().toISOString();

    if (PRIVATE_PREFS_DOC[storeKey]) {
      const prefDocId = PRIVATE_PREFS_DOC[storeKey];
      const raw = rawGetItem.call(localStorage, storeKey);
      const dataObj = safeParse(raw, null);
      if (!dataObj || typeof dataObj !== 'object' || Array.isArray(dataObj)) return;
      try {
        await m.setDoc(m.doc(fbDb, 'users', uid, 'preferences', prefDocId), {
          id: prefDocId,
          updatedAt: nowIso,
          deviceId: devId,
          data: dataObj,
          updatedBy: uid,
          serverUpdatedAt: m.serverTimestamp()
        }, { merge: true });
        clearPrivateStorePending(uid, storeKey);
      } catch (err) {
        lastSyncError = err && err.message ? err.message : 'Lỗi đồng bộ tùy chọn cá nhân';
        markPrivateStorePending(uid, storeKey);
        scheduleRetry();
      }
      return;
    }

    const colName = PRIVATE_ARRAY_STORE_COLLECTION[storeKey];
    if (!colName) return;
    const arr = safeParse(rawGetItem.call(localStorage, storeKey), []);
    if (!Array.isArray(arr)) return;
    if (!arr.length && !isPrivateHydrated(uid)) return;

    const currentIds = new Set();
    const ops = [];
    const pendDeletes = getPrivatePendingDeletes(uid);
    let localArrStamped = false;

    arr.forEach(r => {
      if (!r || !r.id) return;
      const idStr = String(r.id);
      currentIds.add(idStr);
      const hKey = `${uid}:${storeKey}:${idStr}`;
      const preJson = JSON.stringify(r);
      if (privateLastRecordHash[hKey] !== preJson) {
        const { createdAt, mutatedLocal } = resolveRecordCreatedAt(`u:${uid}:${storeKey}`, r, nowIso);
        if (mutatedLocal) localArrStamped = true;
        const json = mutatedLocal ? JSON.stringify(r) : preJson;
        ops.push({ type: 'upsert', id: idStr, data: r, createdAt, hKey, metaKey: `u:${uid}:${storeKey}:${idStr}`, json });
      }
    });
    if (localArrStamped) rawSetItem.call(localStorage, storeKey, JSON.stringify(arr));

    const delIds = new Set();
    Object.keys(privateLastRecordHash).forEach(hKey => {
      const pfx = `${uid}:${storeKey}:`;
      if (hKey.startsWith(pfx)) {
        const oldId = hKey.slice(pfx.length);
        if (!currentIds.has(oldId)) delIds.add(oldId);
      }
    });
    Object.keys(pendDeletes).forEach(dk => {
      if (dk.startsWith(storeKey + ':')) {
        const oldId = dk.slice(storeKey.length + 1);
        if (!currentIds.has(oldId)) delIds.add(oldId);
      }
    });
    delIds.forEach(oldId => {
      ops.push({
        type: 'delete',
        id: oldId,
        hKey: `${uid}:${storeKey}:${oldId}`,
        metaKey: `u:${uid}:${storeKey}:${oldId}`,
        deletedAt: pendDeletes[`${storeKey}:${oldId}`] || nowIso
      });
    });

    if (!ops.length) { clearPrivateStorePending(uid, storeKey); return; }

    try {
      const core = window.SWMSyncCore;
      if (!core || typeof core.runChunkedUserTransactions !== 'function') {
        throw new Error('Thiếu SWMSyncCore.runChunkedUserTransactions');
      }
      // Re-verify live UID immediately before transaction
      if (!fbAuth || !fbAuth.currentUser || fbAuth.currentUser.uid !== uid) return;
      await core.runChunkedUserTransactions({
        db: fbDb,
        fsMod: m,
        uid,
        devId,
        colName,
        storeKey,
        ops,
        nowIso,
        docSafeId,
        chunkSize: 10,
        getBaseMeta: (_hKey, id) => getVersionsMap()[`u:${uid}:${storeKey}:${id}`] || {},
        onChunkCommitted: (committedMeta) => {
          for (const { op, status, finalVer, finalCreatedAt } of (committedMeta.stepMeta || [])) {
            if (status === 'conflict_skipped') continue;
            if (op.type === 'delete') {
              delete privateLastRecordHash[op.hKey];
              removePrivatePendingDelete(uid, storeKey, op.id);
            } else {
              privateLastRecordHash[op.hKey] = op.json;
              removePrivatePendingDelete(uid, storeKey, op.id);
              setKnownCreatedAt(`u:${uid}:${storeKey}`, op.id, finalCreatedAt);
            }
            setRecordMeta(op.metaKey, { v: finalVer, createdBy: uid });
          }
        }
      });
      clearPrivateStorePending(uid, storeKey);
    } catch (err) {
      lastSyncError = err && err.message ? err.message : 'Lỗi ghi dữ liệu cá nhân';
      markPrivateStorePending(uid, storeKey);
      scheduleRetry();
    }
  }

  async function flushPrivatePendingStores(uid) {
    if (!uid || !currentUser || currentUser.uid !== uid || !navigator.onLine) return;
    const pending = [...getPrivatePendingStores(uid)];
    for (const k of pending) {
      await pushPrivateStoreDiff(k, uid);
    }
  }

  // ===== SAFE EXPLICIT LEGACY MIGRATION (READ-ONLY PLANNER + CONFIRMED EXECUTOR) =====
  // Identifies legacy reading_vocab / reading_practice records in public/master ONLY by
  // trustworthy ownership metadata (createdBy or data.ownerUid). NEVER infers ownership
  // from currentUser.uid, NEVER deletes original public/master records, NEVER overwrites
  // existing private records in users/{uid}, and requires explicit { confirmed: true }.
  async function planPrivateMigrationFromPublic() {
    if (!currentUser || !currentUser.uid || !fbDb || !fbMod) {
      throw new Error('Cần đăng nhập để kiểm tra kế hoạch migration cá nhân.');
    }
    const m = fbMod;
    const uid = currentUser.uid;
    const report = {
      targetUid: uid,
      scannedAt: new Date().toISOString(),
      eligible: [],         // trustworthy owner === uid, not yet in users/{uid}
      alreadyInPrivate: [], // duplicate / conflict in users/{uid} -> skipped, never overwritten
      otherOwner: [],       // trustworthy owner !== uid -> skipped, never copied
      unresolved: []        // missing / unknown ownership metadata -> reported, never migrated
    };

    for (const [storeKey, colName] of Object.entries(PRIVATE_ARRAY_STORE_COLLECTION)) {
      const pubSnap = await m.getDocs(m.collection(fbDb, 'public', 'master', colName));
      const privSnap = await m.getDocs(m.collection(fbDb, 'users', uid, colName));
      const existingPrivIds = new Set();
      privSnap.forEach(d => existingPrivIds.add(d.id));

      pubSnap.forEach(d => {
        const rec = d.data();
        if (!rec || rec.deleted) return;
        const payload = rec.data || {};
        const docStoreKey = rec.storeKey || storeKey;
        // Trustworthy ownership metadata ONLY — NEVER infer from currentUser!
        const ownerUid = (typeof rec.createdBy === 'string' && rec.createdBy.trim())
          ? rec.createdBy.trim()
          : ((typeof payload.ownerUid === 'string' && payload.ownerUid.trim()) ? payload.ownerUid.trim() : '');

        const entry = { docId: d.id, colName, storeKey: docStoreKey, ownerUid, record: rec };
        if (!ownerUid) {
          report.unresolved.push(entry);
        } else if (ownerUid !== uid) {
          report.otherOwner.push(entry);
        } else if (existingPrivIds.has(d.id)) {
          report.alreadyInPrivate.push(entry);
        } else {
          report.eligible.push(entry);
        }
      });
    }
    return report;
  }

  async function executePrivateMigrationFromPublic(plan, opts = {}) {
    if (!opts || opts.confirmed !== true) {
      throw new Error('Migration cá nhân yêu cầu xác nhận rõ ràng ({ confirmed: true }).');
    }
    if (!currentUser || !currentUser.uid || !plan || plan.targetUid !== currentUser.uid) {
      throw new Error('Phiên đăng nhập không khớp với kế hoạch migration.');
    }
    const uid = currentUser.uid;
    const m = fbMod;
    const devId = getDeviceId();
    const nowIso = new Date().toISOString();
    let copied = 0;
    let skippedExisting = 0;

    for (const item of (plan.eligible || [])) {
      const ref = m.doc(fbDb, 'users', uid, item.colName, item.docId);
      const snap = await m.getDoc(ref);
      if (snap.exists()) {
        // Idempotent & non-overwriting: NEVER overwrite existing private records!
        skippedExisting++;
        continue;
      }
      const orig = item.record;
      await m.setDoc(ref, {
        id: item.docId,
        storeKey: item.storeKey,
        data: orig.data || {},
        createdAt: isValidIso(orig.createdAt) ? orig.createdAt : nowIso,
        updatedAt: isValidIso(orig.updatedAt) ? orig.updatedAt : nowIso,
        createdBy: uid,
        updatedBy: uid,
        version: 1,
        deviceId: devId,
        deleted: false,
        deletedAt: null,
        serverUpdatedAt: m.serverTimestamp()
      });
      copied++;
    }
    // NEVER deletes original public/master records!
    return {
      targetUid: uid,
      copied,
      skippedExisting,
      unresolvedCount: (plan.unresolved || []).length,
      otherOwnerCount: (plan.otherOwner || []).length
    };
  }

  const prevSetItem = Storage.prototype.setItem;
  Storage.prototype.setItem = function (key, value) {
    prevSetItem.call(this, key, value);
    if (this !== localStorage || isApplyingCloud) return;

    // 1. Route Private User-Scoped Stores ONLY to users/{uid}/... (NEVER public/master!)
    if (PRIVATE_ARRAY_STORE_COLLECTION[key] || PRIVATE_PREFS_DOC[key]) {
      if (!currentUser || !currentUser.uid) return;
      const uid = currentUser.uid;
      markPrivateStorePending(uid, key);
      if (PRIVATE_ARRAY_STORE_COLLECTION[key]) {
        const nextArr = safeParse(value, []);
        if (Array.isArray(nextArr)) {
          const nextIds = new Set(nextArr.filter(x => x && x.id).map(x => String(x.id)));
          const nowIso = new Date().toISOString();
          const pfx = `${uid}:${key}:`;
          Object.keys(privateLastRecordHash).forEach(hKey => {
            if (hKey.startsWith(pfx)) {
              const oldId = hKey.slice(pfx.length);
              if (!nextIds.has(oldId)) {
                addPrivatePendingDelete(uid, key, oldId, nowIso);
                delete privateLastRecordHash[hKey];
              }
            }
          });
          nextIds.forEach(idStr => removePrivatePendingDelete(uid, key, idStr));
        }
      }
      if (privatePushTimers[key]) clearTimeout(privatePushTimers[key]);
      privatePushTimers[key] = setTimeout(() => pushPrivateStoreDiff(key, uid), 1500);
      return;
    }

    // 2. Route Shared Public Master Stores -> public/master/...
    if (ARRAY_STORE_COLLECTION[key] || META_STORE_DOC[key]) {
      // ANY authenticated contributor's edits are queued to Shared Public Master DB!
      // Unauthenticated guests cannot write to Firestore.
      if (!canContribute(currentUser)) return;
      markStorePending(key);
      if (ARRAY_STORE_COLLECTION[key]) {
        const nextArr = safeParse(value, []);
        if (Array.isArray(nextArr)) {
          const nextIds = new Set(nextArr.filter(x => x && x.id).map(x => String(x.id)));
          const nowIso = new Date().toISOString();
          Object.keys(lastRecordHash).forEach(hKey => {
            if (hKey.startsWith(key + ':')) {
              const oldId = hKey.slice(key.length + 1);
              if (!nextIds.has(oldId)) {
                recordLocalTombstone(key, oldId, nowIso);
                addPendingDelete(key, oldId, nowIso);
                delete lastRecordHash[hKey];
              }
            }
          });
          nextIds.forEach(idStr => removePendingDelete(key, idStr));
        }
      }
      setPill(navigator.onLine ? 'pending' : 'offline');
      if (pushTimers[key]) clearTimeout(pushTimers[key]);
      pushTimers[key] = setTimeout(() => pushStoreDiff(key), 2500);
    }
  };

  function countLocalRecords() {
    const summary = {};
    let total = 0;
    ALL_ARRAY_KEYS.forEach(k => {
      const arr = safeParse(rawGetItem.call(localStorage, k), []);
      const n = Array.isArray(arr) ? arr.filter(x => x && x.id).length : 0;
      if (n > 0) { summary[k] = n; total += n; }
    });
    return { summary, total };
  }

  // ===== Safe, Idempotent Migration: Legacy users/{uid}/... + LocalStorage + Tombstones -> Shared public/master/... =====
  async function migrateToPublicMaster() {
    if (!canContribute(currentUser) || !fbDb || !fbMod) {
      return SWM.toast('Hãy đăng nhập trước khi chạy migration.', 'err');
    }
    const m = fbMod;
    const uid = currentUser.uid;
    const devId = getDeviceId();
    const nowIso = new Date().toISOString();

    setPill('syncing', '🔍 Đang kiểm tra dữ liệu (public/master, users/{uid}, localStorage & tombstones)...');
    let legacyTotal = 0, localTotal = 0, existingPublicTotal = 0;
    const mergedByCol = {};
    const publicBackupSnapshot = {};
    const conflictsFound = [];
    const localTombstones = Object.assign({}, safeParse(rawGetItem.call(localStorage, TOMBSTONE_KEY), {}), getPendingDeletes());

    // Consistent timestamp extractor: NEVER treats missing updatedAt as newest (returns 0)!
    const tsOf = (obj) => {
      if (!obj) return 0;
      if (obj.serverUpdatedAt && typeof obj.serverUpdatedAt.toMillis === 'function') return obj.serverUpdatedAt.toMillis();
      if (isValidIso(obj.deletedAt)) return Date.parse(obj.deletedAt) || 0;
      if (isValidIso(obj.updatedAt)) return Date.parse(obj.updatedAt) || 0;
      if (isValidIso(obj.createdAt)) return Date.parse(obj.createdAt) || 0;
      return 0;
    };

    try {
      for (const colName of UNIQUE_COLLECTIONS) {
        const pubMap = new Map();
        const pubSnap = await m.getDocs(m.collection(fbDb, 'public', 'master', colName));
        pubSnap.forEach(d => { const v = d.data(); pubMap.set(d.id, v); existingPublicTotal++; });
        publicBackupSnapshot[colName] = [...pubMap.values()];

        const legMap = new Map();
        try {
          const legSnap = await m.getDocs(m.collection(fbDb, 'users', uid, colName));
          legSnap.forEach(d => { legMap.set(d.id, d.data()); legacyTotal++; });
        } catch (_) {}

        const merged = new Map(pubMap);
        const upsertCandidate = (dId, cand, sourceLabel) => {
          const cur = merged.get(dId);
          if (!cur) { merged.set(dId, cand); return; }
          const tCur = tsOf(cur);
          const tCand = tsOf(cand);
          const sameData = JSON.stringify(cur.data || {}) === JSON.stringify(cand.data || {}) && !!cur.deleted === !!cand.deleted;
          if (sameData) return; // Idempotent: identical record skipped
          // Tombstone wins if its timestamp >= active record timestamp
          if (cand.deleted && !cur.deleted && tCand >= tCur) {
            merged.set(dId, cand);
            return;
          }
          if (cur.deleted && !cand.deleted && tCur >= tCand) {
            return; // Keep deleted record deleted — NEVER resurrect!
          }
          if (tCand > tCur) {
            conflictsFound.push({ id: 'mig-' + Date.now() + '-' + dId, storeKey: cand.storeKey, recordId: dId, savedAt: nowIso, backupCopy: cur.data || {}, note: `Kept newer (${sourceLabel})` });
            merged.set(dId, cand);
          } else if (tCand === tCur) {
            conflictsFound.push({ id: 'mig-' + Date.now() + '-' + dId, storeKey: cand.storeKey, recordId: dId, savedAt: nowIso, backupCopy: cand.data || {}, note: `Timestamp tie (${sourceLabel})` });
          }
        };

        // 1. Merge legacy users/{uid} docs (preserving tombstones & original timestamps!)
        legMap.forEach((docData, dId) => {
          if (!docData || !docData.storeKey) return;
          upsertCandidate(dId, {
            id: dId,
            storeKey: docData.storeKey,
            data: docData.deleted ? {} : (docData.data || {}),
            createdAt: isValidIso(docData.createdAt) ? docData.createdAt : nowIso,
            updatedAt: isValidIso(docData.updatedAt) ? docData.updatedAt : (isValidIso(docData.createdAt) ? docData.createdAt : '1970-01-01T00:00:00.000Z'),
            createdBy: docData.createdBy || uid,
            updatedBy: uid,
            version: (Number(docData.version) || 0) + 1,
            deviceId: docData.deviceId || devId,
            deleted: !!docData.deleted,
            deletedAt: docData.deleted ? (isValidIso(docData.deletedAt) ? docData.deletedAt : nowIso) : null
          }, 'users/{uid}');
        });

        // 2. Merge localStorage records (skipping any record with a newer local tombstone!)
        ALL_ARRAY_KEYS.filter(k => ARRAY_STORE_COLLECTION[k] === colName).forEach(storeKey => {
          const arr = safeParse(rawGetItem.call(localStorage, storeKey), []);
          if (!Array.isArray(arr)) return;
          arr.forEach(r => {
            if (!r || !r.id) return;
            localTotal++;
            const hKey = `${storeKey}:${r.id}`;
            const dId = docSafeId(storeKey, r.id);
            const tbIso = localTombstones[hKey];
            const recUpd = isValidIso(r.updatedAt) ? r.updatedAt : (isValidIso(r.createdAt) ? r.createdAt : '');
            if (tbIso && (Date.parse(tbIso) || 0) >= (Date.parse(recUpd) || 0)) {
              upsertCandidate(dId, {
                id: dId, storeKey, data: {},
                createdAt: isValidIso(r.createdAt) ? r.createdAt : tbIso,
                updatedAt: tbIso, createdBy: uid, updatedBy: uid, version: 1,
                deviceId: devId, deleted: true, deletedAt: tbIso
              }, 'localTombstone');
              return;
            }
            const { createdAt } = resolveRecordCreatedAt(storeKey, r, nowIso);
            upsertCandidate(dId, {
              id: dId,
              storeKey,
              data: r,
              createdAt,
              updatedAt: recUpd || createdAt,
              createdBy: uid,
              updatedBy: uid,
              version: 1,
              deviceId: devId,
              deleted: false,
              deletedAt: null
            }, 'localStorage');
          });
          // Apply orphaned local tombstones for deleted records not in localStorage
          Object.entries(localTombstones).forEach(([hKey, tbIso]) => {
            if (!hKey.startsWith(storeKey + ':') || !isValidIso(tbIso)) return;
            const recId = hKey.slice(storeKey.length + 1);
            const dId = docSafeId(storeKey, recId);
            upsertCandidate(dId, {
              id: dId, storeKey, data: {},
              createdAt: tbIso, updatedAt: tbIso, createdBy: uid, updatedBy: uid, version: 1,
              deviceId: devId, deleted: true, deletedAt: tbIso
            }, 'localTombstone');
          });
        });

        const toWrite = [];
        merged.forEach((docData, dId) => {
          const ex = pubMap.get(dId);
          const same = ex && JSON.stringify(ex.data || {}) === JSON.stringify(docData.data || {}) && !!ex.deleted === !!docData.deleted && ex.updatedAt === docData.updatedAt;
          if (!same) {
            if (!ex) {
              // CREATE on public/master: strict Rules require createdBy == uid, updatedBy == uid, version == 1
              toWrite.push(Object.assign({}, docData, { createdBy: uid, updatedBy: uid, version: 1 }));
            } else {
              // UPDATE on public/master: strict Rules require createdBy immutable (or uid if legacy), updatedBy == uid, version == existing + 1 (or 1 if legacy)
              const hasExVer = typeof ex.version === 'number' && ex.version >= 1;
              const nextVer = hasExVer ? (ex.version + 1) : 1;
              const cBy = ex.createdBy ? String(ex.createdBy) : uid;
              const cAt = (isValidIso(ex.createdAt) && !ex.deleted) ? ex.createdAt : docData.createdAt;
              toWrite.push(Object.assign({}, docData, { createdAt: cAt, createdBy: cBy, updatedBy: uid, version: nextVer }));
            }
          }
        });
        mergedByCol[colName] = { before: pubMap.size, totalAfter: merged.size, toWrite };
      }

      const totalToWrite = Object.values(mergedByCol).reduce((s, x) => s + x.toWrite.length, 0);
      const totalAfterAll = Object.values(mergedByCol).reduce((s, x) => s + x.totalAfter, 0);
      const confirmMsg =
        `Xác nhận chuyển dữ liệu sang Shared Public Master DB (public/master)?\n\n` +
        `• Nguồn cũ users/{uid}: ${legacyTotal} bản ghi\n` +
        `• Nguồn LocalStorage: ${localTotal} bản ghi\n` +
        `• Đã có trên public/master: ${existingPublicTotal} bản ghi\n` +
        `• Số bản ghi cần ghi mới/cập nhật: ${totalToWrite} (Tổng sau migration: ${totalAfterAll})\n` +
        `• Xung đột được sao lưu an toàn: ${conflictsFound.length}\n\n` +
        `Cam kết: Tự sao lưu Public Master + Legacy + LocalStorage trước khi ghi. KHÔNG xóa dữ liệu cũ.`;

      if (!confirm(confirmMsg)) {
        setPill(navigator.onLine ? 'synced' : 'offline');
        return;
      }

      // Full recoverable backup of BOTH Public Master AND LocalStorage before writing
      try {
        rawSetItem.call(localStorage, 'swmPrePublicMasterBackupV1', JSON.stringify({
          backedUpAt: nowIso, collections: publicBackupSnapshot
        }));
      } catch (_) {}
      try {
        const fullBackup = {};
        ALL_ARRAY_KEYS.concat(ALL_META_KEYS).forEach(k => {
          const raw = rawGetItem.call(localStorage, k);
          if (raw != null) fullBackup[k] = raw;
        });
        rawSetItem.call(localStorage, 'swmPrePublicMigrationBackupV1', JSON.stringify({
          backedUpAt: nowIso,
          counts: { legacyTotal, localTotal, existingPublicTotal, totalToWrite, totalAfterAll },
          stores: fullBackup
        }));
      } catch (_) {}

      // 3. Write merged records idempotently in chunks of 350
      let written = 0;
      setPill('syncing', `☁️ Đang chuyển ${totalToWrite} bản ghi sang Public DB...`);
      for (const colName of UNIQUE_COLLECTIONS) {
        const list = mergedByCol[colName].toWrite;
        for (let i = 0; i < list.length; i += 350) {
          const chunk = list.slice(i, i + 350);
          const batch = m.writeBatch(fbDb);
          chunk.forEach(docData => {
            const ref = m.doc(fbDb, 'public', 'master', colName, docData.id);
            batch.set(ref, Object.assign({}, docData, { serverUpdatedAt: m.serverTimestamp() }), { merge: true });
          });
          await batch.commit();
          written += chunk.length;
        }
      }

      // 4. Migrate meta documents ('profile' and 'maps') from legacy users/{uid}/meta + localStorage
      for (const metaId of ['profile', 'maps']) {
        const storesMerged = {};
        try {
          const legMeta = await m.getDoc(m.doc(fbDb, 'users', uid, 'meta', metaId));
          if (legMeta.exists() && legMeta.data() && legMeta.data().stores) {
            Object.assign(storesMerged, legMeta.data().stores);
          }
        } catch (_) {}
        ALL_META_KEYS.filter(k => META_STORE_DOC[k] === metaId).forEach(k => {
          const raw = rawGetItem.call(localStorage, k);
          if (raw != null) storesMerged[k] = k === 'spmTheme' ? raw : safeParse(raw, {});
        });
        if (Object.keys(storesMerged).length) {
          await m.setDoc(m.doc(fbDb, 'public', 'master', 'meta', metaId), {
            updatedAt: nowIso, deviceId: devId, stores: storesMerged, serverUpdatedAt: m.serverTimestamp()
          }, { merge: true });
        }
      }

      if (conflictsFound.length) {
        const prevC = safeParse(rawGetItem.call(localStorage, CONFLICT_KEY), []);
        rawSetItem.call(localStorage, CONFLICT_KEY, JSON.stringify(conflictsFound.concat(prevC).slice(0, 50)));
      }

      // 5. Verify written count matches expected before marking migrated
      if (written === totalToWrite) {
        rawSetItem.call(localStorage, FB_MIGRATED_KEY, JSON.stringify({
          migratedAt: nowIso, written, totalAfterAll, legacyTotal, localTotal, conflicts: conflictsFound.length
        }));
      }
      setPill('synced');
      SWM.toast(`Hoàn tất chuyển ${written}/${totalToWrite} bản ghi sang Public Master DB (Tổng: ${totalAfterAll}) ♡`, 'ok');
      renderAdminModal();
    } catch (err) {
      lastSyncError = err && err.message ? err.message : 'Lỗi migration Public DB';
      setPill('error');
      SWM.toast('Lỗi migration: ' + lastSyncError, 'err');
    }
  }

  // ===== Visible Header Account / Admin Modal (replaces legacy 5-tap logo trigger) =====
  let adminDlg = null;

  function openAdminModal() {
    if (!adminDlg) {
      adminDlg = document.createElement('dialog');
      adminDlg.id = 'swmAdminDlg';
      adminDlg.className = 'swm-admin-dlg';
      adminDlg.addEventListener('close', () => {
        adminDlg.innerHTML = '';
      });
      document.body.appendChild(adminDlg);
    }
    renderAdminModal();
    if (!adminDlg.open) adminDlg.showModal();
  }

  function renderFirebasePanel(errMsg = '') {
    if (adminDlg && adminDlg.open) renderAdminModal(errMsg);
  }

  function renderAdminModal(errMsg = '') {
    if (!adminDlg) return;
    const cfg = getFirebaseConfig();
    const { total } = countLocalRecords();
    const mig = safeParse(rawGetItem.call(localStorage, FB_MIGRATED_KEY), null);
    const conflicts = safeParse(rawGetItem.call(localStorage, CONFLICT_KEY), []);
    const preBak = safeParse(rawGetItem.call(localStorage, 'swmPrePublicMigrationBackupV1') || rawGetItem.call(localStorage, 'swmPreFirebaseBackupV1'), null);
    const isIosStandalone = window.navigator.standalone === true;
    const isAdm = isAdminUser(currentUser);

    if (!currentUser) {
      adminDlg.innerHTML = `
        <div class="d-head">
          <h3 style="margin:0;color:var(--accent,#A52A42)">👤 Đăng nhập / Tạo tài khoản</h3>
          <button type="button" class="icon" id="admCloseBtn" aria-label="Đóng">✕</button>
        </div>
        <p class="small" style="margin:6px 0 12px">Mọi người đều có thể xem toàn bộ dữ liệu PUBLIC mà <b>không cần đăng nhập</b>. Đăng nhập hoặc tạo tài khoản để cùng <b>thêm, sửa, xóa</b> vào kho học tập chung.</p>
        ${errMsg ? `<div class="notice" style="margin-bottom:10px;color:#B22D45">⚠️ ${esc(errMsg)}</div>` : ''}
        ${!cfg ? `
          <div class="notice" style="margin-bottom:10px">Chưa có cấu hình kết nối Firebase. Dán cấu hình Web App (JSON):</div>
          <textarea id="fbCfgIn" rows="4" placeholder='{"apiKey":"...","authDomain":"...","projectId":"...","appId":"..."}'></textarea>
          <div class="row" style="justify-content:flex-end;margin-top:10px">
            <button type="button" id="fbSaveCfg">💾 Lưu cấu hình</button>
          </div>
        ` : `
          <div class="field"><label>Email</label><input id="fbEmail" type="email" autocomplete="username" placeholder="Nhập email của bạn..."></div>
          <div class="field"><label>Mật khẩu</label><input id="fbPass" type="password" autocomplete="current-password" placeholder="Tối thiểu 6 ký tự..."></div>
          ${isIosStandalone ? '<p class="small" style="margin:4px 0 8px">💡 Trên iPhone App (PWA): ưu tiên đăng nhập bằng Email & Mật khẩu để duy trì phiên ổn định nhất.</p>' : ''}
          <div class="row" style="margin-top:12px;gap:8px;flex-wrap:wrap">
            <button type="button" id="fbLoginEmail">🔐 Đăng nhập</button>
            <button type="button" class="soft" id="fbSignupEmail">✨ Tạo tài khoản</button>
            <button type="button" class="secondary" id="fbLoginGoogle">🌐 Google</button>
          </div>
        `}
      `;
    } else {
      adminDlg.innerHTML = `
        <div class="d-head">
          <h3 style="margin:0;color:var(--accent,#A52A42)">${isAdm ? '🌸 Tài khoản (Chủ sở hữu)' : '👤 Tài khoản đóng góp'}</h3>
          <button type="button" class="icon" id="admCloseBtn" aria-label="Đóng">✕</button>
        </div>
        ${errMsg ? `<div class="notice" style="margin-bottom:10px;color:#B22D45">⚠️ ${esc(errMsg)}</div>` : ''}

        <div class="swm-admin-card">
          <div><b>Quyền hạn:</b> ✅ Thành viên đóng góp (Đọc + Thêm/Sửa/Xóa dữ liệu chung)</div>
          <div><b>Tài khoản:</b> ${esc(currentUser.email || currentUser.uid)}</div>
          <div><b>Database chung:</b> <code>public/master</code> · <code>${esc(cfg ? cfg.projectId : '—')}</code> (Spark Free)</div>
          <div><b>Trạng thái đồng bộ:</b> <span id="swmAdmSyncState">${esc(lastSyncStatusText)}</span></div>
          ${mig ? `<div><b>Migration Public DB:</b> ✅ ${mig.totalAfterAll} bản ghi (${esc((mig.migratedAt || '').slice(0, 19).replace('T', ' '))})</div>` : ''}
        </div>

        <div class="row" style="margin-top:12px;gap:8px;flex-wrap:wrap">
          <button type="button" class="soft" id="fbFullPullBtn">⬇️ Tải lại toàn bộ Public DB</button>
          ${isAdm ? `<button type="button" id="fbMigrateBtn">☁️ Chuyển / Hợp nhất dữ liệu cũ (${total} mục local)</button>` : ''}
        </div>

        <div class="row" style="margin-top:10px;gap:8px;flex-wrap:wrap">
          <button type="button" class="secondary" id="admExportJson">📥 Sao lưu JSON</button>
          <label class="secondary" style="padding:7px 12px;border:1px solid var(--swm-border);border-radius:999px;cursor:pointer;font-size:12.5px;font-weight:700;display:inline-flex;align-items:center;gap:4px">
            📤 Khôi phục Local JSON<input id="admImportJsonInput" type="file" accept=".json,application/json" hidden>
          </label>
          ${rawGetItem.call(localStorage, 'swmPreRestoreRollbackV1') ? '<button type="button" class="secondary" id="fbRollbackRestore">↩️ Hoàn tác khôi phục JSON</button>' : ''}
          ${preBak && preBak.stores ? '<button type="button" class="secondary" id="fbRestorePreBak">♻️ Khôi phục backup trước Migration</button>' : ''}
        </div>

        ${conflicts.length ? `
          <div class="notice" style="margin-top:12px;border-color:#E5A8B3">
            <b>⚠️ ${conflicts.length} bản ghi xung đột chỉnh sửa đồng thời (đã sao lưu an toàn):</b>
            <div style="margin-top:6px;display:flex;flex-direction:column;gap:6px">
              ${conflicts.slice(0, 5).map(cf => `
                <div class="row" style="justify-content:space-between;align-items:center;font-size:12px">
                  <span><code>${esc(cf.storeKey)}</code> · ${esc(String(cf.recordId).slice(0, 24))} (${esc((cf.savedAt || '').slice(0, 16).replace('T', ' '))})</span>
                  <button type="button" class="soft" style="padding:3px 9px;font-size:11px" data-restore-cf="${esc(cf.id)}">♻️ Khôi phục</button>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <div class="row" style="justify-content:space-between;margin-top:16px;padding-top:12px;border-top:1px solid var(--swm-border)">
          <button type="button" class="danger" id="fbLogoutBtn">🚪 Đăng xuất</button>
          <button type="button" class="secondary" id="admCloseBtn2">Đóng</button>
        </div>
      `;
    }

    const c1 = adminDlg.querySelector('#admCloseBtn');
    const c2 = adminDlg.querySelector('#admCloseBtn2');
    if (c1) c1.onclick = () => adminDlg.close();
    if (c2) c2.onclick = () => adminDlg.close();

    const saveCfgBtn = adminDlg.querySelector('#fbSaveCfg');
    if (saveCfgBtn) {
      saveCfgBtn.onclick = async () => {
        try {
          const parsed = JSON.parse(adminDlg.querySelector('#fbCfgIn').value.trim());
          if (!parsed.apiKey || !parsed.projectId) throw new Error('Thiếu apiKey hoặc projectId');
          rawSetItem.call(localStorage, FB_CFG_KEY, JSON.stringify(parsed));
          initPromise = null;
          await initFirebase();
          SWM.toast('Đã lưu cấu hình ♡', 'ok');
          renderAdminModal();
        } catch (e) { SWM.toast('JSON cấu hình chưa hợp lệ: ' + e.message, 'err'); }
      };
    }

    const resetBtn = adminDlg.querySelector('#fbResetCfg');
    if (resetBtn) resetBtn.onclick = () => {
      if (!confirm('Xóa cấu hình tùy chỉnh cục bộ trên thiết bị này?')) return;
      localStorage.removeItem(FB_CFG_KEY);
      renderAdminModal();
    };

    const loginBtn = adminDlg.querySelector('#fbLoginEmail');
    if (loginBtn) loginBtn.onclick = async () => {
      const email = (adminDlg.querySelector('#fbEmail').value || '').trim();
      const pass = adminDlg.querySelector('#fbPass').value || '';
      if (!email || !pass) return SWM.toast('Vui lòng nhập đầy đủ Email và Mật khẩu.', 'err');
      try {
        await initFirebase();
        await ensureAuthPersistence();
        await fbMod.signInWithEmailAndPassword(fbAuth, email, pass);
        SWM.toast('Đăng nhập thành công — bạn có thể đóng góp dữ liệu chung ngay ♡', 'ok');
        adminDlg.close();
      } catch (e) {
        renderAdminModal('Đăng nhập không thành công: ' + e.message);
      }
    };

    const signupBtn = adminDlg.querySelector('#fbSignupEmail');
    if (signupBtn) signupBtn.onclick = async () => {
      const email = (adminDlg.querySelector('#fbEmail').value || '').trim();
      const pass = adminDlg.querySelector('#fbPass').value || '';
      if (!email || pass.length < 6) return SWM.toast('Vui lòng nhập Email hợp lệ và Mật khẩu tối thiểu 6 ký tự.', 'err');
      try {
        await initFirebase();
        await ensureAuthPersistence();
        await fbMod.createUserWithEmailAndPassword(fbAuth, email, pass);
        SWM.toast('Tạo tài khoản & đăng nhập thành công ♡', 'ok');
        adminDlg.close();
      } catch (e) {
        renderAdminModal('Không thể tạo tài khoản: ' + e.message);
      }
    };

    const gBtn = adminDlg.querySelector('#fbLoginGoogle');
    if (gBtn) gBtn.onclick = async () => {
      try {
        await initFirebase();
        await ensureAuthPersistence();
        await fbMod.signInWithPopup(fbAuth, new fbMod.GoogleAuthProvider());
        SWM.toast('Đăng nhập Google thành công ♡', 'ok');
        renderAdminModal();
      } catch (e) {
        renderAdminModal('Không thể mở popup Google (hãy dùng Email & Mật khẩu nếu đang ở iPhone App): ' + e.message);
      }
    };

    const verBtn = adminDlg.querySelector('#fbVerifyEmailBtn');
    if (verBtn) verBtn.onclick = async () => {
      try {
        await fbMod.sendEmailVerification(currentUser);
        SWM.toast('Đã gửi email xác minh! Hãy mở hộp thư bấm link rồi tải lại trang.', 'ok');
      } catch (e) { SWM.toast('Lỗi gửi email: ' + e.message, 'err'); }
    };

    const fullPullBtn = adminDlg.querySelector('#fbFullPullBtn');
    if (fullPullBtn) fullPullBtn.onclick = () => {
      localStorage.removeItem(FB_CURSOR_KEY);
      stopListeners();
      startPublicListeners(true);
      SWM.toast('Đang tải lại toàn bộ dữ liệu từ Public Master DB ♡', 'ok');
    };

    const migBtn = adminDlg.querySelector('#fbMigrateBtn');
    if (migBtn) migBtn.onclick = migrateToPublicMaster;

    const expBtn = adminDlg.querySelector('#admExportJson');
    if (expBtn) expBtn.onclick = () => {
      const snap = {};
      ALL_BACKUP_KEYS.forEach(k => {
        const raw = rawGetItem.call(localStorage, k);
        if (raw != null) snap[k] = raw;
      });
      const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), stores: snap }, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `StudywithMinYeol-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1500);
      SWM.toast('Đã tải xuống bản sao lưu JSON ♡', 'ok');
    };

    const impIn = adminDlg.querySelector('#admImportJsonInput');
    if (impIn) impIn.onchange = async e => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        const text = await file.text();
        const preview = safeParse(text, null);
        if (!preview || !preview.stores || typeof preview.stores !== 'object' || Array.isArray(preview.stores)) {
          throw new Error('File JSON không đúng định dạng sao lưu StudywithMinYeol.');
        }
        if (!confirm(`Khôi phục bản sao lưu (${preview.exportedAt || 'không rõ'}) vào LocalStorage?\n\nLưu ý: Thao tác này CHỈ khôi phục LocalStorage cục bộ — KHÔNG tự ghi đè dữ liệu Cloud mới hơn.`)) {
          e.target.value = '';
          return;
        }
        const res = window.SWMSyncCore.restoreLocalBackupTransactional({
          jsonText: text,
          allowedKeys: ALL_BACKUP_KEYS,
          arrayStoreKeys: ALL_ARRAY_KEYS.concat(ALL_PRIVATE_ARRAY_KEYS),
          getItem: k => rawGetItem.call(localStorage, k),
          setItem: (k, v) => rawSetItem.call(localStorage, k, v),
          removeItem: k => rawRemoveItem.call(localStorage, k),
          setApplyingCloud: flag => { isApplyingCloud = !!flag; }
        });
        SWM.toast(`Đã khôi phục ${res.restoredCount} kho vào LocalStorage (Cloud không bị ghi đè) — đang tải lại trang ♡`, 'ok');
        setTimeout(() => location.reload(), 600);
      } catch (err) {
        SWM.toast('Lỗi khôi phục backup: ' + err.message, 'err');
      }
      e.target.value = '';
    };

    const rbBtn = adminDlg.querySelector('#fbRollbackRestore');
    if (rbBtn) rbBtn.onclick = () => {
      try {
        const rb = safeParse(rawGetItem.call(localStorage, 'swmPreRestoreRollbackV1'), null);
        if (!rb || !rb.stores) return SWM.toast('Không tìm thấy bản hoàn tác.', 'err');
        if (!confirm(`Hoàn tác LocalStorage về trạng thái trước lần khôi phục JSON lúc ${rb.backedUpAt}?`)) return;
        window.SWMSyncCore.rollbackFromSavedSnapshot({
          allowedKeys: ALL_BACKUP_KEYS,
          getItem: k => rawGetItem.call(localStorage, k),
          setItem: (k, v) => rawSetItem.call(localStorage, k, v),
          removeItem: k => rawRemoveItem.call(localStorage, k),
          setApplyingCloud: flag => { isApplyingCloud = !!flag; }
        });
        SWM.toast('Đã hoàn tác LocalStorage về trạng thái trước đó — đang tải lại trang ♡', 'ok');
        setTimeout(() => location.reload(), 600);
      } catch (err) {
        SWM.toast('Lỗi hoàn tác: ' + err.message, 'err');
      }
    };

    const bakBtn = adminDlg.querySelector('#fbRestorePreBak');
    if (bakBtn && preBak && preBak.stores) {
      bakBtn.onclick = () => {
        if (!confirm(`Khôi phục toàn bộ dữ liệu cục bộ từ bản sao lưu lúc ${preBak.backedUpAt}?`)) return;
        isApplyingCloud = true;
        Object.entries(preBak.stores).forEach(([k, v]) => rawSetItem.call(localStorage, k, v));
        isApplyingCloud = false;
        SWM.toast('Đã khôi phục bản sao lưu thành công — đang tải lại trang ♡', 'ok');
        setTimeout(() => location.reload(), 600);
      };
    }

    adminDlg.querySelectorAll('[data-restore-cf]').forEach(btn => {
      btn.onclick = () => {
        const cfId = btn.dataset.restoreCf;
        const list = safeParse(rawGetItem.call(localStorage, CONFLICT_KEY), []);
        const cf = list.find(x => x.id === cfId);
        if (!cf || !cf.backupCopy || !cf.storeKey) return;
        const arr = safeParse(rawGetItem.call(localStorage, cf.storeKey), []);
        const rec = Object.assign({}, cf.backupCopy, { updatedAt: new Date().toISOString(), deviceId: getDeviceId() });
        const idx = arr.findIndex(x => x && String(x.id) === String(cf.recordId));
        if (idx >= 0) arr[idx] = rec; else arr.unshift(rec);
        localStorage.setItem(cf.storeKey, JSON.stringify(arr));
        rawSetItem.call(localStorage, CONFLICT_KEY, JSON.stringify(list.filter(x => x.id !== cfId)));
        SWM.toast('Đã khôi phục bản ghi xung đột và đưa vào hàng đợi đồng bộ ✓', 'ok');
        renderAdminModal();
        if (typeof render === 'function') render();
      };
    });

    const outBtn = adminDlg.querySelector('#fbLogoutBtn');
    if (outBtn) outBtn.onclick = async () => {
      const pendCnt = getPendingStores().size + Object.keys(getPendingDeletes()).length;
      const msg = pendCnt > 0
        ? `Bạn đang có ${pendCnt} thay đổi chưa đồng bộ lên Cloud! Nếu đăng xuất ngay, các thay đổi này vẫn được giữ lại cục bộ và chờ đồng bộ khi đăng nhập lại. Bạn có chắc muốn đăng xuất?`
        : 'Đăng xuất tài khoản trên thiết bị này? (Bạn vẫn xem được toàn bộ dữ liệu PUBLIC.)';
      if (!confirm(msg)) return;
      await fbMod.signOut(fbAuth);
      SWM.toast('Đã đăng xuất — bạn vẫn có thể xem toàn bộ dữ liệu PUBLIC.');
      renderAdminModal();
    };
  }

  // Deferred non-blocking Firebase initialization so Local-First UI paints instantaneously!
  const deferInit = () => { initFirebase(); };
  if (typeof requestIdleCallback === 'function') requestIdleCallback(deferInit, { timeout: 600 });
  else setTimeout(deferInit, 80);

  window.SWMFirebase = {
    initFirebase,
    openAdminModal,
    openSyncStatusModal,
    refreshPublicData: () => { stopListeners(); startPublicListeners(true); },
    migrateToPublicMaster,
    migrateAllLocalToFirestore: migrateToPublicMaster,
    planPrivateMigrationFromPublic,
    executePrivateMigrationFromPublic,
    _handlePrivateAccountTransition: handlePrivateAccountTransition,
    _getScopeMapping: () => ({
      publicCollections: Object.assign({}, ARRAY_STORE_COLLECTION),
      publicMeta: Object.assign({}, META_STORE_DOC),
      privateCollections: Object.assign({}, PRIVATE_ARRAY_STORE_COLLECTION),
      privatePrefs: Object.assign({}, PRIVATE_PREFS_DOC)
    }),
    countLocalRecords,
    getHydration,
    getUser: () => currentUser,
    isAdmin: () => isAdminUser(currentUser),
    canContribute: () => canContribute(currentUser),
    requireLoginForContribute,
    getSyncState: () => ({ state: lastSyncState, canContribute: canContribute(currentUser), isAdmin: isAdminUser(currentUser), pendingStores: [...getPendingStores()], pendingDeletes: getPendingDeletes(), activePrivateUid, lastError: lastSyncError }),
    resolveRecordCreatedAt
  };
})();
