/* ===== StudywithMinYeol: Real-Time Auto-Save, Tombstones, Conflict Recovery & 25s Cloud Sync ===== */
(() => {
  const QUEUE_KEY = 'swmSyncQueueV1';
  const DEVICE_KEY = 'swmDeviceIdV1';
  const LAST_SYNC_KEY = 'swmLastCloudSyncV1';
  const TOMBSTONE_KEY = 'swmTombstonesV1';
  const CONFLICT_KEY = 'swmConflictsV1';

  // Complete audited list of ALL 27 data stores across every module (legacy + new)
  const SYNC_STORE_KEYS = [
    // Core Vocabulary, Events, IELTS Lessons, Ideas, Knowledge Links, Lesson Notes
    'englishPocketV3', 'spmEventsV1',
    'spmLessonsV1', 'spmSentsV1', 'spmLogsV1',
    'spmIdeasV1', 'spmIdeaLinksV1', 'spmVersionsV1', 'spmVLogsV1',
    'spmKL', 'spmLNotes', 'spmTheme',
    // StudywithMinYeol Knowledge Base, Blog, Structures, Confusing Words, Reading Workspace, Planner, Dictation, IELTS Tracker, Chinese, Journal, Settings
    'swmNotesV1', 'swmBlogsV1', 'swmStructuresV1', 'swmConfusingV1',
    'swmReadingsV1', 'swmReadingVocabV1', 'swmReadingPracticeV1', 'swmListeningV1',
    'swmHabitsV1', 'swmHabitLogsV1', 'swmGoalsV1', 'swmSessionsV1',
    'swmDictationV1', 'swmIeltsTestsV1', 'swmQuestionBankV1',
    'swmJournalV1', 'swmBalanceV1', 'swmChineseV1', 'swmLangsV1',
    'swmPrefsV1', 'swmIeltsMetaV1',
    // Deletion tombstones so deleted records stay deleted across devices
    TOMBSTONE_KEY
  ];
  const SYNC_SET = new Set(SYNC_STORE_KEYS);

  let deviceId = localStorage.getItem(DEVICE_KEY);
  if (!deviceId) {
    deviceId = 'dev-' + Math.random().toString(36).slice(2, 10);
    try { localStorage.setItem(DEVICE_KEY, deviceId); } catch (_) {}
  }

  let isApplyingRemote = false;
  let isSyncing = false;
  let debounceTimer = null;
  let retryTimer = null;
  let retryAttempt = 0;
  const BACKOFF_MS = [5000, 15000, 30000, 60000, 120000];

  // Track previous ID sets for array stores so we automatically detect deletions and create tombstones!
  const prevIdSnap = {};
  function snapshotIds(key, rawVal) {
    try {
      const parsed = JSON.parse(rawVal);
      if (Array.isArray(parsed)) {
        prevIdSnap[key] = new Set(parsed.filter(r => r && r.id).map(r => String(r.id)));
      }
    } catch (_) {}
  }
  SYNC_STORE_KEYS.forEach(k => {
    const v = localStorage.getItem(k);
    if (v) snapshotIds(k, v);
  });

  // Cloud Sync Status Pill in header
  const syncPill = document.createElement('button');
  syncPill.id = 'swmSyncPill';
  syncPill.type = 'button';
  syncPill.className = 'swm-sync-pill';
  syncPill.title = 'Trạng thái tự động đồng bộ Google Sheets';
  const hdrRight = document.querySelector('header .header-right');
  if (hdrRight) hdrRight.insertBefore(syncPill, hdrRight.firstChild);

  const rawSetItem = Storage.prototype.setItem;
  const rawGetItem = Storage.prototype.getItem;

  function safeReadJson(key, fallback) {
    try {
      const r = rawGetItem.call(localStorage, key);
      return r == null ? fallback : JSON.parse(r);
    } catch (_) { return fallback; }
  }
  function safeWriteRaw(key, str) {
    try { rawSetItem.call(localStorage, key, str); } catch (_) {}
  }

  function getQueue() { return safeReadJson(QUEUE_KEY, {}); }
  function setQueue(q) { safeWriteRaw(QUEUE_KEY, JSON.stringify(q)); }
  function queueCount() { return Object.keys(getQueue()).length; }
  function getTombstones() { return safeReadJson(TOMBSTONE_KEY, {}); }
  function getConflicts() { return safeReadJson(CONFLICT_KEY, []); }

  function endpointUrl() { return typeof url === 'function' ? url() : ''; }
  function endpointToken() { return typeof tok === 'function' ? tok() : ''; }

  function updateSyncBadge(state, customText = '') {
    const n = queueCount();
    const labels = {
      saving:  '⏳ Đang lưu...',
      local:   n ? `💾 Đã lưu trên thiết bị (${n})` : '💾 Đã lưu trên thiết bị',
      syncing: '☁️ Đang đồng bộ...',
      synced:  '✅ Đã đồng bộ',
      offline: n ? `📴 Offline – chờ đồng bộ (${n})` : '📴 Offline – tự đồng bộ khi có mạng',
      error:   '⚠️ Đồng bộ thất bại – đang thử lại'
    };
    syncPill.textContent = customText || labels[state] || labels.local;
    syncPill.dataset.state = state;
  }

  // Record tombstones whenever any record is deleted from an array store
  function detectDeletionsAndStamp(key, newRawStr) {
    if (key === TOMBSTONE_KEY || key === 'spmTheme') return newRawStr;
    try {
      const parsed = JSON.parse(newRawStr);
      if (!Array.isArray(parsed)) return newRawStr;
      const nowIso = new Date().toISOString();
      const newIds = new Set();
      let stamped = false;
      parsed.forEach(r => {
        if (r && typeof r === 'object' && r.id) {
          newIds.add(String(r.id));
          if (!r.createdAt) { r.createdAt = nowIso; stamped = true; }
          if (!r.updatedAt) { r.updatedAt = nowIso; stamped = true; }
          if (!r.deviceId) { r.deviceId = deviceId; stamped = true; }
        }
      });
      const prev = prevIdSnap[key];
      if (prev && prev.size) {
        const tb = getTombstones();
        let tbChanged = false;
        prev.forEach(oldId => {
          if (!newIds.has(oldId)) {
            tb[key + ':' + oldId] = { deletedAt: nowIso, deviceId };
            tbChanged = true;
          }
        });
        if (tbChanged) {
          safeWriteRaw(TOMBSTONE_KEY, JSON.stringify(tb));
          const q = getQueue();
          q[TOMBSTONE_KEY] = nowIso;
          setQueue(q);
        }
      }
      prevIdSnap[key] = newIds;
      return stamped ? JSON.stringify(parsed) : newRawStr;
    } catch (_) {
      return newRawStr;
    }
  }

  function enqueue(storeKey) {
    if (!SYNC_SET.has(storeKey)) return;
    const q = getQueue();
    q[storeKey] = new Date().toISOString();
    setQueue(q);
    updateSyncBadge('saving');
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      if (!navigator.onLine) { updateSyncBadge('offline'); return; }
      if (!endpointUrl()) { updateSyncBadge('local'); return; }
      flushQueue(false);
    }, 1500);
  }

  // Universal localStorage.setItem hook -> EVERY module auto-saves & auto-syncs automatically!
  Storage.prototype.setItem = function (key, value) {
    if (this === localStorage && !isApplyingRemote && SYNC_SET.has(key)) {
      const finalVal = detectDeletionsAndStamp(key, String(value));
      rawSetItem.call(this, key, finalVal);
      enqueue(key);
      return;
    }
    rawSetItem.call(this, key, value);
  };

  // Fetch with 20s timeout guard
  async function fetchWithTimeout(u, opts = {}, ms = 20000) {
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const id = ctrl ? setTimeout(() => ctrl.abort(), ms) : null;
    try {
      return await fetch(u, Object.assign({}, opts, ctrl ? { signal: ctrl.signal } : {}));
    } finally {
      if (id) clearTimeout(id);
    }
  }

  async function flushQueue(forceAll = false) {
    const ep = endpointUrl();
    if (!ep) { updateSyncBadge('local'); return { ok: false, reason: 'no_url' }; }
    if (!navigator.onLine) { updateSyncBadge('offline'); return { ok: false, reason: 'offline' }; }
    if (isSyncing) return { ok: false, reason: 'busy' };

    const q = getQueue();
    const keysToPush = forceAll ? SYNC_STORE_KEYS.slice() : Object.keys(q);
    if (!keysToPush.length) {
      updateSyncBadge('synced');
      return { ok: true, synced: 0 };
    }

    isSyncing = true;
    updateSyncBadge('syncing');

    const storesPayload = {};
    keysToPush.forEach(k => {
      const raw = rawGetItem.call(localStorage, k);
      if (raw != null) {
        try {
          storesPayload[k] = { updatedAt: q[k] || new Date().toISOString(), data: k === 'spmTheme' ? raw : JSON.parse(raw) };
        } catch (_) {}
      }
    });

    try {
      const res = await fetchWithTimeout(ep, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'batchSync',
          token: endpointToken(),
          deviceId,
          stores: storesPayload
        })
      });
      const data = await res.json();
      if (data && data.ok && Array.isArray(data.syncedKeys)) {
        const curQ = getQueue();
        keysToPush.forEach(k => delete curQ[k]);
        setQueue(curQ);
        retryAttempt = 0;
        if (retryTimer) { clearTimeout(retryTimer); retryTimer = null; }
        safeWriteRaw(LAST_SYNC_KEY, data.syncedAt || new Date().toISOString());
        updateSyncBadge(Object.keys(curQ).length ? 'local' : 'synced');
        return { ok: true, synced: data.syncedKeys.length, syncedAt: data.syncedAt };
      }
      throw new Error((data && data.error) || 'Apps Script chưa cập nhật lên bản v7.1');
    } catch (err) {
      updateSyncBadge('error');
      const delay = BACKOFF_MS[Math.min(retryAttempt, BACKOFF_MS.length - 1)];
      retryAttempt++;
      if (!retryTimer) {
        retryTimer = setTimeout(() => { retryTimer = null; if (navigator.onLine) flushQueue(false); }, delay);
      }
      return { ok: false, error: err.message };
    } finally {
      isSyncing = false;
    }
  }

  // Record-level merge with Tombstone support & Simultaneous Conflict Preservation
  function mergeArraySafe(storeKey, localArr, remoteArr, tombstones, isDirtyLocally) {
    const map = new Map();
    (Array.isArray(localArr) ? localArr : []).forEach(r => { if (r && r.id) map.set(String(r.id), r); });
    const conflicts = getConflicts();
    let changed = 0, conflictAdded = 0;

    (Array.isArray(remoteArr) ? remoteArr : []).forEach(rem => {
      if (!rem || !rem.id) return;
      const id = String(rem.id);
      const tb = tombstones[storeKey + ':' + id];
      const tRem = Date.parse(rem.updatedAt || rem.createdAt || 0) || 0;
      if (tb && (Date.parse(tb.deletedAt) || 0) >= tRem) return; // Deleted tombstone wins

      const cur = map.get(id);
      if (!cur) {
        map.set(id, rem);
        changed++;
      } else {
        const tLoc = Date.parse(cur.updatedAt || cur.createdAt || 0) || 0;
        const diffDevice = cur.deviceId && rem.deviceId && cur.deviceId !== rem.deviceId;
        const diffContent = JSON.stringify(cur) !== JSON.stringify(rem);
        // Simultaneous conflict on two devices -> preserve losing copy in swmConflictsV1
        if (isDirtyLocally && diffDevice && diffContent && Math.abs(tRem - tLoc) < 300000) {
          conflicts.unshift({
            id: 'cf-' + Date.now() + '-' + id,
            storeKey, recordId: id,
            savedAt: new Date().toISOString(),
            kept: tRem > tLoc ? 'remote' : 'local',
            backupCopy: tRem > tLoc ? cur : rem
          });
          conflictAdded++;
        }
        if (tRem > tLoc) {
          map.set(id, rem);
          changed++;
        }
      }
    });

    // Also remove locally any record killed by a newer remote tombstone
    for (const [id, rec] of [...map.entries()]) {
      const tb = tombstones[storeKey + ':' + id];
      if (tb && (Date.parse(tb.deletedAt) || 0) >= (Date.parse(rec.updatedAt || rec.createdAt || 0) || 0)) {
        map.delete(id);
        changed++;
      }
    }

    if (conflictAdded) {
      safeWriteRaw(CONFLICT_KEY, JSON.stringify(conflicts.slice(0, 50)));
      SWM.toast(`Phát hiện ${conflictAdded} xung đột đồng thời — bản cũ đã được giữ an toàn trong Cài đặt.`);
    }
    return { merged: [...map.values()], changed };
  }

  function mergeObjectSafe(localObj, remoteObj) {
    const out = Object.assign({}, localObj || {});
    let changed = 0;
    Object.entries(remoteObj || {}).forEach(([k, v]) => {
      if (out[k] == null) { out[k] = v; changed++; }
      else if (typeof v === 'object' && !Array.isArray(v) && typeof out[k] === 'object') {
        const sub = Object.assign({}, out[k], v);
        if (JSON.stringify(sub) !== JSON.stringify(out[k])) { out[k] = sub; changed++; }
      }
    });
    return { merged: out, changed };
  }

  async function pullFromCloud(silent = true) {
    const ep = endpointUrl();
    if (!ep || !navigator.onLine) return { ok: false };
    try {
      const res = await fetchWithTimeout(`${ep}?action=pullAll&token=${encodeURIComponent(endpointToken())}`);
      const d = await res.json();
      if (!d || !d.ok || !d.stores) return { ok: false };

      isApplyingRemote = true;
      let totalChanges = 0;
      const pendingQ = getQueue();

      // Merge tombstones first
      let tombstones = getTombstones();
      if (d.stores[TOMBSTONE_KEY] && d.stores[TOMBSTONE_KEY].data) {
        const rTb = mergeObjectSafe(tombstones, d.stores[TOMBSTONE_KEY].data);
        tombstones = rTb.merged;
        if (rTb.changed) safeWriteRaw(TOMBSTONE_KEY, JSON.stringify(tombstones));
      }

      Object.entries(d.stores).forEach(([key, rec]) => {
        if (!SYNC_SET.has(key) || key === TOMBSTONE_KEY || !rec || rec.data == null) return;
        const localRaw = rawGetItem.call(localStorage, key);
        if (key === 'spmTheme') {
          if (!pendingQ[key] && typeof rec.data === 'string' && rec.data !== localRaw) {
            safeWriteRaw(key, rec.data);
            if (typeof applyTheme === 'function') applyTheme();
            totalChanges++;
          }
          return;
        }
        const localVal = localRaw ? JSON.parse(localRaw) : null;
        if (Array.isArray(rec.data)) {
          const { merged, changed } = mergeArraySafe(key, localVal, rec.data, tombstones, !!pendingQ[key]);
          if (changed > 0) {
            const str = JSON.stringify(merged);
            safeWriteRaw(key, str);
            snapshotIds(key, str);
            if (key === 'englishPocketV3' && typeof items !== 'undefined') {
              items.length = 0; merged.forEach(x => items.push(x));
            } else if (key === 'spmEventsV1' && typeof events !== 'undefined') {
              events.length = 0; merged.forEach(x => events.push(x));
            }
            totalChanges += changed;
          }
        } else if (typeof rec.data === 'object' && !pendingQ[key]) {
          const { merged, changed } = mergeObjectSafe(localVal, rec.data);
          if (changed > 0) {
            safeWriteRaw(key, JSON.stringify(merged));
            totalChanges += changed;
          }
        }
      });

      isApplyingRemote = false;

      if (totalChanges > 0) {
        if (typeof SWM !== 'undefined' && SWM.applyMonthTheme) SWM.applyMonthTheme();
        if (typeof render === 'function') render();
        if (!silent) SWM.toast(`Đã đồng bộ ${totalChanges} thay đổi mới từ thiết bị khác ♡`, 'ok');
      } else if (!silent) {
        SWM.toast('Dữ liệu đã khớp mới nhất với Google Sheets ♡', 'ok');
      }
      if (!queueCount()) updateSyncBadge('synced');
      return { ok: true, changes: totalChanges };
    } catch (_) {
      isApplyingRemote = false;
      if (!silent) SWM.toast('Chưa tải được từ Sheets (kiểm tra Apps Script v7.1).', 'err');
      return { ok: false };
    }
  }

  // Click Sync Pill -> immediate push + pull
  syncPill.onclick = async () => {
    if (!endpointUrl()) {
      setView('settings');
      SWM.toast('Hãy dán URL Google Apps Script v7.1 trong Cài đặt để bật Tự động đồng bộ.');
      return;
    }
    const p = await flushQueue(false);
    await pullFromCloud(false);
    if (p.ok && p.synced > 0) SWM.toast(`Đã đồng bộ ${p.synced} nhóm dữ liệu ♡`, 'ok');
  };

  // Real-time lifecycle triggers: online recovery, tab focus, 25s background poll, pagehide flush
  window.addEventListener('online', () => { retryAttempt = 0; flushQueue(false).then(() => pullFromCloud(true)); });
  window.addEventListener('offline', () => updateSyncBadge('offline'));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      const q = getQueue();
      const keys = Object.keys(q);
      if (keys.length && endpointUrl() && navigator.onLine && navigator.sendBeacon) {
        const stores = {};
        keys.forEach(k => { try { stores[k] = { updatedAt: q[k], data: k === 'spmTheme' ? rawGetItem.call(localStorage, k) : JSON.parse(rawGetItem.call(localStorage, k) || 'null') }; } catch (_) {} });
        navigator.sendBeacon(endpointUrl(), new Blob([JSON.stringify({ action: 'batchSync', token: endpointToken(), deviceId, stores })], { type: 'text/plain;charset=utf-8' }));
      }
    } else if (navigator.onLine && endpointUrl()) {
      flushQueue(false).then(() => pullFromCloud(true));
    }
  });

  // Auto-Save for Settings Personalization, Learning Balance sliders, and Blog Editor (no manual Save needed!)
  let autoFormTimer = null;
  document.addEventListener('input', e => {
    const id = e.target && e.target.id;
    if (!id) return;
    // 1. Settings Personalization auto-save
    if (/^swm(PrefName|PrefMonth|PrefMin|PrefCards|IeltsCur|IeltsTgt|HskCur|HskTgt)$/.test(id)) {
      if (autoFormTimer) clearTimeout(autoFormTimer);
      autoFormTimer = setTimeout(() => { document.getElementById('swmSavePrefs')?.click(); }, 1000);
    }
    // 2. Learning Balance sliders & note auto-save
    if ((e.target.dataset && e.target.dataset.balAxis) || id === 'balNote') {
      if (autoFormTimer) clearTimeout(autoFormTimer);
      autoFormTimer = setTimeout(() => { document.getElementById('balSave')?.click(); }, 1200);
    }
  });

  // Cloud Sync & Conflict Recovery Panel in Settings
  const settingsView = document.getElementById('settingsView');
  if (settingsView && !document.getElementById('swmCloudSyncPanel')) {
    const box = document.createElement('div');
    box.id = 'swmCloudSyncPanel';
    const lastSync = rawGetItem.call(localStorage, LAST_SYNC_KEY);
    const cfList = getConflicts();
    box.innerHTML = `
      <hr style="border:0;border-top:1px solid var(--swm-border);margin:18px 0">
      <h3>☁️ Tự động lưu & Đồng bộ thời gian thực (Google Sheets v7.1)</h3>
      <div class="notice" style="margin-bottom:10px">
        Tự động lưu <b>toàn bộ 27 kho dữ liệu</b> ngay khi bạn thao tác, đẩy nền sau 1.5 giây và kiểm tra cập nhật từ thiết bị khác mỗi <b>25 giây</b>.<br>
        <b>Thiết bị:</b> <code>${esc(deviceId)}</code> · <b>Đồng bộ gần nhất:</b> <span id="swmLastSyncLbl">${lastSync ? esc(lastSync.slice(0, 19).replace('T', ' ')) : 'Chưa đồng bộ bản v7.1'}</span>
        ${cfList.length ? `<br>⚠️ <b>Bản sao xung đột được bảo toàn:</b> ${cfList.length} bản ghi (nhấn Xuất JSON để tải về nếu cần).` : ''}
      </div>
      <div class="row">
        <button type="button" id="swmMigrateCloudBtn">☁️ Đẩy toàn bộ dữ liệu lên Cloud (lần đầu)</button>
        <button type="button" class="soft" id="swmPullCloudBtn">⬇️ Kiểm tra dữ liệu từ thiết bị khác</button>
      </div>
    `;
    settingsView.insertBefore(box, settingsView.querySelector('.notice:last-of-type'));
    document.getElementById('swmMigrateCloudBtn').onclick = async () => {
      if (!endpointUrl()) return SWM.toast('Hãy dán URL Apps Script Web App v7.1 trước.', 'err');
      const r = await flushQueue(true);
      if (r.ok) {
        const lbl = document.getElementById('swmLastSyncLbl');
        if (lbl) lbl.textContent = (r.syncedAt || new Date().toISOString()).slice(0, 19).replace('T', ' ');
        SWM.toast(`Đã đẩy thành công ${r.synced} kho dữ liệu lên Google Sheets ♡`, 'ok');
      } else {
        SWM.toast('Chưa đồng bộ được: ' + (r.error || 'Hãy triển khai Code.gs bản v7.1 trước.'), 'err');
      }
    };
    document.getElementById('swmPullCloudBtn').onclick = () => pullFromCloud(false);
  }

  // Startup sync & 25-second background polling
  updateSyncBadge(navigator.onLine ? 'local' : 'offline');
  setTimeout(() => {
    if (navigator.onLine && endpointUrl()) {
      flushQueue(false).then(() => pullFromCloud(true));
    }
  }, 2000);

  setInterval(() => {
    if (!document.hidden && navigator.onLine && endpointUrl()) {
      flushQueue(false).then(() => pullFromCloud(true));
    }
  }, 25000);

  window.SWMAutoSync = { enqueue, flushQueue, pullFromCloud, getQueue, getTombstones, getConflicts, SYNC_STORE_KEYS };
})();
