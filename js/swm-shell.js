/* ===== StudywithMinYeol Navigation, Responsive Shell & Backup Hooks ===== */
(() => {
  const NAV_GROUPS = [
    {
      title: 'MAIN',
      items: [
        { view: 'home',     label: 'Tổng quan',       icon: 'home' },
        { view: 'blog',     label: 'Blog / Journal',  icon: 'journal' },
        { view: 'notebook', label: 'Knowledge Base',  icon: 'vocab' },
        { view: 'planner',  label: 'Study Planner',   icon: 'calendar' },
        { view: 'journal',  label: 'Study Journal',   icon: 'journal' }
      ]
    },
    {
      title: 'LANGUAGE LEARNING',
      items: [
        { view: 'library',   label: 'Kho từ vựng',      icon: 'vocab' },
        { view: 'reading',   label: 'IELTS Reading',    icon: 'journal', pmode: 'reading' },
        { view: 'reading',   label: 'IELTS Listening',  icon: 'headphones', pmode: 'listening' },
        { view: 'reading',   label: 'Dictation Center', icon: 'headphones', pmode: 'dictation' },
        { view: 'review',    label: 'Flashcard',        icon: 'layers', badgeId: 'dueBadge' },
        { view: 'dictation', label: 'YouTube Dictation',icon: 'headphones' },
        { view: 'tracker',   label: 'IELTS Tracker',  icon: 'chart' },
        { view: 'lessons',   label: 'English · IELTS', icon: 'grad' },
        { view: 'chinese',   label: 'Chinese · HSK',  icon: 'languages' },
        { view: 'languages', label: 'Ngôn ngữ khác',  icon: 'globe' }
      ]
    },
    {
      title: 'ANALYTICS',
      items: [
        { view: 'statistics', label: 'Thống kê',         icon: 'chart' },
        { view: 'balance',    label: 'Learning Balance', icon: 'radar' }
      ]
    },
    {
      title: 'TOOLS',
      items: [
        { view: 'quick',    label: 'Lưu nhanh',       icon: 'zap' },
        { view: 'inbox',    label: 'Hộp thư',         icon: 'inbox', badgeId: 'inboxBadge' },
        { view: 'explore',  label: 'Khám phá',        icon: 'compass' },
        { view: 'settings', label: 'Cài đặt & Sync',  icon: 'settings' }
      ]
    }
  ];

  const ALL_VIEWS = [
    'home', 'blog', 'notebook', 'planner', 'journal', 'library', 'reading', 'review', 'dictation', 'tracker', 'lessons',
    'chinese', 'languages', 'statistics', 'balance', 'quick',
    'inbox', 'explore', 'capture', 'reader', 'settings', 'edit'
  ];

  // Ensure all new section containers exist inside <main>
  const foot = document.querySelector('main .foot');
  const newViewIds = ['blog', 'notebook', 'planner', 'reading', 'dictation', 'tracker', 'chinese', 'languages', 'journal', 'statistics', 'balance'];
  newViewIds.forEach(v => {
    if (!document.getElementById(v + 'View')) {
      const sec = document.createElement('section');
      sec.id = v + 'View';
      sec.className = 'hidden';
      foot.before(sec);
    }
  });

  // Update Header Brand to official StudywithMinYeol identity
  const header = document.querySelector('header');
  if (header) {
    const brandEl = header.querySelector('.brand');
    if (brandEl) {
      brandEl.style.cursor = 'pointer';
      brandEl.setAttribute('role', 'button');
      brandEl.setAttribute('tabindex', '0');
      brandEl.title = 'Về trang chủ StudywithMinYeol';
      const goHome = () => {
        if (typeof view !== 'undefined' && view !== 'home') {
          setView('home');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          if (window.SWMFirebase && SWMFirebase.refreshPublicData && navigator.onLine) {
            SWMFirebase.refreshPublicData();
          }
          if (typeof render === 'function') render();
          window.scrollTo({ top: 0, behavior: 'smooth' });
          SWM.toast('🌸 Đã làm mới trang chủ', 'ok');
        }
      };
      brandEl.addEventListener('click', goHome);
      brandEl.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); goHome(); }
      });
    }
    const brandIcon = header.querySelector('.brand .icon');
    if (brandIcon) brandIcon.innerHTML = `<img src="./icon.svg" alt="StudywithMinYeol" width="28" height="28">`;
    const h1 = header.querySelector('.brand h1');
    if (h1) h1.textContent = 'StudywithMinYeol';
    const sub = header.querySelector('.brand p');
    if (sub) sub.textContent = 'Your Little Space to Grow Every Day ♡';
    const syncEl = document.getElementById('syncLabel');
    if (syncEl && !document.getElementById('sidebarToggle')) {
      const wrap = document.createElement('div');
      wrap.className = 'header-right';
      const toggle = document.createElement('button');
      toggle.id = 'sidebarToggle';
      toggle.type = 'button';
      toggle.className = 'sidebar-toggle';
      toggle.title = 'Mở rộng / thu gọn menu';
      toggle.setAttribute('aria-label', 'Menu');
      toggle.innerHTML = SWM.icon('menu', 18);
      toggle.onclick = () => document.body.classList.toggle('nav-expanded');
      header.insertBefore(toggle, header.firstChild);
      syncEl.parentNode.insertBefore(wrap, syncEl);
      wrap.appendChild(syncEl);
    }
  }

  // Rebuild Desktop Sidebar Navigation (keeping #dueBadge & [data-view] intact)
  const nav = document.getElementById('nav');
  if (nav) {
    const dueText = document.getElementById('dueBadge')?.textContent || '';
    const monthDotsHtml = SWM.MONTHS.map(m =>
      `<button type="button" class="month-dot" data-month="${m.m}" style="background:${m.color}" title="${m.name} · ${m.en}">${m.m}</button>`
    ).join('');
    nav.innerHTML = NAV_GROUPS.map(g => `
      <div class="nav-group">${g.title}</div>
      ${g.items.map(it => `
        <button type="button" data-view="${it.view}" ${it.pmode ? `data-pmode="${it.pmode}"` : ''} title="${it.label}">
          <i>${SWM.icon(it.icon, 17)}</i>
          <span>${it.label}</span>
          ${it.badgeId ? `<span class="pill" id="${it.badgeId}">${it.badgeId === 'dueBadge' ? dueText : ''}</span>` : ''}
        </button>
      `).join('')}
    `).join('') + `
      <div class="nav-theme-box">
        <div class="nav-theme-title">
          <span>🎨 Màu theo tháng</span>
          <span id="monthLabel"></span>
        </div>
        <div class="month-dots">${monthDotsHtml}</div>
      </div>
      <div class="nav-note">🌱 Your Little Space to Grow Every Day ♡</div>
    `;
  }

  // Build Mobile Bottom Navigation (Official 5 tabs: Tổng quan · Vocabulary · Lưu nhanh (+) · Blog · Thêm)
  const mobileNav = document.createElement('div');
  mobileNav.className = 'mobile-nav';
  mobileNav.id = 'mobileNav';
  mobileNav.innerHTML = `
    <button type="button" data-view="home">${SWM.icon('home', 20)}<span>Tổng quan</span></button>
    <button type="button" data-view="library">${SWM.icon('vocab', 20)}<span>Vocabulary</span><span class="m-badge hidden" id="mDueBadge"></span></button>
    <button type="button" id="mQuickSaveBtn" class="fab" aria-label="Lưu nhanh"><span class="fab-plus">＋</span><span>Lưu nhanh</span></button>
    <button type="button" data-view="blog">${SWM.icon('journal', 20)}<span>Blog</span></button>
    <button type="button" id="mMoreBtn">${SWM.icon('more', 20)}<span>Thêm</span></button>
  `;
  document.body.appendChild(mobileNav);

  // Back-to-Top floating button for long pages on mobile & desktop
  const backTopBtn = document.createElement('button');
  backTopBtn.id = 'swmBackTopBtn';
  backTopBtn.type = 'button';
  backTopBtn.className = 'swm-back-top hidden';
  backTopBtn.setAttribute('aria-label', 'Lên đầu trang');
  backTopBtn.title = 'Lên đầu trang';
  backTopBtn.textContent = '↑';
  backTopBtn.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  document.body.appendChild(backTopBtn);
  window.addEventListener('scroll', () => {
    backTopBtn.classList.toggle('hidden', window.scrollY < 360);
  }, { passive: true });

  const moreSheet = document.createElement('div');
  moreSheet.className = 'more-sheet-backdrop hidden';
  moreSheet.id = 'moreSheet';

  const moreGroups = [
    {
      id: 'ielts',
      title: '🎯 LUYỆN IELTS',
      open: true,
      items: [
        { view: 'reading',   label: 'IELTS Reading',       icon: 'journal',    pmode: 'reading' },
        { view: 'reading',   label: 'IELTS Listening',     icon: 'headphones', pmode: 'listening' },
        { view: 'reading',   label: 'Dictation Center',    icon: 'headphones', pmode: 'dictation' },
        { view: 'tracker',   label: 'IELTS Tracker',       icon: 'grad' },
        { view: 'tracker',   label: 'IELTS Question Bank', icon: 'grad',       bank: true },
        { view: 'lessons',   label: 'IELTS Lessons',       icon: 'grad' },
        { view: 'dictation', label: 'YouTube Dictation',   icon: 'headphones' }
      ]
    },
    {
      id: 'study',
      title: '📚 KHO HỌC TẬP',
      open: false,
      items: [
        { view: 'notebook',  label: 'Knowledge Base',      icon: 'vocab' },
        { view: 'review',    label: 'Flashcards',          icon: 'layers' },
        { view: 'chinese',   label: 'Chinese HSK',         icon: 'languages' },
        { view: 'journal',   label: 'Study Journal',       icon: 'journal' },
        { view: 'explore',   label: 'Khám phá',            icon: 'compass' }
      ]
    },
    {
      id: 'manage',
      title: '📊 QUẢN LÝ HỌC TẬP',
      open: false,
      items: [
        { view: 'planner',    label: 'Study Planner',      icon: 'calendar' },
        { view: 'statistics', label: 'Statistics',         icon: 'chart' },
        { view: 'balance',    label: 'Learning Balance',   icon: 'radar' }
      ]
    },
    {
      id: 'system',
      title: '⚙️ HỆ THỐNG',
      open: false,
      items: [
        { view: 'settings',   label: 'Settings',           icon: 'settings' },
        { view: 'settings',   label: 'PWA / iPhone App',   icon: 'settings', pwa: true },
        { view: 'inbox',      label: 'Hộp thư',            icon: 'inbox' }
      ]
    }
  ];

  moreSheet.innerHTML = `
    <div class="more-sheet more-sheet-v29">
      <div class="panel-head" style="margin-bottom:8px">
        <div class="row" style="gap:8px;align-items:center">
          <img src="./icon.svg" alt="StudywithMinYeol" width="22" height="22" style="border-radius:6px">
          <h3 style="margin:0">StudywithMinYeol ♡</h3>
        </div>
        <button type="button" class="icon" id="mMoreClose" aria-label="Đóng">✕</button>
      </div>
      <input id="mMoreSearch" type="search" placeholder="🔍 Tìm nhanh chức năng..." style="margin-bottom:10px">
      <div class="more-groups" id="mMoreGroups">
        ${moreGroups.map(g => `
          <details class="more-acc" data-mgroup="${g.id}" ${g.open ? 'open' : ''}>
            <summary class="more-acc-head">${g.title} <span class="more-acc-cnt">${g.items.length}</span></summary>
            <div class="more-list">
              ${g.items.map(it => `
                <button type="button" class="more-list-item" data-view="${it.view}" data-mlabel="${it.label.toLowerCase()}" ${it.pmode ? `data-pmode="${it.pmode}"` : ''} ${it.bank ? 'data-open-bank="1"' : ''} ${it.pwa ? 'data-open-pwa="1"' : ''}>
                  <i>${SWM.icon(it.icon, 17)}</i>
                  <span>${it.label}</span>
                  <span class="more-arrow">›</span>
                </button>
              `).join('')}
            </div>
          </details>
        `).join('')}
      </div>
      <details class="more-acc" style="margin-top:8px">
        <summary class="more-acc-head">🎨 Màu 12 tháng</summary>
        <div class="month-dots" style="grid-template-columns:repeat(6,1fr);padding:8px 4px 2px">
          ${SWM.MONTHS.map(m => `<button type="button" class="month-dot" data-month="${m.m}" style="background:${m.color}">${m.m}</button>`).join('')}
        </div>
      </details>
    </div>
  `;
  document.body.appendChild(moreSheet);

  const mMoreSearch = moreSheet.querySelector('#mMoreSearch');
  if (mMoreSearch) {
    mMoreSearch.addEventListener('input', () => {
      const q = mMoreSearch.value.trim().toLowerCase();
      moreSheet.querySelectorAll('.more-acc[data-mgroup]').forEach(acc => {
        let vis = 0;
        acc.querySelectorAll('.more-list-item').forEach(btn => {
          const match = !q || (btn.dataset.mlabel || '').includes(q);
          btn.style.display = match ? '' : 'none';
          if (match) vis++;
        });
        acc.style.display = vis ? '' : 'none';
        if (q && vis) acc.open = true;
      });
    });
  }

  const closeMore = () => moreSheet.classList.add('hidden');
  document.getElementById('mMoreBtn').onclick = () => moreSheet.classList.remove('hidden');
  document.getElementById('mQuickSaveBtn').onclick = () => {
    closeMore();
    if (document.body.classList.contains('swm-readonly')) {
      SWM.toast('👁️ Chế độ chỉ xem (Public) — chỉ Quản trị viên mới có quyền thêm hoặc sửa dữ liệu.', 'err');
      return;
    }
    if (window.SWMNotebook) SWMNotebook.openQuickAdd('vocabulary');
    else setView('quick');
  };
  document.getElementById('mMoreClose').onclick = closeMore;
  moreSheet.addEventListener('click', e => { if (e.target === moreSheet) closeMore(); });

  // Unified click handler for all [data-view] and .month-dot buttons
  document.addEventListener('click', e => {
    const md = e.target.closest('.month-dot');
    if (md) {
      const m = Number(md.dataset.month);
      SWM.setPrefs({ monthTheme: m });
      const sel = document.getElementById('swmPrefMonth');
      if (sel) sel.value = String(m);
      SWM.toast(`Đã đổi sang màu ${SWM.MONTHS[m - 1].name} ♡`, 'ok');
      return;
    }
    const vb = e.target.closest('[data-view]');
    if (vb && (vb.closest('#nav') || vb.closest('#mobileNav') || vb.closest('#moreSheet') || vb.dataset.swmNav)) {
      closeMore();
      if (vb.dataset.pmode && window.SWM_IELTS_PRACTICE) {
        SWM_IELTS_PRACTICE.openMode(vb.dataset.pmode);
      } else if (vb.dataset.openBank && window.SWMTracker) {
        SWMTracker.openBank();
      } else if (vb.dataset.openPwa) {
        setView('settings');
        setTimeout(() => document.getElementById('swmPwaPanel')?.scrollIntoView({ behavior: 'smooth' }), 120);
      } else {
        setView(vb.dataset.view);
      }
    }
  });

  // Wrap setView cleanly so ALL existing + new views work seamlessly
  const origSetView = window.setView;
  window.setView = function (v) {
    const isNew = newViewIds.includes(v);
    if (isNew) {
      lastView = v;
      view = v;
      scrollTo(0, 0);
      document.body.classList.remove('sheet');
      ALL_VIEWS.forEach(k => {
        const el = document.getElementById(k + 'View');
        if (el) el.classList.toggle('hidden', k !== v);
      });
    } else {
      newViewIds.forEach(k => {
        const el = document.getElementById(k + 'View');
        if (el) el.classList.add('hidden');
      });
      origSetView(v);
    }
    // Sync active highlight on sidebar, 5-tab mobile nav, and more sheet
    document.querySelectorAll('#nav [data-view], #mobileNav [data-view], #moreSheet [data-view]').forEach(b => {
      const isVocabTab = b.closest('#mobileNav') && b.dataset.view === 'library' && (v === 'library' || v === 'review');
      b.classList.toggle('active', isVocabTab || (b.dataset.view === v && !b.dataset.openBank && !b.dataset.openPwa));
    });
    const moreBtn = document.getElementById('mMoreBtn');
    if (moreBtn) moreBtn.classList.toggle('active', !['home', 'library', 'review', 'blog'].includes(v));
    const fn = SWM.extraViews.get(v);
    if (fn) fn();
    if (v === 'home' && SWM.extraViews.has('home')) SWM.extraViews.get('home')();
  };

  // Wrap render() so badges & active extra views stay in sync
  const origRender = window.render;
  window.render = function () {
    origRender();
    const due = typeof dueList === 'function' ? dueList().length : 0;
    const mb = document.getElementById('mDueBadge');
    if (mb) { mb.textContent = due || ''; mb.classList.toggle('hidden', !due); }
    const ib = document.getElementById('inboxBadge');
    if (ib && typeof items !== 'undefined') {
      const pend = items.filter(x => x.status !== 'done' && !(x.auto === '1' && !x.meaning)).length;
      ib.textContent = pend || '';
    }
    if (view === 'home' && SWM.extraViews.has('home')) SWM.extraViews.get('home')();
    else if (SWM.extraViews.has(view)) SWM.extraViews.get(view)();
  };

  // Enhance Settings with Personalization (Display name, Monthly theme, Daily study target, IELTS/HSK goals)
  const settingsView = document.getElementById('settingsView');
  if (settingsView && !document.getElementById('swmPersonalPanel')) {
    const p = SWM.getPrefs();
    const block = document.createElement('div');
    block.id = 'swmPersonalPanel';
    block.innerHTML = `
      <hr style="border:0;border-top:1px solid var(--swm-border);margin:18px 0">
      <h3>🌸 Cá nhân hóa StudywithMinYeol</h3>
      <div class="grid2">
        <div class="field"><label>Tên hiển thị</label><input id="swmPrefName" value="${esc(p.displayName)}"></div>
        <div class="field"><label>Màu theo tháng</label>
          <select id="swmPrefMonth">
            <option value="auto" ${p.monthTheme === 'auto' ? 'selected' : ''}>Tự động theo tháng hiện tại</option>
            ${SWM.MONTHS.map(m => `<option value="${m.m}" ${Number(p.monthTheme) === m.m ? 'selected' : ''}>${m.name} — ${m.en}</option>`).join('')}
          </select>
        </div>
        <div class="field"><label>Mục tiêu học mỗi ngày (phút)</label><input id="swmPrefMin" type="number" min="10" max="600" value="${p.dailyStudyTargetMin}"></div>
        <div class="field"><label>Mục tiêu ôn Flashcard mỗi ngày (thẻ)</label><input id="swmPrefCards" type="number" min="5" max="300" value="${p.dailyReviewGoal}"></div>
        <div class="field"><label>IELTS hiện tại / Mục tiêu</label>
          <div class="row"><input id="swmIeltsCur" type="number" step="0.5" min="1" max="9" value="${p.ieltsCurrent}" style="width:95px"><span>→</span><input id="swmIeltsTgt" type="number" step="0.5" min="1" max="9" value="${p.ieltsTarget}" style="width:95px"></div>
        </div>
        <div class="field"><label>HSK hiện tại / Mục tiêu</label>
          <div class="row"><input id="swmHskCur" type="number" min="1" max="9" value="${p.hskCurrent}" style="width:95px"><span>→</span><input id="swmHskTgt" type="number" min="1" max="9" value="${p.hskTarget}" style="width:95px"></div>
        </div>
      </div>
      <div class="formactions"><button type="button" id="swmSavePrefs">Lưu cá nhân hóa</button></div>
    `;
    settingsView.insertBefore(block, settingsView.querySelector('.notice:last-of-type'));
    document.getElementById('swmSavePrefs').onclick = () => {
      const mv = document.getElementById('swmPrefMonth').value;
      SWM.setPrefs({
        displayName: document.getElementById('swmPrefName').value.trim() || 'MinYeol',
        monthTheme: mv === 'auto' ? 'auto' : Number(mv),
        dailyStudyTargetMin: Math.max(10, Number(document.getElementById('swmPrefMin').value) || 60),
        dailyReviewGoal: Math.max(5, Number(document.getElementById('swmPrefCards').value) || 25),
        ieltsCurrent: Number(document.getElementById('swmIeltsCur').value) || 6.0,
        ieltsTarget: Number(document.getElementById('swmIeltsTgt').value) || 7.0,
        hskCurrent: Number(document.getElementById('swmHskCur').value) || 2,
        hskTarget: Number(document.getElementById('swmHskTgt').value) || 4
      });
      SWM.toast('Đã lưu cài đặt cá nhân hóa ♡', 'ok');
      render();
    };
  }

  // Upgrade JSON Export & Import to include all additive SWM stores (preserving 100% legacy compatibility)
  const jsonOut = document.getElementById('jsonOut');
  if (jsonOut) {
    jsonOut.onclick = () => {
      const payload = Object.assign({
        app: 'study-with-minyeol',
        version: 7,
        exportedAt: new Date().toISOString(),
        items,
        events,
        ...(window.IDEAS ? IDEAS.data() : {}),
        ...(window.LSX ? { lessons: LSX.A.lessons, sentences: LSX.A.sentences, logs: LSX.A.logs } : {}),
        links: window.KL ? KL.links() : [],
        lnotes: window.LNOTES ? LNOTES.all() : []
      }, SWM.exportExtraData());
      download('study-with-minyeol-backup.json', JSON.stringify(payload, null, 2), 'application/json');
      localStorage.setItem('spmBackupAt', items.length);
      render();
      status('backupStatus', 'Đã xuất JSON đầy đủ (Từ vựng, Lịch sử, IELTS, Ideas, Planner, Journal, Chinese, Balance).', 'ok');
    };
  }

  const jsonIn = document.getElementById('jsonIn');
  if (jsonIn) {
    const oldHandler = jsonIn.onchange;
    jsonIn.onchange = async e => {
      const f = e.target.files[0];
      if (!f) return;
      try {
        const raw = await f.text();
        const parsed = JSON.parse(raw);
        const extraN = SWM.importExtraData(parsed);
        // Re-create file-like event for legacy handler
        if (oldHandler) {
          await oldHandler.call(jsonIn, { target: { files: [new File([raw], f.name, { type: 'application/json' })], value: '' } });
        }
        if (extraN) {
          SWM.toast(`Đã khôi phục thêm ${extraN} nhóm dữ liệu StudywithMinYeol ♡`, 'ok');
          render();
        }
      } catch (err) {
        status('backupStatus', 'Lỗi nhập JSON: ' + err.message, 'err');
      }
      e.target.value = '';
    };
  }

  SWM.applyMonthTheme();
})();
