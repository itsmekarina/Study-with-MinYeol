/* ===== StudywithMinYeol: Study Journal (8 Moods), Learning Statistics & Learning Balance ===== */
(() => {
  const MOODS = [
    { k: 'very_happy', emo: '🤩', label: 'Rất vui' },
    { k: 'happy',      emo: '😊', label: 'Vui vẻ' },
    { k: 'calm',       emo: '😌', label: 'Bình yên' },
    { k: 'motivated',  emo: '🔥', label: 'Động lực' },
    { k: 'tired',      emo: '😴', label: 'Mệt mỏi' },
    { k: 'stressed',   emo: '😰', label: 'Căng thẳng' },
    { k: 'sad',        emo: '😢', label: 'Buồn' },
    { k: 'confused',   emo: '🤔', label: 'Bối rối' }
  ];
  const MOOD_MAP = Object.fromEntries(MOODS.map(m => [m.k, m]));

  // ===== 1. STUDY JOURNAL =====
  let jDate = SWM.todayKey();
  let jMood = 'happy';
  let jSearch = '';
  let jEditId = '';

  function renderJournal() {
    const el = document.getElementById('journalView');
    if (!el) return;
    const all = SWM.getJournal().sort((a, b) => String(b.date).localeCompare(String(a.date)));
    const editing = jEditId ? all.find(x => x.id === jEditId) : null;
    if (editing) { jDate = editing.date; jMood = editing.mood || 'happy'; }

    const filtered = jSearch
      ? all.filter(x => [x.title, x.learned, x.achievements, x.difficulties, x.improve, x.notes, x.date].some(s => (s || '').toLowerCase().includes(jSearch.toLowerCase())))
      : all;

    el.innerHTML = `
      <div class="swm-dash-grid">
        <div class="panel" style="margin-bottom:0">
          <div class="panel-head">
            <h3>📔 ${editing ? 'Sửa nhật ký học tập' : 'Nhật ký học tập hôm nay'}</h3>
            ${editing ? '<button type="button" class="secondary" id="jCancelEdit">＋ Viết bài mới</button>' : ''}
          </div>
          <div class="grid2" style="margin-bottom:10px">
            <div class="field"><label>Ngày</label><input id="jDateIn" type="date" value="${esc(jDate)}"></div>
            <div class="field"><label>Tiêu đề ngắn</label><input id="jTitleIn" value="${esc(editing ? editing.title : '')}" placeholder="VD: Ngày học IELTS siêu năng suất ♡"></div>
          </div>
          <div class="field" style="margin-bottom:10px">
            <label>Tâm trạng hôm nay (8 trạng thái)</label>
            <div class="mood-grid">
              ${MOODS.map(m => `<button type="button" class="mood-btn ${jMood === m.k ? 'on' : ''}" data-jmood="${m.k}"><span class="emo">${m.emo}</span><span>${m.label}</span></button>`).join('')}
            </div>
          </div>
          <div class="field"><label>✨ Hôm nay mình đã học được gì?</label><textarea id="jLearned" placeholder="Ghi lại bài học, từ mới hay cấu trúc tâm đắc...">${esc(editing ? editing.learned : '')}</textarea></div>
          <div class="grid2" style="margin-top:8px">
            <div class="field"><label>🏆 Thành tựu nhỏ hôm nay</label><textarea id="jAch" placeholder="Hoàn thành 1 bài Reading, thuộc 15 từ...">${esc(editing ? editing.achievements : '')}</textarea></div>
            <div class="field"><label>🌧 Khó khăn gặp phải</label><textarea id="jDiff" placeholder="Nghe nhanh còn sót ý, hay quên thanh điệu...">${esc(editing ? editing.difficulties : '')}</textarea></div>
          </div>
          <div class="field" style="margin-top:8px"><label>🌱 Ngày mai muốn cải thiện gì?</label><input id="jImp" value="${esc(editing ? editing.improve : '')}" placeholder="Ôn lại từ khó trước khi ngủ..."></div>
          <div class="field" style="margin-top:8px"><label>📝 Ghi chú cá nhân</label><textarea id="jNotes">${esc(editing ? editing.notes : '')}</textarea></div>
          <div class="formactions"><button type="button" id="jSaveBtn">${editing ? 'Cập nhật nhật ký' : '💾 Lưu nhật ký hôm nay'}</button></div>
        </div>

        <div class="panel" style="margin-bottom:0">
          <div class="panel-head">
            <h3>🗓 Lịch sử nhật ký (${all.length})</h3>
          </div>
          <div class="toolbar"><input id="jSearchIn" type="search" value="${esc(jSearch)}" placeholder="🔍 Tìm trong nhật ký..."></div>
          ${filtered.length ? filtered.map(entry => {
            const m = MOOD_MAP[entry.mood] || MOODS[1];
            return `<div class="item-card"><div class="body">
              <p><span style="font-size:20px">${m.emo}</span> <strong>${esc(entry.title || 'Nhật ký ' + entry.date)}</strong> <span class="pill">${esc(entry.date)}</span> <span class="pill sentence">${esc(m.label)}</span></p>
              ${entry.learned ? `<p class="small"><b>✨ Đã học:</b> ${esc(entry.learned)}</p>` : ''}
              ${entry.achievements ? `<p class="small"><b>🏆 Thành tựu:</b> ${esc(entry.achievements)}</p>` : ''}
              ${entry.difficulties ? `<p class="small"><b>🌧 Khó khăn:</b> ${esc(entry.difficulties)}</p>` : ''}
              ${entry.improve ? `<p class="small"><b>🌱 Ngày mai:</b> ${esc(entry.improve)}</p>` : ''}
              ${entry.notes ? `<p class="small">📝 ${esc(entry.notes)}</p>` : ''}
              <div class="row" style="margin-top:6px">
                <button type="button" class="secondary" data-jedit="${esc(entry.id)}">✎ Sửa</button>
                <button type="button" class="danger" data-jdel="${esc(entry.id)}">Xóa</button>
              </div>
            </div></div>`;
          }).join('') : '<div class="empty">Chưa có trang nhật ký nào. Viết vài dòng tổng kết ngày học của bạn nhé ♡</div>'}
        </div>
      </div>
    `;
  }

  // ===== 2. LEARNING STATISTICS =====
  let statRange = '7d';

  function renderStatistics() {
    const el = document.getElementById('statisticsView');
    if (!el) return;
    const sessions = SWM.getSessions();
    const habitLogs = SWM.getHabitLogs();
    const activeHabits = Math.max(1, SWM.getHabits().filter(h => !h.archived).length);
    const words = items.filter(x => x.kind !== 'Mẫu câu');
    const reviews = events.filter(e => !e.deleted && e.type === 'review');
    const okRev = reviews.filter(e => e.result === 'ok' || e.result === 'part').length;
    const retention = reviews.length ? Math.round((okRev / reviews.length) * 100) : 0;
    const totalMin = sessions.reduce((s, x) => s + (Number(x.minutes) || 0), 0);
    const streak = SWM.calcStreak();

    // Build time-series buckets based on statRange
    const daysCount = statRange === '7d' ? 7 : statRange === '30d' ? 30 : 12;
    const studySeries = [];
    const habitSeries = [];
    const vocabSeries = [];

    if (statRange === '12m') {
      const now = new Date();
      for (let i = 11; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        const label = `T${d.getMonth() + 1}`;
        const mins = sessions.filter(s => (s.date || '').startsWith(ym)).reduce((a, b) => a + (Number(b.minutes) || 0), 0);
        studySeries.push({ label, value: mins });
        const hDays = Object.entries(habitLogs).filter(([k]) => k.startsWith(ym)).reduce((a, [, v]) => a + Object.keys(v || {}).length, 0);
        habitSeries.push({ label, value: hDays });
        const cumWords = words.filter(w => (w.createdAt || '').slice(0, 7) <= ym).length;
        vocabSeries.push({ label, value: cumWords });
      }
    } else {
      for (let i = daysCount - 1; i >= 0; i--) {
        const key = SWM.dateKeyOffset(-i);
        const label = daysCount === 7 ? key.slice(5) : (i % 5 === 0 ? key.slice(8) : '');
        const mins = sessions.filter(s => s.date === key).reduce((a, b) => a + (Number(b.minutes) || 0), 0);
        studySeries.push({ label: label || key.slice(8), value: mins });
        const done = Object.keys(habitLogs[key] || {}).length;
        habitSeries.push({ label: label || key.slice(8), value: Math.min(100, Math.round((done / activeHabits) * 100)) });
        const cumWords = words.filter(w => (w.createdAt || '').slice(0, 10) <= key).length;
        vocabSeries.push({ label: label || key.slice(8), value: cumWords });
      }
    }

    const p = SWM.getPrefs();
    const enCount = words.filter(x => x.lang === 'en').length;
    const zhCount = words.filter(x => x.lang === 'zh').length;
    const otherCount = words.length - enCount - zhCount;

    el.innerHTML = `
      <div class="panel">
        <div class="panel-head">
          <h3>📊 Thống kê & Phân tích học tập</h3>
          <div class="seg" style="max-width:340px">
            <button type="button" class="${statRange === '7d' ? 'on' : ''}" data-st-range="7d">7 ngày</button>
            <button type="button" class="${statRange === '30d' ? 'on' : ''}" data-st-range="30d">30 ngày</button>
            <button type="button" class="${statRange === '12m' ? 'on' : ''}" data-st-range="12m">12 tháng</button>
          </div>
        </div>
        <p class="small">Mọi số liệu được tính trực tiếp từ lịch sử học tập thực tế của bạn.</p>
      </div>

      <div class="swm-kpi-grid">
        <div class="swm-kpi tint-1"><div class="swm-kpi-label">⏱ Tổng thời gian học</div><div class="swm-kpi-val">${(totalMin / 60).toFixed(1)}h</div><div class="swm-kpi-sub">${totalMin} phút</div></div>
        <div class="swm-kpi tint-2"><div class="swm-kpi-label">📚 Kho từ vựng</div><div class="swm-kpi-val">${words.length}</div><div class="swm-kpi-sub">EN ${enCount} · ZH ${zhCount} · Khác ${otherCount}</div></div>
        <div class="swm-kpi tint-3"><div class="swm-kpi-label">🧠 Lượt ôn Flashcard</div><div class="swm-kpi-val">${reviews.length}</div><div class="swm-kpi-sub">Tỷ lệ nhớ: ${retention}%</div></div>
        <div class="swm-kpi tint-4"><div class="swm-kpi-label">🔥 Chuỗi ngày học</div><div class="swm-kpi-val">${streak} ngày</div><div class="swm-kpi-sub">IELTS ${p.ieltsCurrent}/${p.ieltsTarget} · HSK ${p.hskCurrent}/${p.hskTarget}</div></div>
      </div>

      <div class="swm-grid2">
        <div class="panel">
          <h3>⏱ Thời gian học (phút)</h3>
          ${SWMCharts.barChart(studySeries, { unit: ' phút', emptyText: 'Chưa có phiên học trong khoảng thời gian này. Hãy tích thói quen hoặc ghi nhận phút học ở Study Planner!' })}
        </div>
        <div class="panel">
          <h3>📈 Tăng trưởng từ vựng (tích lũy)</h3>
          ${SWMCharts.lineChart(vocabSeries, { unit: ' từ', emptyText: 'Lưu thêm từ vựng để xem biểu đồ tăng trưởng.' })}
        </div>
      </div>

      <div class="panel">
        <h3>✅ Hoàn thành thói quen (${statRange === '12m' ? 'lượt/tháng' : '%/ngày'})</h3>
        ${SWMCharts.barChart(habitSeries, { unit: statRange === '12m' ? ' lượt' : '%', emptyText: 'Chưa có dữ liệu hoàn thành thói quen.' })}
      </div>

      ${buildReadingAnalyticsHtml()}
    `;
  }

  function buildReadingAnalyticsHtml() {
    const attempts = (window.SWM_RD_Q && typeof SWM_RD_Q.getAllAttempts === 'function')
      ? SWM_RD_Q.getAllAttempts()
      : [];
    const totalAttempts = attempts.length;
    if (!totalAttempts) {
      return `
        <div class="panel" id="swmReadingAnalyticsSec">
          <div class="panel-head">
            <h3>📖 Phân tích IELTS Reading</h3>
            <button type="button" class="soft" onclick="if(typeof setView==='function')setView('reading')">Mở IELTS Reading →</button>
          </div>
          <div class="empty">Chưa có lần nộp bài IELTS Reading nào. Hoàn thành câu hỏi trong tab <b>📖 IELTS Reading → 📝 Câu hỏi</b> để xem điểm số, độ chính xác theo dạng câu hỏi và phân tích lỗi sai tại đây!</div>
        </div>
      `;
    }

    const passagesDone = new Set(attempts.map(a => a.passageId).filter(Boolean)).size;
    const scored = attempts.filter(a => a.percentage != null);
    const avgPct = scored.length ? Math.round(scored.reduce((s, a) => s + a.percentage, 0) / scored.length) : null;
    const maxPct = scored.length ? Math.max(...scored.map(a => a.percentage)) : null;
    const totalCorrect = attempts.reduce((s, a) => s + (Number(a.correct) || 0), 0);
    const totalIncorrect = attempts.reduce((s, a) => s + (Number(a.incorrect) || 0) + (Number(a.unanswered) || 0), 0);
    const totalTimeMin = Math.round(attempts.reduce((s, a) => s + (Number(a.timeSpentSec) || 0), 0) / 60);

    // Recent score trend (chronological order, last 12 scored attempts)
    const trendSeries = scored.slice(0, 12).reverse().map((a, idx) => ({
      label: `#${idx + 1} ${(a.submittedAt || '').slice(5, 10)}`,
      value: a.percentage
    }));

    // Question type aggregation + trend (compare first half vs second half of attempts)
    const qTypeMap = {};
    const chronological = attempts.slice().reverse();
    chronological.forEach((att, attIdx) => {
      const bd = att.questionTypeBreakdown || {};
      const isRecentHalf = attIdx >= Math.floor(chronological.length / 2);
      Object.keys(bd).forEach(tId => {
        const b = bd[tId];
        if (!qTypeMap[tId]) {
          qTypeMap[tId] = { type: tId, total: 0, gradable: 0, correct: 0, incorrect: 0, earlyC: 0, earlyG: 0, lateC: 0, lateG: 0 };
        }
        const m = qTypeMap[tId];
        m.total += Number(b.total) || 0;
        m.gradable += Number(b.gradable) || 0;
        m.correct += Number(b.correct) || 0;
        m.incorrect += (Number(b.incorrect) || 0) + (Number(b.unanswered) || 0);
        if (isRecentHalf) { m.lateC += Number(b.correct) || 0; m.lateG += Number(b.gradable) || 0; }
        else { m.earlyC += Number(b.correct) || 0; m.earlyG += Number(b.gradable) || 0; }
      });
    });
    const qTypeRows = Object.values(qTypeMap).sort((a, b) => b.total - a.total);
    const qTypeLabels = (window.SWM_RD_Q && SWM_RD_Q.QTYPE_MAP) || {};

    // Mistake category analysis
    const mkMap = {};
    let totalTaggedMistakes = 0;
    attempts.forEach(att => {
      (att.answersSnapshot || []).forEach(ans => {
        if (ans.mistakeCategory) {
          mkMap[ans.mistakeCategory] = (mkMap[ans.mistakeCategory] || 0) + 1;
          totalTaggedMistakes++;
        }
      });
    });
    const mkLabels = (window.SWM_RD_Q && SWM_RD_Q.MISTAKE_MAP) || {};
    const mkRows = Object.entries(mkMap)
      .map(([id, count]) => ({ id, count, label: (mkLabels[id] && mkLabels[id].label) || id }))
      .sort((a, b) => b.count - a.count);

    return `
      <div class="panel" id="swmReadingAnalyticsSec">
        <div class="panel-head">
          <h3>📖 Phân tích IELTS Reading</h3>
          <button type="button" class="soft" onclick="if(typeof setView==='function')setView('reading')">Mở IELTS Reading →</button>
        </div>

        <div class="swm-kpi-grid" style="margin-bottom:12px">
          <div class="swm-kpi"><div class="small">Số lần làm bài</div><div class="v">${totalAttempts}</div><div class="small">${passagesDone} bài đọc</div></div>
          <div class="swm-kpi"><div class="small">Điểm trung bình</div><div class="v">${avgPct != null ? avgPct + '%' : '—'}</div><div class="small">Cao nhất: ${maxPct != null ? maxPct + '%' : '—'}</div></div>
          <div class="swm-kpi"><div class="small">Tổng Đúng / Sai</div><div class="v">${totalCorrect} / ${totalIncorrect}</div><div class="small">${(totalCorrect + totalIncorrect) ? Math.round((totalCorrect / (totalCorrect + totalIncorrect)) * 100) + '% chính xác' : 'Chưa chấm'}</div></div>
          <div class="swm-kpi"><div class="small">Tổng thời gian đọc</div><div class="v">${totalTimeMin}p</div><div class="small">luyện Reading</div></div>
        </div>

        <div class="swm-grid2">
          <div class="panel" style="margin:0">
            <h4 style="margin:0 0 8px">📈 Xu hướng điểm số gần đây (%)</h4>
            ${SWMCharts.lineChart(trendSeries, { unit: '%', emptyText: 'Cần có câu hỏi có đáp án chuẩn để vẽ biểu đồ điểm.' })}
          </div>
          <div class="panel" style="margin:0">
            <h4 style="margin:0 0 8px">🔍 Phân tích nguyên nhân lỗi sai (${totalTaggedMistakes})</h4>
            ${mkRows.length ? `<div style="display:flex;flex-direction:column;gap:8px">${mkRows.map(r => {
              const pct = Math.round((r.count / totalTaggedMistakes) * 100);
              return `<div>
                <div class="row" style="justify-content:space-between;font-size:12.5px"><span>${esc(r.label)}</span><b>${r.count} (${pct}%)</b></div>
                <div class="swm-an-bar"><i style="width:${pct}%"></i></div>
              </div>`;
            }).join('')}</div>` : '<div class="small" style="opacity:.8">Chưa có lỗi sai nào được gắn thẻ nguyên nhân. Sau khi nộp bài Reading, hãy chọn nguyên nhân lỗi sai ở màn hình kết quả để theo dõi điểm yếu nhé!</div>'}
          </div>
        </div>

        <div style="margin-top:14px">
          <h4 style="margin:0 0 8px">🎯 Độ chính xác theo dạng câu hỏi (Question Type Analysis)</h4>
          ${qTypeRows.length ? `
            <div class="table-wrap">
              <table>
                <thead><tr><th>Dạng câu hỏi</th><th>Đã làm</th><th>Đúng</th><th>Sai / Trống</th><th>Độ chính xác</th><th>Xu hướng</th></tr></thead>
                <tbody>
                  ${qTypeRows.map(r => {
                    const acc = r.gradable ? Math.round((r.correct / r.gradable) * 100) : null;
                    let trend = '→';
                    if (r.earlyG > 0 && r.lateG > 0) {
                      const d = (r.lateC / r.lateG) - (r.earlyC / r.earlyG);
                      if (d >= 0.08) trend = '<span style="color:#15803D;font-weight:700">↑ Cải thiện</span>';
                      else if (d <= -0.08) trend = '<span style="color:#B91C1C;font-weight:700">↓ Giảm</span>';
                      else trend = '<span style="opacity:.7">→ Ổn định</span>';
                    }
                    return `<tr>
                      <td><b>${esc((qTypeLabels[r.type] && qTypeLabels[r.type].label) || r.type)}</b></td>
                      <td>${r.total}</td>
                      <td style="color:#15803D;font-weight:700">${r.correct}</td>
                      <td style="color:#B91C1C">${r.incorrect}</td>
                      <td>${acc != null ? `<div class="row" style="gap:6px;align-items:center"><div class="swm-an-bar" style="width:70px"><i style="width:${acc}%"></i></div><b>${acc}%</b></div>` : '<span class="small">Chưa chấm</span>'}</td>
                      <td>${trend}</td>
                    </tr>`;
                  }).join('')}
                </tbody>
              </table>
            </div>
          ` : '<div class="small">Chưa có dữ liệu dạng câu hỏi.</div>'}
        </div>
      </div>
    `;
  }

  // ===== 3. LEARNING BALANCE (WHEEL OF LIFE RADAR) =====
  const BALANCE_AXES = [
    { key: 'en_listen', label: 'EN Listening' },
    { key: 'en_read',   label: 'EN Reading' },
    { key: 'en_write',  label: 'EN Writing' },
    { key: 'en_speak',  label: 'EN Speaking' },
    { key: 'zh_listen', label: 'ZH Listening' },
    { key: 'zh_read',   label: 'ZH Reading' },
    { key: 'zh_write',  label: 'ZH Writing' },
    { key: 'zh_speak',  label: 'ZH Speaking' }
  ];

  let balMonth = SWM.todayKey().slice(0, 7); // YYYY-MM
  let balCompare = '';

  function renderBalance() {
    const el = document.getElementById('balanceView');
    if (!el) return;
    const store = SWM.getBalance();
    const cur = store[balMonth] || {};
    const cmp = balCompare && store[balCompare] ? store[balCompare] : null;
    const savedMonths = Object.keys(store).sort().reverse();

    const curVals = BALANCE_AXES.map(a => Number(cur[a.key]) || 5);
    const cmpVals = cmp ? BALANCE_AXES.map(a => Number(cmp[a.key]) || 0) : null;
    const avg = (curVals.reduce((a, b) => a + b, 0) / curVals.length).toFixed(1);

    el.innerHTML = `
      <div class="panel">
        <div class="panel-head">
          <h3>🎡 Learning Balance — Wheel of Life</h3>
          <div class="row">
            <input type="month" id="balMonthIn" value="${esc(balMonth)}" style="width:auto">
            <select id="balCmpSel" style="width:auto">
              <option value="">Không so sánh</option>
              ${savedMonths.filter(m => m !== balMonth).map(m => `<option value="${esc(m)}" ${balCompare === m ? 'selected' : ''}>So sánh với ${esc(m)}</option>`).join('')}
            </select>
          </div>
        </div>
        <p class="small">Chấm điểm 8 kỹ năng Anh – Trung (1 đến 10) mỗi tháng để giữ sự cân bằng học tập.</p>
      </div>

      <div class="swm-dash-grid">
        <div class="panel" style="margin-bottom:0;text-align:center">
          <h3>Biểu đồ Radar · ${esc(balMonth)}</h3>
          <div class="small" style="margin-bottom:8px">Điểm trung bình: <b>${avg}/10</b> ${cmp ? `· <span style="color:#8A5BB0">Nét đứt: ${esc(balCompare)}</span>` : ''}</div>
          ${SWMCharts.radarChart(BALANCE_AXES, curVals, cmpVals, { size: 330, maxVal: 10 })}
        </div>

        <div class="panel" style="margin-bottom:0">
          <h3>✎ Đánh giá tháng ${esc(balMonth)}</h3>
          ${BALANCE_AXES.map((a, idx) => `
            <div style="margin:8px 0">
              <div class="row" style="justify-content:space-between;font-size:13px">
                <label for="bal_${a.key}"><b>${a.label}</b></label>
                <span class="pill" id="balv_${a.key}">${curVals[idx]}/10</span>
              </div>
              <input type="range" id="bal_${a.key}" min="1" max="10" value="${curVals[idx]}" data-bal-axis="${a.key}" style="padding:4px 0;border:0;background:transparent">
            </div>
          `).join('')}
          <div class="field" style="margin-top:10px">
            <label>Nhận xét tháng này</label>
            <textarea id="balNote" placeholder="Kỹ năng nào tiến bộ nhất, tháng tới cần tập trung vào đâu?">${esc(cur.note || '')}</textarea>
          </div>
          <div class="formactions"><button type="button" id="balSave">💾 Lưu đánh giá tháng ${esc(balMonth)}</button></div>
        </div>
      </div>
    `;
  }

  // Event Listeners
  document.addEventListener('click', e => {
    const jm = e.target.closest('[data-jmood]');
    if (jm) {
      jMood = jm.dataset.jmood;
      document.querySelectorAll('[data-jmood]').forEach(b => b.classList.toggle('on', b.dataset.jmood === jMood));
      return;
    }
    if (e.target.id === 'jCancelEdit') { jEditId = ''; jDate = SWM.todayKey(); renderJournal(); return; }
    if (e.target.id === 'jSaveBtn') {
      const date = document.getElementById('jDateIn').value || SWM.todayKey();
      const title = document.getElementById('jTitleIn').value.trim();
      const learned = document.getElementById('jLearned').value.trim();
      const achievements = document.getElementById('jAch').value.trim();
      const difficulties = document.getElementById('jDiff').value.trim();
      const improve = document.getElementById('jImp').value.trim();
      const notes = document.getElementById('jNotes').value.trim();
      if (!title && !learned && !notes && !achievements) return SWM.toast('Hãy viết ít nhất một nội dung nhật ký nhé.', 'err');
      const list = SWM.getJournal();
      const entry = { id: jEditId || ('jn-' + Date.now()), date, mood: jMood, title, learned, achievements, difficulties, improve, notes, updatedAt: new Date().toISOString() };
      if (jEditId) {
        const i = list.findIndex(x => x.id === jEditId);
        if (i >= 0) list[i] = entry;
      } else list.unshift(entry);
      SWM.saveJournal(list);
      jEditId = '';
      SWM.toast('Đã lưu nhật ký học tập ♡', 'ok');
      render();
      return;
    }
    const je = e.target.closest('[data-jedit]');
    if (je) { jEditId = je.dataset.jedit; renderJournal(); scrollTo(0, 0); return; }
    const jd = e.target.closest('[data-jdel]');
    if (jd) {
      if (!confirm('Xóa trang nhật ký này?')) return;
      SWM.saveJournal(SWM.getJournal().filter(x => x.id !== jd.dataset.jdel));
      if (jEditId === jd.dataset.jdel) jEditId = '';
      render();
      return;
    }
    const sr = e.target.closest('[data-st-range]');
    if (sr) { statRange = sr.dataset.stRange; renderStatistics(); return; }
    if (e.target.id === 'balSave') {
      const store = SWM.getBalance();
      const rec = { note: document.getElementById('balNote').value.trim(), updatedAt: new Date().toISOString() };
      BALANCE_AXES.forEach(a => { rec[a.key] = Number(document.getElementById('bal_' + a.key).value) || 5; });
      store[balMonth] = rec;
      SWM.saveBalance(store);
      SWM.toast(`Đã lưu Learning Balance tháng ${balMonth} ♡`, 'ok');
      renderBalance();
      return;
    }
  });

  document.addEventListener('input', e => {
    if (e.target.id === 'jSearchIn') { jSearch = e.target.value; renderJournal(); const inp = document.getElementById('jSearchIn'); if (inp) { inp.focus(); inp.setSelectionRange(jSearch.length, jSearch.length); } }
    if (e.target.dataset && e.target.dataset.balAxis) {
      const v = document.getElementById('balv_' + e.target.dataset.balAxis);
      if (v) v.textContent = e.target.value + '/10';
    }
  });

  document.addEventListener('change', e => {
    if (e.target.id === 'balMonthIn') { balMonth = e.target.value || SWM.todayKey().slice(0, 7); renderBalance(); }
    if (e.target.id === 'balCmpSel') { balCompare = e.target.value; renderBalance(); }
  });

  SWM.registerView('journal', renderJournal);
  SWM.registerView('statistics', renderStatistics);
  SWM.registerView('balance', renderBalance);
})();
