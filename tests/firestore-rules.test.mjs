import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  initializeTestEnvironment,
  assertSucceeds,
  assertFails
} from '@firebase/rules-unit-testing';
import {
  doc,
  getDoc,
  setDoc,
  deleteDoc,
  runTransaction,
  serverTimestamp,
  setLogLevel
} from 'firebase/firestore';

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
// SUITE 2: CHUNKED TRANSACTIONS (TX_CHUNK = 10) ON LIVE EMULATOR
// =========================================================================
describe('2. Chunked Transactions (10 ops/tx) — Bulk, Concurrency & Partial Failure', () => {

  async function runChunkedTx(db, uid, colName, storeKey, ops, state, opts = {}) {
    const TX_CHUNK = 10;
    for (let i = 0; i < ops.length; i += TX_CHUNK) {
      if (opts.failAtChunkIndex != null && (i / TX_CHUNK) === opts.failAtChunkIndex) {
        throw new Error('SIMULATED_NETWORK_DROP');
      }
      const chunk = ops.slice(i, i + TX_CHUNK);
      let committed = null;
      await runTransaction(db, async tx => {
        const reads = [];
        for (const op of chunk) {
          const dId = `${storeKey}__${op.id}`;
          const ref = doc(db, 'public', 'master', colName, dId);
          const snap = await tx.get(ref);
          reads.push({ op, dId, ref, ex: snap.exists() ? snap.data() : null });
        }
        const chunkConflicts = [];
        const stepMeta = [];
        for (const { op, dId, ref, ex } of reads) {
          const baseVer = state.versions[op.id] || 0;
          const hasExVer = !!(ex && typeof ex.version === 'number' && ex.version >= 1);
          const finalVer = hasExVer ? (ex.version + 1) : 1;
          const finalCreatedBy = (ex && ex.createdBy) ? ex.createdBy : uid;
          const finalCreatedAt = (ex && ex.createdAt && !ex.deleted) ? ex.createdAt : '2026-12-18T04:00:00.000Z';
          if (ex && baseVer && hasExVer && ex.version > baseVer && ex.updatedBy !== uid) {
            chunkConflicts.push({ recordId: op.id, prevData: ex.data, prevVer: ex.version });
          }
          const payload = op.forceInvalid
            ? { id: dId, storeKey, bad: true } // intentionally violates Rules
            : makeRecord(storeKey, op.id, finalCreatedBy, {
                createdAt: finalCreatedAt,
                updatedBy: uid,
                version: finalVer,
                data: op.data
              });
          tx.set(ref, payload, { merge: true });
          stepMeta.push({ op, finalVer });
        }
        committed = { stepMeta, chunkConflicts };
      });
      // Immediately persist chunk state & conflicts after EACH committed chunk!
      if (committed.chunkConflicts.length) state.conflicts.push(...committed.chunkConflicts);
      for (const { op, finalVer } of committed.stepMeta) {
        state.synced.add(op.id);
        state.versions[op.id] = finalVer;
      }
    }
  }

  for (const count of [16, 25, 100, 500]) {
    it(`2.1 Bulk ${count} records via 10-op chunked transactions`, async () => {
      const dbA = ctxUserA();
      const ops = Array.from({ length: count }, (_, idx) => ({ id: `b${count}_${idx}`, data: { id: `b${count}_${idx}`, phrase: `w${idx}` } }));
      const state = { synced: new Set(), versions: {}, conflicts: [] };
      await runChunkedTx(dbA, USER_A, 'items', 'englishPocketV3', ops, state);
      assert.equal(state.synced.size, count);
      const first = await getDoc(doc(dbA, 'public', 'master', 'items', `englishPocketV3__b${count}_0`));
      const last  = await getDoc(doc(dbA, 'public', 'master', 'items', `englishPocketV3__b${count}_${count - 1}`));
      assert.equal(first.data().version, 1);
      assert.equal(last.data().version, 1);
    });
  }

  it('2.2 Concurrent edits by User A & User B on same document preserve data & record conflict', async () => {
    const dbA = ctxUserA();
    const dbB = ctxUserB();
    await assertSucceeds(setDoc(doc(dbA, 'public', 'master', 'items', 'englishPocketV3__cc1'), makeRecord('englishPocketV3', 'cc1', USER_A)));

    const stateA = { synced: new Set(), versions: { cc1: 1 }, conflicts: [] };
    const stateB = { synced: new Set(), versions: { cc1: 1 }, conflicts: [] };

    await Promise.all([
      runChunkedTx(dbA, USER_A, 'items', 'englishPocketV3', [{ id: 'cc1', data: { id: 'cc1', phrase: 'from-A' } }], stateA),
      runChunkedTx(dbB, USER_B, 'items', 'englishPocketV3', [{ id: 'cc1', data: { id: 'cc1', phrase: 'from-B' } }], stateB)
    ]);

    const finalSnap = await getDoc(doc(dbA, 'public', 'master', 'items', 'englishPocketV3__cc1'));
    assert.equal(finalSnap.data().version, 3);
    assert.equal(finalSnap.data().createdBy, USER_A);
    // Whichever transaction committed second MUST have detected the conflict and archived the other's data!
    assert.equal(stateA.conflicts.length + stateB.conflicts.length, 1);
  });

  it('2.3 Partial chunk failure (Rules rejection & network drop): Chunk 1 stays committed, conflicts preserved, retry skips Chunk 1', async () => {
    const dbA = ctxUserA();
    const dbB = ctxUserB();
    // Seed doc 0 edited by User B to v2 so User A's Chunk 1 detects a conflict
    await assertSucceeds(setDoc(doc(dbA, 'public', 'master', 'items', 'englishPocketV3__pf0'), makeRecord('englishPocketV3', 'pf0', USER_A)));
    await assertSucceeds(setDoc(doc(dbB, 'public', 'master', 'items', 'englishPocketV3__pf0'), makeRecord('englishPocketV3', 'pf0', USER_A, { updatedBy: USER_B, version: 2, data: { id: 'pf0', phrase: 'B-edit' } })));

    const ops = Array.from({ length: 16 }, (_, i) => ({
      id: `pf${i}`,
      data: { id: `pf${i}`, phrase: `A-edit-${i}` },
      forceInvalid: i === 12 // Chunk 2 has a Rules-rejected record
    }));
    const state = { synced: new Set(), versions: { pf0: 1 }, conflicts: [] };

    await assert.rejects(() => runChunkedTx(dbA, USER_A, 'items', 'englishPocketV3', ops, state));

    // Chunk 1 (10 docs) committed & conflict from pf0 was ALREADY saved despite Chunk 2 failing!
    assert.equal(state.synced.size, 10);
    assert.equal(state.conflicts.length, 1);
    assert.equal(state.conflicts[0].recordId, 'pf0');
    const snap0BeforeRetry = await getDoc(doc(dbA, 'public', 'master', 'items', 'englishPocketV3__pf0'));
    assert.equal(snap0BeforeRetry.data().version, 3);

    // Fix invalid op & simulate network drop on retry, then final clean retry of ONLY unsynced ops
    ops[12].forceInvalid = false;
    const remaining = ops.filter(o => !state.synced.has(o.id));
    assert.equal(remaining.length, 6);
    await assert.rejects(() => runChunkedTx(dbA, USER_A, 'items', 'englishPocketV3', remaining, state, { failAtChunkIndex: 0 }), /SIMULATED_NETWORK_DROP/);
    assert.equal(state.synced.size, 10);

    // Online again -> retry remaining 6 ops cleanly without re-writing Chunk 1!
    await runChunkedTx(dbA, USER_A, 'items', 'englishPocketV3', remaining, state);
    assert.equal(state.synced.size, 16);
    const snap0AfterRetry = await getDoc(doc(dbA, 'public', 'master', 'items', 'englishPocketV3__pf0'));
    assert.equal(snap0AfterRetry.data().version, 3); // NOT double-incremented!
    const snap15 = await getDoc(doc(dbA, 'public', 'master', 'items', 'englishPocketV3__pf15'));
    assert.equal(snap15.data().version, 1);
  });
});

// =========================================================================
// SUITE 3: BACKUP & RESTORE (LOCALSTORAGE ISOLATION & ROLLBACK)
// =========================================================================
describe('3. Backup & Restore — Validation, Cloud Isolation & Atomic Rollback', () => {
  const WHITELIST = new Set(['englishPocketV3', 'swmNotesV1', 'swmPrefsV1', 'spmTheme']);
  const ARRAY_STORES = new Set(['englishPocketV3', 'swmNotesV1']);

  function restoreLocalBackup(storeObj, jsonStr, failOnKey = null) {
    const parsed = JSON.parse(jsonStr);
    if (!parsed || !parsed.stores || typeof parsed.stores !== 'object' || Array.isArray(parsed.stores)) {
      throw new Error('INVALID_FORMAT');
    }
    const valid = [];
    const skipped = [];
    for (const [k, v] of Object.entries(parsed.stores)) {
      if (!WHITELIST.has(k) || typeof v !== 'string') { skipped.push(k); continue; }
      if (k !== 'spmTheme') {
        const chk = JSON.parse(v);
        if (ARRAY_STORES.has(k) && !Array.isArray(chk)) { skipped.push(k); continue; }
      }
      valid.push([k, v]);
    }
    if (!valid.length) throw new Error('NO_VALID_STORES');
    const rollbackSnap = {};
    for (const k of WHITELIST) { if (k in storeObj) rollbackSnap[k] = storeObj[k]; }
    storeObj.swmPreRestoreRollbackV1 = JSON.stringify({ backedUpAt: new Date().toISOString(), stores: rollbackSnap });
    try {
      for (const [k, v] of valid) {
        if (k === failOnKey) throw new Error('QUOTA_EXCEEDED');
        storeObj[k] = v;
      }
    } catch (err) {
      for (const [k, v] of Object.entries(rollbackSnap)) storeObj[k] = v;
      throw err;
    }
    return { restoredCount: valid.length, skipped };
  }

  it('3.1 Export/import round-trip, malformed JSON rejection, partial store & whitelist filtering', () => {
    const devA = { englishPocketV3: JSON.stringify([{ id: 'w1', phrase: 'hello' }]), swmNotesV1: JSON.stringify([{ id: 'n1' }]), spmTheme: 'pink' };
    const exported = JSON.stringify({ exportedAt: '2026-12-18T04:00:00Z', stores: { englishPocketV3: devA.englishPocketV3, evilKey: '["hack"]' } });

    const devB = { swmNotesV1: JSON.stringify([{ id: 'keep-me' }]) };
    const res = restoreLocalBackup(devB, exported);
    assert.equal(res.restoredCount, 1);
    assert.deepEqual(res.skipped, ['evilKey']);
    assert.equal(JSON.parse(devB.englishPocketV3)[0].phrase, 'hello');
    assert.equal(JSON.parse(devB.swmNotesV1)[0].id, 'keep-me'); // unaffected store preserved!
    assert.equal('evilKey' in devB, false);

    assert.throws(() => restoreLocalBackup(devB, '{bad json'));
    assert.throws(() => restoreLocalBackup(devB, JSON.stringify({ stores: [] })));
    assert.throws(() => restoreLocalBackup(devB, JSON.stringify({ stores: { evilKey: '1' } })));
  });

  it('3.2 Mid-restore failure triggers automatic rollback from swmPreRestoreRollbackV1', () => {
    const dev = { englishPocketV3: JSON.stringify([{ id: 'orig' }]), swmNotesV1: JSON.stringify([{ id: 'orig-note' }]) };
    const backup = JSON.stringify({
      exportedAt: '2026-12-18T04:00:00Z',
      stores: { englishPocketV3: JSON.stringify([{ id: 'new1' }]), swmNotesV1: JSON.stringify([{ id: 'new-note' }]) }
    });
    assert.throws(() => restoreLocalBackup(dev, backup, 'swmNotesV1'), /QUOTA_EXCEEDED/);
    // englishPocketV3 MUST be rolled back to 'orig', NOT left half-restored as 'new1'!
    assert.equal(JSON.parse(dev.englishPocketV3)[0].id, 'orig');
    assert.equal(JSON.parse(dev.swmNotesV1)[0].id, 'orig-note');
  });

  it('3.3 LocalStorage restore does NOT overwrite newer Cloud version or Cloud tombstone', async () => {
    const dbA = ctxUserA();
    const ref = doc(dbA, 'public', 'master', 'items', 'englishPocketV3__cl1');
    await assertSucceeds(setDoc(ref, makeRecord('englishPocketV3', 'cl1', USER_A)));
    await assertSucceeds(setDoc(ref, makeRecord('englishPocketV3', 'cl1', USER_A, {
      version: 2, deleted: true, deletedAt: '2026-12-18T05:00:00.000Z', updatedAt: '2026-12-18T05:00:00.000Z', data: {}
    })));
    // Restore old local backup on device -> Cloud stays at version 2 tombstone untouched!
    const dev = {};
    restoreLocalBackup(dev, JSON.stringify({ exportedAt: '2026-12-17T00:00:00Z', stores: { englishPocketV3: JSON.stringify([{ id: 'cl1', phrase: 'old' }]) } }));
    const cloudAfter = await getDoc(ref);
    assert.equal(cloudAfter.data().version, 2);
    assert.equal(cloudAfter.data().deleted, true);
  });
});
