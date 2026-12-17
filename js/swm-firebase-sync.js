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
  const FB_CFG_KEY = 'swmFirebaseConfigV1';
  const FB_CURSOR_KEY = 'swmFirebaseCursorV1';
  const FB_MIGRATED_KEY = 'swmFirebaseMigratedV1';
  const FB_PENDING_KEY = 'swmFbPendingStoresV1';
  const FB_LAST_FULL_KEY = 'swmFbLastFullSyncV1';
  const TOMBSTONE_KEY = 'swmTombstonesV1';
  const DEVICE_KEY = 'swmDeviceIdV1';
  const CONFLICT_KEY = 'swmConflictsV1';
  const CURSOR_OVERLAP_MS = 60000; // 60s safety window prevents missing same-timestamp or clock-skewed docs
  const FULL_RECONCILE_MS = 24 * 60 * 60 * 1000; // 24h full safety reconcile
  const RETRY_BACKOFF_MS = [5000, 15000, 30000, 60000];
  let retryAttempt = 0;
  let retryTimer = null;

  const ARRAY_STORE_COLLECTION = {
    englishPocketV3:  'items',
    swmNotesV1:       'notes',
    swmBlogsV1:       'blogs',
    swmStructuresV1:  'structures',
    swmConfusingV1:   'confusing',
    swmHabitsV1:      'planner',
    swmGoalsV1:       'planner',
    swmSessionsV1:    'planner',
    swmDictationV1:   'dictation',
    swmIeltsTestsV1:  'ielts',
    swmQuestionBankV1:'ielts',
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

  let fbApp = null, fbAuth = null, fbDb = null, fbMod = null;
  let currentUser = null;
  let unsubscribers = [];
  let isApplyingCloud = false;
  let pushTimers = {};
  const lastRecordHash = {};

  const rawSetItem = Storage.prototype.setItem;
  const rawGetItem = Storage.prototype.getItem;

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
  function recordLocalTombstone(storeKey, recId, deletedAtIso) {
    const tb = safeParse(rawGetItem.call(localStorage, TOMBSTONE_KEY), {});
    tb[`${storeKey}:${recId}`] = deletedAtIso || new Date().toISOString();
    rawSetItem.call(localStorage, TOMBSTONE_KEY, JSON.stringify(tb));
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
    if (!currentUser || !currentUser.emailVerified || !navigator.onLine) return;
    const pending = [...getPendingStores()];
    for (const k of pending) {
      await pushStoreDiff(k);
    }
  }
  window.addEventListener('online', () => { retryAttempt = 0; flushPendingStores(); });

  function setPill(state, text) {
    const pill = document.getElementById('swmSyncPill');
    if (!pill) return;
    pill.dataset.state = state;
    pill.textContent = text;
  }

  function safeParse(raw, fb) {
    try { return raw == null ? fb : JSON.parse(raw); } catch (_) { return fb; }
  }

  function docSafeId(storeKey, id) {
    const clean = String(id).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 90);
    return `${storeKey}__${clean}`;
  }

  function seedLocalHashes() {
    ALL_ARRAY_KEYS.forEach(k => {
      const arr = safeParse(rawGetItem.call(localStorage, k), []);
      if (Array.isArray(arr)) {
        arr.forEach(r => { if (r && r.id) lastRecordHash[`${k}:${r.id}`] = JSON.stringify(r); });
      }
    });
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

  async function initFirebase() {
    const cfg = getFirebaseConfig();
    if (!cfg) { renderFirebasePanel(); return false; }
    try {
      const m = await loadFirebaseSdk();
      if (!fbApp) {
        fbApp = m.getApps().length ? m.getApps()[0] : m.initializeApp(cfg);
        fbAuth = m.getAuth(fbApp);
        try {
          fbDb = m.initializeFirestore(fbApp, {
            localCache: m.persistentLocalCache({ tabManager: m.persistentMultipleTabManager() })
          });
        } catch (_) {
          fbDb = m.getFirestore(fbApp);
        }

        m.onAuthStateChanged(fbAuth, user => {
          currentUser = user;
          stopListeners();
          if (user) {
            if (!user.emailVerified) {
              setPill('local', '⚠️ Cần xác minh email Firebase');
            } else {
              setPill('syncing', '☁️ Đang đồng bộ Firebase...');
              startIncrementalListeners(user.uid);
              flushPendingStores();
            }
          } else {
            setPill('local', '🔐 Chưa đăng nhập Firebase');
          }
          renderFirebasePanel();
        });
      }
      return true;
    } catch (err) {
      setPill('error', '⚠️ Lỗi khởi tạo Firebase');
      renderFirebasePanel('Không thể tải Firebase SDK: ' + err.message);
      return false;
    }
  }

  function stopListeners() {
    unsubscribers.forEach(u => { try { u(); } catch (_) {} });
    unsubscribers = [];
  }

  // Pause listeners when tab is hidden to save Spark Plan quota; resume on focus
  document.addEventListener('visibilitychange', () => {
    if (!currentUser || !currentUser.emailVerified) return;
    if (document.hidden) stopListeners();
    else startIncrementalListeners(currentUser.uid);
  });

  // ===== Spark-Optimized Incremental Listeners (60s overlap >= query prevents same-timestamp & clock-skew drops) =====
  function startIncrementalListeners(uid) {
    if (!fbDb || !fbMod || unsubscribers.length) return;
    const m = fbMod;
    // Periodic 24h full safety reconcile so long-offline devices never miss clock-skewed records
    const lastFull = Number(rawGetItem.call(localStorage, FB_LAST_FULL_KEY) || 0);
    const forceFull = !lastFull || (Date.now() - lastFull) > FULL_RECONCILE_MS;
    const cursors = forceFull ? {} : getCursors();
    if (forceFull) rawSetItem.call(localStorage, FB_LAST_FULL_KEY, String(Date.now()));

    UNIQUE_COLLECTIONS.forEach(colName => {
      const colRef = m.collection(fbDb, 'users', uid, colName);
      const since = cursors[colName] || '';
      let safeSince = '';
      if (since) {
        const ms = Date.parse(since);
        safeSince = Number.isFinite(ms) ? new Date(Math.max(0, ms - CURSOR_OVERLAP_MS)).toISOString() : since;
      }
      const qRef = safeSince ? m.query(colRef, m.where('updatedAt', '>=', safeSince)) : colRef;

      const unsub = m.onSnapshot(qRef, { includeMetadataChanges: true }, snap => {
        if (snap.empty) {
          if (!navigator.onLine) setPill('offline', '📴 Offline – tự đồng bộ khi có mạng');
          else setPill('synced', '✅ Đã đồng bộ Firebase');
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
            const tRem = Date.parse(rd.updatedAt || (payload && payload.updatedAt) || 0) || 0;
            const tLoc = cur ? (Date.parse(cur.updatedAt || cur.createdAt || 0) || 0) : 0;

            if (rd.deleted) {
              const tDel = Date.parse(rd.deletedAt || rd.updatedAt || 0) || 0;
              recordLocalTombstone(storeKey, recId, rd.deletedAt || rd.updatedAt);
              if (cur && tDel >= tLoc) {
                localMap.delete(recId);
                delete lastRecordHash[`${storeKey}:${recId}`];
                changed = true;
              }
              return;
            }
            if (!payload) return;

            const curJson = cur ? JSON.stringify(cur) : '';
            const remJson = JSON.stringify(payload);
            if (!cur) {
              localMap.set(recId, payload);
              lastRecordHash[`${storeKey}:${recId}`] = remJson;
              changed = true;
            } else if (curJson !== remJson) {
              const curDev = String(cur.deviceId || localDev);
              const remDev = String(rd.deviceId || payload.deviceId || '');
              // Deterministic tie-breaker when tRem === tLoc (same millisecond on PC & iPhone)
              const remoteWins = (tRem > tLoc) || (tRem === tLoc && remDev > curDev);
              if (remoteWins) {
                if (curDev !== remDev) {
                  conflicts.unshift({
                    id: 'cf-' + Date.now() + '-' + recId,
                    storeKey, recordId: recId,
                    savedAt: new Date().toISOString(),
                    backupCopy: cur
                  });
                  conflictAdded++;
                }
                localMap.set(recId, payload);
                lastRecordHash[`${storeKey}:${recId}`] = remJson;
                changed = true;
              } else if (curDev !== remDev) {
                // Local wins, but preserve remote concurrent edit in conflict log so zero data is lost
                conflicts.unshift({
                  id: 'cf-' + Date.now() + '-' + recId,
                  storeKey, recordId: recId,
                  savedAt: new Date().toISOString(),
                  backupCopy: payload
                });
                conflictAdded++;
              }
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

        if (!navigator.onLine) setPill('offline', '📴 Offline – tự đồng bộ khi có mạng');
        else if (snap.metadata.hasPendingWrites) setPill('syncing', '☁️ Đang đồng bộ Firebase...');
        else setPill('synced', '✅ Đã đồng bộ Firebase');

        if (uiDirty && typeof render === 'function') render();
      }, err => {
        setPill('error', '⚠️ Bị từ chối quyền hoặc lỗi mạng');
      });
      unsubscribers.push(unsub);
    });

    ['profile', 'maps'].forEach(metaId => {
      const ref = m.doc(fbDb, 'users', uid, 'meta', metaId);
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

  // ===== Diff-Based Auto-Save (writes ONLY changed docs, 2.5s debounce to protect Spark write quota) =====
  async function pushStoreDiff(storeKey) {
    if (!currentUser || !currentUser.emailVerified || !fbDb || !fbMod) return;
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
      setPill(navigator.onLine ? 'syncing' : 'offline', navigator.onLine ? '☁️ Đang đồng bộ Firebase...' : '📴 Offline – tự đồng bộ khi có mạng');
      try {
        await m.setDoc(m.doc(fbDb, 'users', uid, 'meta', metaId), {
          updatedAt: nowIso, deviceId: devId, stores: storesPatch, serverUpdatedAt: m.serverTimestamp()
        }, { merge: true });
        if (navigator.onLine) setPill('synced', '✅ Đã đồng bộ Firebase');
      } catch (_) {
        setPill('error', '⚠️ Đồng bộ thất bại – sẽ thử lại');
      }
      return;
    }

    const colName = ARRAY_STORE_COLLECTION[storeKey];
    if (!colName) return;
    const arr = safeParse(rawGetItem.call(localStorage, storeKey), []);
    if (!Array.isArray(arr)) return;

    const currentIds = new Set();
    const ops = [];
    arr.forEach(r => {
      if (!r || !r.id) return;
      const idStr = String(r.id);
      currentIds.add(idStr);
      const hKey = `${storeKey}:${idStr}`;
      const json = JSON.stringify(r);
      if (lastRecordHash[hKey] !== json) {
        ops.push({ type: 'upsert', id: idStr, data: r, hKey, json });
      }
    });

    Object.keys(lastRecordHash).forEach(hKey => {
      if (hKey.startsWith(storeKey + ':')) {
        const oldId = hKey.slice(storeKey.length + 1);
        if (!currentIds.has(oldId)) {
          ops.push({ type: 'delete', id: oldId, hKey });
        }
      }
    });

    if (!ops.length) { clearStorePending(storeKey); return; }
    setPill(navigator.onLine ? 'syncing' : 'offline', navigator.onLine ? '☁️ Đang đồng bộ Firebase...' : '📴 Offline – tự đồng bộ khi có mạng');

    try {
      for (let i = 0; i < ops.length; i += 350) {
        const chunk = ops.slice(i, i + 350);
        const batch = m.writeBatch(fbDb);
        chunk.forEach(op => {
          const dId = docSafeId(storeKey, op.id);
          const ref = m.doc(fbDb, 'users', uid, colName, dId);
          if (op.type === 'delete') {
            batch.set(ref, {
              id: dId, storeKey, data: {}, createdAt: nowIso, updatedAt: nowIso,
              deviceId: devId, deleted: true, deletedAt: nowIso, serverUpdatedAt: m.serverTimestamp()
            }, { merge: true });
          } else {
            batch.set(ref, {
              id: dId, storeKey, data: op.data,
              createdAt: String(op.data.createdAt || nowIso),
              updatedAt: String(op.data.updatedAt || nowIso),
              deviceId: devId, deleted: false, deletedAt: null, serverUpdatedAt: m.serverTimestamp()
            }, { merge: true });
          }
        });
        await batch.commit();
        // Only update lastRecordHash AFTER commit succeeds so failed writes are always retried!
        chunk.forEach(op => {
          if (op.type === 'delete') {
            delete lastRecordHash[op.hKey];
            recordLocalTombstone(storeKey, op.id, nowIso);
          } else {
            lastRecordHash[op.hKey] = op.json;
          }
        });
      }
      clearStorePending(storeKey);
      retryAttempt = 0;
      if (navigator.onLine) setPill('synced', '✅ Đã đồng bộ Firebase');
    } catch (_) {
      markStorePending(storeKey);
      setPill('error', '⚠️ Đồng bộ thất bại – sẽ thử lại');
      scheduleRetry();
    }
  }

  const prevSetItem = Storage.prototype.setItem;
  Storage.prototype.setItem = function (key, value) {
    prevSetItem.call(this, key, value);
    if (this === localStorage && !isApplyingCloud && currentUser && currentUser.emailVerified && (ARRAY_STORE_COLLECTION[key] || META_STORE_DOC[key])) {
      markStorePending(key);
      setPill('saving', '⏳ Đang lưu...');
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

  async function migrateAllLocalToFirestore() {
    if (!currentUser || !currentUser.emailVerified || !fbDb || !fbMod) {
      return SWM.toast('Hãy đăng nhập bằng tài khoản đã xác minh trước khi chuyển dữ liệu.', 'err');
    }
    const { summary, total } = countLocalRecords();
    const lines = Object.entries(summary).map(([k, n]) => `• ${k}: ${n} bản ghi`).join('\n');
    if (!confirm(`Xác nhận chuyển toàn bộ ${total} bản ghi từ thiết bị lên Cloud Firestore (Spark Free Plan)?\n(Dữ liệu cũ trong localStorage & Google Sheets vẫn giữ nguyên.)\n\n${lines}`)) return;

    // Full recoverable pre-migration backup snapshot (protects against any failed migration)
    try {
      const fullBackup = {};
      ALL_ARRAY_KEYS.forEach(k => {
        const raw = rawGetItem.call(localStorage, k);
        if (raw != null) fullBackup[k] = raw;
      });
      ALL_META_KEYS.forEach(k => {
        const raw = rawGetItem.call(localStorage, k);
        if (raw != null) fullBackup[k] = raw;
      });
      rawSetItem.call(localStorage, 'swmPreFirebaseBackupV1', JSON.stringify({
        backedUpAt: new Date().toISOString(),
        counts: summary,
        stores: fullBackup
      }));
    } catch (_) {}

    const m = fbMod;
    const uid = currentUser.uid;
    const devId = getDeviceId();
    const nowIso = new Date().toISOString();
    let uploaded = 0;

    setPill('syncing', '☁️ Đang chuyển dữ liệu lên Firestore...');
    try {
      for (const storeKey of ALL_ARRAY_KEYS) {
        const colName = ARRAY_STORE_COLLECTION[storeKey];
        const arr = safeParse(rawGetItem.call(localStorage, storeKey), []);
        if (!Array.isArray(arr) || !arr.length) continue;
        const valid = arr.filter(r => r && r.id);
        for (let i = 0; i < valid.length; i += 350) {
          const batch = m.writeBatch(fbDb);
          valid.slice(i, i + 350).forEach(r => {
            const dId = docSafeId(storeKey, r.id);
            const ref = m.doc(fbDb, 'users', uid, colName, dId);
            batch.set(ref, {
              id: dId, storeKey, data: r,
              createdAt: String(r.createdAt || nowIso),
              updatedAt: String(r.updatedAt || nowIso),
              deviceId: devId, deleted: false, deletedAt: null, serverUpdatedAt: m.serverTimestamp()
            }, { merge: true });
            lastRecordHash[`${storeKey}:${r.id}`] = JSON.stringify(r);
          });
          await batch.commit();
          uploaded += valid.slice(i, i + 350).length;
        }
        setCursor(colName, nowIso);
      }
      await pushStoreDiff('swmPrefsV1');
      await pushStoreDiff('swmHabitLogsV1');

      rawSetItem.call(localStorage, FB_MIGRATED_KEY, JSON.stringify({ migratedAt: nowIso, uploaded, expected: total }));
      setPill('synced', '✅ Đã đồng bộ Firebase');
      SWM.toast(`Hoàn tất chuyển ${uploaded}/${total} bản ghi lên Cloud Firestore ♡`, 'ok');
      renderFirebasePanel();
    } catch (err) {
      setPill('error', '⚠️ Lỗi migration Firestore');
      SWM.toast('Lỗi chuyển dữ liệu: ' + err.message, 'err');
    }
  }

  const settingsView = document.getElementById('settingsView');
  const fbBox = document.createElement('div');
  fbBox.id = 'swmFirebasePanel';
  if (settingsView) {
    const anchor = document.getElementById('swmCloudSyncPanel') || settingsView.querySelector('.notice:last-of-type');
    settingsView.insertBefore(fbBox, anchor);
  }

  function renderFirebasePanel(errMsg = '') {
    if (!fbBox) return;
    const cfg = getFirebaseConfig();
    const { total } = countLocalRecords();
    const mig = safeParse(rawGetItem.call(localStorage, FB_MIGRATED_KEY), null);
    const conflicts = safeParse(rawGetItem.call(localStorage, CONFLICT_KEY), []);
    const preBak = safeParse(rawGetItem.call(localStorage, 'swmPreFirebaseBackupV1'), null);
    const isIosStandalone = window.navigator.standalone === true;

    fbBox.innerHTML = `
      <hr style="border:0;border-top:1px solid var(--swm-border);margin:18px 0">
      <h3>🔥 Firebase Spark Plan (Miễn phí 100% · Không cần thẻ)</h3>
      ${errMsg ? `<div class="notice" style="margin-bottom:8px;color:#B22D45">⚠️ ${esc(errMsg)}</div>` : ''}
      ${!cfg ? `
        <div class="notice" style="margin-bottom:10px">
          Dán <b>firebaseConfig</b> (JSON) từ Firebase Console → Project Settings → Your apps (Web). Chỉ dùng <b>Authentication + Cloud Firestore</b> trong gói miễn phí Spark Plan (không bật Billing).
        </div>
        <textarea id="fbCfgIn" rows="4" placeholder='{"apiKey":"...","authDomain":"study-with-min-yeol.firebaseapp.com","projectId":"study-with-min-yeol","storageBucket":"study-with-min-yeol.firebasestorage.app","messagingSenderId":"...","appId":"..."}'></textarea>
        <div class="formactions"><button type="button" id="fbSaveCfg">💾 Lưu cấu hình Firebase</button></div>
      ` : !currentUser ? `
        <div class="notice" style="margin-bottom:10px">
          <b>Dự án:</b> <code>${esc(cfg.projectId)}</code> · Chỉ tài khoản chủ sở hữu được phép đăng nhập (đã khóa đăng ký công khai).
          ${isIosStandalone ? '<br>💡 <i>Trên iPhone App: dùng Email & Mật khẩu (tạo sẵn 1 lần trong Firebase Console) để đăng nhập ổn định nhất.</i>' : ''}
        </div>
        <div class="grid2">
          <div class="field"><label>Email chủ sở hữu</label><input id="fbEmail" type="email" placeholder="maithuatwork@gmail.com"></div>
          <div class="field"><label>Mật khẩu</label><input id="fbPass" type="password" placeholder="••••••"></div>
        </div>
        <div class="row" style="margin-top:10px">
          <button type="button" id="fbLoginEmail">🔐 Đăng nhập Email</button>
          <button type="button" class="soft" id="fbLoginGoogle">🌐 Đăng nhập Google</button>
          <button type="button" class="secondary" id="fbResetCfg">✎ Đổi config</button>
        </div>
      ` : `
        <div class="notice" style="margin-bottom:10px">
          ${currentUser.emailVerified ? '✅' : '⚠️'} <b>Tài khoản:</b> ${esc(currentUser.email || currentUser.uid)} · <b>Firestore:</b> <code>${esc(cfg.projectId)}</code>
          ${!currentUser.emailVerified ? '<br><b>Email chưa xác minh:</b> bấm nút gửi email xác minh bên dưới để kích hoạt quyền đọc/ghi Firestore.' : '<br>Đang đồng bộ gia tăng (chỉ tải bản ghi thay đổi) để tiết kiệm tối đa hạn mức miễn phí Spark Plan.'}
          ${mig ? `<br>📦 <b>Migration:</b> ${mig.uploaded}/${mig.expected} bản ghi (${esc((mig.migratedAt || '').slice(0, 19).replace('T', ' '))})` : ''}
        </div>
        <div class="row">
          ${!currentUser.emailVerified ? '<button type="button" id="fbVerifyEmailBtn">✉️ Gửi email xác minh</button>' : `${mig ? '<span class="pill">✅ Đã chuyển dữ liệu lần đầu</span>' : `<button type="button" id="fbMigrateBtn">☁️ Chuyển ${total} bản ghi hiện có lên Firestore</button>`}<button type="button" class="soft" id="fbFullPullBtn">⬇️ Đồng bộ đầy đủ từ Cloud</button>`}
          ${preBak && preBak.stores ? '<button type="button" class="secondary" id="fbRestorePreBak">♻️ Khôi phục backup trước Migration</button>' : ''}
          <button type="button" class="secondary" id="fbLogoutBtn">🚪 Đăng xuất</button>
        </div>
        ${conflicts.length ? `
          <div class="notice" style="margin-top:10px;border-color:#E5A8B3">
            <b>⚠️ Phát hiện ${conflicts.length} bản ghi xung đột chỉnh sửa đồng thời (PC ↔ iPhone):</b>
            <div style="margin-top:6px;display:flex;flex-direction:column;gap:6px">
              ${conflicts.slice(0, 5).map(cf => `
                <div class="row" style="justify-content:space-between;align-items:center;font-size:12px">
                  <span><code>${esc(cf.storeKey)}</code> · ${esc(String(cf.recordId).slice(0, 24))} (${esc((cf.savedAt || '').slice(0, 16).replace('T', ' '))})</span>
                  <button type="button" class="soft" style="padding:3px 9px;font-size:11px" data-restore-cf="${esc(cf.id)}">♻️ Khôi phục bản này</button>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}
      `}
    `;

    const saveCfgBtn = document.getElementById('fbSaveCfg');
    if (saveCfgBtn) {
      saveCfgBtn.onclick = () => {
        try {
          const parsed = JSON.parse(document.getElementById('fbCfgIn').value.trim());
          if (!parsed.apiKey || !parsed.projectId) throw new Error('Thiếu apiKey hoặc projectId');
          rawSetItem.call(localStorage, FB_CFG_KEY, JSON.stringify(parsed));
          SWM.toast('Đã lưu cấu hình Firebase ♡', 'ok');
          initFirebase();
        } catch (e) { SWM.toast('JSON firebaseConfig chưa hợp lệ: ' + e.message, 'err'); }
      };
    }
    const resetBtn = document.getElementById('fbResetCfg');
    if (resetBtn) resetBtn.onclick = () => { localStorage.removeItem(FB_CFG_KEY); renderFirebasePanel(); };

    const loginBtn = document.getElementById('fbLoginEmail');
    if (loginBtn) loginBtn.onclick = async () => {
      try {
        await fbMod.signInWithEmailAndPassword(fbAuth, document.getElementById('fbEmail').value.trim(), document.getElementById('fbPass').value);
        SWM.toast('Đăng nhập thành công ♡', 'ok');
      } catch (e) { SWM.toast('Lỗi đăng nhập: ' + e.message, 'err'); }
    };
    const gBtn = document.getElementById('fbLoginGoogle');
    if (gBtn) gBtn.onclick = async () => {
      try {
        await fbMod.signInWithPopup(fbAuth, new fbMod.GoogleAuthProvider());
        SWM.toast('Đăng nhập Google thành công ♡', 'ok');
      } catch (e) { SWM.toast('Popup Google bị chặn (hãy dùng Email/Mật khẩu nếu đang ở iPhone App): ' + e.message, 'err'); }
    };
    const verBtn = document.getElementById('fbVerifyEmailBtn');
    if (verBtn) verBtn.onclick = async () => {
      try {
        await fbMod.sendEmailVerification(currentUser);
        SWM.toast('Đã gửi email xác minh! Hãy mở hộp thư bấm link rồi tải lại trang.', 'ok');
      } catch (e) { SWM.toast('Lỗi gửi email: ' + e.message, 'err'); }
    };
    const fullPullBtn = document.getElementById('fbFullPullBtn');
    if (fullPullBtn) fullPullBtn.onclick = () => {
      localStorage.removeItem(FB_CURSOR_KEY);
      stopListeners();
      startIncrementalListeners(currentUser.uid);
      SWM.toast('Đang tải đầy đủ dữ liệu từ Cloud Firestore ♡', 'ok');
    };
    const migBtn = document.getElementById('fbMigrateBtn');
    if (migBtn) migBtn.onclick = migrateAllLocalToFirestore;
    const bakBtn = document.getElementById('fbRestorePreBak');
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
    fbBox.querySelectorAll('[data-restore-cf]').forEach(btn => {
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
        renderFirebasePanel();
        if (typeof render === 'function') render();
      };
    });
    const outBtn = document.getElementById('fbLogoutBtn');
    if (outBtn) outBtn.onclick = async () => { await fbMod.signOut(fbAuth); SWM.toast('Đã đăng xuất Firebase.'); };
  }

  initFirebase();
  window.SWMFirebase = { initFirebase, migrateAllLocalToFirestore, countLocalRecords, getUser: () => currentUser };
})();
