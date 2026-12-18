/* ===== StudywithMinYeol Upgrades: Vocabulary Bank & SRS Flashcards ===== */
(() => {
  // Extend FIELDS safely (additive, backward-compatible with existing localStorage & Apps Script)
  ['favorite', 'difficult', 'difficulty', 'level', 'pos', 'relatedStructures'].forEach(f => {
    if (typeof FIELDS !== 'undefined' && !FIELDS.includes(f)) FIELDS.push(f);
  });

  // ===== 1. VOCABULARY BANK UPGRADES =====
  const libView = document.getElementById('libraryView');
  if (libView && !document.getElementById('swmLibStats')) {
    const hubBar = document.createElement('div');
    hubBar.id = 'swmVocabHubBar';
    hubBar.className = 'chips';
    hubBar.style.marginBottom = '10px';
    hubBar.innerHTML = `
      <button type="button" class="soft" data-vhub="all">📚 Tất cả</button>
      <button type="button" class="secondary" data-vhub="colloc">🔗 Collocations</button>
      <button type="button" class="secondary" data-vhub="phrase">💬 Idioms & Cụm</button>
      <button type="button" class="secondary" data-vhub="phrasal">🧩 Phrasal verbs</button>
      <button type="button" class="secondary" data-vhub="confusable">🍳 Dễ nhầm</button>
      <button type="button" class="secondary" data-vhub="paraphrase">🔁 Paraphrases</button>
      <button type="button" class="secondary" data-vhub="sentences">📝 Example Sentences</button>
      <button type="button" id="vhubFcBtn">🧠 Flashcards</button>
    `;
    const statsBar = document.createElement('div');
    statsBar.id = 'swmLibStats';
    statsBar.className = 'swm-kpi-grid';
    statsBar.style.marginBottom = '12px';
    const toolbar = libView.querySelector('.toolbar');
    libView.insertBefore(hubBar, toolbar);
    libView.insertBefore(statsBar, toolbar);

    hubBar.addEventListener('click', e => {
      if (e.target.id === 'vhubFcBtn') { setView('review'); return; }
      const b = e.target.closest('[data-vhub]');
      if (!b) return;
      const v = b.dataset.vhub;
      if (v === 'paraphrase' && window.SWMNotebook) { SWMNotebook.openFilterType('paraphrase'); return; }
      if (v === 'sentences' && window.SWMNotebook) { SWMNotebook.openFilterType('sentence'); return; }
      const lk = document.getElementById('libKind');
      const lq = document.getElementById('libSearch');
      if (v === 'confusable') {
        if (lk) lk.value = '';
        if (lq) lq.value = 'Dễ nhầm';
      } else {
        if (lq && lq.value === 'Dễ nhầm') lq.value = '';
        if (lk) lk.value = v === 'all' ? '' : v;
      }
      render();
    });

    // Extra filters & CSV import right inside toolbar
    toolbar.insertAdjacentHTML('beforeend', `
      <select id="libFavDiff">
        <option value="">Tất cả mục</option>
        <option value="fav">⭐ Yêu thích</option>
        <option value="diff">🔥 Từ khó</option>
      </select>
      <select id="libSort">
        <option value="newest">Mới nhất</option>
        <option value="oldest">Cũ nhất</option>
        <option value="az">A → Z</option>
        <option value="za">Z → A</option>
      </select>
      <label class="secondary" style="padding:8px 13px;border:1px solid var(--swm-border);border-radius:999px;cursor:pointer;font-size:13px;font-weight:700;display:inline-flex;align-items:center;gap:5px">
        📥 Nhập CSV<input id="swmCsvIn" type="file" accept=".csv,text/csv" hidden>
      </label>
    `);

    ['libFavDiff', 'libSort'].forEach(id => {
      document.getElementById(id).addEventListener('change', () => render());
    });

    // CSV Import handler (non-destructive merge)
    document.getElementById('swmCsvIn').addEventListener('change', async e => {
      const f = e.target.files[0];
      if (!f) return;
      try {
        const text = (await f.text()).replace(/^\ufeff/, '');
        const rows = parseCsv(text);
        if (rows.length < 2) throw new Error('File CSV trống hoặc thiếu tiêu đề.');
        const head = rows[0].map(h => h.trim().toLowerCase());
        const idx = (...names) => names.map(n => head.indexOf(n)).find(i => i >= 0) ?? -1;
        const iPhrase = idx('phrase', 'word', 'term', 'từ', 'nội dung gốc');
        const iMean = idx('meaning', 'translation', 'nghĩa');
        const iLang = idx('lang', 'language', 'ngôn ngữ');
        const iPron = idx('pronunciation', 'pinyin', 'ipa', 'phiên âm');
        const iTopic = idx('topic', 'chủ đề');
        const iEx = idx('example', 'ví dụ');
        const iLevel = idx('level', 'level_tag', 'cấp độ');
        if (iPhrase < 0) throw new Error('Không tìm thấy cột "phrase" hoặc "word" trong CSV.');
        let added = 0;
        for (let r = 1; r < rows.length; r++) {
          const row = rows[r];
          const phrase = (row[iPhrase] || '').trim();
          if (!phrase) continue;
          const lang = (iLang >= 0 && langs[row[iLang]?.trim()]) ? row[iLang].trim() : (detect(phrase) || 'en');
          if (items.some(x => x.lang === lang && norm(x.phrase) === norm(phrase))) continue;
          const nowIso = new Date().toISOString();
          items.unshift({
            id: makeId(),
            lang,
            kind: 'Từ / cụm từ',
            phrase,
            meaning: iMean >= 0 ? (row[iMean] || '').trim() : '',
            pronunciation: iPron >= 0 ? (row[iPron] || '').trim() : '',
            topic: iTopic >= 0 ? (row[iTopic] || '').trim() : '',
            example: iEx >= 0 ? (row[iEx] || '').trim() : '',
            level: iLevel >= 0 ? (row[iLevel] || '').trim() : '',
            source: 'CSV Import',
            status: (iMean >= 0 && (row[iMean] || '').trim()) ? 'done' : 'pending',
            createdAt: nowIso,
            updatedAt: nowIso
          });
          added++;
        }
        persist();
        render();
        SWM.toast(`Đã nhập ${added} từ vựng mới từ CSV ♡`, 'ok');
      } catch (err) {
        SWM.toast('Lỗi nhập CSV: ' + err.message, 'err');
      }
      e.target.value = '';
    });
  }

  function parseCsv(text) {
    const rows = [];
    let row = [], cur = '', inQ = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i], n = text[i + 1];
      if (inQ) {
        if (c === '"' && n === '"') { cur += '"'; i++; }
        else if (c === '"') inQ = false;
        else cur += c;
      } else {
        if (c === '"') inQ = true;
        else if (c === ',') { row.push(cur); cur = ''; }
        else if (c === '\r' && n === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; i++; }
        else if (c === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
        else cur += c;
      }
    }
    if (cur.length || row.length) { row.push(cur); rows.push(row); }
    return rows;
  }

  // Add Level, Part of Speech, Difficulty, Favorite & Difficult controls to #editView
  const eTopic = document.getElementById('eTopic');
  if (eTopic && !document.getElementById('eLevel')) {
    eTopic.closest('.field').insertAdjacentHTML('afterend', `
      <div class="field"><label>Cấp độ (IELTS / HSK / JLPT…)</label><input id="eLevel" placeholder="VD: IELTS 7.0, HSK 3, B2"></div>
      <div class="field"><label>Từ loại (Part of speech)</label><input id="ePos" placeholder="VD: noun, verb, adj, idiom"></div>
      <div class="field"><label>Độ khó (1–5)</label>
        <select id="eDifficulty"><option value="">Chưa đặt</option><option value="1">1 · Rất dễ</option><option value="2">2 · Dễ</option><option value="3">3 · Trung bình</option><option value="4">4 · Khó</option><option value="5">5 · Rất khó</option></select>
      </div>
      <div class="field"><label>Đánh dấu nhanh</label>
        <div class="row" style="margin-top:4px">
          <label class="chk" style="margin:0"><input type="checkbox" id="eFav"> ⭐ Yêu thích</label>
          <label class="chk" style="margin:0"><input type="checkbox" id="eDiff"> 🔥 Từ khó</label>
        </div>
      </div>
      <div class="field" id="eRelStructBox">
        <label>🧩 Related Structures (riêng cho từ này — thêm / sửa / xóa / thay thế tự do)</label>
        <div id="eRelStructList" style="display:flex;flex-direction:column;gap:6px;margin-bottom:6px"></div>
        <div class="row" style="gap:6px">
          <input id="eRelStructIn" placeholder="Nhập cấu trúc mới (VD: be rich in + N)..." style="flex:1">
          <button type="button" class="soft" id="eRelStructAdd">＋ Thêm</button>
          <button type="button" class="secondary" id="eRelStructClear" title="Xóa tất cả cấu trúc của từ này">🗑️ Xóa hết</button>
        </div>
      </div>
    `);

    // Isolated per-edit array (ALWAYS reset cleanly from the opened item — never leaks from previous items!)
    let activeRelStructs = [];
    function renderEditRelStructs() {
      const box = document.getElementById('eRelStructList');
      if (!box) return;
      if (!activeRelStructs.length) {
        box.innerHTML = '<div class="small">Chưa có cấu trúc liên quan cho từ này.</div>';
        return;
      }
      box.innerHTML = activeRelStructs.map((st, idx) => `
        <div class="row" style="gap:6px;align-items:center">
          <input type="text" class="e-rel-st-edit" data-ridx="${idx}" value="${esc(st)}" style="flex:1">
          <button type="button" class="icon" data-rdel="${idx}" title="Xóa cấu trúc này">✕</button>
        </div>
      `).join('');
    }

    document.getElementById('eRelStructList').addEventListener('input', e => {
      const inp = e.target.closest('.e-rel-st-edit');
      if (inp) activeRelStructs[Number(inp.dataset.ridx)] = inp.value;
    });
    document.getElementById('eRelStructList').addEventListener('click', e => {
      const del = e.target.closest('[data-rdel]');
      if (del) {
        activeRelStructs.splice(Number(del.dataset.rdel), 1);
        renderEditRelStructs();
      }
    });
    document.getElementById('eRelStructAdd').addEventListener('click', () => {
      const inp = document.getElementById('eRelStructIn');
      const val = (inp.value || '').trim();
      if (!val) return;
      activeRelStructs.push(val);
      inp.value = '';
      renderEditRelStructs();
    });
    document.getElementById('eRelStructClear').addEventListener('click', () => {
      activeRelStructs = [];
      renderEditRelStructs();
    });

    const origEdit = window.editItem;
    window.editItem = function (id) {
      // Strictly reset state before loading item so previous item's structures NEVER leak!
      activeRelStructs = [];
      const inp = document.getElementById('eRelStructIn');
      if (inp) inp.value = '';
      origEdit(id);
      const x = items.find(a => a.id === id);
      if (!x) return;
      document.getElementById('eLevel').value = x.level || '';
      document.getElementById('ePos').value = x.pos || '';
      document.getElementById('eDifficulty').value = x.difficulty || '';
      document.getElementById('eFav').checked = x.favorite === '1' || x.favorite === true;
      document.getElementById('eDiff').checked = x.difficult === '1' || x.difficult === true;
      activeRelStructs = Array.isArray(x.relatedStructures) ? x.relatedStructures.slice() : [];
      renderEditRelStructs();
    };

    document.getElementById('eSave').addEventListener('click', () => {
      const x = items.find(a => a.id === document.getElementById('eId').value);
      if (!x) return;
      const pendingIn = (document.getElementById('eRelStructIn')?.value || '').trim();
      if (pendingIn) activeRelStructs.push(pendingIn);
      x.level = document.getElementById('eLevel').value.trim();
      x.pos = document.getElementById('ePos').value.trim();
      x.difficulty = document.getElementById('eDifficulty').value;
      x.favorite = document.getElementById('eFav').checked ? '1' : '';
      x.difficult = document.getElementById('eDiff').checked ? '1' : '';
      x.relatedStructures = activeRelStructs.map(s => String(s || '').trim()).filter(Boolean);
      activeRelStructs = [];
      if (document.getElementById('eRelStructIn')) document.getElementById('eRelStructIn').value = '';
      persist();
    }, true);
  }

  // ===== 2. FLASHCARDS UPGRADES (4-button SRS + Daily Goal + Flip Animation) =====
  const revView = document.getElementById('reviewView');
  if (revView && !document.getElementById('swmFcHeader')) {
    const fcBar = document.createElement('div');
    fcBar.id = 'swmFcHeader';
    fcBar.className = 'swm-kpi-grid';
    fcBar.style.marginBottom = '12px';
    const rToolbar = revView.querySelector('.toolbar');
    revView.insertBefore(fcBar, rToolbar);

    // Add Difficult-only & Favorite-only review modes
    const rMode = document.getElementById('rMode');
    if (rMode) {
      rMode.insertAdjacentHTML('beforeend', `
        <option value="difficult">🔥 Chỉ từ khó</option>
        <option value="favorite">⭐ Chỉ yêu thích</option>
      `);
    }

    // Upgrade 3-button rating bar to 4-button SM-2 (Again / Hard / Good / Easy)
    const rRate = document.getElementById('rRate');
    if (rRate) {
      rRate.innerHTML = `
        <button class="again" data-rate="0">😵 Quên (1)<small id="ivl0">10 phút</small></button>
        <button class="hard"  data-rate="1">🤔 Khó (2)<small id="ivl1">1 ngày</small></button>
        <button class="good"  data-rate="2">😊 Tốt (3)<small id="ivl2">3 ngày</small></button>
        <button class="easy"  data-rate="3">🌟 Dễ (4)<small id="ivl3">7 ngày</small></button>
      `;
    }

    // Override buildDeck & rate to support 4 ratings + difficult/favorite modes while preserving x.srs
    const origBuildDeck = window.buildDeck;
    window.buildDeck = function () {
      const m = document.getElementById('rMode').value;
      if (m !== 'difficult' && m !== 'favorite') return origBuildDeck();
      const l = document.getElementById('rLang').value;
      const sty = document.getElementById('rStyle').value;
      const top = document.getElementById('rTopic').value;
      deck = items.filter(x =>
        x.status === 'done' && x.phrase &&
        (m === 'difficult' ? (x.difficult === '1' || x.difficult === true) : (x.favorite === '1' || x.favorite === true)) &&
        (!l || x.lang === l) &&
        (({ cloze: clozable, rev: y => !!(y.meaning || y.definition) }[sty] || (() => true))(x)) &&
        (!top || topicOf(x) === top)
      );
      deckIndex = 0; revealed = false; reviewed = 0; clearPractice(); showCard();
    };

    const origShowCard = window.showCard;
    window.showCard = function () {
      const rc = document.querySelector('.review-card');
      if (rc) {
        rc.classList.add('flipping');
        setTimeout(() => rc.classList.remove('flipping'), 180);
      }
      origShowCard();
      const x = deck[deckIndex];
      if (x && document.getElementById('ivl0')) {
        const b = x.srs ? x.srs.box : 0;
        const dHard = STEPS[Math.max(1, b)];
        const dGood = STEPS[Math.min(b + 1, STEPS.length - 1)];
        const dEasy = STEPS[Math.min(b + 2, STEPS.length - 1)];
        document.getElementById('ivl0').textContent = '10 phút';
        document.getElementById('ivl1').textContent = dHard + ' ngày';
        document.getElementById('ivl2').textContent = dGood + ' ngày';
        document.getElementById('ivl3').textContent = dEasy + ' ngày';
      }
      renderFcStats();
    };

    window.rate = function (r) {
      const x = deck[deckIndex];
      if (!x || !revealed) return;
      const b = x.srs ? x.srs.box : 0;
      const nb = r === 0 ? 0 : r === 1 ? Math.max(1, b) : r === 2 ? Math.min(b + 1, STEPS.length - 1) : Math.min(b + 2, STEPS.length - 1);
      x.srs = { box: nb, due: new Date(Date.now() + (r === 0 ? 6e5 : STEPS[nb] * DAY)).toISOString() };
      if (r === 0) x.difficult = '1';
      else if (r === 3 && nb >= 3) x.difficult = '';
      persist();
      logEv(x.id, {
        type: 'review',
        result: r === 0 ? 'fail' : r === 1 ? 'part' : 'ok',
        mine: document.getElementById('rMine').value.trim(),
        fixed: document.getElementById('rFixed').value.trim(),
        error: document.getElementById('rErr').value.trim(),
        check: document.getElementById('rCheck').checked
      });
      clearPractice();
      deck.splice(deckIndex, 1);
      if (r === 0) deck.push(x);
      else reviewed++;
      if (deckIndex >= deck.length) deckIndex = 0;
      revealed = false;
      showCard();
      render();
    };

    document.addEventListener('keydown', e => {
      if (view !== 'review' || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      if (e.key === '4') rate(3);
    });
  }

  function renderFcStats() {
    const fcBar = document.getElementById('swmFcHeader');
    if (!fcBar) return;
    const totalCards = items.filter(x => x.status === 'done' && x.phrase).length;
    const due = dueList().length;
    const mastered = items.filter(x => x.srs && x.srs.box >= 3).length;
    const today = SWM.todayKey();
    const doneToday = events.filter(e => !e.deleted && e.type === 'review' && (e.at || '').slice(0, 10) === today).length;
    const goal = SWM.getPrefs().dailyReviewGoal || 25;
    fcBar.innerHTML = `
      <div class="swm-kpi tint-1"><div class="swm-kpi-label">🗂 Tổng thẻ</div><div class="swm-kpi-val">${totalCards}</div></div>
      <div class="swm-kpi tint-2"><div class="swm-kpi-label">⏰ Đến hạn hôm nay</div><div class="swm-kpi-val">${due}</div></div>
      <div class="swm-kpi tint-3"><div class="swm-kpi-label">🌟 Đã thành thạo</div><div class="swm-kpi-val">${mastered}</div></div>
      <div class="swm-kpi tint-4"><div class="swm-kpi-label">🎯 Ôn hôm nay</div><div class="swm-kpi-val">${doneToday}/${goal}</div></div>
    `;
  }

  // Enhance Library rendering with stats, favorite/difficult filters, sorting, and inline star/flame buttons
  function enhanceLibrary() {
    const statsBar = document.getElementById('swmLibStats');
    if (statsBar) {
      const words = items.filter(x => x.kind !== 'Mẫu câu');
      const favs = words.filter(x => x.favorite === '1' || x.favorite === true).length;
      const diffs = words.filter(x => x.difficult === '1' || x.difficult === true).length;
      const mastered = words.filter(x => x.srs && x.srs.box >= 3).length;
      statsBar.innerHTML = `
        <div class="swm-kpi tint-1"><div class="swm-kpi-label">📚 Tổng từ vựng</div><div class="swm-kpi-val">${words.length}</div></div>
        <div class="swm-kpi tint-2"><div class="swm-kpi-label">✅ Đã thuộc</div><div class="swm-kpi-val">${mastered}</div></div>
        <div class="swm-kpi tint-3"><div class="swm-kpi-label">⭐ Yêu thích</div><div class="swm-kpi-val">${favs}</div></div>
        <div class="swm-kpi tint-4"><div class="swm-kpi-label">🔥 Từ khó</div><div class="swm-kpi-val">${diffs}</div></div>
      `;
    }

    if (view !== 'library') return;
    const fd = document.getElementById('libFavDiff')?.value || '';
    const srt = document.getElementById('libSort')?.value || 'newest';
    const lq = (document.getElementById('libSearch')?.value || '').toLowerCase();
    const ll = document.getElementById('libLang')?.value || '';
    const lk = document.getElementById('libKind')?.value || '';
    const st = document.getElementById('libState')?.value || '';
    const lt = document.getElementById('libTopic')?.value || '';

    let lib = items.filter(x =>
      (!lq || [x.phrase, x.meaning, x.context, x.title, x.chapter, x.notes, x.pronunciation, x.source, x.synonyms, x.antonyms, x.idioms, x.definition, x.speaking, x.writing, x.example, x.level, x.pos, sensesText6(x)].some(s => (s || '').toLowerCase().includes(lq))) &&
      (!ll || x.lang === ll) &&
      x.kind !== 'Mẫu câu' &&
      (!lk || (lk === 'auto' ? (x.auto === '1' && !x.meaning) : vtypeOf(x) === lk)) &&
      (!st || x.status === st) &&
      (!lt || topicOf(x) === lt) &&
      (!fd || (fd === 'fav' ? (x.favorite === '1' || x.favorite === true) : (x.difficult === '1' || x.difficult === true)))
    );

    if (srt === 'oldest') lib.sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
    else if (srt === 'az') lib.sort((a, b) => String(a.phrase).localeCompare(String(b.phrase)));
    else if (srt === 'za') lib.sort((a, b) => String(b.phrase).localeCompare(String(a.phrase)));

    const tbody = document.getElementById('libRows');
    if (tbody) {
      tbody.innerHTML = lib.map(x => {
        const isFav = x.favorite === '1' || x.favorite === true;
        const isDiff = x.difficult === '1' || x.difficult === true;
        const isEn = !x.lang || x.lang === 'en';
        const rawEx = (x.example || '').trim();
        const cleanEnEx = (isEn && rawEx)
          ? (window.SWM_TTS && SWM_TTS.stripVietnameseFromEnglish ? SWM_TTS.stripVietnameseFromEnglish(rawEx) : rawEx)
          : '';
        const exPreview = cleanEnEx ? (cleanEnEx.length > 110 ? cleanEnEx.slice(0, 108) + '…' : cleanEnEx) : '';
        return `<tr>
          <td style="white-space:nowrap">
            <button type="button" class="icon" data-vflag="fav:${esc(x.id)}" title="Yêu thích" style="${isFav ? 'background:#FFF1BF;color:#A67400' : 'opacity:.45'}">⭐</button>
            <button type="button" class="icon" data-vflag="diff:${esc(x.id)}" title="Từ khó" style="${isDiff ? 'background:#FDE8EC;color:#B22D45' : 'opacity:.45'}">🔥</button>
          </td>
          <td>
            <div class="swm-vocab-word-row">
              <button type="button" class="icon swm-vocab-spk" data-speak="${esc(x.id)}" aria-label="Phát âm ${esc(x.phrase)}" title="Nghe phát âm">🔊</button>
              <strong class="lnk" data-open="${esc(x.id)}">${esc(x.phrase)}</strong>
              ${x.pos ? `<span class="pill">${esc(x.pos)}</span>` : ''}
              ${x.level ? `<span class="pill sentence">${esc(x.level)}</span>` : ''}
              ${badge6(x)}
            </div>
          </td>
          <td>${esc(langs[x.lang] || x.lang)}<div class="small">${esc(topicOf(x))}</div></td>
          <td>
            <div>${esc(x.meaning || '—')}</div>
            ${x.pronunciation ? '<div class="small">' + esc(x.pronunciation) + '</div>' : ''}
            ${cleanEnEx ? `<div class="swm-vocab-ex-row"><button type="button" class="icon swm-vocab-ex-spk" data-say="${esc(cleanEnEx)}" data-lang="en" data-tts-mode="sentence" aria-label="Nghe câu ví dụ" title="Nghe câu ví dụ">🔊</button><span>${esc(exPreview)}</span></div>` : ''}
          </td>
          <td>${esc(x.source)}<div class="small">${esc(x.title || '')}${x.chapter ? ' · ' + esc(x.chapter) : ''}</div></td>
          <td><span class="pill ${x.status === 'done' ? '' : 'pending'}">${x.status === 'done' ? 'Đã xử lý' : 'Chưa xử lý'}</span></td>
          <td style="white-space:nowrap"><button type="button" class="icon" data-ev="new:${esc(x.id)}" title="Ghi nhận lần gặp">＋</button> <button type="button" class="secondary" data-edit="${esc(x.id)}">Sửa</button></td>
        </tr>`;
      }).join('');
      document.getElementById('libEmpty').classList.toggle('hidden', lib.length > 0);
    }
  }

  document.addEventListener('click', e => {
    const vf = e.target.closest('[data-vflag]');
    if (!vf) return;
    const [kind, id] = vf.dataset.vflag.split(':');
    const x = items.find(a => a.id === id);
    if (!x) return;
    if (kind === 'fav') x.favorite = (x.favorite === '1' || x.favorite === true) ? '' : '1';
    else x.difficult = (x.difficult === '1' || x.difficult === true) ? '' : '1';
    x.updatedAt = new Date().toISOString();
    persist();
    send(x);
    render();
  });

  const origRender = window.render;
  window.render = function () {
    origRender();
    enhanceLibrary();
    if (view === 'review') renderFcStats();
  };
})();
