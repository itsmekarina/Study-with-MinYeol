/* ===== StudywithMinYeol: Lossless Google Sheets Migration & Import Report ===== */
(() => {
  const MIGRATED_KEY = 'swmGsheetsMigratedV1';
  const BACKUP_KEY = 'swmPreImportBackupV1';

  function mapSkill(s) {
    const low = String(s || '').toLowerCase();
    if (low.includes('listening')) return 'IELTS Listening';
    if (low.includes('reading')) return 'IELTS Reading';
    if (low.includes('task 1')) return 'IELTS Writing Task 1';
    if (low.includes('writing')) return 'IELTS Writing Task 2';
    if (low.includes('part 1') || low.includes('p1')) return 'IELTS Speaking Part 1';
    if (low.includes('part 2') || low.includes('p2')) return 'IELTS Speaking Part 2';
    if (low.includes('part 3') || low.includes('p3') || low.includes('speaking')) return 'IELTS Speaking Part 3';
    return 'General English';
  }

  function runGoogleSheetsMigration(force = false) {
    const B = window.SWM_GSHEETS_BUNDLE;
    if (!B) return null;
    if (!force && localStorage.getItem(MIGRATED_KEY) === '1') return SWM.getImportLog();

    // 1. Pre-migration safety backup — abort if backup cannot be persisted!
    try {
      if (!localStorage.getItem(BACKUP_KEY)) {
        const snap = {
          backedUpAt: new Date().toISOString(),
          items: typeof items !== 'undefined' ? items : [],
          notes: SWM.getNotes()
        };
        localStorage.setItem(BACKUP_KEY, JSON.stringify(snap));
      }
      // Verify backup is readable & valid JSON before mutating any data
      const verify = JSON.parse(localStorage.getItem(BACKUP_KEY) || 'null');
      if (!verify || !Array.isArray(verify.items)) throw new Error('Backup verification failed');
    } catch (e) {
      SWM.toast('Không thể tạo bản sao lưu trước import — đã hủy import để bảo vệ dữ liệu.', 'err');
      return null;
    }

    const report = {
      spreadsheetId: B.spreadsheetId,
      importedAt: new Date().toISOString(),
      totalRead: B.counts?.total || 0,
      vocab: 0,
      collocationsExpressions: 0,
      paraphrases: 0,
      ideas: 0,
      tips: 0,
      confusable: 0,
      importedNew: 0,
      duplicatesMerged: 0,
      unclassified: 0,
      needsManualCheck: 0
    };

    const nowIso = new Date().toISOString();
    const notes = SWM.getNotes();
    const noteById = new Map(notes.map(n => [n.id, n]));

    function upsertVocabItem(entry) {
      const existing = items.find(x => x.id === entry.id || (x.lang === 'en' && norm(x.phrase) === norm(entry.phrase)));
      if (existing) {
        if (entry.meaning && !existing.meaning) existing.meaning = entry.meaning;
        if (entry.pronunciation && !existing.pronunciation) existing.pronunciation = entry.pronunciation;
        if (entry.synonyms && !existing.synonyms) existing.synonyms = entry.synonyms;
        if (entry.idioms && !existing.idioms) existing.idioms = entry.idioms;
        if (entry.example && !(existing.example || '').includes(entry.example)) {
          existing.example = existing.example ? existing.example + '\n' + entry.example : entry.example;
        }
        if (entry.pos && !existing.pos) existing.pos = entry.pos;
        if (entry.topic && !existing.topic) existing.topic = entry.topic;
        if (entry.notes && !(existing.notes || '').includes(entry.notes)) {
          existing.notes = existing.notes ? existing.notes + '\n' + entry.notes : entry.notes;
        }
        report.duplicatesMerged++;
        return false;
      }
      items.push(entry);
      report.importedNew++;
      return true;
    }

    // 1. Vocab tab (92 rows)
    (B.vocab || []).forEach(v => {
      report.vocab++;
      const extraNotes = [
        v.wordFamily ? 'Word family: ' + v.wordFamily : '',
        v.frame ? 'Khung câu: ' + v.frame : '',
        v.mySentence ? 'Câu của tôi: ' + v.mySentence : '',
        v.usedFor ? 'Dùng cho: ' + v.usedFor : '',
        v.notes || ''
      ].filter(Boolean).join('\n');
      const isLearned = /thuộc/i.test(v.memory || '');
      upsertVocabItem({
        id: v.id,
        lang: 'en',
        kind: 'Từ / cụm từ',
        phrase: v.phrase,
        pos: v.pos || '',
        pronunciation: v.pronunciation || '',
        meaning: v.meaning || '',
        synonyms: v.synonyms || '',
        idioms: v.collocations || '',
        example: v.example || '',
        topic: v.topic || '',
        source: v.source || 'Google Sheets · Từ vựng',
        title: 'Google Sheets IELTS',
        notes: extraNotes,
        status: (v.meaning || isLearned) ? 'done' : 'pending',
        createdAt: nowIso,
        updatedAt: nowIso
      });
    });

    // 2. Expressions / Collocations / Structures tab (67 rows)
    (B.expressions || []).forEach(ex => {
      report.collocationsExpressions++;
      const isSentence = ex.phrase.split(/\s+/).length > 6 || /[.!?]$/.test(ex.phrase);
      upsertVocabItem({
        id: ex.id,
        lang: 'en',
        kind: isSentence ? 'Mẫu câu' : 'Từ / cụm từ',
        phrase: ex.phrase,
        meaning: ex.meaning || '',
        example: ex.example || '',
        source: ex.source || 'Google Sheets · Cụm & Cấu trúc',
        title: ex.category || 'Cụm & Cấu trúc',
        notes: [ex.category, ex.usedFor].filter(Boolean).join(' · '),
        status: ex.meaning ? 'done' : 'pending',
        createdAt: nowIso,
        updatedAt: nowIso
      });
    });

    // 3. Easily confused words (10 rows)
    (B.confusable || []).forEach(cf => {
      report.confusable++;
      upsertVocabItem({
        id: cf.id,
        lang: 'en',
        kind: 'Từ / cụm từ',
        phrase: cf.phrase,
        meaning: cf.meaning || '',
        example: cf.example || '',
        topic: cf.group || 'Dễ nhầm',
        source: cf.source || 'Google Sheets · Dễ nhầm',
        title: 'Từ dễ nhầm · ' + (cf.group || ''),
        notes: 'Nhóm dễ nhầm: ' + (cf.group || ''),
        status: cf.meaning ? 'done' : 'pending',
        createdAt: nowIso,
        updatedAt: nowIso
      });
    });

    // 4. Paraphrases (6 rows) -> IELTS Notebook (type: paraphrase, paraGroup: 'exam')
    (B.paraphrases || []).forEach(p => {
      report.paraphrases++;
      if (noteById.has(p.id)) { report.duplicatesMerged++; return; }
      notes.push({
        id: p.id,
        type: 'paraphrase',
        paraGroup: 'exam',
        title: `${p.original} ↔ ${p.inText}`,
        questionPhrase: p.original || '',
        passagePhrase: p.inText || '',
        baseWord: p.original || '',
        synonyms: p.alternatives || '',
        meaningVi: p.meaning || '',
        trapType: p.paraType || '🔁 Cụm ↔ cụm',
        nuance: '',
        mainIdea: `Trong đề: ${p.original}\nTrong bài: ${p.inText}\nCách nói khác: ${p.alternatives || '—'}`,
        explanation: `Nghĩa chung: ${p.meaning || '—'} (${p.paraType || 'Paraphrase'})`,
        example: [p.frame, p.mySentence ? 'Câu của mình: ' + p.mySentence : ''].filter(Boolean).join('\n'),
        skill: mapSkill(p.skill),
        topics: p.topic ? [p.topic] : ['Paraphrase'],
        tags: ['Paraphrase', 'ExamTrap', 'GoogleSheets'],
        source: p.source || 'Google Sheets · Paraphrase',
        favorite: false,
        learned: false,
        createdAt: nowIso,
        updatedAt: nowIso
      });
      report.importedNew++;
    });

    // 5. Ideas (7 rows) -> IELTS Notebook (type: ideas)
    (B.ideas || []).forEach(idRow => {
      report.ideas++;
      if (noteById.has(idRow.id)) { report.duplicatesMerged++; return; }
      notes.push({
        id: idRow.id,
        type: 'ideas',
        title: idRow.mainIdea,
        mainIdea: `${idRow.mainIdea} ${idRow.priority ? '(' + idRow.priority + ')' : ''}`,
        explanation: idRow.reason || '',
        example: idRow.example || '',
        vocab: idRow.collocations || '',
        notes: [idRow.group ? 'Nhóm ý: ' + idRow.group : '', idRow.linking ? 'Cấu trúc nối: ' + idRow.linking : ''].filter(Boolean).join('\n'),
        skill: mapSkill(idRow.usedFor),
        topics: idRow.topic ? [idRow.topic] : ['IELTS Ideas'],
        tags: ['Ideas', 'GoogleSheets'],
        source: idRow.source,
        favorite: false,
        learned: false,
        createdAt: nowIso,
        updatedAt: nowIso
      });
      report.importedNew++;
    });

    // 6. IELTS Tips & Question Types (25 rows) -> IELTS Notebook (type: tips)
    (B.tips || []).forEach(t => {
      report.tips++;
      if (noteById.has(t.id)) { report.duplicatesMerged++; return; }
      notes.push({
        id: t.id,
        type: 'tips',
        title: `${t.skill} · ${t.questionType}`,
        questionType: t.questionType,
        strategy: t.questionType + (t.timeHint ? ` (${t.timeHint})` : ''),
        steps: t.steps || '',
        example: t.keywords || '',
        teacherNotes: [t.traps ? '⚠️ Bẫy thường gặp: ' + t.traps : '', t.personalTip ? '💗 Mẹo cá nhân: ' + t.personalTip : ''].filter(Boolean).join('\n'),
        skill: mapSkill(t.skill),
        topics: ['IELTS Strategies'],
        tags: ['IELTSTips', 'GoogleSheets'],
        source: t.source,
        favorite: false,
        learned: false,
        createdAt: nowIso,
        updatedAt: nowIso
      });
      report.importedNew++;
    });

    persist();
    SWM.saveNotes(notes);
    SWM.saveImportLog(report);
    localStorage.setItem(MIGRATED_KEY, '1');
    return report;
  }

  // Run safe first-time migration automatically so user's 207 Google Sheets records are immediately available
  const initialReport = runGoogleSheetsMigration(false);

  // Add Import Report & Controls Panel inside Settings
  const settingsView = document.getElementById('settingsView');
  if (settingsView && !document.getElementById('swmImportPanel')) {
    const panel = document.createElement('div');
    panel.id = 'swmImportPanel';
    settingsView.insertBefore(panel, settingsView.querySelector('.notice:last-of-type'));
    renderImportPanel();
  }

  function renderImportPanel() {
    const el = document.getElementById('swmImportPanel');
    if (!el) return;
    const r = SWM.getImportLog() || initialReport;
    el.innerHTML = `
      <hr style="border:0;border-top:1px solid var(--swm-border);margin:18px 0">
      <h3>📥 Báo cáo Import Google Sheets (Database Migration)</h3>
      ${r ? `
        <div class="notice" style="margin-bottom:10px">
          <b>Nguồn:</b> Google Sheets (<code>${esc(r.spreadsheetId)}</code>) · Cập nhật lúc ${esc((r.importedAt || '').slice(0, 19).replace('T', ' '))}<br>
          <b>Tổng dòng đọc được:</b> ${r.totalRead} · <b>Đã import mới:</b> ${r.importedNew} · <b>Trùng lặp đã gộp:</b> ${r.duplicatesMerged}<br>
          📘 Từ vựng: <b>${r.vocab}</b> · 🧩 Cụm/Collocation/Cấu trúc: <b>${r.collocationsExpressions}</b> · 🍳 Dễ nhầm: <b>${r.confusable}</b> · 🔁 Paraphrase: <b>${r.paraphrases}</b> · 💡 Ý tưởng: <b>${r.ideas}</b> · 🎯 Dạng đề & Mẹo: <b>${r.tips}</b>
        </div>
      ` : '<p class="small">Chưa chạy import Google Sheets.</p>'}
      <div class="row">
        <button type="button" class="soft" id="swmRerunGsImport">↻ Chạy lại Import (an toàn, không trùng)</button>
        <button type="button" class="secondary" id="swmRestorePreImport">↺ Khôi phục bản sao lưu trước import</button>
      </div>
    `;
    document.getElementById('swmRerunGsImport').onclick = () => {
      const rep = runGoogleSheetsMigration(true);
      renderImportPanel();
      render();
      SWM.toast(`Hoàn tất import: ${rep.importedNew} mới, ${rep.duplicatesMerged} trùng đã gộp ♡`, 'ok');
    };
    document.getElementById('swmRestorePreImport').onclick = () => {
      const raw = localStorage.getItem(BACKUP_KEY);
      if (!raw) return SWM.toast('Không tìm thấy bản sao lưu trước import.', 'err');
      if (!confirm('Khôi phục danh sách từ vựng và ghi chú về thời điểm trước lần import gần nhất?')) return;
      try {
        const snap = JSON.parse(raw);
        if (Array.isArray(snap.items)) { items.length = 0; snap.items.forEach(x => items.push(x)); persist(); }
        if (Array.isArray(snap.notes)) SWM.saveNotes(snap.notes);
        render();
        SWM.toast('Đã khôi phục bản sao lưu trước import ♡', 'ok');
      } catch (e) { SWM.toast('Lỗi khôi phục: ' + e.message, 'err'); }
    };
  }

  window.SWMImporter = { runGoogleSheetsMigration, renderImportPanel };
})();
