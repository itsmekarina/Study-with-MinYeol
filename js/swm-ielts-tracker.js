/* ===== StudywithMinYeol: Full IELTS Practice Tracker & Question Bank ===== */
(() => {
  let trTab = 'dashboard'; // 'dashboard' | 'listening' | 'reading' | 'writing' | 'speaking' | 'bank'
  let bookFilter = '';

  const READING_QTYPES = [
    'True / False / Not Given',
    'Yes / No / Not Given',
    'Matching Headings',
    'Matching Information',
    'Multiple Choice',
    'Sentence Completion',
    'Summary Completion'
  ];

  const BOOKS = [
    'Cambridge IELTS 15', 'Cambridge IELTS 16', 'Cambridge IELTS 17',
    'Cambridge IELTS 18', 'Cambridge IELTS 19', 'Cambridge IELTS 20', 'Khác'
  ];

  // Official reference IELTS Academic Listening & Reading band conversion (out of 40)
  function calcBand(correct, skill) {
    const c = Number(correct) || 0;
    if (skill === 'Reading') {
      if (c >= 39) return 9.0; if (c >= 37) return 8.5; if (c >= 35) return 8.0;
      if (c >= 33) return 7.5; if (c >= 30) return 7.0; if (c >= 27) return 6.5;
      if (c >= 23) return 6.0; if (c >= 19) return 5.5; if (c >= 15) return 5.0;
      if (c >= 13) return 4.5; if (c >= 10) return 4.0; return 3.5;
    }
    // Listening
    if (c >= 39) return 9.0; if (c >= 37) return 8.5; if (c >= 35) return 8.0;
    if (c >= 32) return 7.5; if (c >= 30) return 7.0; if (c >= 26) return 6.5;
    if (c >= 23) return 6.0; if (c >= 18) return 5.5; if (c >= 16) return 5.0;
    if (c >= 13) return 4.5; if (c >= 10) return 4.0; return 3.5;
  }

  const trDlg = document.createElement('dialog');
  trDlg.id = 'swmTrDlg';
  document.body.appendChild(trDlg);

  function openLogTestModal(skill = 'Listening', preBook = 'Cambridge IELTS 18', preTestNum = 'Test 1', bankId = '') {
    if (skill === 'Listening' || skill === 'Reading') {
      trDlg.innerHTML = `
        <div class="d-head"><h3>＋ Ghi kết quả IELTS ${skill}</h3><button type="button" class="icon" id="trX">✕</button></div>
        <div class="grid2">
          <div class="field"><label>Bộ đề / Sách</label>
            <select id="tBook">${BOOKS.map(b => `<option value="${esc(b)}" ${b === preBook ? 'selected' : ''}>${esc(b)}</option>`).join('')}</select>
          </div>
          <div class="field"><label>Số đề (VD: Test 1)</label><input id="tNum" value="${esc(preTestNum)}"></div>
          <div class="field"><label>Ngày làm bài</label><input id="tDate" type="date" value="${SWM.todayKey()}"></div>
          <div class="field"><label>Tổng số câu</label><input id="tTotal" type="number" min="1" max="100" value="40"></div>
          <div class="field"><label>Số câu đã làm (Completed)</label><input id="tDone" type="number" min="0" max="100" value="40"></div>
          <div class="field"><label>Số câu đúng (Correct)</label><input id="tCorrect" type="number" min="0" max="100" value="28"></div>
          ${skill === 'Listening' ? `
            <div class="field"><label>Section 1 (/10)</label><input id="tS1" type="number" min="0" max="10" value="8"></div>
            <div class="field"><label>Section 2 (/10)</label><input id="tS2" type="number" min="0" max="10" value="7"></div>
            <div class="field"><label>Section 3 (/10)</label><input id="tS3" type="number" min="0" max="10" value="6"></div>
            <div class="field"><label>Section 4 (/10)</label><input id="tS4" type="number" min="0" max="10" value="7"></div>
          ` : `
            <div class="field"><label>Passage 1 (/13)</label><input id="tS1" type="number" min="0" max="14" value="10"></div>
            <div class="field"><label>Passage 2 (/13)</label><input id="tS2" type="number" min="0" max="14" value="9"></div>
            <div class="field"><label>Passage 3 (/14)</label><input id="tS3" type="number" min="0" max="14" value="9"></div>
            <div class="field"><label>Thời gian làm (phút)</label><input id="tMin" type="number" min="1" max="180" value="60"></div>
            <div class="field full"><label>Dạng câu hỏi bị sai nhiều (chọn nhiều)</label>
              <div class="chips">${READING_QTYPES.map(q => `<label class="chip" style="cursor:pointer"><input type="checkbox" class="t-qt" value="${esc(q)}" style="width:auto"> ${esc(q)}</label>`).join('')}</div>
            </div>
          `}
          <div class="field full"><label>Lỗi sai & Rút kinh nghiệm</label><textarea id="tMistakes" rows="2"></textarea></div>
          <div class="field full"><label>Từ vựng / Paraphrase / Mẹo rút ra</label><textarea id="tNotes" rows="2"></textarea></div>
        </div>
        <div class="formactions"><button type="button" class="secondary" id="trCancel">Hủy</button><button type="button" id="trSave">💾 Lưu kết quả</button></div>
      `;
      trDlg.showModal();
      document.getElementById('trX').onclick = document.getElementById('trCancel').onclick = () => trDlg.close();
      document.getElementById('trSave').onclick = () => {
        const total = Math.max(1, Number(document.getElementById('tTotal').value) || 40);
        const attempted = Math.min(total, Math.max(0, Number(document.getElementById('tDone').value) || 0));
        const correct = Math.min(attempted, Math.max(0, Number(document.getElementById('tCorrect').value) || 0));
        const incorrect = Math.max(0, attempted - correct);
        const unanswered = Math.max(0, total - attempted);
        const completionPct = Math.round((attempted / total) * 100);
        const accuracyPct = attempted ? Math.round((correct / attempted) * 100) : 0;
        const band = total === 40 && attempted === 40 ? calcBand(correct, skill) : null;
        const missedTypes = [...trDlg.querySelectorAll('.t-qt:checked')].map(c => c.value);

        const tests = SWM.getIeltsTests();
        tests.unshift({
          id: 'it-' + Date.now(),
          skill,
          book: document.getElementById('tBook').value,
          testNum: document.getElementById('tNum').value.trim() || 'Test 1',
          date: document.getElementById('tDate').value || SWM.todayKey(),
          totalQuestions: total,
          attempted, correct, incorrect, unanswered,
          completionPct, accuracyPct, band,
          parts: [
            Number(document.getElementById('tS1')?.value || 0),
            Number(document.getElementById('tS2')?.value || 0),
            Number(document.getElementById('tS3')?.value || 0),
            skill === 'Listening' ? Number(document.getElementById('tS4')?.value || 0) : null
          ].filter(x => x !== null),
          minutes: Number(document.getElementById('tMin')?.value || (skill === 'Listening' ? 35 : 60)),
          missedTypes,
          mistakes: document.getElementById('tMistakes').value.trim(),
          notes: document.getElementById('tNotes').value.trim(),
          createdAt: new Date().toISOString()
        });
        SWM.saveIeltsTests(tests);

        // Update Question Bank status if linked or matching book/testNum/skill
        const bank = SWM.getQuestionBank();
        const match = bank.find(b => b.id === bankId || (b.book === tests[0].book && b.testNum === tests[0].testNum && b.skill === skill));
        if (match) {
          match.status = completionPct === 100 ? 'completed' : (attempted > 0 ? 'in_progress' : 'not_started');
          SWM.saveQuestionBank(bank);
        }
        // Log study session automatically
        SWM.addSession({ date: tests[0].date, minutes: tests[0].minutes, lang: 'en', skill: skill.toLowerCase(), note: `${tests[0].book} ${tests[0].testNum} (${skill})` });
        trDlg.close();
        SWM.toast(`Đã lưu ${tests[0].book} ${tests[0].testNum} — Accuracy ${accuracyPct}% ♡`, 'ok');
        renderTracker();
      };
    } else if (skill === 'Writing') {
      trDlg.innerHTML = `
        <div class="d-head"><h3>✍️ Lưu bài IELTS Writing</h3><button type="button" class="icon" id="trX">✕</button></div>
        <div class="grid2">
          <div class="field"><label>Task</label><select id="wTask"><option>Task 1</option><option selected>Task 2</option></select></div>
          <div class="field"><label>Ngày viết</label><input id="wDate" type="date" value="${SWM.todayKey()}"></div>
          <div class="field"><label>Chủ đề (Topic)</label><input id="wTopic" placeholder="VD: Environment"></div>
          <div class="field"><label>Estimated Band</label><input id="wBand" type="number" step="0.5" min="1" max="9" value="6.5"></div>
          <div class="field full"><label>Đề bài (Question) *</label><textarea id="wQ" rows="2"></textarea></div>
          <div class="field full"><label>Bài viết ban đầu (My Essay) *</label><textarea id="wOrig" rows="4"></textarea></div>
          <div class="field full"><label>Bài đã chỉnh sửa (Revised Essay)</label><textarea id="wRev" rows="4"></textarea></div>
          <div class="field full"><label>Nhận xét giáo viên / Lỗi ngữ pháp & Cải thiện</label><textarea id="wFb" rows="2"></textarea></div>
        </div>
        <div class="formactions"><button type="button" class="secondary" id="trCancel">Hủy</button><button type="button" id="trSaveW">💾 Lưu bài Writing</button></div>
      `;
      trDlg.showModal();
      document.getElementById('trX').onclick = document.getElementById('trCancel').onclick = () => trDlg.close();
      document.getElementById('trSaveW').onclick = () => {
        const q = document.getElementById('wQ').value.trim();
        if (!q) return SWM.toast('Hãy nhập đề bài Writing.', 'err');
        const tests = SWM.getIeltsTests();
        tests.unshift({
          id: 'iw-' + Date.now(), skill: 'Writing',
          task: document.getElementById('wTask').value,
          date: document.getElementById('wDate').value || SWM.todayKey(),
          topic: document.getElementById('wTopic').value.trim(),
          band: Number(document.getElementById('wBand').value) || null,
          question: q,
          originalEssay: document.getElementById('wOrig').value.trim(),
          revisedEssay: document.getElementById('wRev').value.trim(),
          feedback: document.getElementById('wFb').value.trim(),
          createdAt: new Date().toISOString()
        });
        SWM.saveIeltsTests(tests);
        trDlg.close(); SWM.toast('Đã lưu bài Writing ♡', 'ok'); renderTracker();
      };
    } else {
      trDlg.innerHTML = `
        <div class="d-head"><h3>🗣️ Lưu bài IELTS Speaking</h3><button type="button" class="icon" id="trX">✕</button></div>
        <div class="grid2">
          <div class="field"><label>Part</label><select id="spPart"><option>Part 1</option><option selected>Part 2</option><option>Part 3</option></select></div>
          <div class="field"><label>Ngày luyện</label><input id="spDate" type="date" value="${SWM.todayKey()}"></div>
          <div class="field"><label>Chủ đề</label><input id="spTopic" placeholder="VD: Hometown, Travel..."></div>
          <div class="field"><label>Estimated Band</label><input id="spBand" type="number" step="0.5" min="1" max="9" value="6.5"></div>
          <div class="field full"><label>Câu hỏi (Question) *</label><textarea id="spQ" rows="2"></textarea></div>
          <div class="field full"><label>Câu trả lời của tôi</label><textarea id="spAns" rows="3"></textarea></div>
          <div class="field full"><label>Useful Expressions & Feedback (Fluency / Grammar / Pronunciation)</label><textarea id="spFb" rows="2"></textarea></div>
          <div class="field full"><label>Link ghi âm (nếu có)</label><input id="spRec" placeholder="https://..."></div>
        </div>
        <div class="formactions"><button type="button" class="secondary" id="trCancel">Hủy</button><button type="button" id="trSaveS">💾 Lưu bài Speaking</button></div>
      `;
      trDlg.showModal();
      document.getElementById('trX').onclick = document.getElementById('trCancel').onclick = () => trDlg.close();
      document.getElementById('trSaveS').onclick = () => {
        const q = document.getElementById('spQ').value.trim();
        if (!q) return SWM.toast('Hãy nhập câu hỏi Speaking.', 'err');
        const tests = SWM.getIeltsTests();
        tests.unshift({
          id: 'is-' + Date.now(), skill: 'Speaking',
          part: document.getElementById('spPart').value,
          date: document.getElementById('spDate').value || SWM.todayKey(),
          topic: document.getElementById('spTopic').value.trim(),
          band: Number(document.getElementById('spBand').value) || null,
          question: q,
          answer: document.getElementById('spAns').value.trim(),
          feedback: document.getElementById('spFb').value.trim(),
          recordingUrl: document.getElementById('spRec').value.trim(),
          createdAt: new Date().toISOString()
        });
        SWM.saveIeltsTests(tests);
        trDlg.close(); SWM.toast('Đã lưu bài Speaking ♡', 'ok'); renderTracker();
      };
    }
  }

  function renderTracker() {
    const el = document.getElementById('trackerView');
    if (!el) return;
    const all = SWM.getIeltsTests();
    const lr = all.filter(t => t.skill === 'Listening' || t.skill === 'Reading');
    const bank = SWM.getQuestionBank();

    const totalAttempted = lr.reduce((s, t) => s + (t.attempted || 0), 0);
    const totalPossible = lr.reduce((s, t) => s + (t.totalQuestions || 0), 0);
    const totalCorrect = lr.reduce((s, t) => s + (t.correct || 0), 0);
    const totalIncorrect = lr.reduce((s, t) => s + (t.incorrect || 0), 0);
    const totalUnanswered = lr.reduce((s, t) => s + (t.unanswered || 0), 0);
    const overallCompletion = totalPossible ? Math.round((totalAttempted / totalPossible) * 100) : 0;
    const overallAccuracy = totalAttempted ? Math.round((totalCorrect / totalAttempted) * 100) : 0;

    const bankL = bank.filter(b => b.skill === 'Listening');
    const bankR = bank.filter(b => b.skill === 'Reading');
    const bankLDone = bankL.filter(b => b.status === 'completed' || b.status === 'reviewed').length;
    const bankRDone = bankR.filter(b => b.status === 'completed' || b.status === 'reviewed').length;

    let body = '';
    if (trTab === 'dashboard') {
      // Book comparison table
      const bookRows = BOOKS.filter(b => b !== 'Khác').map(book => {
        const sub = lr.filter(t => t.book === book);
        const att = sub.reduce((a, x) => a + (x.attempted || 0), 0);
        const tot = sub.reduce((a, x) => a + (x.totalQuestions || 0), 0);
        const cor = sub.reduce((a, x) => a + (x.correct || 0), 0);
        return {
          book, count: sub.length,
          comp: tot ? Math.round((att / tot) * 100) : 0,
          acc: att ? Math.round((cor / att) * 100) : 0
        };
      });
      const accSeries = lr.slice(0, 12).reverse().map(t => ({ label: (t.book || '').slice(-2) + '-' + t.testNum.replace(/\D/g, ''), value: t.accuracyPct || 0 }));

      body = `
        <div class="swm-kpi-grid">
          <div class="swm-kpi tint-1"><div class="swm-kpi-label">📝 Tổng đề đã luyện</div><div class="swm-kpi-val">${all.length}</div><div class="swm-kpi-sub">L/R: ${lr.length} · W/S: ${all.length - lr.length}</div></div>
          <div class="swm-kpi tint-2"><div class="swm-kpi-label">✅ Completion Rate</div><div class="swm-kpi-val">${overallCompletion}%</div><div class="swm-kpi-sub">${totalAttempted}/${totalPossible} câu (Bỏ trống: ${totalUnanswered})</div></div>
          <div class="swm-kpi tint-3"><div class="swm-kpi-label">🎯 Accuracy Rate</div><div class="swm-kpi-val">${overallAccuracy}%</div><div class="swm-kpi-sub">Đúng: ${totalCorrect} · Sai: ${totalIncorrect}</div></div>
          <div class="swm-kpi tint-4"><div class="swm-kpi-label">📚 Ngân hàng đề</div><div class="swm-kpi-val">${bankLDone + bankRDone}/${bank.length}</div><div class="swm-kpi-sub">L: ${bankLDone}/${bankL.length} · R: ${bankRDone}/${bankR.length}</div></div>
        </div>

        <div class="swm-grid2">
          <div class="panel">
            <h3>📈 Accuracy theo từng đề (%)</h3>
            ${SWMCharts.lineChart(accSeries, { unit: '%', emptyText: 'Hãy ghi kết quả ít nhất 2 đề Listening/Reading để xem biểu đồ tiến bộ.' })}
          </div>
          <div class="panel">
            <h3>📊 So sánh theo bộ đề Cambridge</h3>
            <div class="table-wrap"><table>
              <thead><tr><th>Bộ đề</th><th>Đã làm</th><th>Completion</th><th>Accuracy</th></tr></thead>
              <tbody>${bookRows.map(r => `<tr><td><b>${esc(r.book)}</b></td><td>${r.count} đề</td><td>${r.comp}%</td><td><b>${r.acc}%</b></td></tr>`).join('')}</tbody>
            </table></div>
          </div>
        </div>
      `;
    } else if (trTab === 'listening' || trTab === 'reading') {
      const sk = trTab === 'listening' ? 'Listening' : 'Reading';
      const list = all.filter(t => t.skill === sk);
      // Weak question types for Reading
      const qtCounts = {};
      if (sk === 'Reading') list.forEach(t => (t.missedTypes || []).forEach(q => { qtCounts[q] = (qtCounts[q] || 0) + 1; }));
      const weakQt = Object.entries(qtCounts).sort((a, b) => b[1] - a[1]);

      body = `
        <div class="panel">
          <div class="panel-head">
            <h3>${sk === 'Listening' ? '🎧 Listening Tracker' : '📖 Reading Tracker'} (${list.length} đề)</h3>
            <button type="button" data-tr-new="${sk}">＋ Ghi kết quả ${sk}</button>
          </div>
          ${weakQt.length ? `<div class="notice" style="margin-bottom:10px"><b>⚠️ Dạng câu hỏi hay sai nhất:</b> ${weakQt.map(([q, c]) => `${esc(q)} (${c} lần)`).join(' · ')}</div>` : ''}
          ${list.length ? list.map(t => `
            <div class="item-card"><div class="body">
              <p><strong>${esc(t.book)} · ${esc(t.testNum)}</strong> <span class="pill">${esc(t.date)}</span> ${t.band ? `<span class="pill sentence">Band ~${t.band}</span>` : ''}</p>
              <p class="small">✅ Completion: <b>${t.attempted}/${t.totalQuestions} (${t.completionPct}%)</b> · 🎯 Accuracy: <b>${t.correct}/${t.attempted} (${t.accuracyPct}%)</b> · ❌ Sai: ${t.incorrect} · ⚪ Bỏ trống: ${t.unanswered}</p>
              ${t.parts && t.parts.length ? `<p class="small">Chi tiết phần: ${t.parts.map((v, i) => `${sk === 'Listening' ? 'Sec' : 'P'}${i + 1}: <b>${v}</b>`).join(' · ')}</p>` : ''}
              ${t.mistakes ? `<p class="small">⚠️ ${esc(t.mistakes)}</p>` : ''}
              ${t.notes ? `<p class="small">📝 ${esc(t.notes)}</p>` : ''}
              <div class="row" style="margin-top:6px"><button type="button" class="danger" data-tr-del="${esc(t.id)}">Xóa</button></div>
            </div></div>
          `).join('') : `<div class="empty">Chưa có đề ${sk} nào được ghi nhận. Bấm “＋ Ghi kết quả ${sk}” để bắt đầu theo dõi nhé ♡</div>`}
        </div>
      `;
    } else if (trTab === 'writing') {
      const list = all.filter(t => t.skill === 'Writing');
      body = `
        <div class="panel">
          <div class="panel-head">
            <h3>✍️ Writing Tracker (${list.length} bài)</h3>
            <button type="button" data-tr-new="Writing">＋ Lưu bài Writing</button>
          </div>
          ${list.length ? list.map(w => `
            <div class="item-card"><div class="body">
              <p><strong>${esc(w.task)} · ${esc(w.topic || 'IELTS Writing')}</strong> <span class="pill">${esc(w.date)}</span> ${w.band ? `<span class="pill sentence">Band ${w.band}</span>` : ''}</p>
              <p class="small"><b>Đề bài:</b> ${esc(w.question)}</p>
              <div class="swm-grid2" style="margin-top:8px">
                <div class="notice"><b>Bản ban đầu:</b><div class="pre small">${esc(w.originalEssay || '—')}</div></div>
                <div class="notice"><b>Bản đã sửa:</b><div class="pre small">${esc(w.revisedEssay || 'Chưa có bản sửa')}</div></div>
              </div>
              ${w.feedback ? `<p class="small" style="margin-top:6px">💬 <b>Nhận xét:</b> ${esc(w.feedback)}</p>` : ''}
              <div class="row" style="margin-top:6px"><button type="button" class="danger" data-tr-del="${esc(w.id)}">Xóa</button></div>
            </div></div>
          `).join('') : '<div class="empty">Lưu bài Writing Task 1 / Task 2 và so sánh bản gốc vs bản đã sửa tại đây ♡</div>'}
        </div>
      `;
    } else if (trTab === 'speaking') {
      const list = all.filter(t => t.skill === 'Speaking');
      body = `
        <div class="panel">
          <div class="panel-head">
            <h3>🗣️ Speaking Tracker (${list.length} bài)</h3>
            <button type="button" data-tr-new="Speaking">＋ Lưu bài Speaking</button>
          </div>
          ${list.length ? list.map(s => `
            <div class="item-card"><div class="body">
              <p><strong>${esc(s.part)} · ${esc(s.topic || 'Speaking')}</strong> <span class="pill">${esc(s.date)}</span> ${s.band ? `<span class="pill sentence">Band ${s.band}</span>` : ''}</p>
              <p class="small"><b>Câu hỏi:</b> ${esc(s.question)}</p>
              ${s.answer ? `<p class="small pre"><b>Trả lời:</b> ${esc(s.answer)}</p>` : ''}
              ${s.feedback ? `<p class="small">💬 ${esc(s.feedback)}</p>` : ''}
              ${s.recordingUrl ? `<p class="small"><a href="${esc(s.recordingUrl)}" target="_blank" rel="noopener noreferrer">🎙 Link ghi âm ↗</a></p>` : ''}
              <div class="row" style="margin-top:6px"><button type="button" class="danger" data-tr-del="${esc(s.id)}">Xóa</button></div>
            </div></div>
          `).join('') : '<div class="empty">Lưu câu hỏi & câu trả lời Speaking Part 1/2/3 tại đây ♡</div>'}
        </div>
      `;
    } else if (trTab === 'bank') {
      const filteredBank = bookFilter ? bank.filter(b => b.book === bookFilter) : bank;
      body = `
        <div class="panel">
          <div class="panel-head">
            <h3>🏦 Question Bank — Ngân hàng đề Cambridge (${bankLDone + bankRDone}/${bank.length} hoàn thành)</h3>
            <select id="qbBookFilter" style="width:auto">
              <option value="">Tất cả sách (Cam 15–20)</option>
              ${BOOKS.filter(b => b !== 'Khác').map(b => `<option value="${esc(b)}" ${bookFilter === b ? 'selected' : ''}>${esc(b)}</option>`).join('')}
            </select>
          </div>
          <div class="table-wrap"><table>
            <thead><tr><th>Sách</th><th>Đề</th><th>Kỹ năng</th><th>Trạng thái</th><th>Hành động</th></tr></thead>
            <tbody>${filteredBank.map(b => `<tr>
              <td><b>${esc(b.book)}</b></td>
              <td>${esc(b.testNum)}</td>
              <td>${b.skill === 'Listening' ? '🎧 Listening' : '📖 Reading'}</td>
              <td>
                <select data-qb-st="${esc(b.id)}" style="width:auto;padding:4px 8px;font-size:12px">
                  <option value="not_started" ${b.status === 'not_started' ? 'selected' : ''}>Not Started</option>
                  <option value="in_progress" ${b.status === 'in_progress' ? 'selected' : ''}>In Progress</option>
                  <option value="completed" ${b.status === 'completed' ? 'selected' : ''}>Completed</option>
                  <option value="reviewed" ${b.status === 'reviewed' ? 'selected' : ''}>Reviewed</option>
                </select>
              </td>
              <td><button type="button" class="soft" style="padding:5px 10px;font-size:12px" data-qb-log="${esc(b.id)}">＋ Ghi điểm</button></td>
            </tr>`).join('')}</tbody>
          </table></div>
        </div>
      `;
    }

    el.innerHTML = `
      <div class="panel">
        <div class="panel-head">
          <h3>🎯 IELTS Practice Tracker & Progress</h3>
          <div class="row">
            <button type="button" data-tr-new="Listening">＋ Listening</button>
            <button type="button" class="soft" data-tr-new="Reading">＋ Reading</button>
          </div>
        </div>
        <div class="seg">
          <button type="button" class="${trTab === 'dashboard' ? 'on' : ''}" data-tr-tab="dashboard">📊 Tổng quan</button>
          <button type="button" class="${trTab === 'listening' ? 'on' : ''}" data-tr-tab="listening">🎧 Listening</button>
          <button type="button" class="${trTab === 'reading' ? 'on' : ''}" data-tr-tab="reading">📖 Reading</button>
          <button type="button" class="${trTab === 'writing' ? 'on' : ''}" data-tr-tab="writing">✍️ Writing</button>
          <button type="button" class="${trTab === 'speaking' ? 'on' : ''}" data-tr-tab="speaking">🗣️ Speaking</button>
          <button type="button" class="${trTab === 'bank' ? 'on' : ''}" data-tr-tab="bank">🏦 Question Bank</button>
        </div>
      </div>
      ${body}
    `;
  }

  document.addEventListener('click', e => {
    const t = e.target.closest('[data-tr-tab]');
    if (t) { trTab = t.dataset.trTab; renderTracker(); return; }
    const nw = e.target.closest('[data-tr-new]');
    if (nw) { openLogTestModal(nw.dataset.trNew); return; }
    const dl = e.target.closest('[data-tr-del]');
    if (dl && confirm('Xóa kết quả bài luyện này?')) {
      SWM.saveIeltsTests(SWM.getIeltsTests().filter(x => x.id !== dl.dataset.trDel));
      renderTracker(); return;
    }
    const qbl = e.target.closest('[data-qb-log]');
    if (qbl) {
      const b = SWM.getQuestionBank().find(x => x.id === qbl.dataset.qbLog);
      if (b) openLogTestModal(b.skill, b.book, b.testNum, b.id);
    }
  });

  document.addEventListener('change', e => {
    if (e.target.id === 'qbBookFilter') { bookFilter = e.target.value; renderTracker(); }
    if (e.target.dataset && e.target.dataset.qbSt) {
      const bank = SWM.getQuestionBank();
      const b = bank.find(x => x.id === e.target.dataset.qbSt);
      if (b) { b.status = e.target.value; SWM.saveQuestionBank(bank); SWM.toast('Đã cập nhật trạng thái đề ♡', 'ok'); }
    }
  });

  SWM.registerView('tracker', renderTracker);
  window.SWMTracker = {
    openBank: () => { trTab = 'bank'; setView('tracker'); },
    openDashboard: () => { trTab = 'dashboard'; setView('tracker'); }
  };
})();
