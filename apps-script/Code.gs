/**
 * StudywithMinYeol — Google Apps Script Backend v7.1 (Real-Time Auto-Sync & Conflict-Safe Cloud DB)
 * - Compatible with v6 (save, list, saveEvent, listEvents, saveRec, listRec, backupSnapshot)
 * - v7.1 Unified Auto-Sync (health, batchSync with server-side record merge, pullAll)
 * - Full UTF-8 support (Vietnamese, Chinese Hanzi, Pinyin, Emoji, IPA)
 * - Safe chunking for large stores (>45,000 chars) + LockService concurrency guard
 * - Preserves ALL existing user sheets in Google Sheets untouched.
 */

var API_VERSION = '7.1';

function getCfg_() {
  var props = PropertiesService.getScriptProperties();
  return {
    spreadsheetId: props.getProperty('SPREADSHEET_ID') || '',
    secret: props.getProperty('SECRET') || ''
  };
}

function getSs_() {
  var cfg = getCfg_();
  return cfg.spreadsheetId ? SpreadsheetApp.openById(cfg.spreadsheetId) : SpreadsheetApp.getActiveSpreadsheet();
}

function jsonOut_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function checkAuth_(token) {
  var sec = getCfg_().secret;
  if (!sec) return true;
  return String(token || '') === String(sec);
}

function ensureSheet_(name, headers) {
  var ss = getSs_();
  var sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    if (headers && headers.length) {
      sh.getRange(1, 1, 1, headers.length).setValues([headers]);
      sh.setFrozenRows(1);
    }
  }
  return sh;
}

function doGet(e) {
  try {
    var p = (e && e.parameter) ? e.parameter : {};
    if (!checkAuth_(p.token)) return jsonOut_({ ok: false, error: 'Unauthorized (sai mã bảo vệ SECRET)' });
    var action = p.action || 'health';

    if (action === 'ping' || action === 'health') {
      return jsonOut_({
        ok: true,
        version: API_VERSION,
        app: 'StudywithMinYeol',
        serverTime: new Date().toISOString()
      });
    }

    if (action === 'pullAll') {
      return jsonOut_(pullAllStores_());
    }

    if (action === 'list') {
      return jsonOut_({ ok: true, entries: readJsonSheet_('SWM_Vocab') });
    }

    if (action === 'listEvents') {
      return jsonOut_({ ok: true, events: readJsonSheet_('SWM_Events') });
    }

    if (action === 'listRec') {
      var tbl = String(p.table || 'general').replace(/[^a-zA-Z0-9_-]/g, '');
      return jsonOut_({ ok: true, records: readJsonSheet_('SWM_Rec_' + tbl) });
    }

    return jsonOut_({ ok: false, error: 'Unknown GET action: ' + action });
  } catch (err) {
    return jsonOut_({ ok: false, error: String(err && err.message ? err.message : err) });
  }
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    var raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    var body = JSON.parse(raw);
    if (!checkAuth_(body.token)) return jsonOut_({ ok: false, error: 'Unauthorized (sai mã bảo vệ SECRET)' });
    var action = body.action || '';

    if (action === 'batchSync') {
      return jsonOut_(batchSyncStores_(body.stores || {}, body.deviceId || 'unknown'));
    }

    if (action === 'save' && body.entry) {
      upsertJsonRow_('SWM_Vocab', body.entry.id, body.entry);
      return jsonOut_({ ok: true, id: body.entry.id, syncedAt: new Date().toISOString(), version: API_VERSION });
    }

    if (action === 'saveEvent' && body.event) {
      upsertJsonRow_('SWM_Events', body.event.id, body.event);
      return jsonOut_({ ok: true, id: body.event.id, syncedAt: new Date().toISOString(), version: API_VERSION });
    }

    if (action === 'saveRec' && body.rec) {
      var tbl = String(body.table || 'general').replace(/[^a-zA-Z0-9_-]/g, '');
      upsertJsonRow_('SWM_Rec_' + tbl, body.rec.id, body.rec);
      return jsonOut_({ ok: true, id: body.rec.id, syncedAt: new Date().toISOString(), version: API_VERSION });
    }

    if (action === 'backupSnapshot' && body.data) {
      var fileName = 'studywithminyeol-backup-' + Utilities.formatDate(new Date(), 'GMT+7', 'yyyyMMdd-HHmm') + '.json';
      var file = DriveApp.createFile(fileName, JSON.stringify(body.data), MimeType.PLAIN_TEXT);
      return jsonOut_({ ok: true, file: file.getName(), url: file.getUrl(), version: API_VERSION });
    }

    return jsonOut_({ ok: false, error: 'Invalid POST action: ' + action });
  } catch (err) {
    return jsonOut_({ ok: false, error: String(err && err.message ? err.message : err) });
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}

/* ===== Server-Side Conflict-Safe Merge Helpers ===== */
function mergeArrayServer_(existingArr, incomingArr, tombstones, storeKey) {
  var map = {};
  var order = [];
  function put(rec) {
    if (!rec || !rec.id) return;
    var id = String(rec.id);
    if (!map[id]) { map[id] = rec; order.push(id); return; }
    var cur = map[id];
    var tCur = Date.parse(cur.updatedAt || cur.createdAt || 0) || 0;
    var tNew = Date.parse(rec.updatedAt || rec.createdAt || 0) || 0;
    if (tNew >= tCur) map[id] = rec;
  }
  (existingArr || []).forEach(put);
  (incomingArr || []).forEach(put);

  // Apply tombstones so deleted records never resurrect across devices
  var out = [];
  for (var i = 0; i < order.length; i++) {
    var id = order[i];
    var rec = map[id];
    var tb = tombstones && tombstones[storeKey + ':' + id];
    if (tb && tb.deletedAt) {
      var tDel = Date.parse(tb.deletedAt) || 0;
      var tRec = Date.parse(rec.updatedAt || rec.createdAt || 0) || 0;
      if (tDel >= tRec) continue;
    }
    out.push(rec);
  }
  return out;
}

function mergeObjectServer_(existingObj, incomingObj) {
  var out = {};
  var k;
  if (existingObj && typeof existingObj === 'object') {
    for (k in existingObj) { if (existingObj.hasOwnProperty(k)) out[k] = existingObj[k]; }
  }
  if (incomingObj && typeof incomingObj === 'object') {
    for (k in incomingObj) {
      if (!incomingObj.hasOwnProperty(k)) continue;
      if (out[k] && typeof out[k] === 'object' && !Array.isArray(out[k]) && incomingObj[k] && typeof incomingObj[k] === 'object' && !Array.isArray(incomingObj[k])) {
        var mergedSub = {};
        var sk;
        for (sk in out[k]) { if (out[k].hasOwnProperty(sk)) mergedSub[sk] = out[k][sk]; }
        for (sk in incomingObj[k]) { if (incomingObj[k].hasOwnProperty(sk)) mergedSub[sk] = incomingObj[k][sk]; }
        out[k] = mergedSub;
      } else {
        out[k] = incomingObj[k];
      }
    }
  }
  return out;
}

function readSingleStoreRaw_(sh, chunkVals, rowIndex) {
  var raw = String(sh.getRange(rowIndex, 5).getValue() || '');
  var key = String(sh.getRange(rowIndex, 1).getValue() || '');
  if (raw === '__CHUNKED__') {
    var parts = chunkVals.filter(function (r) { return String(r[0]) === key; }).sort(function (a, b) { return Number(a[1]) - Number(b[1]); });
    raw = parts.map(function (r) { return String(r[5] || ''); }).join('');
  }
  try { return JSON.parse(raw); } catch (_) { return null; }
}

function batchSyncStores_(storesObj, deviceId) {
  var sh = ensureSheet_('SWM_CloudStore', ['storeKey', 'updatedAt', 'deviceId', 'recordCount', 'payloadJson']);
  var chunkSh = ensureSheet_('SWM_CloudStore_Chunks', ['storeKey', 'chunkIndex', 'totalChunks', 'updatedAt', 'deviceId', 'chunkData']);
  var chunkVals = chunkSh.getLastRow() >= 2 ? chunkSh.getRange(2, 1, chunkSh.getLastRow() - 1, 6).getValues() : [];

  var existingRows = {};
  if (sh.getLastRow() >= 2) {
    var vals = sh.getRange(2, 1, sh.getLastRow() - 1, 5).getValues();
    for (var i = 0; i < vals.length; i++) {
      var k = String(vals[i][0] || '').trim();
      if (k) existingRows[k] = i + 2;
    }
  }

  // Merge tombstones first if present
  var mergedTombstones = existingRows['swmTombstonesV1'] ? (readSingleStoreRaw_(sh, chunkVals, existingRows['swmTombstonesV1']) || {}) : {};
  if (storesObj['swmTombstonesV1'] && storesObj['swmTombstonesV1'].data) {
    mergedTombstones = mergeObjectServer_(mergedTombstones, storesObj['swmTombstonesV1'].data);
    storesObj['swmTombstonesV1'].data = mergedTombstones;
  }

  var nowIso = new Date().toISOString();
  var syncedKeys = [];
  var newRows = [];

  Object.keys(storesObj).forEach(function (key) {
    if (!/^(swm|englishPocket|spm)[A-Za-z0-9_]+$/.test(key)) return;
    var incoming = storesObj[key];
    if (!incoming || incoming.data == null) return;

    var payload = incoming.data;
    if (existingRows[key] && key !== 'swmTombstonesV1') {
      var prev = readSingleStoreRaw_(sh, chunkVals, existingRows[key]);
      if (Array.isArray(payload) && Array.isArray(prev)) {
        payload = mergeArrayServer_(prev, payload, mergedTombstones, key);
      } else if (typeof payload === 'object' && !Array.isArray(payload) && prev && typeof prev === 'object' && !Array.isArray(prev)) {
        payload = mergeObjectServer_(prev, payload);
      }
    }

    var count = Array.isArray(payload) ? payload.length : (typeof payload === 'object' ? Object.keys(payload).length : 1);
    var jsonStr = JSON.stringify(payload);
    if (jsonStr.length > 45000) {
      writeChunkedStore_(key, jsonStr, nowIso, deviceId, count);
      syncedKeys.push(key);
      return;
    }
    var rowArr = [key, incoming.updatedAt || nowIso, deviceId, count, jsonStr];
    if (existingRows[key]) {
      sh.getRange(existingRows[key], 1, 1, 5).setValues([rowArr]);
    } else {
      newRows.push(rowArr);
    }
    syncedKeys.push(key);
  });

  if (newRows.length) {
    sh.getRange(sh.getLastRow() + 1, 1, newRows.length, 5).setValues(newRows);
  }
  return { ok: true, syncedKeys: syncedKeys, syncedAt: nowIso, version: API_VERSION };
}

function writeChunkedStore_(key, jsonStr, nowIso, deviceId, count) {
  var sh = ensureSheet_('SWM_CloudStore_Chunks', ['storeKey', 'chunkIndex', 'totalChunks', 'updatedAt', 'deviceId', 'chunkData']);
  var lastRow = sh.getLastRow();
  if (lastRow >= 2) {
    var vals = sh.getRange(2, 1, lastRow - 1, 1).getValues();
    for (var i = vals.length - 1; i >= 0; i--) {
      if (String(vals[i][0]) === key) sh.deleteRow(i + 2);
    }
  }
  var chunkSize = 44000;
  var total = Math.ceil(jsonStr.length / chunkSize);
  var rows = [];
  for (var c = 0; c < total; c++) {
    rows.push([key, c, total, nowIso, deviceId, jsonStr.slice(c * chunkSize, (c + 1) * chunkSize)]);
  }
  sh.getRange(sh.getLastRow() + 1, 1, rows.length, 6).setValues(rows);

  var mainSh = ensureSheet_('SWM_CloudStore', ['storeKey', 'updatedAt', 'deviceId', 'recordCount', 'payloadJson']);
  upsertSimpleKey_(mainSh, key, [key, nowIso, deviceId, count, '__CHUNKED__']);
}

function upsertSimpleKey_(sh, key, rowArr) {
  var lastRow = sh.getLastRow();
  if (lastRow >= 2) {
    var vals = sh.getRange(2, 1, lastRow - 1, 1).getValues();
    for (var i = 0; i < vals.length; i++) {
      if (String(vals[i][0]) === key) {
        sh.getRange(i + 2, 1, 1, rowArr.length).setValues([rowArr]);
        return;
      }
    }
  }
  sh.getRange(sh.getLastRow() + 1, 1, 1, rowArr.length).setValues([rowArr]);
}

function pullAllStores_() {
  var ss = getSs_();
  var sh = ss.getSheetByName('SWM_CloudStore');
  var stores = {};
  if (!sh || sh.getLastRow() < 2) {
    return { ok: true, stores: stores, serverTime: new Date().toISOString(), version: API_VERSION };
  }
  var vals = sh.getRange(2, 1, sh.getLastRow() - 1, 5).getValues();
  var chunkSh = ss.getSheetByName('SWM_CloudStore_Chunks');
  var chunkVals = (chunkSh && chunkSh.getLastRow() >= 2) ? chunkSh.getRange(2, 1, chunkSh.getLastRow() - 1, 6).getValues() : [];

  for (var i = 0; i < vals.length; i++) {
    var k = String(vals[i][0] || '').trim();
    if (!k) continue;
    var updatedAt = String(vals[i][1] || '');
    var raw = String(vals[i][4] || '');
    if (raw === '__CHUNKED__') {
      var parts = chunkVals.filter(function (r) { return String(r[0]) === k; }).sort(function (a, b) { return Number(a[1]) - Number(b[1]); });
      raw = parts.map(function (r) { return String(r[5] || ''); }).join('');
    }
    try {
      stores[k] = { updatedAt: updatedAt, data: JSON.parse(raw) };
    } catch (_) {}
  }
  return { ok: true, stores: stores, serverTime: new Date().toISOString(), version: API_VERSION };
}

/* ===== Legacy v6 Record Sheet Helpers ===== */
function readJsonSheet_(name) {
  var sh = getSs_().getSheetByName(name);
  if (!sh || sh.getLastRow() < 2) return [];
  var vals = sh.getRange(2, 1, sh.getLastRow() - 1, 3).getValues();
  var out = [];
  for (var i = 0; i < vals.length; i++) {
    try { if (vals[i][2]) out.push(JSON.parse(vals[i][2])); } catch (_) {}
  }
  return out;
}

function upsertJsonRow_(name, id, obj) {
  if (!id) return;
  var sh = ensureSheet_(name, ['id', 'updatedAt', 'json']);
  var lastRow = sh.getLastRow();
  var nowIso = obj.updatedAt || new Date().toISOString();
  var rowArr = [String(id), nowIso, JSON.stringify(obj)];
  if (lastRow >= 2) {
    var ids = sh.getRange(2, 1, lastRow - 1, 1).getValues();
    for (var i = 0; i < ids.length; i++) {
      if (String(ids[i][0]) === String(id)) {
        sh.getRange(i + 2, 1, 1, 3).setValues([rowArr]);
        return;
      }
    }
  }
  sh.getRange(sh.getLastRow() + 1, 1, 1, 3).setValues([rowArr]);
}
