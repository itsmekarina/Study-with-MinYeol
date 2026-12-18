/* ===== StudywithMinYeol: IELTS Reading Interactive Annotation & Stable Anchor Engine =====
 * - 5 Annotation Categories:
 *     yellow : 🟡 New Vocabulary
 *     pink   : 🌸 Important Expressions
 *     blue   : 🔵 Grammar / Structure (supports MULTIPLE NON-CONTIGUOUS RANGES per annotation!)
 *     green  : 🟢 Key Ideas
 *     purple : 🟣 Personal Notes
 * - Stable Paragraph IDs (p0, p1, ...) + Text Anchors (exact, prefix, suffix, fallback start/end).
 * - Never mutates originalReadingText.
 * - Flags unresolved anchors after passage edits with needsReview = true ("Cần rà soát lại vị trí").
 * - Study Mode (all colors + per-category toggles + full rail) & Recall Mode (subtle markers, click to reveal).
 * - Backward-compatible bridge with legacy swmReadingVocabV1 & rd.highlightedRanges.
 */
(() => {
  const ANN_KEY = 'swmReadingAnnotationsV1';
  const RV_KEY = 'swmReadingVocabV1';
  const VIEW_PREFS_KEY = 'swmReadingViewPrefsV1';
  const LEGACY_PREFS_KEY = 'swmPrefsV1';
  const LEGACY_DEL_KEY = 'swmDeletedLegacyRvV1';

  const CATEGORIES = [
    { id: 'yellow', emoji: '🟡', label: 'New Vocabulary',        short: 'Vocab',      bg: '#FEF08A', border: '#EAB308', text: '#713F12' },
    { id: 'pink',   emoji: '🌸', label: 'Important Expressions', short: 'Expression', bg: '#FBCFE8', border: '#EC4899', text: '#831843' },
    { id: 'blue',   emoji: '🔵', label: 'Grammar / Structure',   short: 'Grammar',    bg: '#BFDBFE', border: '#3B82F6', text: '#1E3A8A' },
    { id: 'green',  emoji: '🟢', label: 'Key Ideas',             short: 'Key Idea',   bg: '#BBF7D0', border: '#22C55E', text: '#14532D' },
    { id: 'purple', emoji: '🟣', label: 'Personal Notes',        short: 'Note',       bg: '#E9D5FF', border: '#A855F7', text: '#581C87' }
  ];
  const CAT_MAP = Object.fromEntries(CATEGORIES.map(c => [c.id, c]));

  const escH = s => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = p => p + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);

  function loadArr(k) {
    try { const a = JSON.parse(localStorage.getItem(k) || '[]'); return Array.isArray(a) ? a : []; }
    catch (_) { return []; }
  }
  function saveArr(k, a) {
    try { localStorage.setItem(k, JSON.stringify(a)); } catch (_) {}
  }

  // ===== 1. DISPLAY PREFERENCES (Study / Recall + Per-Category Visibility) =====
  function getDefaultViewPrefs() {
    return {
      mode: 'study',
      visibleCategories: { yellow: true, pink: true, blue: true, green: true, purple: true }
    };
  }

  function getViewPrefs() {
    const def = getDefaultViewPrefs();
    try {
      const raw = localStorage.getItem(VIEW_PREFS_KEY);
      if (raw) {
        const rv = JSON.parse(raw);
        if (rv && typeof rv === 'object') {
          return {
            mode: rv.mode === 'recall' ? 'recall' : 'study',
            visibleCategories: Object.assign({}, def.visibleCategories, rv.visibleCategories || {})
          };
        }
      }
      // Read-only fallback from legacy swmPrefsV1.readingView (never writes back to public swmPrefsV1)
      const legacy = JSON.parse(localStorage.getItem(LEGACY_PREFS_KEY) || '{}');
      const rv = legacy && legacy.readingView && typeof legacy.readingView === 'object' ? legacy.readingView : {};
      return {
        mode: rv.mode === 'recall' ? 'recall' : 'study',
        visibleCategories: Object.assign({}, def.visibleCategories, rv.visibleCategories || {})
      };
    } catch (_) {
      return def;
    }
  }

  function saveViewPrefs(patch) {
    try {
      const cur = getViewPrefs();
      const next = {
        mode: patch.mode !== undefined ? (patch.mode === 'recall' ? 'recall' : 'study') : cur.mode,
        visibleCategories: patch.visibleCategories
          ? Object.assign({}, cur.visibleCategories, patch.visibleCategories)
          : cur.visibleCategories,
        updatedAt: new Date().toISOString()
      };
      localStorage.setItem(VIEW_PREFS_KEY, JSON.stringify(next));
      return next;
    } catch (_) {
      return getViewPrefs();
    }
  }

  // ===== 2. STABLE PARAGRAPH MODEL =====
  function getParagraphs(originalText) {
    const raw = String(originalText || '').replace(/\r\n/g, '\n');
    const lines = raw.split(/\n{2,}/);
    const out = [];
    let cursor = 0;
    let idx = 0;
    for (let i = 0; i < lines.length; i++) {
      const chunk = lines[i];
      const trimmed = chunk.trim();
      const foundAt = raw.indexOf(chunk, cursor);
      const baseOffset = foundAt >= 0 ? foundAt : cursor;
      cursor = baseOffset + chunk.length;
      if (!trimmed) continue;
      const leadWs = chunk.indexOf(trimmed);
      out.push({
        id: 'p' + idx,
        index: idx,
        label: 'P' + (idx + 1),
        text: trimmed,
        rawStart: baseOffset + Math.max(0, leadWs),
        rawEnd: baseOffset + Math.max(0, leadWs) + trimmed.length
      });
      idx++;
    }
    return out;
  }

  // ===== 3. STABLE TEXT ANCHOR CREATION & RESOLUTION =====
  function buildAnchorFromSelection(paragraphs, paraId, start, end) {
    const para = paragraphs.find(p => p.id === paraId);
    if (!para) return null;
    const s = Math.max(0, Math.min(para.text.length, start));
    const e = Math.max(s, Math.min(para.text.length, end));
    const exact = para.text.slice(s, e);
    if (!exact.trim()) return null;
    return {
      id: uid('rng'),
      paraId: para.id,
      role: '',
      exact,
      prefix: para.text.slice(Math.max(0, s - 32), s),
      suffix: para.text.slice(e, Math.min(para.text.length, e + 32)),
      start: s,
      end: e
    };
  }

  function scoreContext(text, pos, exactLen, prefix, suffix) {
    let score = 0;
    if (prefix) {
      const actualPre = text.slice(Math.max(0, pos - prefix.length), pos);
      if (actualPre === prefix) score += 60;
      else if (prefix.length >= 8 && actualPre.endsWith(prefix.slice(-8))) score += 35;
      else if (prefix.length >= 4 && actualPre.endsWith(prefix.slice(-4))) score += 15;
    }
    if (suffix) {
      const actualSuf = text.slice(pos + exactLen, pos + exactLen + suffix.length);
      if (actualSuf === suffix) score += 60;
      else if (suffix.length >= 8 && actualSuf.startsWith(suffix.slice(0, 8))) score += 35;
      else if (suffix.length >= 4 && actualSuf.startsWith(suffix.slice(0, 4))) score += 15;
    }
    return score;
  }

  function findBestMatchInText(text, exact, prefix, suffix, hintStart) {
    if (!exact || !text) return null;
    // Fast path: exact match at hintStart
    if (Number.isFinite(hintStart) && hintStart >= 0 && text.slice(hintStart, hintStart + exact.length) === exact) {
      const ctxScore = scoreContext(text, hintStart, exact.length, prefix, suffix);
      return { start: hintStart, end: hintStart + exact.length, score: 150 + ctxScore, ctxScore, exactCount: 1 };
    }
    // Search all exact occurrences
    const hits = [];
    let from = 0;
    while (from <= text.length - exact.length) {
      const idx = text.indexOf(exact, from);
      if (idx === -1) break;
      const ctxScore = scoreContext(text, idx, exact.length, prefix, suffix);
      const distPenalty = Number.isFinite(hintStart) && hintStart >= 0 ? Math.min(20, Math.abs(idx - hintStart) / 40) : 0;
      hits.push({ start: idx, end: idx + exact.length, score: 50 + ctxScore - distPenalty, ctxScore });
      from = idx + 1;
    }
    if (hits.length) {
      hits.sort((a, b) => b.score - a.score);
      return Object.assign({}, hits[0], { exactCount: hits.length });
    }
    // Case-insensitive fallback only when context corroborates
    const lowerText = text.toLowerCase();
    const lowerExact = exact.toLowerCase();
    const ciIdx = lowerText.indexOf(lowerExact);
    if (ciIdx >= 0) {
      const ctxScore = scoreContext(lowerText, ciIdx, lowerExact.length, (prefix || '').toLowerCase(), (suffix || '').toLowerCase());
      if (ctxScore >= 30) {
        return { start: ciIdx, end: ciIdx + exact.length, score: 30 + ctxScore, ctxScore, exactCount: 1 };
      }
    }
    return null;
  }

  function resolveAnchor(paragraphs, range) {
    if (!range || !range.exact) return { resolved: false };
    const hasContext = !!((range.prefix && range.prefix.trim().length >= 4) || (range.suffix && range.suffix.trim().length >= 4));

    // 1. Prefer exact matching inside the original paragraph
    const targetPara = paragraphs.find(p => p.id === range.paraId);
    if (targetPara) {
      const m = findBestMatchInText(targetPara.text, range.exact, range.prefix, range.suffix, range.start);
      if (m) {
        // Inside original paragraph: accept if unique match, exact hintStart, or corroborated by context
        if (m.score >= 150 || m.exactCount === 1 || m.ctxScore >= 15) {
          return { resolved: true, paraId: targetPara.id, paraIndex: targetPara.index, start: m.start, end: m.end };
        }
      }
    }

    // 2. Cross-paragraph fallback: STRICTLY requires meaningful prefix/suffix context (NEVER word-only!)
    if (!hasContext) return { resolved: false };
    let best = null;
    for (const p of paragraphs) {
      if (targetPara && p.id === targetPara.id) continue;
      const m = findBestMatchInText(p.text, range.exact, range.prefix, range.suffix, -1);
      // Require ctxScore >= 35 (e.g., >=8-char prefix or suffix match, or both 4-char prefix+suffix)
      if (m && m.ctxScore >= 35 && (!best || m.ctxScore > best.ctxScore || (m.ctxScore === best.ctxScore && m.score > best.score))) {
        best = { resolved: true, paraId: p.id, paraIndex: p.index, start: m.start, end: m.end, score: m.score, ctxScore: m.ctxScore };
      }
    }
    if (best) return best;
    return { resolved: false };
  }

  // ===== 4. ANNOTATION CRUD & LEGACY MIGRATION BRIDGE =====
  function getAllAnnotationsRaw() {
    return loadArr(ANN_KEY).filter(x => !x.deleted);
  }

  function saveAllAnnotations(arr) {
    saveArr(ANN_KEY, arr);
  }

  function getDeletedLegacyIds() {
    try {
      const arr = JSON.parse(localStorage.getItem(LEGACY_DEL_KEY) || '[]');
      return new Set(Array.isArray(arr) ? arr : []);
    } catch (_) { return new Set(); }
  }
  function markLegacyDeleted(legacyVocabId) {
    if (!legacyVocabId) return;
    const set = getDeletedLegacyIds();
    set.add(String(legacyVocabId));
    try { localStorage.setItem(LEGACY_DEL_KEY, JSON.stringify([...set])); } catch (_) {}
  }

  // Convert legacy swmReadingVocabV1 + rd.highlightedRanges into stable annotations for a passage (idempotent, non-destructive)
  function ensureLegacyMigratedForPassage(rd) {
    if (!rd || !rd.id) return;
    const allAnn = loadArr(ANN_KEY);
    const existingForPassage = allAnn.filter(a => a.passageId === rd.id && !a.deleted);
    const legacyVocabs = loadArr(RV_KEY).filter(v => v.passageId === rd.id && !v.deleted);
    if (!legacyVocabs.length) return;

    const deletedLegacy = getDeletedLegacyIds();
    const existingLegacyIds = new Set(existingForPassage.map(a => a.legacyVocabId).filter(Boolean));
    const paragraphs = getParagraphs(rd.originalReadingText);
    const toAdd = [];

    legacyVocabs.forEach(v => {
      if (existingLegacyIds.has(v.id) || deletedLegacy.has(String(v.id))) return;
      const ranges = [];
      // Locate legacy offset in paragraphs
      if (Number.isFinite(v.startOffset) && v.startOffset >= 0 && v.endOffset > v.startOffset) {
        for (const p of paragraphs) {
          if (v.startOffset >= p.rawStart && v.endOffset <= p.rawEnd) {
            const anc = buildAnchorFromSelection(paragraphs, p.id, v.startOffset - p.rawStart, v.endOffset - p.rawStart);
            if (anc) ranges.push(anc);
            break;
          }
        }
      }
      // Fallback: search exact text in passage
      if (!ranges.length && v.selectedText) {
        const res = resolveAnchor(paragraphs, { paraId: 'p0', exact: v.selectedText, prefix: '', suffix: '' });
        if (res.resolved) {
          const anc = buildAnchorFromSelection(paragraphs, res.paraId, res.start, res.end);
          if (anc) ranges.push(anc);
        }
      }
      const now = v.updatedAt || v.createdAt || new Date().toISOString();
      toAdd.push({
        id: uid('ann'),
        legacyVocabId: v.id,
        passageId: rd.id,
        readingId: rd.readingId || rd.id,
        category: CAT_MAP[v.color] ? v.color : 'yellow',
        ranges,
        title: v.selectedText || '',
        meaning: v.meaning || '',
        definition: v.definition || '',
        ipa: v.pronunciation || '',
        pos: v.pos || '',
        synonyms: v.synonyms || '',
        antonyms: v.antonyms || '',
        formula: (v.structures && v.structures[0]) || '',
        grammarNote: '',
        examples: v.examples || '',
        relatedVocab: [v.collocations, v.idioms].filter(Boolean).join('\n'),
        structures: Array.isArray(v.structures) ? v.structures.slice() : [],
        paraphrase: '',
        questionRefs: '',
        ieltsUsage: v.ieltsUsage || '',
        tips: v.tips || '',
        notes: v.notes || '',
        savedGlobalId: v.savedGlobalId || '',
        createdAt: v.createdAt || now,
        updatedAt: now
      });
    });

    if (toAdd.length) {
      saveAllAnnotations([...toAdd, ...allAnn]);
    }
  }

  function getPassageAnnotations(rd) {
    if (!rd || !rd.id) return [];
    ensureLegacyMigratedForPassage(rd);
    return getAllAnnotationsRaw().filter(a => a.passageId === rd.id);
  }

  function upsertAnnotation(rec) {
    const all = loadArr(ANN_KEY);
    const idx = all.findIndex(x => x.id === rec.id);
    const now = new Date().toISOString();
    const clean = Object.assign({}, rec, {
      createdAt: rec.createdAt || (idx >= 0 ? all[idx].createdAt : now) || now,
      updatedAt: now
    });
    if (idx >= 0) all[idx] = clean;
    else all.unshift(clean);
    saveAllAnnotations(all);
    return clean;
  }

  function deleteAnnotation(annId) {
    const all = loadArr(ANN_KEY);
    const target = all.find(x => x.id === annId);
    if (target && target.legacyVocabId) {
      // Tombstone & clean linked legacy swmReadingVocabV1 record so ensureLegacyMigratedForPassage() NEVER resurrects it!
      markLegacyDeleted(target.legacyVocabId);
      const allRv = loadArr(RV_KEY);
      const nextRv = allRv.filter(x => x.id !== target.legacyVocabId);
      if (nextRv.length !== allRv.length) saveArr(RV_KEY, nextRv);
    }
    const next = all.filter(x => x.id !== annId);
    saveAllAnnotations(next);
  }

  function addRangeToAnnotation(annId, range) {
    const all = loadArr(ANN_KEY);
    const target = all.find(x => x.id === annId);
    if (!target || !range) return null;
    target.ranges = Array.isArray(target.ranges) ? target.ranges : [];
    // Prevent exact duplicate range
    const dup = target.ranges.find(r => r.paraId === range.paraId && r.start === range.start && r.end === range.end);
    if (!dup) target.ranges.push(range);
    target.updatedAt = new Date().toISOString();
    saveAllAnnotations(all);
    return target;
  }

  function removeRangeFromAnnotation(annId, rangeId) {
    const all = loadArr(ANN_KEY);
    const target = all.find(x => x.id === annId);
    if (!target) return null;
    target.ranges = (target.ranges || []).filter(r => r.id !== rangeId);
    target.updatedAt = new Date().toISOString();
    saveAllAnnotations(all);
    return target;
  }

  // ===== 5. RESOLVE ALL ANNOTATIONS FOR A PASSAGE =====
  function resolvePassageAnnotations(rd, annotations, prefs) {
    const paragraphs = getParagraphs(rd.originalReadingText);
    const viewPrefs = prefs || getViewPrefs();
    const vis = viewPrefs.visibleCategories || {};
    const byPara = {};
    paragraphs.forEach(p => { byPara[p.id] = []; });

    const enriched = annotations.map(ann => {
      const catVisible = vis[ann.category] !== false;
      const ranges = Array.isArray(ann.ranges) ? ann.ranges : [];
      const resolvedRanges = [];
      let unresolvedCount = 0;

      ranges.forEach((r, rIdx) => {
        const res = resolveAnchor(paragraphs, r);
        if (res.resolved) {
          const seg = {
            annId: ann.id,
            rangeId: r.id || ('r' + rIdx),
            category: ann.category,
            role: r.role || '',
            exact: r.exact,
            paraId: res.paraId,
            paraIndex: res.paraIndex,
            start: res.start,
            end: res.end,
            segIndex: rIdx,
            totalSegs: ranges.length,
            visible: catVisible
          };
          resolvedRanges.push(seg);
          if (catVisible && byPara[res.paraId]) byPara[res.paraId].push(seg);
        } else {
          unresolvedCount++;
        }
      });

      const needsReview = ranges.length > 0 && unresolvedCount > 0;
      const firstParaIndex = resolvedRanges.length
        ? Math.min(...resolvedRanges.map(s => s.paraIndex))
        : 9999;
      const firstStart = resolvedRanges.length
        ? Math.min(...resolvedRanges.filter(s => s.paraIndex === firstParaIndex).map(s => s.start))
        : 99999;

      return {
        ann,
        catVisible,
        resolvedRanges,
        unresolvedCount,
        needsReview,
        firstParaIndex,
        firstStart
      };
    });

    // Sort annotations by paragraph order & text position for contextual rail alignment
    enriched.sort((a, b) => (a.firstParaIndex - b.firstParaIndex) || (a.firstStart - b.firstStart));

    return { paragraphs, enriched, byPara };
  }

  // ===== 6. OVERLAP-SAFE PARAGRAPH HIGHLIGHT RENDERER =====
  function renderParagraphHtml(para, segs, opts) {
    const text = para.text;
    const mode = (opts && opts.mode) || 'study';
    const activeAnnId = (opts && opts.activeAnnId) || '';
    const revealedIds = (opts && opts.revealedIds) || new Set();

    if (!segs || !segs.length) return escH(text);

    // Collect split boundaries
    const pts = new Set([0, text.length]);
    segs.forEach(s => {
      const a = Math.max(0, Math.min(text.length, s.start));
      const b = Math.max(a, Math.min(text.length, s.end));
      if (b > a) { pts.add(a); pts.add(b); }
    });
    const sorted = [...pts].sort((a, b) => a - b);

    let html = '';
    for (let i = 0; i < sorted.length - 1; i++) {
      const a = sorted[i], b = sorted[i + 1];
      const slice = text.slice(a, b);
      if (!slice) continue;
      const covering = segs.filter(s => s.start <= a && s.end >= b);
      if (!covering.length) {
        html += escH(slice);
        continue;
      }
      // Prioritize active annotation, then shortest/most specific span
      covering.sort((x, y) => {
        if (x.annId === activeAnnId) return -1;
        if (y.annId === activeAnnId) return 1;
        return (x.end - x.start) - (y.end - y.start);
      });
      const top = covering[0];
      const allIds = [...new Set(covering.map(c => c.annId))];
      const isMulti = covering.some(c => c.totalSegs > 1);
      const isOverlap = allIds.length > 1;
      const isActive = allIds.includes(activeAnnId);
      const isRecallHidden = mode === 'recall' && !allIds.some(id => revealedIds.has(id));
      const classes = [
        'rd-hl',
        'hl-' + top.category,
        isMulti ? 'rd-hl-multi' : '',
        isOverlap ? 'rd-hl-overlap' : '',
        isActive ? 'rd-hl-active' : '',
        isRecallHidden ? 'rd-hl-recall' : ''
      ].filter(Boolean).join(' ');

      const titleHint = isRecallHidden
        ? 'Chế độ Recall: Bấm để xem ghi chú'
        : `${CAT_MAP[top.category]?.emoji || ''} ${CAT_MAP[top.category]?.label || ''}${isOverlap ? ` (+${allIds.length - 1} ghi chú khác)` : ''}`;

      html += `<mark class="${classes}" data-ann-id="${escH(top.annId)}" data-ann-ids="${escH(allIds.join(','))}" data-para-id="${escH(para.id)}" title="${escH(titleHint)}">${escH(slice)}${isOverlap ? `<sup class="rd-hl-badge">${allIds.length}</sup>` : ''}</mark>`;
    }
    return html;
  }

  // ===== 7. DOM SELECTION → STABLE PARAGRAPH ANCHOR =====
  function computeSelectionAnchor(canvasEl, paragraphs) {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || !sel.rangeCount) return null;
    const range = sel.getRangeAt(0);
    if (!canvasEl.contains(range.commonAncestorContainer)) return null;

    const text = sel.toString().trim();
    if (!text) return null;

    // Find containing paragraph element
    let node = range.startContainer;
    while (node && node !== canvasEl && !(node.nodeType === 1 && node.dataset && node.dataset.paraId)) {
      node = node.parentNode;
    }
    if (!node || !node.dataset || !node.dataset.paraId) return null;
    const paraId = node.dataset.paraId;

    // Ensure selection ends in the same paragraph (clean per-paragraph anchoring)
    let endNode = range.endContainer;
    while (endNode && endNode !== canvasEl && !(endNode.nodeType === 1 && endNode.dataset && endNode.dataset.paraId)) {
      endNode = endNode.parentNode;
    }
    if (endNode !== node) {
      // Cross-paragraph selection: clamp to end of start paragraph
      const clampedRange = document.createRange();
      clampedRange.setStart(range.startContainer, range.startOffset);
      clampedRange.setEnd(node, node.childNodes.length);
      const bodyEl = node.querySelector('.swm-rd-para-body') || node;
      const pre = document.createRange();
      pre.selectNodeContents(bodyEl);
      pre.setEnd(clampedRange.startContainer, clampedRange.startOffset);
      const rawStart = pre.toString().length;
      const para = paragraphs.find(p => p.id === paraId);
      if (!para) return null;
      const anchor = buildAnchorFromSelection(paragraphs, paraId, rawStart, para.text.length);
      if (!anchor) return null;
      return { anchor, rect: range.getBoundingClientRect() };
    }

    const bodyEl = node.querySelector('.swm-rd-para-body') || node;
    const pre = document.createRange();
    pre.selectNodeContents(bodyEl);
    pre.setEnd(range.startContainer, range.startOffset);
    // Exclude any <sup class="rd-hl-badge"> text from offset calculation
    const preFrag = pre.cloneContents();
    preFrag.querySelectorAll('.rd-hl-badge').forEach(el => el.remove());
    const startOffset = preFrag.textContent.length;

    const selFrag = range.cloneContents();
    selFrag.querySelectorAll('.rd-hl-badge').forEach(el => el.remove());
    const selRaw = selFrag.textContent;
    const leadTrim = selRaw.length - selRaw.trimStart().length;
    const cleanText = selRaw.trim();
    const s = startOffset + leadTrim;
    const e = s + cleanText.length;

    const anchor = buildAnchorFromSelection(paragraphs, paraId, s, e);
    if (!anchor) return null;
    return { anchor, rect: range.getBoundingClientRect() };
  }

  window.SWM_RD_ANN = {
    ANN_KEY,
    CATEGORIES,
    CAT_MAP,
    getViewPrefs,
    saveViewPrefs,
    getParagraphs,
    buildAnchorFromSelection,
    resolveAnchor,
    getPassageAnnotations,
    getAllAnnotationsRaw,
    upsertAnnotation,
    deleteAnnotation,
    addRangeToAnnotation,
    removeRangeFromAnnotation,
    resolvePassageAnnotations,
    renderParagraphHtml,
    computeSelectionAnchor
  };
})();
