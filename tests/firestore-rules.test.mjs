import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { describe, it, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  initializeTestEnvironment,
  assertSucceeds,
  assertFails
} from '@firebase/rules-unit-testing';
import * as fsMod from 'firebase/firestore';

const { doc, getDoc, setDoc, deleteDoc, serverTimestamp, setLogLevel } = fsMod;
const require = createRequire(import.meta.url);
// Import REAL production sync & transactional restore module (zero duplicated mock logic!)
const SWMSyncCore = require('../js/swm-sync-core.js');

setLogLevel('error');

const __dirname = dirname(fileURLToPath(import.meta.url));
const RULES_PATH = resolve(__dirname, '../firestore.rules');
const PROJECT_ID = 'demo-studywithminyeol';

const ALL_14_COLLECTIONS = [
  'items', 'notes', 'blogs', 'planner', 'dictation', 'ielts', 'journal',
  'languages', 'legacy', 'structures', 'confusing', 'readings',
  'reading_vocab', 'reading_practice'
];

const ADMIN_UID = 'yrYMGSkXXVV4svPgCTxf1d5qWg33';
const ADMIN_EMAIL = 'maithuatwork@gmail.com';
const USER_A = 'user-A-unverified';
const USER_B = 'user-B-contributor';

let testEnv;

function makeRecord(storeKey, recId, uid, overrides = {}) {
  const id = `${storeKey}__${recId}`;
  const now = '2026-12-18T03:30:00.000Z';
  return Object.assign({
    id,
    storeKey,
    data: { id: recId, phrase: `word-${recId}`, meaning: 'nghĩa mẫu' },
    createdAt: now,
    updatedAt: now,
    createdBy: uid,
    updatedBy: uid,
    version: 1,
    deviceId: 'dev-test-1',
    deleted: false,
    deletedAt: null,
    serverUpdatedAt: serverTimestamp()
  }, overrides);
}

function makeMeta(stores = { swmPrefsV1: { displayName: 'MinYeol' } }) {
  return {
    updatedAt: '2026-12-18T03:30:00.000Z',
    deviceId: 'dev-test-1',
    stores,
    serverUpdatedAt: serverTimestamp()
  };
}

before(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      host: '127.0.0.1',
      port: 8080,
      rules: readFileSync(RULES_PATH, 'utf8')
    }
  });
});

after(async () => {
  if (testEnv) await testEnv.cleanup();
});

beforeEach(async () => {
  await testEnv.clearFirestore();
});

function ctxGuest() { return testEnv.unauthenticatedContext().firestore(); }
function ctxUserA() { return testEnv.authenticatedContext(USER_A, { email: 'usera@example.com', email_verified: false }).firestore(); }
function ctxUserB() { return testEnv.authenticatedContext(USER_B, { email: 'userb@example.com', email_verified: false }).firestore(); }
function ctxAdmin() { return testEnv.authenticatedContext(ADMIN_UID, { email: ADMIN_EMAIL, email_verified: true }).firestore(); }

// =========================================================================
// SUITE 1: FIRESTORE SECURITY RULES (REAL EMULATOR)
// =========================================================================
describe('1. Firestore Security Rules — Public Read & Everyone Can Contribute', () => {

  it('1.1 Public read on all 14 collections + meta/profile + meta/maps for Guest, User A, User B, Admin', async () => {
    await testEnv.withSecurityRulesDisabled(async ctx => {
      const db = ctx.firestore();
      for (const col of ALL_14_COLLECTIONS) {
        await setDoc(doc(db, 'public', 'master', col, `store__r1`), makeRecord('store', 'r1', USER_A));
      }
      await setDoc(doc(db, 'public', 'master', 'meta', 'profile'), makeMeta());
      await setDoc(doc(db, 'public', 'master', 'meta', 'maps'), makeMeta({ swmHabitLogsV1: {} }));
    });

    for (const db of [ctxGuest(), ctxUserA(), ctxUserB(), ctxAdmin()]) {
      for (const col of ALL_14_COLLECTIONS) {
        const snap = await assertSucceeds(getDoc(doc(db, 'public', 'master', col, 'store__r1')));
        assert.equal(snap.exists(), true);
      }
      await assertSucceeds(getDoc(doc(db, 'public', 'master', 'meta', 'profile')));
      await assertSucceeds(getDoc(doc(db, 'public', 'master', 'meta', 'maps')));
    }
  });

  it('1.2 Guest DENIED on CREATE, UPDATE, and DELETE across public/master & users/{uid}', async () => {
    await testEnv.withSecurityRulesDisabled(async ctx => {
      const db = ctx.firestore();
      await setDoc(doc(db, 'public', 'master', 'items', 'englishPocketV3__g1'), makeRecord('englishPocketV3', 'g1', USER_A));
      await setDoc(doc(db, 'users', ADMIN_UID, 'items', 'englishPocketV3__priv1'), makeRecord('englishPocketV3', 'priv1', ADMIN_UID));
    });
    const gDb = ctxGuest();
    await assertFails(setDoc(doc(gDb, 'public', 'master', 'items', 'englishPocketV3__g2'), makeRecord('englishPocketV3', 'g2', 'anon')));
    await assertFails(setDoc(doc(gDb, 'public', 'master', 'items', 'englishPocketV3__g1'), makeRecord('englishPocketV3', 'g1', USER_A, { version: 2 })));
    await assertFails(deleteDoc(doc(gDb, 'public', 'master', 'items', 'englishPocketV3__g1')));
    await assertFails(setDoc(doc(gDb, 'public', 'master', 'meta', 'profile'), makeMeta()));
    await assertFails(getDoc(doc(gDb, 'users', ADMIN_UID, 'items', 'englishPocketV3__priv1')));
  });

  it('1.3 User A (unverified) CREATE + User B (non-admin) UPDATE across all 14 collections', async () => {
    const dbA = ctxUserA();
    const dbB = ctxUserB();
    for (const col of ALL_14_COLLECTIONS) {
      const refA = doc(dbA, 'public', 'master', col, `st__${col}1`);
      await assertSucceeds(setDoc(refA, makeRecord('st', `${col}1`, USER_A)));
      const refB = doc(dbB, 'public', 'master', col, `st__${col}1`);
      await assertSucceeds(setDoc(refB, makeRecord('st', `${col}1`, USER_A, {
        updatedBy: USER_B,
        version: 2,
        updatedAt: '2026-12-18T03:35:00.000Z',
        data: { id: `${col}1`, phrase: 'edited-by-B' }
      })));
    }
  });

  it('1.4 Hard-delete DENIED for Guest, User A, User B, AND Admin on public/master learning records', async () => {
    await assertSucceeds(setDoc(doc(ctxUserA(), 'public', 'master', 'items', 'englishPocketV3__hd1'), makeRecord('englishPocketV3', 'hd1', USER_A)));
    await assertFails(deleteDoc(doc(ctxGuest(), 'public', 'master', 'items', 'englishPocketV3__hd1')));
    await assertFails(deleteDoc(doc(ctxUserA(), 'public', 'master', 'items', 'englishPocketV3__hd1')));
    await assertFails(deleteDoc(doc(ctxUserB(), 'public', 'master', 'items', 'englishPocketV3__hd1')));
    await assertFails(deleteDoc(doc(ctxAdmin(), 'public', 'master', 'items', 'englishPocketV3__hd1')));
  });

  it('1.5 Soft-delete Tombstone + Restore SUCCEEDS with version+1, immutable createdBy, updatedBy', async () => {
    const dbA = ctxUserA();
    const dbB = ctxUserB();
    const refA = doc(dbA, 'public', 'master', 'items', 'englishPocketV3__tb1');
    const refB = doc(dbB, 'public', 'master', 'items', 'englishPocketV3__tb1');
    await assertSucceeds(setDoc(refA, makeRecord('englishPocketV3', 'tb1', USER_A)));

    // User B soft-deletes (tombstone, version 2)
    await assertSucceeds(setDoc(refB, makeRecord('englishPocketV3', 'tb1', USER_A, {
      updatedBy: USER_B, version: 2, data: {}, deleted: true,
      deletedAt: '2026-12-18T03:40:00.000Z', updatedAt: '2026-12-18T03:40:00.000Z'
    })));

    // User A restores from tombstone (version 3)
    await assertSucceeds(setDoc(refA, makeRecord('englishPocketV3', 'tb1', USER_A, {
      updatedBy: USER_A, version: 3, deleted: false, deletedAt: null,
      updatedAt: '2026-12-18T03:45:00.000Z', data: { id: 'tb1', phrase: 'restored' }
    })));
    const snap = await getDoc(refA);
    assert.equal(snap.data().version, 3);
    assert.equal(snap.data().createdBy, USER_A);
    assert.equal(snap.data().deleted, false);
  });

  it('1.6 Adversarial bypasses DENIED: missing attribution, forged UID, invalid versions, extra fields', async () => {
    const dbA = ctxUserA();
    const dbB = ctxUserB();
    const valid = makeRecord('englishPocketV3', 'adv1', USER_A);

    // CREATE attacks
    const noCreatedBy = { ...valid }; delete noCreatedBy.createdBy;
    const noUpdatedBy = { ...valid }; delete noUpdatedBy.updatedBy;
    const noVersion   = { ...valid }; delete noVersion.version;
    await assertFails(setDoc(doc(dbA, 'public', 'master', 'items', 'englishPocketV3__adv1'), noCreatedBy));
    await assertFails(setDoc(doc(dbA, 'public', 'master', 'items', 'englishPocketV3__adv1'), noUpdatedBy));
    await assertFails(setDoc(doc(dbA, 'public', 'master', 'items', 'englishPocketV3__adv1'), noVersion));
    await assertFails(setDoc(doc(dbA, 'public', 'master', 'items', 'englishPocketV3__adv1'), { ...valid, createdBy: USER_B }));
    await assertFails(setDoc(doc(dbA, 'public', 'master', 'items', 'englishPocketV3__adv1'), { ...valid, updatedBy: USER_B }));
    await assertFails(setDoc(doc(dbA, 'public', 'master', 'items', 'englishPocketV3__adv1'), { ...valid, version: 2 }));
    await assertFails(setDoc(doc(dbA, 'public', 'master', 'items', 'englishPocketV3__adv1'), { ...valid, evilField: 'hack' }));

    // Seed valid v1 doc for UPDATE attacks
    await assertSucceeds(setDoc(doc(dbA, 'public', 'master', 'items', 'englishPocketV3__adv1'), valid));

    const updBase = { ...valid, updatedBy: USER_B, version: 2 };
    const uNoVer = { ...updBase }; delete uNoVer.version;
    const uNoUpd = { ...updBase }; delete uNoUpd.updatedBy;
    const uNoCr  = { ...updBase }; delete uNoCr.createdBy;
    await assertFails(setDoc(doc(dbB, 'public', 'master', 'items', 'englishPocketV3__adv1'), uNoVer));
    await assertFails(setDoc(doc(dbB, 'public', 'master', 'items', 'englishPocketV3__adv1'), uNoUpd));
    await assertFails(setDoc(doc(dbB, 'public', 'master', 'items', 'englishPocketV3__adv1'), uNoCr));
    await assertFails(setDoc(doc(dbB, 'public', 'master', 'items', 'englishPocketV3__adv1'), { ...updBase, version: 1 })); // unchanged
    await assertFails(setDoc(doc(dbB, 'public', 'master', 'items', 'englishPocketV3__adv1'), { ...updBase, version: 3 })); // jump +2
    await assertFails(setDoc(doc(dbB, 'public', 'master', 'items', 'englishPocketV3__adv1'), { ...updBase, version: 0 })); // decrement
    await assertFails(setDoc(doc(dbB, 'public', 'master', 'items', 'englishPocketV3__adv1'), { ...updBase, createdBy: USER_B })); // spoof creator
    await assertFails(setDoc(doc(dbB, 'public', 'master', 'items', 'englishPocketV3__adv1'), { ...updBase, updatedBy: USER_A })); // spoof updater
  });

  it('1.7 Legacy backfill (doc missing createdBy/version) works once then locks strictly', async () => {
    await testEnv.withSecurityRulesDisabled(async ctx => {
      await setDoc(doc(ctx.firestore(), 'public', 'master', 'items', 'englishPocketV3__leg1'), {
        id: 'englishPocketV3__leg1',
        storeKey: 'englishPocketV3',
        data: { id: 'leg1', phrase: 'legacy-word' },
        createdAt: '2026-10-01T00:00:00.000Z',
        updatedAt: '2026-10-01T00:00:00.000Z',
        deviceId: 'dev-old',
        deleted: false,
        deletedAt: null
      });
    });

    const refB = doc(ctxUserB(), 'public', 'master', 'items', 'englishPocketV3__leg1');
    // Wrong version=2 on legacy doc MUST fail
    await assertFails(setDoc(refB, makeRecord('englishPocketV3', 'leg1', USER_B, {
      createdAt: '2026-10-01T00:00:00.000Z', version: 2
    })));
    // Backfill version=1 + createdBy=USER_B SUCCEEDS
    await assertSucceeds(setDoc(refB, makeRecord('englishPocketV3', 'leg1', USER_B, {
      createdAt: '2026-10-01T00:00:00.000Z', version: 1
    })));
    // Subsequent update by User A MUST preserve createdBy=USER_B and use version=2
    const refA = doc(ctxUserA(), 'public', 'master', 'items', 'englishPocketV3__leg1');
    await assertFails(setDoc(refA, makeRecord('englishPocketV3', 'leg1', USER_A, {
      createdAt: '2026-10-01T00:00:00.000Z', version: 2
    })));
    await assertSucceeds(setDoc(refA, makeRecord('englishPocketV3', 'leg1', USER_B, {
      createdAt: '2026-10-01T00:00:00.000Z', updatedBy: USER_A, version: 2
    })));
  });

  it('1.8 Meta permissions, Legacy users/{uid} owner isolation & Default Deny', async () => {
    await assertSucceeds(setDoc(doc(ctxUserA(), 'public', 'master', 'meta', 'profile'), makeMeta()));
    await assertFails(deleteDoc(doc(ctxUserA(), 'public', 'master', 'meta', 'profile')));
    await assertSucceeds(deleteDoc(doc(ctxAdmin(), 'public', 'master', 'meta', 'profile')));

    // Legacy users/{uid} strictly owner-only
    await assertSucceeds(setDoc(doc(ctxAdmin(), 'users', ADMIN_UID, 'items', 'englishPocketV3__u1'), makeRecord('englishPocketV3', 'u1', ADMIN_UID)));
    await assertFails(getDoc(doc(ctxUserA(), 'users', ADMIN_UID, 'items', 'englishPocketV3__u1')));
    await assertFails(getDoc(doc(ctxUserB(), 'users', ADMIN_UID, 'items', 'englishPocketV3__u1')));

    // Disallowed collection & root default deny
    await assertFails(setDoc(doc(ctxAdmin(), 'public', 'master', 'secrets', 's1'), makeRecord('secrets', 's1', ADMIN_UID)));
    await assertFails(setDoc(doc(ctxAdmin(), 'random_root', 'doc1'), { hello: 'world' }));
  });
});

// =========================================================================
// SUITE 2: REAL PRODUCTION SWMSyncCore.runChunkedPublicTransactions ON LIVE EMULATOR
// =========================================================================
describe('2. Production SWMSyncCore Chunked Transactions (10 ops/tx) — Bulk, Concurrency & Partial Failure', () => {
  const docSafeId = (storeKey, id) => `${storeKey}__${String(id).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 90)}`;

  function makeChunkRunner(db, uid, colName, storeKey, ops, state, opts = {}) {
    let chunkIdx = 0;
    const wrappedFsMod = opts.failAtChunkIndex != null
      ? Object.assign({}, fsMod, {
          runTransaction: async (d, fn) => {
            if (chunkIdx++ === opts.failAtChunkIndex) throw new Error('SIMULATED_NETWORK_DROP');
            return fsMod.runTransaction(d, fn);
          }
        })
      : fsMod;

    return SWMSyncCore.runChunkedPublicTransactions({
      db,
      fsMod: wrappedFsMod,
      uid,
      devId: 'dev-test-1',
      colName,
      storeKey,
      ops: ops.map(o => Object.assign({ type: 'upsert', hKey: `${storeKey}:${o.id}`, createdAt: '2026-12-18T04:00:00.000Z' }, o)),
      nowIso: '2026-12-18T04:00:00.000Z',
      docSafeId,
      chunkSize: 10,
      getBaseMeta: (_hKey, id) => ({ v: state.versions[id] || 0 }),
      onChunkCommitted: (committed) => {
        if (committed.chunkConflicts.length) state.conflicts.push(...committed.chunkConflicts);
        for (const { op, finalVer } of committed.stepMeta) {
          state.synced.add(op.id);
          state.versions[op.id] = finalVer;
        }
      }
    });
  }

  for (const count of [16, 25, 100, 500]) {
    it(`2.1 Bulk ${count} records via production runChunkedPublicTransactions`, async () => {
      const dbA = ctxUserA();
      const ops = Array.from({ length: count }, (_, idx) => ({ id: `b${count}_${idx}`, data: { id: `b${count}_${idx}`, phrase: `w${idx}` } }));
      const state = { synced: new Set(), versions: {}, conflicts: [] };
      await makeChunkRunner(dbA, USER_A, 'items', 'englishPocketV3', ops, state);
      assert.equal(state.synced.size, count);
      const first = await getDoc(doc(dbA, 'public', 'master', 'items', `englishPocketV3__b${count}_0`));
      const last  = await getDoc(doc(dbA, 'public', 'master', 'items', `englishPocketV3__b${count}_${count - 1}`));
      assert.equal(first.data().version, 1);
      assert.equal(last.data().version, 1);
    });
  }

  it('2.2 Concurrent edits by User A & User B NEVER overwrite newer Cloud doc and archive losing edit in conflicts', async () => {
    const dbA = ctxUserA();
    const dbB = ctxUserB();
    await assertSucceeds(setDoc(doc(dbA, 'public', 'master', 'items', 'englishPocketV3__cc1'), makeRecord('englishPocketV3', 'cc1', USER_A)));

    const stateA = { synced: new Set(), versions: { cc1: 1 }, conflicts: [] };
    const stateB = { synced: new Set(), versions: { cc1: 1 }, conflicts: [] };

    await Promise.all([
      makeChunkRunner(dbA, USER_A, 'items', 'englishPocketV3', [{ id: 'cc1', data: { id: 'cc1', phrase: 'from-A' } }], stateA),
      makeChunkRunner(dbB, USER_B, 'items', 'englishPocketV3', [{ id: 'cc1', data: { id: 'cc1', phrase: 'from-B' } }], stateB)
    ]);

    const finalSnap = await getDoc(doc(dbA, 'public', 'master', 'items', 'englishPocketV3__cc1'));
    // First committer wins at version=2; second committer retries, detects version>baseVer, does NOT overwrite Cloud, and archives its own edit!
    assert.equal(finalSnap.data().version, 2);
    assert.equal(finalSnap.data().createdBy, USER_A);
    assert.equal(stateA.conflicts.length + stateB.conflicts.length, 1);
    const cf = stateA.conflicts[0] || stateB.conflicts[0];
    assert.ok(cf.backupCopy && cf.cloudCopy);
    assert.notEqual(cf.backupCopy.phrase, finalSnap.data().data.phrase);
  });

  it('2.3 Partial chunk failure (Rules rejection & network drop): Chunk 1 stays committed, conflicts preserved, retry skips Chunk 1', async () => {
    const dbA = ctxUserA();
    const dbB = ctxUserB();
    await assertSucceeds(setDoc(doc(dbA, 'public', 'master', 'items', 'englishPocketV3__pf0'), makeRecord('englishPocketV3', 'pf0', USER_A)));
    await assertSucceeds(setDoc(doc(dbB, 'public', 'master', 'items', 'englishPocketV3__pf0'), makeRecord('englishPocketV3', 'pf0', USER_A, { updatedBy: USER_B, version: 2, data: { id: 'pf0', phrase: 'B-edit' } })));

    const ops = Array.from({ length: 16 }, (_, i) => ({
      id: `pf${i}`,
      data: { id: `pf${i}`, phrase: `A-edit-${i}` },
      forceInvalidPayload: i === 12 ? { id: `englishPocketV3__pf${i}`, storeKey: 'englishPocketV3', bad: true } : null
    }));
    const state = { synced: new Set(), versions: { pf0: 1 }, conflicts: [] };

    await assert.rejects(() => makeChunkRunner(dbA, USER_A, 'items', 'englishPocketV3', ops, state));

    // Chunk 1 (10 ops) handled: pf0 preserved User B's newer v2 & archived conflict, pf1..pf9 committed at v1!
    assert.equal(state.synced.size, 10);
    assert.equal(state.conflicts.length, 1);
    assert.equal(state.conflicts[0].recordId, 'pf0');
    const snap0BeforeRetry = await getDoc(doc(dbA, 'public', 'master', 'items', 'englishPocketV3__pf0'));
    assert.equal(snap0BeforeRetry.data().version, 2);
    assert.equal(snap0BeforeRetry.data().data.phrase, 'B-edit');

    ops[12].forceInvalidPayload = null;
    const remaining = ops.filter(o => !state.synced.has(o.id));
    assert.equal(remaining.length, 6);
    await assert.rejects(() => makeChunkRunner(dbA, USER_A, 'items', 'englishPocketV3', remaining, state, { failAtChunkIndex: 0 }), /SIMULATED_NETWORK_DROP/);
    assert.equal(state.synced.size, 10);

    await makeChunkRunner(dbA, USER_A, 'items', 'englishPocketV3', remaining, state);
    assert.equal(state.synced.size, 16);
    const snap0AfterRetry = await getDoc(doc(dbA, 'public', 'master', 'items', 'englishPocketV3__pf0'));
    assert.equal(snap0AfterRetry.data().version, 2);
    assert.equal(snap0AfterRetry.data().data.phrase, 'B-edit');
    const snap15 = await getDoc(doc(dbA, 'public', 'master', 'items', 'englishPocketV3__pf15'));
    assert.equal(snap15.data().version, 1);
  });

  it('2.4 Stale offline client retry NEVER overwrites newer Cloud version', async () => {
    const dbA = ctxUserA();
    const dbB = ctxUserB();
    await assertSucceeds(setDoc(doc(dbA, 'public', 'master', 'items', 'englishPocketV3__st1'), makeRecord('englishPocketV3', 'st1', USER_A)));
    await assertSucceeds(setDoc(doc(dbA, 'public', 'master', 'items', 'englishPocketV3__st1'), makeRecord('englishPocketV3', 'st1', USER_A, {
      version: 2, updatedAt: '2026-12-18T12:00:00.000Z', data: { id: 'st1', phrase: 'newer-cloud-A' }
    })));
    // User B comes back online with stale baseVer=1 trying to write older edit
    const stateB = { synced: new Set(), versions: { st1: 1 }, conflicts: [] };
    await makeChunkRunner(dbB, USER_B, 'items', 'englishPocketV3', [{ id: 'st1', data: { id: 'st1', phrase: 'stale-offline-B', updatedAt: '2026-12-17T08:00:00.000Z' } }], stateB);

    const cloudSnap = await getDoc(doc(dbA, 'public', 'master', 'items', 'englishPocketV3__st1'));
    assert.equal(cloudSnap.data().version, 2);
    assert.equal(cloudSnap.data().data.phrase, 'newer-cloud-A'); // NEVER overwritten!
    assert.equal(stateB.conflicts.length, 1);
    assert.equal(stateB.conflicts[0].backupCopy.phrase, 'stale-offline-B');
  });
});

// =========================================================================
// SUITE 3: REAL PRODUCTION SWMSyncCore.restoreLocalBackupTransactional & ROLLBACK
// =========================================================================
describe('3. Production SWMSyncCore Backup & Restore — Validation, Cloud Isolation & Full Rollback', () => {
  const WHITELIST = ['englishPocketV3', 'swmNotesV1', 'swmBlogsV1', 'swmPrefsV1', 'spmTheme'];
  const ARRAY_STORES = ['englishPocketV3', 'swmNotesV1', 'swmBlogsV1'];

  function makeMemStorage(init = {}, opts = {}) {
    const map = new Map(Object.entries(init));
    return {
      map,
      getItem: k => (map.has(k) ? map.get(k) : null),
      setItem: (k, v) => {
        if (opts.failSetKey && k === opts.failSetKey) throw new Error('QUOTA_EXCEEDED');
        if (opts.failRollbackKey && k === opts.failRollbackKey && map.has('swmPreRestoreRollbackV1')) throw new Error('ROLLBACK_WRITE_ERR');
        map.set(k, String(v));
      },
      removeItem: k => {
        if (opts.failRemoveKey && k === opts.failRemoveKey) throw new Error('REMOVE_ERR');
        map.delete(k);
      }
    };
  }

  it('3.1 Export/import round-trip, malformed JSON rejection, partial store & whitelist filtering', () => {
    const devB = makeMemStorage({ swmNotesV1: JSON.stringify([{ id: 'keep-me' }]) });
    let applying = false;
    const exported = JSON.stringify({
      exportedAt: '2026-12-18T04:00:00Z',
      stores: { englishPocketV3: JSON.stringify([{ id: 'w1', phrase: 'hello' }]), evilKey: '["hack"]' }
    });
    const res = SWMSyncCore.restoreLocalBackupTransactional({
      jsonText: exported,
      allowedKeys: WHITELIST,
      arrayStoreKeys: ARRAY_STORES,
      getItem: devB.getItem,
      setItem: devB.setItem,
      removeItem: devB.removeItem,
      setApplyingCloud: f => { applying = f; }
    });
    assert.equal(applying, false);
    assert.equal(res.restoredCount, 1);
    assert.deepEqual(res.skippedKeys, ['evilKey']);
    assert.equal(JSON.parse(devB.getItem('englishPocketV3'))[0].phrase, 'hello');
    assert.equal(JSON.parse(devB.getItem('swmNotesV1'))[0].id, 'keep-me');
    assert.equal(devB.getItem('evilKey'), null);

    assert.throws(() => SWMSyncCore.restoreLocalBackupTransactional({ jsonText: '{bad', allowedKeys: WHITELIST, arrayStoreKeys: ARRAY_STORES, getItem: devB.getItem, setItem: devB.setItem, removeItem: devB.removeItem }));
    assert.throws(() => SWMSyncCore.restoreLocalBackupTransactional({ jsonText: JSON.stringify({ stores: [] }), allowedKeys: WHITELIST, arrayStoreKeys: ARRAY_STORES, getItem: devB.getItem, setItem: devB.setItem, removeItem: devB.removeItem }));
  });

  it('3.2 Mid-restore failure restores pre-existing keys, REMOVES newly created keys, and resets isApplyingCloud=false', () => {
    const dev = makeMemStorage({ englishPocketV3: JSON.stringify([{ id: 'orig' }]) }, { failSetKey: 'swmBlogsV1' });
    let applying = false;
    const backup = JSON.stringify({
      exportedAt: '2026-12-18T04:00:00Z',
      stores: {
        englishPocketV3: JSON.stringify([{ id: 'new1' }]),
        swmNotesV1: JSON.stringify([{ id: 'brand-new-store' }]), // did NOT exist before!
        swmBlogsV1: JSON.stringify([{ id: 'triggers-quota' }])
      }
    });
    assert.throws(() => SWMSyncCore.restoreLocalBackupTransactional({
      jsonText: backup,
      allowedKeys: WHITELIST,
      arrayStoreKeys: ARRAY_STORES,
      getItem: dev.getItem,
      setItem: dev.setItem,
      removeItem: dev.removeItem,
      setApplyingCloud: f => { applying = f; }
    }), /QUOTA_EXCEEDED/);
    assert.equal(applying, false); // guaranteed by finally!
    assert.equal(JSON.parse(dev.getItem('englishPocketV3'))[0].id, 'orig'); // restored!
    assert.equal(dev.getItem('swmNotesV1'), null); // newly created key REMOVED!
  });

  it('3.3 Snapshot creation failure aborts cleanly; rollback failure is explicitly reported (never claims success)', () => {
    const devSnapFail = makeMemStorage({ englishPocketV3: JSON.stringify([{ id: 'orig' }]) }, { failSetKey: 'swmPreRestoreRollbackV1' });
    assert.throws(() => SWMSyncCore.restoreLocalBackupTransactional({
      jsonText: JSON.stringify({ stores: { englishPocketV3: JSON.stringify([{ id: 'new' }]) } }),
      allowedKeys: WHITELIST,
      arrayStoreKeys: ARRAY_STORES,
      getItem: devSnapFail.getItem,
      setItem: devSnapFail.setItem,
      removeItem: devSnapFail.removeItem
    }), /Không thể tạo bản dự phòng hoàn tác/);
    assert.equal(JSON.parse(devSnapFail.getItem('englishPocketV3'))[0].id, 'orig');

    const devRbFail = makeMemStorage({ englishPocketV3: JSON.stringify([{ id: 'orig' }]) }, { failSetKey: 'swmBlogsV1', failRemoveKey: 'swmNotesV1' });
    assert.throws(() => SWMSyncCore.restoreLocalBackupTransactional({
      jsonText: JSON.stringify({
        stores: {
          swmNotesV1: JSON.stringify([{ id: 'new-key' }]),
          swmBlogsV1: JSON.stringify([{ id: 'fail' }])
        }
      }),
      allowedKeys: WHITELIST,
      arrayStoreKeys: ARRAY_STORES,
      getItem: devRbFail.getItem,
      setItem: devRbFail.setItem,
      removeItem: devRbFail.removeItem
    }), /hoàn tác gặp lỗi/);
  });

  it('3.4 LocalStorage restore does NOT overwrite newer Cloud version or Cloud tombstone', async () => {
    const dbA = ctxUserA();
    const ref = doc(dbA, 'public', 'master', 'items', 'englishPocketV3__cl1');
    await assertSucceeds(setDoc(ref, makeRecord('englishPocketV3', 'cl1', USER_A)));
    await assertSucceeds(setDoc(ref, makeRecord('englishPocketV3', 'cl1', USER_A, {
      version: 2, deleted: true, deletedAt: '2026-12-18T05:00:00.000Z', updatedAt: '2026-12-18T05:00:00.000Z', data: {}
    })));
    const dev = makeMemStorage({});
    SWMSyncCore.restoreLocalBackupTransactional({
      jsonText: JSON.stringify({ exportedAt: '2026-12-17T00:00:00Z', stores: { englishPocketV3: JSON.stringify([{ id: 'cl1', phrase: 'old' }]) } }),
      allowedKeys: WHITELIST,
      arrayStoreKeys: ARRAY_STORES,
      getItem: dev.getItem,
      setItem: dev.setItem,
      removeItem: dev.removeItem
    });
    const cloudAfter = await getDoc(ref);
    assert.equal(cloudAfter.data().version, 2);
    assert.equal(cloudAfter.data().deleted, true);
  });
});

// =========================================================================
// SUITE 4: PRIVATE USER-SCOPED IELTS READING SECURITY (sm-v35)
// Covers all 11 mandatory Firebase Emulator security scenarios:
//   1. Guest cannot read private user data
//   2. Guest cannot write private user data
//   3. User A can read/write User A data
//   4. User A cannot read User B data
//   5. User A cannot modify User B data
//   6. User B can read/write User B data
//   7. Legacy owner-only restrictions remain effective
//   8. Public master guest read remains effective
//   9. Authenticated public master contribution remains effective
//  10. Hard-delete remains blocked on private & public records
//  11. Default deny remains effective
// =========================================================================
describe('4. Private User-Scoped IELTS Reading Security & Isolation (sm-v35)', () => {

  function makePrefDoc(uid, overrides = {}) {
    return Object.assign({
      id: 'reading_view',
      updatedAt: '2026-12-18T06:00:00.000Z',
      deviceId: 'dev-test-1',
      data: { mode: 'recall', visibleCategories: { yellow: true, pink: true, blue: true, green: true, purple: true } },
      updatedBy: uid,
      serverUpdatedAt: serverTimestamp()
    }, overrides);
  }

  it('4.1 Scenarios 1-2: Guest DENIED read & write on all private user paths', async () => {
    await testEnv.withSecurityRulesDisabled(async ctx => {
      const db = ctx.firestore();
      await setDoc(doc(db, 'users', USER_A, 'reading_vocab', 'swmReadingAnnotationsV1__a1'), makeRecord('swmReadingAnnotationsV1', 'a1', USER_A));
      await setDoc(doc(db, 'users', USER_A, 'reading_practice', 'swmReadingPracticeV1__p1'), makeRecord('swmReadingPracticeV1', 'p1', USER_A));
      await setDoc(doc(db, 'users', USER_A, 'preferences', 'reading_view'), makePrefDoc(USER_A));
    });

    const guest = ctxGuest();
    await assertFails(getDoc(doc(guest, 'users', USER_A, 'reading_vocab', 'swmReadingAnnotationsV1__a1')));
    await assertFails(getDoc(doc(guest, 'users', USER_A, 'reading_practice', 'swmReadingPracticeV1__p1')));
    await assertFails(getDoc(doc(guest, 'users', USER_A, 'preferences', 'reading_view')));
    await assertFails(setDoc(doc(guest, 'users', USER_A, 'reading_vocab', 'swmReadingAnnotationsV1__g1'), makeRecord('swmReadingAnnotationsV1', 'g1', USER_A)));
    await assertFails(setDoc(doc(guest, 'users', USER_A, 'reading_practice', 'swmReadingPracticeV1__g1'), makeRecord('swmReadingPracticeV1', 'g1', USER_A)));
    await assertFails(setDoc(doc(guest, 'users', USER_A, 'preferences', 'reading_view'), makePrefDoc(USER_A)));
  });

  it('4.2 Scenarios 3 & 6: User A & User B can each read/write ONLY their own private data + runChunkedUserTransactions', async () => {
    const dbA = ctxUserA();
    const dbB = ctxUserB();

    await assertSucceeds(setDoc(doc(dbA, 'users', USER_A, 'reading_vocab', 'swmReadingAnnotationsV1__a1'), makeRecord('swmReadingAnnotationsV1', 'a1', USER_A)));
    await assertSucceeds(setDoc(doc(dbA, 'users', USER_A, 'reading_practice', 'swmReadingPracticeV1__p1'), makeRecord('swmReadingPracticeV1', 'p1', USER_A)));
    await assertSucceeds(setDoc(doc(dbA, 'users', USER_A, 'preferences', 'reading_view'), makePrefDoc(USER_A)));
    assert.equal((await assertSucceeds(getDoc(doc(dbA, 'users', USER_A, 'reading_vocab', 'swmReadingAnnotationsV1__a1')))).exists(), true);
    assert.equal((await assertSucceeds(getDoc(doc(dbA, 'users', USER_A, 'reading_practice', 'swmReadingPracticeV1__p1')))).exists(), true);
    assert.equal((await assertSucceeds(getDoc(doc(dbA, 'users', USER_A, 'preferences', 'reading_view')))).exists(), true);

    await assertSucceeds(setDoc(doc(dbB, 'users', USER_B, 'reading_vocab', 'swmReadingAnnotationsV1__b1'), makeRecord('swmReadingAnnotationsV1', 'b1', USER_B)));
    await assertSucceeds(setDoc(doc(dbB, 'users', USER_B, 'reading_practice', 'swmReadingPracticeV1__pb1'), makeRecord('swmReadingPracticeV1', 'pb1', USER_B)));
    await assertSucceeds(setDoc(doc(dbB, 'users', USER_B, 'preferences', 'reading_view'), makePrefDoc(USER_B)));
    assert.equal((await assertSucceeds(getDoc(doc(dbB, 'users', USER_B, 'reading_vocab', 'swmReadingAnnotationsV1__b1')))).exists(), true);
    assert.equal((await assertSucceeds(getDoc(doc(dbB, 'users', USER_B, 'reading_practice', 'swmReadingPracticeV1__pb1')))).exists(), true);
    assert.equal((await assertSucceeds(getDoc(doc(dbB, 'users', USER_B, 'preferences', 'reading_view')))).exists(), true);

    // Verify production SWMSyncCore.runChunkedUserTransactions create + update + soft-delete on users/{uid}/...
    const txRes = await SWMSyncCore.runChunkedUserTransactions({
      db: dbA,
      fsMod,
      uid: USER_A,
      devId: 'dev-a',
      colName: 'reading_vocab',
      storeKey: 'swmReadingAnnotationsV1',
      ops: [{ type: 'upsert', id: 'tx1', data: { id: 'tx1', title: 'sustainable' }, createdAt: '2026-12-18T06:00:00.000Z', hKey: 'k1' }],
      nowIso: '2026-12-18T06:00:00.000Z',
      docSafeId: (sk, id) => `${sk}__${id}`
    });
    assert.deepEqual(txRes.committedIds, ['tx1']);
    const txSnap1 = await assertSucceeds(getDoc(doc(dbA, 'users', USER_A, 'reading_vocab', 'swmReadingAnnotationsV1__tx1')));
    assert.equal(txSnap1.exists(), true);
    assert.equal(txSnap1.data().version, 1);

    // Soft-delete via runChunkedUserTransactions (version -> 2, deleted: true)
    const txDel = await SWMSyncCore.runChunkedUserTransactions({
      db: dbA,
      fsMod,
      uid: USER_A,
      devId: 'dev-a',
      colName: 'reading_vocab',
      storeKey: 'swmReadingAnnotationsV1',
      ops: [{ type: 'delete', id: 'tx1', deletedAt: '2026-12-18T06:05:00.000Z', hKey: 'k1' }],
      nowIso: '2026-12-18T06:05:00.000Z',
      docSafeId: (sk, id) => `${sk}__${id}`
    });
    assert.deepEqual(txDel.committedIds, ['tx1']);
    const txSnap2 = await assertSucceeds(getDoc(doc(dbA, 'users', USER_A, 'reading_vocab', 'swmReadingAnnotationsV1__tx1')));
    assert.equal(txSnap2.data().deleted, true);
    assert.equal(txSnap2.data().version, 2);
  });

  it('4.3 Scenarios 4-5: User A CANNOT read or modify User B private data (and vice versa)', async () => {
    const dbA = ctxUserA();
    const dbB = ctxUserB();
    await assertSucceeds(setDoc(doc(dbB, 'users', USER_B, 'reading_vocab', 'swmReadingAnnotationsV1__b1'), makeRecord('swmReadingAnnotationsV1', 'b1', USER_B)));
    await assertSucceeds(setDoc(doc(dbB, 'users', USER_B, 'reading_practice', 'swmReadingPracticeV1__pb1'), makeRecord('swmReadingPracticeV1', 'pb1', USER_B)));
    await assertSucceeds(setDoc(doc(dbB, 'users', USER_B, 'preferences', 'reading_view'), makePrefDoc(USER_B)));

    // User A denied reading User B
    await assertFails(getDoc(doc(dbA, 'users', USER_B, 'reading_vocab', 'swmReadingAnnotationsV1__b1')));
    await assertFails(getDoc(doc(dbA, 'users', USER_B, 'reading_practice', 'swmReadingPracticeV1__pb1')));
    await assertFails(getDoc(doc(dbA, 'users', USER_B, 'preferences', 'reading_view')));

    // User A denied creating/updating User B (even with forged UID)
    await assertFails(setDoc(doc(dbA, 'users', USER_B, 'reading_vocab', 'swmReadingAnnotationsV1__b2'), makeRecord('swmReadingAnnotationsV1', 'b2', USER_A)));
    await assertFails(setDoc(doc(dbA, 'users', USER_B, 'reading_vocab', 'swmReadingAnnotationsV1__b1'), makeRecord('swmReadingAnnotationsV1', 'b1', USER_B, { version: 2, updatedBy: USER_A })));
    await assertFails(setDoc(doc(dbA, 'users', USER_B, 'reading_practice', 'swmReadingPracticeV1__pb1'), makeRecord('swmReadingPracticeV1', 'pb1', USER_B, { version: 2, updatedBy: USER_A })));
    await assertFails(setDoc(doc(dbA, 'users', USER_B, 'preferences', 'reading_view'), makePrefDoc(USER_A)));

    // Bidirectional: User B & Admin DENIED reading/modifying User A private data
    await assertSucceeds(setDoc(doc(dbA, 'users', USER_A, 'reading_vocab', 'swmReadingAnnotationsV1__a1'), makeRecord('swmReadingAnnotationsV1', 'a1', USER_A)));
    await assertFails(getDoc(doc(dbB, 'users', USER_A, 'reading_vocab', 'swmReadingAnnotationsV1__a1')));
    await assertFails(setDoc(doc(dbB, 'users', USER_A, 'reading_vocab', 'swmReadingAnnotationsV1__a1'), makeRecord('swmReadingAnnotationsV1', 'a1', USER_A, { version: 2, updatedBy: USER_B })));
    await assertFails(getDoc(doc(ctxAdmin(), 'users', USER_A, 'reading_vocab', 'swmReadingAnnotationsV1__a1')));
  });

  it('4.4 Scenarios 7, 10, 11: Legacy owner-only intact, hard-delete blocked on private paths, unknown preferences & paths default-denied', async () => {
    const dbA = ctxUserA();
    const dbAdmin = ctxAdmin();

    // Scenario 7: User A still DENIED on legacy users/{USER_A}/items, users/{ADMIN_UID}/items, and users/{ADMIN_UID}/meta/profile (owner-only!)
    await assertFails(setDoc(doc(dbA, 'users', USER_A, 'items', 'englishPocketV3__x1'), makeRecord('englishPocketV3', 'x1', USER_A)));
    await assertFails(getDoc(doc(dbA, 'users', ADMIN_UID, 'items', 'englishPocketV3__x1')));
    await assertFails(getDoc(doc(dbA, 'users', ADMIN_UID, 'meta', 'profile')));
    // Admin owner still ALLOWED on legacy users/{ADMIN_UID}/items & meta/profile
    await assertSucceeds(setDoc(doc(dbAdmin, 'users', ADMIN_UID, 'items', 'englishPocketV3__adm1'), makeRecord('englishPocketV3', 'adm1', ADMIN_UID)));
    await assertSucceeds(setDoc(doc(dbAdmin, 'users', ADMIN_UID, 'meta', 'profile'), makeMeta()));

    // Scenario 10: Hard-delete BLOCKED on private reading_vocab, reading_practice, preferences
    await assertSucceeds(setDoc(doc(dbA, 'users', USER_A, 'reading_vocab', 'swmReadingAnnotationsV1__hd1'), makeRecord('swmReadingAnnotationsV1', 'hd1', USER_A)));
    await assertSucceeds(setDoc(doc(dbA, 'users', USER_A, 'reading_practice', 'swmReadingPracticeV1__hd1'), makeRecord('swmReadingPracticeV1', 'hd1', USER_A)));
    await assertSucceeds(setDoc(doc(dbA, 'users', USER_A, 'preferences', 'reading_view'), makePrefDoc(USER_A)));
    await assertFails(deleteDoc(doc(dbA, 'users', USER_A, 'reading_vocab', 'swmReadingAnnotationsV1__hd1')));
    await assertFails(deleteDoc(doc(dbA, 'users', USER_A, 'reading_practice', 'swmReadingPracticeV1__hd1')));
    await assertFails(deleteDoc(doc(dbA, 'users', USER_A, 'preferences', 'reading_view')));

    // Scenario 11: Unknown preference doc ID and arbitrary collection default-denied
    await assertFails(setDoc(doc(dbA, 'users', USER_A, 'preferences', 'arbitrary_pref'), makePrefDoc(USER_A, { id: 'arbitrary_pref' })));
    await assertFails(setDoc(doc(dbA, 'users', USER_A, 'secret_col', 'doc1'), { foo: 'bar' }));
  });
});
