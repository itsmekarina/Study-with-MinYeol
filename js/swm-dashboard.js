/* ===== StudywithMinYeol Overview Dashboard, Monthly Calendar & Study Planner ===== */
(() => {
  let calYear = new Date().getFullYear();
  let calMonth = new Date().getMonth(); // 0..11
  let selectedDate = SWM.todayKey();
  let plannerTab = 'daily';
  let plannerLangFilter = '';

  const DOW = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

  function greeting() {
    const h = new Date().getHours();
    if (h < 12) return 'Chào buổi sáng';
    if (h < 18) return 'Chào buổi chiều';
    return 'Chào buổi tối';
  }

  function formatDateVN(dateStr) {
    const d = new Date(dateStr + 'T00:00:00');
    if (isNaN(d)) return dateStr;
    return d.toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' });
  }

  function buildCalendarHtml(year, month, activeDates, selDate) {
    const first = new Date(year, month, 1);
    const startOffset = (first.getDay() + 6) % 7; // Mon = 0
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const prevDays = new Date(year, month, 0).getDate();
    const today = SWM.todayKey();
    const cells = [];

    for (let i = startOffset - 1; i >= 0; i--) {
      cells.push(`<button type="button" class="cal-day muted" disabled>${prevDays - i}</button>`);
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const ds = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const isToday = ds === today;
      const isSel = ds === selDate;
      const hasAct = activeDates.has(ds);
      cells.push(`
        <button type="button" class="cal-day ${isToday ? 'today' : ''} ${isSel ? 'selected' : ''} ${hasAct ? 'has-act' : ''}" data-cal-day="${ds}">
          <span>${d}</span>
          <span class="cal-dots">${hasAct ? '<i></i>' : ''}</span>
        </button>
      `);
    }
    return `
      <div class="cal-head">
        <button type="button" data-cal-nav="-1" aria-label="Tháng trước">‹</button>
        <strong>Tháng ${month + 1} · ${year}</strong>
        <button type="button" data-cal-nav="1" aria-label="Tháng sau">›</button>
      </div>
      <div class="cal-grid">
        ${DOW.map(w => `<div class="cal-dow">${w}</div>`).join('')}
        ${cells.join('')}
      </div>
    `;
  }

  function habitStatsForDate(dateStr) {
    const habits = SWM.getHabits().filter(h => !h.archived);
    const logs = SWM.getHabitLogs()[dateStr] || {};
    const done = habits.filter(h => logs[h.id]).length;
    const pct = habits.length ? Math.round((done / habits.length) * 100) : 0;
    return { habits, logs, done, total: habits.length, pct };
  }

  function habitStreak(habitId) {
    const logs = SWM.getHabitLogs();
    let streak = 0;
    const d = new Date();
    if (!(logs[SWM.todayKey(d)] && logs[SWM.todayKey(d)][habitId])) {
      d.setDate(d.getDate() - 1);
    }
    while (logs[SWM.todayKey(d)] && logs[SWM.todayKey(d)][habitId]) {
      streak++;
      d.setDate(d.getDate() - 1);
    }
    return streak;
  }

  function renderHabitRow(h, isDone, dateStr, showEdit = false) {
    const st = habitStreak(h.id);
    const langTag = h.lang === 'en' ? '🇬🇧 EN' : h.lang === 'zh' ? '🇨🇳 ZH' : h.lang ? `🌐 ${h.lang.toUpperCase()}` : '';
    return `
      <div class="habit-row ${isDone ? 'done' : ''}">
        <div class="habit-ico">${esc(h.icon || '✨')}</div>
        <div class="habit-info">
          <div class="habit-title">${esc(h.title)}</div>
          <div class="habit-meta">
            ${langTag ? `<span class="pill">${langTag}</span>` : ''}
            ${h.targetMin ? `<span>⏱ ${h.targetMin} phút</span>` : ''}
            ${st > 0 ? `<span>🔥 ${st} ngày</span>` : ''}
          </div>
        </div>
        ${showEdit ? `<button type="button" class="icon" data-hb-edit="${esc(h.id)}" title="Sửa">✎</button>` : ''}
        <button type="button" class="habit-check ${isDone ? 'on' : ''}" data-hb-toggle="${esc(h.id)}" data-hb-date="${esc(dateStr)}" aria-label="Đánh dấu hoàn thành">✓</button>
      </div>
    `;
  }

  // ===== OVERVIEW DASHBOARD ENHANCEMENT =====
  function renderOverview() {
    const home = document.getElementById('homeView');
    if (!home) return;
    // Remove old brutalist hero if present
    const oldHero = document.getElementById('welcomeHero');
    if (oldHero) oldHero.remove();

    let dash = document.getElementById('swmDashRoot');
    if (!dash) {
      dash = document.createElement('div');
      dash.id = 'swmDashRoot';
      home.insertBefore(dash, home.firstChild);
    }

    const prefs = SWM.getPrefs();
    const today = SWM.todayKey();
    const { habits, logs, done, total, pct } = habitStatsForDate(selectedDate);
    const sessions = SWM.getSessions();
    const totalMin = sessions.reduce((s, x) => s + (Number(x.minutes) || 0), 0);
    const totalHours = (totalMin / 60).toFixed(1);
    const streak = SWM.calcStreak();

    const vocabWords = typeof items !== 'undefined' ? items.filter(x => x.kind !== 'Mẫu câu') : [];
    const enWords = vocabWords.filter(x => x.lang === 'en').length;
    const zhWords = vocabWords.filter(x => x.lang === 'zh').length;
    const dueCount = typeof dueList === 'function' ? dueList().length : 0;

    // Weekly & monthly habit completion averages
    const allLogs = SWM.getHabitLogs();
    const activeHabits = habits.length || 1;
    let wkDone = 0, moDone = 0;
    for (let i = 0; i < 7; i++) {
      const k = SWM.dateKeyOffset(-i);
      wkDone += Object.keys(allLogs[k] || {}).length;
    }
    for (let i = 0; i < 30; i++) {
      const k = SWM.dateKeyOffset(-i);
      moDone += Object.keys(allLogs[k] || {}).length;
    }
    const wkPct = Math.min(100, Math.round((wkDone / (7 * activeHabits)) * 100));
    const moPct = Math.min(100, Math.round((moDone / (30 * activeHabits)) * 100));

    const ieltsLessons = window.LSX ? LSX.live('lessons').length : 0;
    const zhData = SWM.getChinese();
    const zhGramCount = (zhData.grammar || []).length;
    const activeDates = SWM.activeDatesSet();

    // Weekly study plan strip (Mon..Sun) + Upcoming goals & active study activities (integrated from Planner)
    const nowDt = new Date();
    const monOff = (nowDt.getDay() + 6) % 7;
    const weekStrip = DOW.map((lbl, idx) => {
      const d = new Date(nowDt);
      d.setDate(nowDt.getDate() - monOff + idx);
      const k = SWM.todayKey(d);
      const cnt = Object.keys(allLogs[k] || {}).length;
      const isT = k === today;
      return `<button type="button" class="cal-day ${isT ? 'today' : ''} ${cnt > 0 ? 'has-act' : ''}" data-cal-day="${k}" style="min-height:40px;padding:3px 2px">
        <span style="font-size:10px;opacity:.75">${lbl}</span>
        <span style="font-size:12px">${cnt > 0 ? '✓' : d.getDate()}</span>
      </button>`;
    }).join('');
    const upcomingGoals = SWM.getGoals().filter(g => !g.done).slice(0, 3);
    const activeDicts = SWM.getDictations().filter(d => d.status !== 'completed').slice(0, 2);
    const recentWords = vocabWords.slice(0, 4);
    const ieltsTests = SWM.getIeltsTests();
    const cL = ieltsTests.filter(t => t.skill === 'Listening').length;
    const cR = ieltsTests.filter(t => t.skill === 'Reading').length;
    const cW = ieltsTests.filter(t => t.skill === 'Writing').length;
    const cS = ieltsTests.filter(t => t.skill === 'Speaking').length;
    const ieltsPct = Math.min(100, Math.round((prefs.ieltsCurrent / Math.max(1, prefs.ieltsTarget)) * 100));
    const hskPct = Math.min(100, Math.round((prefs.hskCurrent / Math.max(1, prefs.hskTarget)) * 100));
    const isNarrow = window.innerWidth <= 768;

    dash.innerHTML = `
      <div class="swm-hero swm-hero-compact">
        <div class="swm-hero-main">
          <span class="swm-hero-kicker">🌸 ${esc(formatDateVN(today))}</span>
          <h2>${greeting()}, ${esc(prefs.displayName)} ♡</h2>
        </div>
        <div class="swm-hero-actions">
          <button type="button" data-swm-nav="1" data-view="tracker">🎯 IELTS</button>
          <button type="button" class="soft" data-swm-nav="1" data-view="review">🧠 Flashcard${dueCount ? ` (${dueCount})` : ''}</button>
          <button type="button" class="soft" data-swm-nav="1" data-view="dictation">🎧 Dictation</button>
          <button type="button" class="secondary" data-swm-nav="1" data-view="planner">📅 Planner</button>
        </div>
      </div>

      <div class="swm-kpi-grid swm-kpi-compact">
        <div class="swm-kpi tint-1">
          <div class="swm-kpi-label">✅ Hôm nay</div>
          <div class="swm-kpi-val">${pct}%</div>
          <div class="swm-kpi-sub">${done}/${total} thói quen</div>
        </div>
        <div class="swm-kpi tint-2">
          <div class="swm-kpi-label">🔥 Chuỗi</div>
          <div class="swm-kpi-val">${streak} ngày</div>
          <div class="swm-kpi-sub">Tuần ${wkPct}% · Tháng ${moPct}%</div>
        </div>
        <div class="swm-kpi tint-3">
          <div class="swm-kpi-label">📚 Từ vựng</div>
          <div class="swm-kpi-val">${vocabWords.length}</div>
          <div class="swm-kpi-sub">🇬🇧 ${enWords} · 🇨🇳 ${zhWords}</div>
        </div>
        <div class="swm-kpi tint-4">
          <div class="swm-kpi-label">⏱ Giờ học</div>
          <div class="swm-kpi-val">${totalHours}h</div>
          <div class="swm-kpi-sub">${totalMin} phút · ${dueCount} thẻ đến hạn</div>
        </div>
      </div>

      <div class="swm-dash-grid swm-dash-compact">
        <div class="swm-dash-col">
          <div class="panel swm-panel-compact">
            <div class="panel-head">
              <h3>🌸 Nhiệm vụ hôm nay <span class="pill">${done}/${total}</span></h3>
              <div class="row" style="gap:5px">
                ${selectedDate !== today ? `<button type="button" class="secondary swm-xs-btn" data-cal-day="${today}">Hôm nay</button>` : ''}
                <button type="button" class="soft swm-xs-btn" data-hb-new="1">＋ Thêm</button>
              </div>
            </div>
            <div class="swm-prog" style="margin-bottom:8px"><i style="width:${pct}%"></i></div>
            <div class="swm-habit-compact-list">
              ${habits.length ? habits.map(h => renderHabitRow(h, !!logs[h.id], selectedDate, false)).join('') : '<div class="empty">Chưa có thói quen nào. Bấm “＋ Thêm” để bắt đầu nhé ♡</div>'}
            </div>
          </div>

          <div class="panel swm-panel-compact">
            <div class="panel-head">
              <h3>🎯 Mục tiêu & Hoạt động</h3>
              <button type="button" class="soft swm-xs-btn" data-goal-new="1">＋ Mục tiêu</button>
            </div>
            ${upcomingGoals.length ? upcomingGoals.map(g => {
              const gp = g.target ? Math.min(100, Math.round(((Number(g.current) || 0) / Number(g.target)) * 100)) : 0;
              const dl = g.deadline ? Math.ceil((new Date(g.deadline) - new Date()) / 86400000) : null;
              return `<div class="swm-goal-mini">
                <div class="row" style="justify-content:space-between;font-size:12.5px"><b>${esc(g.title)}</b><span class="small">${dl != null ? (dl >= 0 ? 'còn ' + dl + ' ngày' : 'quá hạn') : gp + '%'}</span></div>
                <div class="swm-prog" style="margin-top:3px"><i style="width:${gp}%"></i></div>
              </div>`;
            }).join('') : '<p class="small" style="margin:2px 0">Chưa có mục tiêu sắp tới.</p>'}
            ${activeDicts.length ? `<div class="swm-dict-mini"><b class="small">🎧 Dictation:</b>${activeDicts.map(d => `<div class="row" style="justify-content:space-between;margin-top:3px"><span class="small">${esc(d.title)}</span><button type="button" class="soft swm-xs-btn" onclick="SWMDictation&&SWMDictation.openLesson('${esc(d.id)}')">Học tiếp →</button></div>`).join('')}</div>` : ''}
          </div>
        </div>

        <div class="swm-dash-col">
          <div class="panel swm-panel-compact">
            <div class="panel-head">
              <h3>🎯 IELTS & HSK</h3>
              <button type="button" class="soft swm-xs-btn" data-swm-nav="1" data-view="tracker">Chi tiết →</button>
            </div>
            <div class="swm-skill-strip">
              <span class="chip">🎧 L: <b>${cL}</b></span>
              <span class="chip">📖 R: <b>${cR}</b></span>
              <span class="chip">✍️ W: <b>${cW}</b></span>
              <span class="chip">🗣️ S: <b>${cS}</b></span>
            </div>
            <div class="swm-lang-bars">
              <div class="swm-lang-bar-item">
                <div class="row" style="justify-content:space-between;font-size:12px;margin-bottom:3px">
                  <span><b>🇬🇧 IELTS</b> ${prefs.ieltsCurrent} → ${prefs.ieltsTarget}</span>
                  <span class="small">${enWords} từ · ${ieltsLessons} bài</span>
                </div>
                <div class="swm-prog"><i style="width:${ieltsPct}%"></i></div>
              </div>
              <div class="swm-lang-bar-item">
                <div class="row" style="justify-content:space-between;font-size:12px;margin-bottom:3px">
                  <span><b>🇨🇳 HSK</b> ${prefs.hskCurrent} → ${prefs.hskTarget}</span>
                  <span class="small">${zhWords} từ · ${zhGramCount} NP</span>
                </div>
                <div class="swm-prog"><i style="width:${hskPct}%"></i></div>
              </div>
            </div>
          </div>

          <div class="panel swm-panel-compact">
            <div class="panel-head">
              <h3>📅 Kế hoạch tuần</h3>
              <span class="small">Tuần <b>${wkPct}%</b> · 30 ngày <b>${moPct}%</b></span>
            </div>
            <div class="cal-grid swm-week-strip">${weekStrip}</div>
            <details class="swm-cal-fold" ${isNarrow ? '' : 'open'}>
              <summary class="small"><span>🗓️ Lịch tháng ${calMonth + 1}/${calYear}</span><button type="button" class="secondary swm-xs-btn" data-swm-nav="1" data-view="planner" onclick="event.stopPropagation()">Planner →</button></summary>
              <div style="margin-top:8px">${buildCalendarHtml(calYear, calMonth, activeDates, selectedDate)}</div>
            </details>
          </div>

          ${recentWords.length ? `
          <div class="panel swm-panel-compact">
            <div class="panel-head">
              <h3>✨ Từ vựng mới lưu</h3>
              <button type="button" class="soft swm-xs-btn" data-swm-nav="1" data-view="library">Xem tất cả →</button>
            </div>
            <div class="swm-recent-vocab">
              ${recentWords.map(w => `
                <div class="swm-recent-row">
                  <button type="button" class="icon swm-vocab-spk" data-speak="${esc(w.id)}" aria-label="Phát âm ${esc(w.phrase)}" title="Nghe phát âm">🔊</button>
                  <div class="swm-recent-txt" data-open="${esc(w.id)}">
                    <strong>${esc(w.phrase)}</strong>
                    ${w.meaning ? `<span class="small"> — ${esc(w.meaning)}</span>` : ''}
                  </div>
                </div>
              `).join('')}
            </div>
          </div>` : ''}
        </div>
      </div>
    `;
  }

  // ===== STUDY PLANNER VIEW =====
  function renderPlanner() {
    const el = document.getElementById('plannerView');
    if (!el) return;
    const habits = SWM.getHabits().filter(h => !h.archived);
    const filtered = plannerLangFilter ? habits.filter(h => h.lang === plannerLangFilter) : habits;
    const allLogs = SWM.getHabitLogs();
    const today = SWM.todayKey();
    const dayLogs = allLogs[selectedDate] || {};
    const doneCount = filtered.filter(h => dayLogs[h.id]).length;
    const pct = filtered.length ? Math.round((doneCount / filtered.length) * 100) : 0;

    let bodyHtml = '';

    if (plannerTab === 'daily') {
      const sessionsToday = SWM.getSessions().filter(s => s.date === selectedDate);
      const minsToday = sessionsToday.reduce((s, x) => s + (Number(x.minutes) || 0), 0);
      bodyHtml = `
        <div class="swm-dash-grid">
          <div class="panel" style="margin-bottom:0">
            <div class="panel-head">
              <h3>📋 Checklist ngày ${selectedDate === today ? 'hôm nay' : selectedDate}</h3>
              <div class="row">
                <select id="plLangFilter" style="width:auto;padding:6px 10px;font-size:12.5px">
                  <option value="">Mọi ngôn ngữ</option>
                  <option value="en" ${plannerLangFilter === 'en' ? 'selected' : ''}>🇬🇧 Tiếng Anh</option>
                  <option value="zh" ${plannerLangFilter === 'zh' ? 'selected' : ''}>🇨🇳 Tiếng Trung</option>
                  <option value="other" ${plannerLangFilter === 'other' ? 'selected' : ''}>🌐 Khác</option>
                </select>
                <button type="button" data-hb-new="1">＋ Thêm thói quen</button>
              </div>
            </div>
            <div class="row" style="justify-content:space-between;margin-bottom:6px;font-size:13px">
              <span>Hoàn thành: <b>${doneCount}/${filtered.length}</b> (${pct}%)</span>
              <span>⏱ Đã học: <b>${minsToday} phút</b></span>
            </div>
            <div class="swm-prog" style="margin-bottom:12px"><i style="width:${pct}%"></i></div>
            ${filtered.length ? filtered.map(h => renderHabitRow(h, !!dayLogs[h.id], selectedDate, true)).join('') : '<div class="empty">Không có thói quen phù hợp.</div>'}
          </div>

          <div class="panel" style="margin-bottom:0">
            <h3>⏱ Ghi nhận thời gian học</h3>
            <p class="small">Lưu thêm phiên học để cập nhật biểu đồ Thống kê.</p>
            <div class="field"><label>Ngôn ngữ</label>
              <select id="ssLang"><option value="en">🇬🇧 Tiếng Anh</option><option value="zh">🇨🇳 Tiếng Trung</option><option value="ja">🇯🇵 Tiếng Nhật</option><option value="ko">🇰🇷 Tiếng Hàn</option><option value="other">🌐 Khác</option></select>
            </div>
            <div class="grid2" style="margin-top:8px">
              <div class="field"><label>Kỹ năng</label>
                <select id="ssSkill"><option value="listening">Listening</option><option value="reading">Reading</option><option value="writing">Writing</option><option value="speaking">Speaking</option><option value="vocab">Vocabulary</option><option value="grammar">Grammar</option></select>
              </div>
              <div class="field"><label>Số phút</label><input id="ssMin" type="number" min="5" max="480" value="30"></div>
            </div>
            <div class="field" style="margin-top:8px"><label>Ghi chú</label><input id="ssNote" placeholder="VD: Làm Cambridge 18 Test 1..."></div>
            <div class="formactions"><button type="button" id="ssAdd">＋ Lưu phiên học</button></div>
            ${sessionsToday.length ? `<div style="margin-top:12px"><b class="small">Phiên học ngày ${selectedDate}:</b>${sessionsToday.slice(0, 6).map(s => `<div class="small" style="padding:4px 0;border-bottom:1px solid var(--swm-border)">• <b>${s.minutes}p</b> · ${esc(s.lang.toUpperCase())} ${esc(s.skill)} ${s.note ? '— ' + esc(s.note) : ''}</div>`).join('')}</div>` : ''}
          </div>
        </div>
      `;
    } else if (plannerTab === 'weekly') {
      // Build current week Mon..Sun
      const now = new Date();
      const monOffset = (now.getDay() + 6) % 7;
      const days = [];
      for (let i = 0; i < 7; i++) {
        const d = new Date(now);
        d.setDate(now.getDate() - monOffset + i);
        days.push({ key: SWM.todayKey(d), label: DOW[i], dayNum: d.getDate() });
      }
      bodyHtml = `
        <div class="panel">
          <div class="panel-head">
            <h3>📆 Kế hoạch tuần này</h3>
            <button type="button" data-hb-new="1">＋ Thêm thói quen</button>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Thói quen</th>
                  ${days.map(d => `<th style="text-align:center">${d.label}<div class="small">${d.dayNum}</div></th>`).join('')}
                  <th style="text-align:center">%</th>
                </tr>
              </thead>
              <tbody>
                ${habits.map(h => {
                  const cnt = days.filter(d => allLogs[d.key] && allLogs[d.key][h.id]).length;
                  return `<tr>
                    <td><b>${esc(h.icon || '✨')} ${esc(h.title)}</b></td>
                    ${days.map(d => {
                      const on = !!(allLogs[d.key] && allLogs[d.key][h.id]);
                      return `<td style="text-align:center"><button type="button" class="habit-check ${on ? 'on' : ''}" style="margin:auto" data-hb-toggle="${esc(h.id)}" data-hb-date="${d.key}">✓</button></td>`;
                    }).join('')}
                    <td style="text-align:center"><b>${Math.round((cnt / 7) * 100)}%</b></td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    } else if (plannerTab === 'monthly') {
      const dateCounts = {};
      Object.entries(allLogs).forEach(([d, map]) => { dateCounts[d] = (dateCounts[d] || 0) + Object.keys(map || {}).length; });
      SWM.getSessions().forEach(s => { if (s.date) dateCounts[s.date] = (dateCounts[s.date] || 0) + 1; });
      const activeDates = SWM.activeDatesSet();
      bodyHtml = `
        <div class="swm-dash-grid">
          <div class="panel" style="margin-bottom:0">
            <h3>📅 Lịch tháng</h3>
            ${buildCalendarHtml(calYear, calMonth, activeDates, selectedDate)}
          </div>
          <div class="panel" style="margin-bottom:0">
            <h3>🔥 Heatmap 20 tuần gần đây</h3>
            <p class="small">Chuỗi hiện tại: <b>${SWM.calcStreak()} ngày</b></p>
            ${SWMCharts.heatmap(dateCounts, 20)}
            <div style="margin-top:14px">
              <b class="small">Tỷ lệ hoàn thành 30 ngày theo thói quen:</b>
              ${habits.map(h => {
                let c = 0;
                for (let i = 0; i < 30; i++) {
                  const k = SWM.dateKeyOffset(-i);
                  if (allLogs[k] && allLogs[k][h.id]) c++;
                }
                const p = Math.round((c / 30) * 100);
                return `<div style="margin:8px 0">
                  <div class="row" style="justify-content:space-between;font-size:12.5px"><span>${esc(h.icon || '✨')} ${esc(h.title)}</span><b>${c}/30 (${p}%)</b></div>
                  <div class="swm-prog" style="margin-top:3px"><i style="width:${p}%"></i></div>
                </div>`;
              }).join('')}
            </div>
          </div>
        </div>
      `;
    } else if (plannerTab === 'goals') {
      const goals = SWM.getGoals();
      bodyHtml = `
        <div class="panel">
          <div class="panel-head">
            <h3>🎯 Mục tiêu học tập</h3>
            <button type="button" data-goal-new="1">＋ Thêm mục tiêu</button>
          </div>
          ${goals.length ? goals.map(g => {
            const p = g.target ? Math.min(100, Math.round(((Number(g.current) || 0) / Number(g.target)) * 100)) : (g.done ? 100 : 0);
            const daysLeft = g.deadline ? Math.ceil((new Date(g.deadline) - new Date()) / 86400000) : null;
            return `<div class="item-card">
              <div class="body">
                <p><strong>${esc(g.title)}</strong> <span class="pill">${esc((g.lang || 'all').toUpperCase())}</span> ${g.done ? '<span class="pill sentence">✓ Hoàn thành</span>' : ''}</p>
                <p class="small">${g.target ? `Tiến độ: ${g.current || 0} / ${g.target} ${esc(g.unit || '')}` : ''} ${daysLeft != null ? ` · ${daysLeft >= 0 ? 'Còn ' + daysLeft + ' ngày' : 'Quá hạn ' + Math.abs(daysLeft) + ' ngày'}` : ''}</p>
                <div class="swm-prog" style="margin:6px 0"><i style="width:${p}%"></i></div>
                <div class="row">
                  <button type="button" class="soft" data-goal-inc="${esc(g.id)}">＋1 tiến độ</button>
                  <button type="button" class="secondary" data-goal-done="${esc(g.id)}">${g.done ? 'Mở lại' : '✓ Xong'}</button>
                  <button type="button" class="danger" data-goal-del="${esc(g.id)}">Xóa</button>
                </div>
              </div>
            </div>`;
          }).join('') : '<div class="empty">Chưa có mục tiêu nào. Hãy đặt mục tiêu IELTS, HSK hoặc số từ vựng cho tháng này nhé ♡</div>'}
        </div>
      `;
    }

    const dStats = SWM.dictationStats();
    const dLessons = SWM.getDictations().sort((a, b) => String(b.updatedAt || b.createdAt).localeCompare(String(a.updatedAt || a.createdAt)));
    const dictPlanBlock = `
      <div class="panel" style="margin-top:16px">
        <div class="panel-head">
          <h3>🎧 Dictation trong Kế hoạch học tập</h3>
          <div class="row">
            <button type="button" class="soft" onclick="SWMDictation&&SWMDictation.openNew()">＋ Tạo bài Dictation</button>
            <button type="button" class="secondary" data-swm-nav="1" data-view="dictation">Mở Dictation →</button>
          </div>
        </div>
        <div class="swm-kpi-grid" style="margin-bottom:12px">
          <div class="swm-kpi tint-1"><div class="swm-kpi-label">🎧 Bài Dictation</div><div class="swm-kpi-val">${dStats.totalLessons}</div><div class="swm-kpi-sub">Xong: ${dStats.completedLessons} · Đang học: ${dStats.inProgressLessons}</div></div>
          <div class="swm-kpi tint-2"><div class="swm-kpi-label">✅ Câu hoàn thành</div><div class="swm-kpi-val">${dStats.completedSentences}/${dStats.totalSentences}</div><div class="swm-kpi-sub">Tỷ lệ: ${dStats.completionRate}%</div></div>
          <div class="swm-kpi tint-3"><div class="swm-kpi-label">📚 Từ đã lưu</div><div class="swm-kpi-val">${dStats.totalVocabSaved}</div><div class="swm-kpi-sub">Đã đồng bộ Vocabulary Notes</div></div>
          <div class="swm-kpi tint-4"><div class="swm-kpi-label">⏱ Thời gian luyện</div><div class="swm-kpi-val">${dStats.totalMinutes}p</div><div class="swm-kpi-sub">Tính vào chuỗi học tập</div></div>
        </div>
        ${dLessons.length ? dLessons.slice(0, 4).map(l => {
          const t = (l.sentences || []).length, dn = (l.sentences || []).filter(s => s.done).length, pc = t ? Math.round((dn / t) * 100) : 0;
          return `<div class="item-card"><div class="body">
            <p><strong>${esc(l.title)}</strong> <span class="pill ${l.status === 'completed' ? 'sentence' : l.status === 'in_progress' ? 'pending' : ''}">${l.status === 'completed' ? 'Hoàn thành' : l.status === 'in_progress' ? 'Đang học' : 'Chưa bắt đầu'}</span></p>
            <p class="small">📅 ${esc(l.date || '')} · ${dn}/${t} câu (${pc}%) · 📚 ${(l.savedWordIds || []).length} từ đã lưu</p>
            <div class="swm-prog" style="margin:6px 0"><i style="width:${pc}%"></i></div>
            <button type="button" class="soft" onclick="SWMDictation&&SWMDictation.openLesson('${esc(l.id)}')">▶ ${l.status === 'completed' ? 'Mở lại bài' : 'Tiếp tục học'}</button>
          </div></div>`;
        }).join('') : '<div class="small">Chưa có bài Dictation nào trong kế hoạch. Bấm “＋ Tạo bài Dictation” để thêm video YouTube đầu tiên nhé ♡</div>'}
      </div>
    `;

    el.innerHTML = `
      <div class="panel">
        <div class="panel-head">
          <h3>📅 Study Planner & Habit Tracker</h3>
          <span class="pill">🔥 Chuỗi ${SWM.calcStreak()} ngày</span>
        </div>
        <div class="seg">
          <button type="button" class="${plannerTab === 'daily' ? 'on' : ''}" data-pl-tab="daily">📋 Hôm nay</button>
          <button type="button" class="${plannerTab === 'weekly' ? 'on' : ''}" data-pl-tab="weekly">📆 Tuần này</button>
          <button type="button" class="${plannerTab === 'monthly' ? 'on' : ''}" data-pl-tab="monthly">🗓 Tháng & Heatmap</button>
          <button type="button" class="${plannerTab === 'goals' ? 'on' : ''}" data-pl-tab="goals">🎯 Mục tiêu</button>
        </div>
      </div>
      ${bodyHtml}
      ${dictPlanBlock}
    `;
  }

  // Habit & Goal Modal Dialog
  let plDlg = document.getElementById('swmPlDlg');
  if (!plDlg) {
    plDlg = document.createElement('dialog');
    plDlg.id = 'swmPlDlg';
    document.body.appendChild(plDlg);
  }

  function openHabitModal(habitId) {
    const h = habitId ? SWM.getHabits().find(x => x.id === habitId) : null;
    plDlg.innerHTML = `
      <div class="d-head"><h3>${h ? '✎ Sửa thói quen' : '＋ Thêm thói quen mới'}</h3><button type="button" class="icon" id="plDlgX">✕</button></div>
      <div class="field"><label>Tên thói quen *</label><input id="hbTitle" value="${esc(h ? h.title : '')}" placeholder="VD: Đọc tiếng Anh 30 phút"></div>
      <div class="grid2" style="margin-top:8px">
        <div class="field"><label>Biểu tượng (Emoji)</label><input id="hbIcon" value="${esc(h ? h.icon : '🌸')}"></div>
        <div class="field"><label>Ngôn ngữ</label>
          <select id="hbLang">
            <option value="en" ${h && h.lang === 'en' ? 'selected' : ''}>🇬🇧 Tiếng Anh</option>
            <option value="zh" ${h && h.lang === 'zh' ? 'selected' : ''}>🇨🇳 Tiếng Trung</option>
            <option value="ja" ${h && h.lang === 'ja' ? 'selected' : ''}>🇯🇵 Tiếng Nhật</option>
            <option value="ko" ${h && h.lang === 'ko' ? 'selected' : ''}>🇰🇷 Tiếng Hàn</option>
            <option value="other" ${h && h.lang === 'other' ? 'selected' : ''}>🌐 Khác</option>
          </select>
        </div>
        <div class="field"><label>Kỹ năng</label>
          <select id="hbSkill">
            ${['listening', 'reading', 'writing', 'speaking', 'vocab', 'grammar', 'journal'].map(sk => `<option value="${sk}" ${h && h.skill === sk ? 'selected' : ''}>${sk}</option>`).join('')}
          </select>
        </div>
        <div class="field"><label>Mục tiêu (phút/ngày)</label><input id="hbMin" type="number" min="0" max="300" value="${h ? (h.targetMin || 20) : 20}"></div>
      </div>
      <div class="formactions">
        ${h ? `<button type="button" class="danger" style="margin-right:auto" id="hbDel">Xóa</button>` : ''}
        <button type="button" class="secondary" id="plDlgCancel">Hủy</button>
        <button type="button" id="hbSave">Lưu thói quen</button>
      </div>
    `;
    plDlg.showModal();
    document.getElementById('plDlgX').onclick = document.getElementById('plDlgCancel').onclick = () => plDlg.close();
    if (h) {
      document.getElementById('hbDel').onclick = () => {
        if (!confirm('Xóa thói quen này?')) return;
        SWM.saveHabits(SWM.getHabits().filter(x => x.id !== h.id));
        plDlg.close();
        SWM.toast('Đã xóa thói quen.');
        render();
      };
    }
    document.getElementById('hbSave').onclick = () => {
      const title = document.getElementById('hbTitle').value.trim();
      if (!title) return SWM.toast('Hãy nhập tên thói quen.', 'err');
      const list = SWM.getHabits();
      const obj = {
        id: h ? h.id : 'hb-' + Date.now(),
        title,
        icon: document.getElementById('hbIcon').value.trim() || '🌸',
        lang: document.getElementById('hbLang').value,
        skill: document.getElementById('hbSkill').value,
        targetMin: Number(document.getElementById('hbMin').value) || 0,
        freq: 'daily',
        archived: false
      };
      if (h) {
        const idx = list.findIndex(x => x.id === h.id);
        if (idx >= 0) list[idx] = obj;
      } else list.push(obj);
      SWM.saveHabits(list);
      plDlg.close();
      SWM.toast('Đã lưu thói quen ♡', 'ok');
      render();
    };
  }

  function openGoalModal() {
    plDlg.innerHTML = `
      <div class="d-head"><h3>🎯 Thêm mục tiêu học tập</h3><button type="button" class="icon" id="plDlgX">✕</button></div>
      <div class="field"><label>Tên mục tiêu *</label><input id="glTitle" placeholder="VD: Đạt IELTS 7.0 / Thuộc 300 từ HSK 3"></div>
      <div class="grid2" style="margin-top:8px">
        <div class="field"><label>Ngôn ngữ</label>
          <select id="glLang"><option value="en">🇬🇧 Tiếng Anh</option><option value="zh">🇨🇳 Tiếng Trung</option><option value="all">🌐 Chung</option></select>
        </div>
        <div class="field"><label>Hạn chót</label><input id="glDate" type="date"></div>
        <div class="field"><label>Con số mục tiêu</label><input id="glTarget" type="number" min="1" value="100"></div>
        <div class="field"><label>Đơn vị</label><input id="glUnit" placeholder="từ / bài / giờ" value="từ"></div>
      </div>
      <div class="formactions">
        <button type="button" class="secondary" id="plDlgCancel">Hủy</button>
        <button type="button" id="glSave">Lưu mục tiêu</button>
      </div>
    `;
    plDlg.showModal();
    document.getElementById('plDlgX').onclick = document.getElementById('plDlgCancel').onclick = () => plDlg.close();
    document.getElementById('glSave').onclick = () => {
      const title = document.getElementById('glTitle').value.trim();
      if (!title) return SWM.toast('Hãy nhập tên mục tiêu.', 'err');
      const list = SWM.getGoals();
      list.unshift({
        id: 'gl-' + Date.now(),
        title,
        lang: document.getElementById('glLang').value,
        deadline: document.getElementById('glDate').value,
        target: Number(document.getElementById('glTarget').value) || 0,
        current: 0,
        unit: document.getElementById('glUnit').value.trim(),
        done: false
      });
      SWM.saveGoals(list);
      plDlg.close();
      SWM.toast('Đã thêm mục tiêu mới ♡', 'ok');
      render();
    };
  }

  // Event delegation for Calendar, Habits, Planner tabs, Sessions, and Goals
  document.addEventListener('click', e => {
    const calNav = e.target.closest('[data-cal-nav]');
    if (calNav) {
      calMonth += Number(calNav.dataset.calNav);
      if (calMonth < 0) { calMonth = 11; calYear--; }
      if (calMonth > 11) { calMonth = 0; calYear++; }
      render();
      return;
    }
    const calDay = e.target.closest('[data-cal-day]');
    if (calDay) {
      selectedDate = calDay.dataset.calDay;
      render();
      return;
    }
    const hbTog = e.target.closest('[data-hb-toggle]');
    if (hbTog) {
      const done = SWM.toggleHabit(hbTog.dataset.hbToggle, hbTog.dataset.hbDate);
      if (done) SWM.toast('Tuyệt vời! Đã hoàn thành thói quen ♡', 'ok');
      render();
      return;
    }
    const hbNew = e.target.closest('[data-hb-new]');
    if (hbNew) { openHabitModal(null); return; }
    const hbEdit = e.target.closest('[data-hb-edit]');
    if (hbEdit) { openHabitModal(hbEdit.dataset.hbEdit); return; }
    const plTab = e.target.closest('[data-pl-tab]');
    if (plTab) { plannerTab = plTab.dataset.plTab; renderPlanner(); return; }
    if (e.target.id === 'ssAdd') {
      const mins = Number(document.getElementById('ssMin').value) || 0;
      if (mins <= 0) return SWM.toast('Số phút phải lớn hơn 0.', 'err');
      SWM.addSession({
        date: selectedDate,
        lang: document.getElementById('ssLang').value,
        skill: document.getElementById('ssSkill').value,
        minutes: mins,
        note: document.getElementById('ssNote').value.trim()
      });
      SWM.toast(`Đã ghi nhận ${mins} phút học tập ♡`, 'ok');
      render();
      return;
    }
    if (e.target.closest('[data-goal-new]')) { openGoalModal(); return; }
    const gInc = e.target.closest('[data-goal-inc]');
    if (gInc) {
      const list = SWM.getGoals();
      const g = list.find(x => x.id === gInc.dataset.goalInc);
      if (g) { g.current = (Number(g.current) || 0) + 1; if (g.target && g.current >= g.target) g.done = true; SWM.saveGoals(list); renderPlanner(); }
      return;
    }
    const gDone = e.target.closest('[data-goal-done]');
    if (gDone) {
      const list = SWM.getGoals();
      const g = list.find(x => x.id === gDone.dataset.goalDone);
      if (g) { g.done = !g.done; SWM.saveGoals(list); renderPlanner(); }
      return;
    }
    const gDel = e.target.closest('[data-goal-del]');
    if (gDel) {
      if (!confirm('Xóa mục tiêu này?')) return;
      SWM.saveGoals(SWM.getGoals().filter(x => x.id !== gDel.dataset.goalDel));
      renderPlanner();
      return;
    }
  });

  document.addEventListener('change', e => {
    if (e.target.id === 'plLangFilter') {
      plannerLangFilter = e.target.value;
      renderPlanner();
    }
  });

  SWM.registerView('home', renderOverview);
  SWM.registerView('planner', renderPlanner);
  renderOverview();
})();
