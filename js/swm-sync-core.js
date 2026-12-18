/* ===== StudywithMinYeol Shared Sync & Transactional Restore Core =====
 * Used directly by BOTH production website (js/swm-firebase-sync.js)
 * AND automated Firebase Emulator tests (tests/firestore-rules.test.mjs).
 * Zero duplicated logic between production and test suite.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.SWMSyncCore = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this), function () {

  function isValidIso(val) {
    return typeof val === 'string' && val.trim().length >= 1 && val.trim().length <= 64 && Number.isFinite(Date.parse(val));
  }

  /**
   * Executes chunked Firestore transactions (default 10 ops per atomic chunk).
   * Atomicity is guaranteed PER CHUNK (reads-before-writes), NOT across the entire bulk operation.
   * Immediately invokes `onChunkCommitted` after each committed chunk so partial failures in later
   * chunks NEVER lose committed progress or detected conflicts, and retries skip already-committed chunks.
   */
  async function runChunkedPublicTransactions({
    db,
    fsMod,
    uid,
    devId,
    colName,
    storeKey,
    ops,
    nowIso,
    docSafeId,
    getBaseMeta,
    onChunkCommitted,
    chunkSize = 10,
    scopeSegments = ['public', 'master']
  }) {
    const allConflicts = [];
    const committedIds = [];
    const baseScope = Array.isArray(scopeSegments) && scopeSegments.length >= 2 ? scopeSegments : ['public', 'master'];

    for (let i = 0; i < ops.length; i += chunkSize) {
      const chunk = ops.slice(i, i + chunkSize);
      let committed = { stepMeta: [], chunkConflicts: [] };
      const maxAttempts = 4;

      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        let lastSeenVersions = {};
        try {
          await fsMod.runTransaction(db, async tx => {
            const chunkConflicts = [];
            const stepMeta = [];
            lastSeenVersions = {};
            // Phase 1: ALL reads before ANY write (Firestore Transaction requirement)
            const reads = [];
            for (const op of chunk) {
              const dId = docSafeId(storeKey, op.id);
              const ref = fsMod.doc(db, ...baseScope, colName, dId);
              const snap = await tx.get(ref);
              const ex = snap.exists() ? snap.data() : null;
              lastSeenVersions[op.id] = (ex && typeof ex.version === 'number') ? ex.version : 0;
              reads.push({ op, dId, ref, ex });
            }
            // Phase 2: ALL writes atomically against locked snapshot versions
            for (const { op, dId, ref, ex } of reads) {
              const baseMeta = (typeof getBaseMeta === 'function' ? getBaseMeta(op.hKey, op.id) : null) || {};
              const hasExVer = !!(ex && typeof ex.version === 'number' && ex.version >= 1);
              const finalVer = hasExVer ? (ex.version + 1) : 1;
              const finalCreatedBy = (ex && ex.createdBy) ? String(ex.createdBy) : uid;
              const finalCreatedAt = (ex && isValidIso(ex.createdAt) && !ex.deleted) ? ex.createdAt : (op.createdAt || nowIso);

              // STRICT NO-OVERWRITE CONCURRENCY GUARD:
              // If another contributor already advanced the server version since our base version,
              // NEVER overwrite their newer Cloud document! Preserve Cloud intact and archive
              // our local edit into chunkConflicts for explicit user resolution.
              if (ex && baseMeta.v && hasExVer && ex.version > baseMeta.v && ex.updatedBy && ex.updatedBy !== uid) {
                chunkConflicts.push({
                  id: 'cf-' + Date.now() + '-' + op.id,
                  storeKey,
                  recordId: op.id,
                  savedAt: nowIso,
                  updatedBy: ex.updatedBy,
                  cloudVersion: ex.version,
                  note: 'Cloud was updated by another contributor — preserved newer Cloud doc and archived your local edit',
                  backupCopy: op.type === 'delete' ? { _attemptedDelete: true, id: op.id } : op.data,
                  cloudCopy: ex.data || {}
                });
                stepMeta.push({
                  op,
                  status: 'conflict_skipped',
                  finalVer: ex.version,
                  finalCreatedBy: finalCreatedBy,
                  finalCreatedAt: finalCreatedAt,
                  cloudDoc: ex
                });
                continue;
              }

              if (op.forceInvalidPayload) {
                tx.set(ref, op.forceInvalidPayload, { merge: true });
              } else if (op.type === 'delete') {
                const delAt = op.deletedAt || nowIso;
                tx.set(ref, {
                  id: dId,
                  storeKey,
                  data: {},
                  createdAt: finalCreatedAt,
                  updatedAt: delAt,
                  createdBy: finalCreatedBy,
                  updatedBy: uid,
                  version: finalVer,
                  deviceId: devId,
                  deleted: true,
                  deletedAt: delAt,
                  serverUpdatedAt: fsMod.serverTimestamp()
                }, { merge: true });
              } else {
                tx.set(ref, {
                  id: dId,
                  storeKey,
                  data: op.data,
                  createdAt: finalCreatedAt,
                  updatedAt: String((op.data && op.data.updatedAt) || nowIso),
                  createdBy: finalCreatedBy,
                  updatedBy: uid,
                  version: finalVer,
                  deviceId: devId,
                  deleted: false,
                  deletedAt: null,
                  serverUpdatedAt: fsMod.serverTimestamp()
                }, { merge: true });
              }
              stepMeta.push({ op, status: 'committed', finalVer, finalCreatedBy, finalCreatedAt });
            }
            committed = { stepMeta, chunkConflicts };
          });
          break; // Transaction succeeded!
        } catch (err) {
          const code = err && err.code ? String(err.code) : '';
          const isVersionContentionCandidate = (code === 'permission-denied' || code === 'aborted' || code === 'failed-precondition');
          if (!isVersionContentionCandidate || attempt >= maxAttempts) throw err;

          // Verify whether a concurrent contributor advanced any doc's version (true contention vs genuine Rules error)
          let versionChanged = false;
          if (typeof fsMod.getDoc === 'function') {
            for (const op of chunk) {
              try {
                const ref = fsMod.doc(db, ...baseScope, colName, docSafeId(storeKey, op.id));
                const fresh = await fsMod.getDoc(ref);
                const freshVer = (fresh.exists() && typeof fresh.data().version === 'number') ? fresh.data().version : 0;
                if (freshVer !== (lastSeenVersions[op.id] || 0)) { versionChanged = true; break; }
              } catch (_) {}
            }
          }
          if (!versionChanged) throw err; // Genuine Rules denial -> fail fast!
          await new Promise(r => setTimeout(r, 25 + Math.floor(Math.random() * 55)));
        }
      }

      if (committed.chunkConflicts.length) allConflicts.push(...committed.chunkConflicts);
      for (const s of committed.stepMeta) committedIds.push(s.op.id);
      if (typeof onChunkCommitted === 'function') {
        onChunkCommitted(committed);
      }
    }

    return { committedIds, conflicts: allConflicts };
  }

  /**
   * Validates & restores a JSON backup into LocalStorage ONLY (NEVER overwrites Cloud silently).
   * - Snapshots ALL existing whitelisted keys before writing (aborts cleanly if snapshot fails).
   * - On mid-restore write failure: restores previous values for pre-existing keys AND removes
   *   newly created keys that did not exist before restore.
   * - If rollback itself fails, explicitly throws rollback failure (never claims rollback succeeded).
   * - Always resets `setApplyingCloud(false)` inside `finally`.
   */
  function restoreLocalBackupTransactional({
    jsonText,
    allowedKeys,
    arrayStoreKeys,
    getItem,
    setItem,
    removeItem,
    setApplyingCloud,
    rollbackKey = 'swmPreRestoreRollbackV1',
    nowIso = new Date().toISOString()
  }) {
    let parsed;
    try {
      parsed = typeof jsonText === 'string' ? JSON.parse(jsonText) : jsonText;
    } catch (e) {
      throw new Error('File JSON không hợp lệ: ' + e.message);
    }
    if (!parsed || !parsed.stores || typeof parsed.stores !== 'object' || Array.isArray(parsed.stores)) {
      throw new Error('File JSON không đúng định dạng sao lưu StudywithMinYeol.');
    }

    const allowedSet = allowedKeys instanceof Set ? allowedKeys : new Set(allowedKeys || []);
    const arraySet = arrayStoreKeys instanceof Set ? arrayStoreKeys : new Set(arrayStoreKeys || []);
    const skippedKeys = [];
    const validEntries = [];

    for (const [k, v] of Object.entries(parsed.stores)) {
      if (!allowedSet.has(k) || typeof v !== 'string') { skippedKeys.push(k); continue; }
      if (k !== 'spmTheme') {
        let check;
        try { check = JSON.parse(v); } catch (_) { skippedKeys.push(k); continue; }
        if (check === null) { skippedKeys.push(k); continue; }
        if (arraySet.has(k) && !Array.isArray(check)) { skippedKeys.push(k); continue; }
      }
      validEntries.push([k, v]);
    }
    if (!validEntries.length) {
      throw new Error('Không tìm thấy kho dữ liệu hợp lệ trong file backup.');
    }

    // 1. Capture complete pre-restore state of all whitelisted keys
    const preExisting = {};
    const existedBefore = new Set();
    for (const k of allowedSet) {
      const raw = getItem(k);
      if (raw !== null && raw !== undefined) {
        preExisting[k] = raw;
        existedBefore.add(k);
      }
    }

    // 2. Persist rollback snapshot BEFORE mutating any user store (abort if snapshot creation fails!)
    try {
      setItem(rollbackKey, JSON.stringify({
        backedUpAt: nowIso,
        existedKeys: [...existedBefore],
        stores: preExisting
      }));
    } catch (snapErr) {
      throw new Error('Không thể tạo bản dự phòng hoàn tác trước khi khôi phục (dữ liệu hiện tại chưa bị thay đổi): ' + snapErr.message);
    }

    // 3. Apply restore entries with guaranteed finally cleanup & full rollback (including deleting newly added keys)
    const writtenKeys = [];
    if (typeof setApplyingCloud === 'function') setApplyingCloud(true);
    try {
      for (const [k, v] of validEntries) {
        setItem(k, v);
        writtenKeys.push(k);
      }
    } catch (writeErr) {
      const rollbackErrors = [];
      for (const k of writtenKeys) {
        try {
          if (existedBefore.has(k)) {
            setItem(k, preExisting[k]);
          } else {
            removeItem(k);
          }
        } catch (rbErr) {
          rollbackErrors.push(`${k}: ${rbErr.message}`);
        }
      }
      if (rollbackErrors.length) {
        throw new Error(`Khôi phục thất bại (${writeErr.message}) VÀ hoàn tác gặp lỗi ở: ${rollbackErrors.join('; ')}`);
      }
      throw new Error('Ghi LocalStorage thất bại giữa chừng — đã hoàn tác đầy đủ về trạng thái trước đó: ' + writeErr.message);
    } finally {
      if (typeof setApplyingCloud === 'function') setApplyingCloud(false);
    }

    return {
      restoredCount: validEntries.length,
      restoredKeys: validEntries.map(([k]) => k),
      skippedKeys,
      exportedAt: parsed.exportedAt || ''
    };
  }

  function rollbackFromSavedSnapshot({
    rollbackKey = 'swmPreRestoreRollbackV1',
    allowedKeys,
    getItem,
    setItem,
    removeItem,
    setApplyingCloud
  }) {
    const raw = getItem(rollbackKey);
    if (!raw) throw new Error('Không tìm thấy bản hoàn tác.');
    const rb = JSON.parse(raw);
    if (!rb || !rb.stores || typeof rb.stores !== 'object') {
      throw new Error('Bản hoàn tác bị hỏng.');
    }
    const allowedSet = allowedKeys instanceof Set ? allowedKeys : new Set(allowedKeys || []);
    const existedSet = new Set(Array.isArray(rb.existedKeys) ? rb.existedKeys : Object.keys(rb.stores));
    const errors = [];

    if (typeof setApplyingCloud === 'function') setApplyingCloud(true);
    try {
      for (const k of allowedSet) {
        try {
          if (existedSet.has(k) && (k in rb.stores)) {
            setItem(k, rb.stores[k]);
          } else if (!existedSet.has(k) && getItem(k) !== null) {
            removeItem(k);
          }
        } catch (err) {
          errors.push(`${k}: ${err.message}`);
        }
      }
    } finally {
      if (typeof setApplyingCloud === 'function') setApplyingCloud(false);
    }
    if (errors.length) {
      throw new Error('Hoàn tác không trọn vẹn: ' + errors.join('; '));
    }
    return { backedUpAt: rb.backedUpAt || '' };
  }

  async function runChunkedUserTransactions(opts) {
    if (!opts || !opts.uid) {
      throw new Error('Private user sync requires an authenticated uid.');
    }
    return runChunkedPublicTransactions(Object.assign({}, opts, {
      scopeSegments: ['users', opts.uid]
    }));
  }

  return {
    runChunkedPublicTransactions,
    runChunkedUserTransactions,
    restoreLocalBackupTransactional,
    rollbackFromSavedSnapshot
  };
});
