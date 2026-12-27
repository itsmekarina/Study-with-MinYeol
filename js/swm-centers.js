/* ===== StudywithMinYeol: IELTS Center Upgrade, Chinese HSK Center & Other Languages ===== */
(() => {
  // ===== 1. ENHANCE EXISTING IELTS LEARNING CENTER =====
  const lsView = document.getElementById('lessonsView');
  if (lsView && !document.getElementById('swmIeltsHeader')) {
    const hdr = document.createElement('div');
    hdr.id = 'swmIeltsHeader';
    hdr.style.marginBottom = '12px';
    lsView.insertBefore(hdr, lsView.firstChild.nextSibling);
  }

  function renderIeltsHeader() {
    const hdr = document.getElementById('swmIeltsHeader');
    if (!hdr) return;
    const p = SWM.getPrefs();
    const lessons = window.LSX ? LSX.live('lessons') : [];
    const sents = window.LSX ? LSX.live('sentences') : [];
    const enVocab = items.filter(x => x.lang === 'en' && x.kind !== 'Mẫu câu').length;
    const bySkill = sk => lessons.filter(l => (l.skill || '').toLowerCase().includes(sk)).length;
    hdr.innerHTML = `
      <div class="swm-kpi-grid" style="margin-bottom:10px">
        <div class="swm-kpi tint-1"><div class="swm-kpi-label">🎯 Mục tiêu IELTS</div><div class="swm-kpi-val">Band ${p.ieltsCurrent} → ${p.ieltsTarget}</div></div>
        <div class="swm-kpi tint-2"><div class="swm-kpi-label">📘 Bài học & Mẫu câu</div><div class="swm-kpi-val">${lessons.length} · ${sents.length}</div></div>
        <div class="swm-kpi tint-3"><div class="swm-kpi-label">📚 Từ vựng tiếng Anh</div><div class="swm-kpi-val">${enVocab}</div></div>
        <div class="swm-kpi tint-4"><div class="swm-kpi-label">🎧📖✍️🗣️ Kỹ năng</div><div class="swm-kpi-val" style="font-size:15px">L:${bySkill('listen')} · R:${bySkill('read')} · W:${bySkill('writ')} · S:${bySkill('speak')}</div></div>
      </div>
      <div class="chips" style="margin-bottom:8px">
        ${['', 'Listening', 'Reading', 'Writing', 'Speaking'].map(sk => `
          <button type="button" class="secondary" style="padding:5px 11px;font-size:12px" data-ielts-sk="${sk}">${sk || 'Tất cả kỹ năng'}</button>
        `).join('')}
      </div>
    `;
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-ielts-sk]');
    if (!b) return;
    const sel = document.getElementById('lsK');
    if (sel) {
      sel.value = b.dataset.ieltsSk;
      sel.dispatchEvent(new Event('input', { bubbles: true }));
    }
  });

  // ===== 2. CHINESE LEARNING CENTER (HSK + SEPARATE TRADITIONAL FOOTWEAR SPECIALIZED VOCAB) =====
  let zhTab = 'vocab';
  let zhHskFilter = '';
  let zhSearchQ = '';
  let zhFwCatFilter = '';
  let zhFwSearchQ = '';

  const EXTRA_FW_ZH = new Set(['差異量', '領用量', '核發量', '用量單位', '成品鞋', '鞋頭', '鞋面', '鞋底', '鞋帶', '鞋墊', '鞋舌', '港寶', '楦頭', '中底', '膠底']);
  let _fwZhSetCache = null;
  function getFwZhSet() {
    if (_fwZhSetCache) return _fwZhSetCache;
    const s = new Set(EXTRA_FW_ZH);
    if (window.SWM_FOOTWEAR_DATA && Array.isArray(SWM_FOOTWEAR_DATA.zhTerms)) {
      SWM_FOOTWEAR_DATA.zhTerms.forEach(t => { if (t && t.zh) s.add(String(t.zh).trim()); });
    }
    _fwZhSetCache = s;
    return s;
  }

  function isFootwearZh(x) {
    if (!x) return false;
    const id = String(x.id || '');
    const src = String(x.source || '');
    const notes = String(x.notes || '');
    const lvl = String(x.level || '');
    const ph = String(x.phrase || '').trim();
    if (id.startsWith('fw-zh-') || src.includes('Chuyên ngành Giày') || notes.includes('#Footwear') || lvl.startsWith('Giày')) return true;
    if (ph && getFwZhSet().has(ph)) return true;
    return false;
  }

  function renderChinese() {
    const el = document.getElementById('chineseView');
    if (!el) return;
    const p = SWM.getPrefs();
    const data = SWM.getChinese();
    const allZhWords = items.filter(x => x.lang === 'zh' && x.kind !== 'Mẫu câu');
    const fwZhWords = allZhWords.filter(isFootwearZh);
    const hskWords = allZhWords.filter(x => !isFootwearZh(x));
    const qLower = zhSearchQ.trim().toLowerCase();
    const filteredHsk = hskWords.filter(x =>
      (!zhHskFilter || (x.level || '').toUpperCase().includes(zhHskFilter)) &&
      (!qLower || [x.phrase, x.pronunciation, x.meaning, x.definition, x.synonyms, x.notes].some(s => String(s || '').toLowerCase().includes(qLower)))
    );

    const fwQLower = zhFwSearchQ.trim().toLowerCase();
    const fwTopics = [...new Set(fwZhWords.map(x => x.topic || '').filter(Boolean))];
    const filteredFw = fwZhWords.filter(x =>
      (!zhFwCatFilter || (x.topic || '') === zhFwCatFilter) &&
      (!fwQLower || [x.phrase, x.pronunciation, x.meaning, x.definition, x.example, x.notes, x.topic].some(s => String(s || '').toLowerCase().includes(fwQLower)))
    );

    let body = '';
    if (zhTab === 'vocab') {
      body = `
        <div class="panel">
          <div class="panel-head">
            <h3>🀄 Từ vựng HSK (Giản thể · Kho dùng chung EN · 中文 · VI)</h3>
            <div class="row">
              <input id="zhSearchQ" value="${esc(zhSearchQ)}" placeholder="🔍 Tìm chữ Hán, Pinyin, tiếng Việt, English..." style="min-width:200px;flex:1">
              <select id="zhHskSel" style="width:auto">
                <option value="">Mọi cấp HSK (${hskWords.length})</option>
                ${[1, 2, 3, 4, 5, 6].map(n => `<option value="HSK ${n}" ${zhHskFilter === 'HSK ' + n ? 'selected' : ''}>HSK ${n}</option>`).join('')}
              </select>
              <button type="button" data-zh-act="addWord">＋ Thêm từ HSK</button>
              <button type="button" class="soft" data-zh-act="fcZh">🧠 Ôn Flashcard 中文</button>
            </div>
          </div>
          ${filteredHsk.length ? `<div class="table-wrap"><table>
            <thead><tr><th style="width:40px"></th><th>Chữ Hán</th><th>Pinyin</th><th>Nghĩa Việt · 🇬🇧 English</th><th style="width:76px">HSK</th><th style="width:56px"></th></tr></thead>
            <tbody>${filteredHsk.map(w => `<tr>
              <td><button class="icon" data-speak="${esc(w.id)}">🔊</button></td>
              <td><strong class="lnk" data-open="${esc(w.id)}" style="font-size:18px">${esc(w.phrase)}</strong></td>
              <td style="font-size:12.5px">${esc(w.pronunciation || '—')}</td>
              <td>
                <div>${esc(w.meaning || '—')}</div>
                ${w.definition ? `<div class="small" style="color:var(--accent);font-weight:600;margin-top:2px">${esc(w.definition)}</div>` : ''}
                ${w.example ? `<div class="small">${esc(w.example)}</div>` : ''}
              </td>
              <td><span class="pill">${esc(w.level || 'HSK')}</span></td>
              <td><button class="secondary" style="padding:4px 8px;font-size:12px" data-edit="${esc(w.id)}">Sửa</button></td>
            </tr>`).join('')}</tbody>
          </table></div>` : '<div class="empty">Không tìm thấy từ HSK phù hợp. Từ vựng Chuyên ngành Giày (Phồn thể) được lưu tách riêng ở tab “👟 Chuyên ngành Giày · 繁體” bên cạnh nhé ♡</div>'}
        </div>
      `;
    } else if (zhTab === 'footwear_zh') {
      body = `
        <div class="panel">
          <div class="panel-head">
            <div>
              <h3 style="margin-bottom:4px">👟 Từ vựng Chuyên ngành Giày · 繁體中文 (Phồn thể)</h3>
              <div class="small" style="color:var(--muted)">Lưu riêng biệt với HSK · Toàn bộ ${fwZhWords.length} thuật ngữ đều là <b>Chữ Phồn thể (Traditional Chinese)</b>, đồng bộ trực tiếp với Kho từ vựng &amp; Mô hình 3D Giày.</div>
            </div>
            <div class="row">
              <button type="button" class="soft" data-open-footwear-3d="1">🧊 Mở Mô hình 3D Giày</button>
              <button type="button" data-zh-act="addFwWord">＋ Thêm từ Phồn thể</button>
            </div>
          </div>
          <div class="row" style="margin-bottom:10px;gap:8px;flex-wrap:wrap">
            <input id="zhFwSearchQ" value="${esc(zhFwSearchQ)}" placeholder="🔍 Tìm Phồn thể (鞋頭, 港寶...), Pinyin, tiếng Việt, English, mã #01..." style="min-width:220px;flex:1">
            <select id="zhFwCatSel" style="width:auto;max-width:260px">
              <option value="">Tất cả nhóm chuyên ngành (${fwZhWords.length})</option>
              ${fwTopics.map(t => `<option value="${esc(t)}" ${zhFwCatFilter === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}
            </select>
          </div>
          ${filteredFw.length ? `<div class="table-wrap"><table>
            <thead><tr><th style="width:40px"></th><th>繁體中文 (Phồn thể)</th><th>Pinyin</th><th>Nghĩa Việt · 🇬🇧 English</th><th style="width:120px">Nhóm / 3D</th><th style="width:54px"></th></tr></thead>
            <tbody>${filteredFw.map(w => {
              const codeMatch = String(w.example || w.notes || '').match(/#\d{2}/);
              const partCode = codeMatch ? codeMatch[0] : '';
              return `<tr>
                <td><button class="icon" data-say="${esc(w.phrase)}" data-lang="zh-TW" title="Phát âm Phồn thể">🔊</button></td>
                <td>
                  <strong class="lnk" data-open="${esc(w.id)}" style="font-size:18px">${esc(w.phrase)}</strong>
                  <div><span class="pill" style="font-size:10px;background:#fff0f6;color:#9d2458">繁體 · Chuyên ngành</span></div>
                </td>
                <td style="font-size:12.5px">${esc(w.pronunciation || '—')}</td>
                <td>
                  <div><b>${esc(w.meaning || '—')}</b></div>
                  ${w.definition ? `<div class="small" style="color:var(--accent);font-weight:600;margin-top:2px">🇬🇧 ${esc(w.definition)}</div>` : ''}
                  ${w.example ? `<div class="small">${esc(w.example)}</div>` : ''}
                </td>
                <td>
                  <div class="small">${esc((w.topic || 'Giày').replace(/^👟\s*/, ''))}</div>
                  ${partCode ? `<button type="button" class="soft swm-xs-btn" style="margin-top:4px" data-open-footwear-part="${esc(partCode)}">🧊 Xem 3D ${esc(partCode)}</button>` : ''}
                </td>
                <td><button class="secondary" style="padding:4px 8px;font-size:12px" data-edit="${esc(w.id)}">Sửa</button></td>
              </tr>`;
            }).join('')}</tbody>
          </table></div>` : '<div class="empty">Chưa có từ chuyên ngành Giày khớp bộ lọc.</div>'}
        </div>
      `;
    } else if (zhTab === 'grammar') {
      const list = data.grammar || [];
      body = `
        <div class="panel">
          <div class="panel-head">
            <h3>🧩 Ngữ pháp & Mẫu câu tiếng Trung</h3>
            <button type="button" data-zh-act="addGrammar">＋ Thêm cấu trúc</button>
          </div>
          ${list.length ? list.map(g => `
            <div class="item-card"><div class="body">
              <p><strong>${esc(g.pattern)}</strong> <span class="pill">${esc(g.level || 'HSK')}</span></p>
              <p>${esc(g.meaning)}</p>
              ${g.example ? `<p class="small">💬 <b>Ví dụ:</b> ${esc(g.example)}</p>` : ''}
              ${g.mistake ? `<p class="small">⚠️ <b>Lỗi thường gặp:</b> ${esc(g.mistake)}</p>` : ''}
              ${g.note ? `<p class="small">📝 ${esc(g.note)}</p>` : ''}
              <div class="row"><button type="button" class="danger" data-zh-del="grammar:${esc(g.id)}">Xóa</button></div>
            </div></div>
          `).join('') : '<div class="empty">Chưa có cấu trúc ngữ pháp nào.</div>'}
        </div>
      `;
    } else if (zhTab === 'readlisten') {
      const list = [...(data.reading || []).map(x => ({ ...x, _k: 'reading' })), ...(data.listening || []).map(x => ({ ...x, _k: 'listening' }))];
      body = `
        <div class="panel">
          <div class="panel-head">
            <h3>🎧📖 Đọc & Nghe tiếng Trung</h3>
            <div class="row">
              <button type="button" data-zh-act="addRead">＋ Bài đọc</button>
              <button type="button" class="soft" data-zh-act="addListen">＋ Bài nghe</button>
            </div>
          </div>
          ${list.length ? list.map(r => `
            <div class="item-card"><div class="body">
              <p><strong>${esc(r.title)}</strong> <span class="pill">${r._k === 'reading' ? '📖 Reading' : '🎧 Listening'}</span> <span class="pill sentence">${esc(r.level || 'HSK')}</span></p>
              ${r.url ? `<p class="small"><a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">↗ Link audio / bài nguồn</a></p>` : ''}
              ${r.content ? `<p class="pre">${esc(r.content)}</p>` : ''}
              ${r.note ? `<p class="small">📝 ${esc(r.note)}</p>` : ''}
              <div class="row"><button type="button" class="danger" data-zh-del="${r._k}:${esc(r.id)}">Xóa</button></div>
            </div></div>
          `).join('') : '<div class="empty">Lưu bài đọc HSK, link podcast/audio, transcript và ghi chú tại đây nhé ♡</div>'}
        </div>
      `;
    } else if (zhTab === 'speakwrite') {
      const list = [...(data.speaking || []).map(x => ({ ...x, _k: 'speaking' })), ...(data.writing || []).map(x => ({ ...x, _k: 'writing' }))];
      body = `
        <div class="swm-dash-grid">
          <div class="panel" style="margin-bottom:0">
            <div class="panel-head">
              <h3>🗣️✍️ Luyện nói & viết đoạn</h3>
              <button type="button" data-zh-act="addWrite">＋ Thêm bài nói/viết</button>
            </div>
            ${list.length ? list.map(w => `
              <div class="item-card"><div class="body">
                <p><strong>${esc(w.title)}</strong> <span class="pill">${w._k === 'speaking' ? '🗣️ Nói' : '✍️ Viết'}</span></p>
                ${w.content ? `<p class="pre">${esc(w.content)}</p>` : ''}
                ${w.fixed ? `<p class="small">✅ <b>Bản đã sửa:</b> ${esc(w.fixed)}</p>` : ''}
                <div class="row"><button type="button" class="danger" data-zh-del="${w._k}:${esc(w.id)}">Xóa</button></div>
              </div></div>
            `).join('') : '<div class="empty">Lưu chủ đề hội thoại, đoạn văn ngắn và bản đã sửa tại đây.</div>'}
          </div>
          <div class="panel" style="margin-bottom:0">
            <h3>🖌️ Luyện viết chữ Hán</h3>
            <p class="small">Nhập 1 chữ Hán mẫu rồi tập viết trực tiếp bằng chuột hoặc ngón tay.</p>
            <div class="row" style="margin-bottom:10px">
              <input id="hanziSample" value="爱" maxlength="2" style="width:72px;font-size:24px;text-align:center">
              <button type="button" class="secondary" id="hanziClear">Xóa bảng</button>
              <button type="button" class="soft" id="hanziSpeak">🔊 Nghe phát âm</button>
            </div>
            <div style="position:relative;width:240px;height:240px;margin:0 auto">
              <div id="hanziGhost" style="position:absolute;inset:0;display:grid;place-items:center;font-size:165px;color:var(--accent-soft);pointer-events:none;user-select:none;line-height:1">爱</div>
              <canvas id="hanziCanvas" class="hanzi-pad" width="240" height="240"></canvas>
            </div>
          </div>
        </div>
      `;
    } else if (zhTab === 'mistakes') {
      const list = data.mistakes || [];
      body = `
        <div class="panel">
          <div class="panel-head">
            <h3>⚠️ Sổ lỗi thường gặp (Tiếng Trung)</h3>
            <button type="button" data-zh-act="addMistake">＋ Ghi lỗi mới</button>
          </div>
          ${list.length ? list.map(m => `
            <div class="item-card"><div class="body">
              <p>❌ <span style="color:#B22D45">${esc(m.wrong)}</span> → ✅ <b style="color:#2D6B37">${esc(m.right)}</b></p>
              ${m.note ? `<p class="small">💡 ${esc(m.note)}</p>` : ''}
              <div class="row"><button type="button" class="danger" data-zh-del="mistakes:${esc(m.id)}">Xóa</button></div>
            </div></div>
          `).join('') : '<div class="empty">Ghi lại những lỗi ngữ pháp / dùng từ hay nhầm để tránh lặp lại nhé ♡</div>'}
        </div>
      `;
    }

    el.innerHTML = `
      <div class="panel">
        <div class="panel-head">
          <h3>🇨🇳 Chinese Learning Center · HSK &amp; 繁體 Chuyên ngành</h3>
          <span class="pill sentence">HSK ${p.hskCurrent} → HSK ${p.hskTarget}</span>
        </div>
        <div class="swm-kpi-grid" style="margin-bottom:12px">
          <div class="swm-kpi tint-1"><div class="swm-kpi-label">🀄 Từ vựng HSK (Giản thể)</div><div class="swm-kpi-val">${hskWords.length}</div></div>
          <div class="swm-kpi tint-2"><div class="swm-kpi-label">👟 Chuyên ngành Giày (繁體)</div><div class="swm-kpi-val">${fwZhWords.length}</div></div>
          <div class="swm-kpi tint-3"><div class="swm-kpi-label">🧩 Ngữ pháp · Đọc &amp; Nghe</div><div class="swm-kpi-val">${(data.grammar || []).length} · ${(data.reading || []).length + (data.listening || []).length}</div></div>
          <div class="swm-kpi tint-4"><div class="swm-kpi-label">🗣️✍️ Nói &amp; Viết</div><div class="swm-kpi-val">${(data.speaking || []).length + (data.writing || []).length}</div></div>
        </div>
        <div class="seg">
          <button type="button" class="${zhTab === 'vocab' ? 'on' : ''}" data-zh-tab="vocab">🀄 Từ vựng HSK (${hskWords.length})</button>
          <button type="button" class="${zhTab === 'footwear_zh' ? 'on' : ''}" data-zh-tab="footwear_zh">👟 Chuyên ngành Giày · 繁體 (${fwZhWords.length})</button>
          <button type="button" class="${zhTab === 'grammar' ? 'on' : ''}" data-zh-tab="grammar">🧩 Ngữ pháp</button>
          <button type="button" class="${zhTab === 'readlisten' ? 'on' : ''}" data-zh-tab="readlisten">📖🎧 Đọc &amp; Nghe</button>
          <button type="button" class="${zhTab === 'speakwrite' ? 'on' : ''}" data-zh-tab="speakwrite">🗣️✍️ Nói &amp; Viết</button>
          <button type="button" class="${zhTab === 'mistakes' ? 'on' : ''}" data-zh-tab="mistakes">⚠️ Lỗi thường gặp</button>
        </div>
      </div>
      ${body}
    `;

    if (zhTab === 'speakwrite') initHanziCanvas();
  }

  function initHanziCanvas() {
    const cv = document.getElementById('hanziCanvas');
    const inp = document.getElementById('hanziSample');
    const ghost = document.getElementById('hanziGhost');
    if (!cv) return;
    const ctx = cv.getContext('2d');
    ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--swm-burgundy') || '#A52A42';
    let drawing = false;
    const pos = e => {
      const r = cv.getBoundingClientRect();
      const t = e.touches ? e.touches[0] : e;
      return [t.clientX - r.left, t.clientY - r.top];
    };
    const start = e => { drawing = true; const [x, y] = pos(e); ctx.beginPath(); ctx.moveTo(x, y); };
    const move = e => { if (!drawing) return; e.preventDefault(); const [x, y] = pos(e); ctx.lineTo(x, y); ctx.stroke(); };
    const end = () => { drawing = false; };
    cv.onmousedown = start; cv.onmousemove = move; cv.onmouseup = end; cv.onmouseleave = end;
    cv.ontouchstart = start; cv.ontouchmove = move; cv.ontouchend = end;
    document.getElementById('hanziClear').onclick = () => ctx.clearRect(0, 0, cv.width, cv.height);
    document.getElementById('hanziSpeak').onclick = () => speak({ phrase: inp.value || '爱', lang: 'zh' });
    inp.oninput = () => { ghost.textContent = inp.value || '爱'; ctx.clearRect(0, 0, cv.width, cv.height); };
  }

  // Chinese Modal Dialog
  let zhDlg = document.getElementById('swmZhDlg');
  if (!zhDlg) { zhDlg = document.createElement('dialog'); zhDlg.id = 'swmZhDlg'; document.body.appendChild(zhDlg); }

  function openZhModal(act) {
    if (act === 'addWord') {
      zhDlg.innerHTML = `
        <div class="d-head"><h3>🀄 Thêm từ vựng tiếng Trung</h3><button type="button" class="icon" id="zhX">✕</button></div>
        <div class="grid2">
          <div class="field"><label>Chữ Hán (Giản thể) *</label><input id="zwP" placeholder="VD: 学习"></div>
          <div class="field"><label>Pinyin</label><input id="zwPy" placeholder="VD: xuéxí"></div>
          <div class="field"><label>Nghĩa tiếng Việt *</label><input id="zwM" placeholder="VD: học tập"></div>
          <div class="field"><label>Cấp độ HSK</label>
            <select id="zwL"><option value="HSK 1">HSK 1</option><option value="HSK 2">HSK 2</option><option value="HSK 3" selected>HSK 3</option><option value="HSK 4">HSK 4</option><option value="HSK 5">HSK 5</option><option value="HSK 6">HSK 6</option></select>
          </div>
          <div class="field full"><label>Câu ví dụ</label><textarea id="zwE" placeholder="我每天学习中文。— Tôi học tiếng Trung mỗi ngày."></textarea></div>
          <div class="field full"><label>Ghi chú bộ thủ / cách dùng</label><textarea id="zwN"></textarea></div>
        </div>
        <div class="formactions"><button type="button" class="secondary" id="zhC">Hủy</button><button type="button" id="zhSaveWord">Lưu vào Kho từ vựng</button></div>
      `;
      zhDlg.showModal();
      document.getElementById('zhX').onclick = document.getElementById('zhC').onclick = () => zhDlg.close();
      document.getElementById('zhSaveWord').onclick = async () => {
        const phrase = document.getElementById('zwP').value.trim();
        const meaning = document.getElementById('zwM').value.trim();
        if (!phrase) return SWM.toast('Hãy nhập chữ Hán.', 'err');
        const nowIso = new Date().toISOString();
        const x = {
          id: makeId(), lang: 'zh', kind: 'Từ / cụm từ', phrase,
          pronunciation: document.getElementById('zwPy').value.trim(),
          meaning, level: document.getElementById('zwL').value,
          example: document.getElementById('zwE').value.trim(),
          notes: document.getElementById('zwN').value.trim(),
          source: 'HSK Center', status: meaning ? 'done' : 'pending',
          createdAt: nowIso, updatedAt: nowIso
        };
        items.unshift(x); persist(); send(x); zhDlg.close();
        SWM.toast('Đã lưu từ tiếng Trung vào Kho từ vựng ♡', 'ok');
        render();
      };
    } else if (act === 'addFwWord') {
      zhDlg.innerHTML = `
        <div class="d-head"><h3>👟 Thêm từ Chuyên ngành Giày (繁體 Phồn thể)</h3><button type="button" class="icon" id="zhX">✕</button></div>
        <div class="grid2">
          <div class="field"><label>Chữ Phồn thể (繁體中文) *</label><input id="zfwP" placeholder="VD: 鞋頭, 港寶"></div>
          <div class="field"><label>Pinyin</label><input id="zfwPy" placeholder="VD: xié tóu"></div>
          <div class="field"><label>Nghĩa tiếng Việt *</label><input id="zfwM" placeholder="VD: Mũi giày"></div>
          <div class="field"><label>Thuật ngữ Tiếng Anh</label><input id="zfwEn" placeholder="VD: Toe Box / Toe Cap"></div>
          <div class="field full"><label>Nhóm chuyên ngành</label>
            <select id="zfwCat">
              <option value="👟 Cấu trúc Mặt giày">1. Cấu trúc Mặt giày</option>
              <option value="👟 Cấu trúc Đế & Lót giày">2. Cấu trúc Đế & Lót giày</option>
              <option value="👟 Phom, Khuôn & Rập">3. Phom, Khuôn & Rập</option>
              <option value="👟 Vật liệu & Phụ liệu">4. Vật liệu & Phụ liệu</option>
              <option value="👟 Công đoạn & Máy móc">5. Công đoạn & Máy móc</option>
              <option value="👟 Lỗi & Ngoại quan">6. Lỗi & Ngoại quan</option>
            </select>
          </div>
          <div class="field full"><label>Ghi chú / Mã sơ đồ (#01..#47)</label><input id="zfwN" placeholder="VD: Sơ đồ #01"></div>
        </div>
        <div class="formactions"><button type="button" class="secondary" id="zhC">Hủy</button><button type="button" id="zhSaveFwWord">Lưu từ Phồn thể</button></div>
      `;
      zhDlg.showModal();
      document.getElementById('zhX').onclick = document.getElementById('zhC').onclick = () => zhDlg.close();
      document.getElementById('zhSaveFwWord').onclick = async () => {
        const phrase = document.getElementById('zfwP').value.trim();
        const meaning = document.getElementById('zfwM').value.trim();
        if (!phrase) return SWM.toast('Hãy nhập chữ Phồn thể.', 'err');
        const nowIso = new Date().toISOString();
        const noteTxt = document.getElementById('zfwN').value.trim();
        const x = {
          id: 'fw-zh-u-' + Date.now(), lang: 'zh', kind: 'Từ / cụm từ', phrase,
          pronunciation: document.getElementById('zfwPy').value.trim(),
          meaning, definition: document.getElementById('zfwEn').value.trim(),
          level: 'Giày · Chuyên ngành',
          topic: document.getElementById('zfwCat').value,
          example: noteTxt ? ('📌 ' + noteTxt) : '',
          notes: [noteTxt, '#Footwear', '#ChuyenNganh', '#PhanThe'].filter(Boolean).join(' · '),
          source: 'Chuyên ngành Giày (繁體)', status: meaning ? 'done' : 'pending',
          createdAt: nowIso, updatedAt: nowIso
        };
        items.unshift(x); persist(); send(x); zhDlg.close();
        SWM.toast('Đã lưu từ Chuyên ngành Giày (繁體) — tách riêng khỏi HSK ♡', 'ok');
        renderChinese();
      };
    } else if (act === 'addGrammar') {
      zhDlg.innerHTML = `
        <div class="d-head"><h3>🧩 Thêm cấu trúc ngữ pháp</h3><button type="button" class="icon" id="zhX">✕</button></div>
        <div class="grid2">
          <div class="field"><label>Cấu trúc *</label><input id="zgP" placeholder="VD: 一边……一边……"></div>
          <div class="field"><label>Cấp HSK</label><input id="zgL" value="HSK 3"></div>
          <div class="field full"><label>Giải thích (tiếng Việt) *</label><textarea id="zgM"></textarea></div>
          <div class="field full"><label>Câu ví dụ</label><textarea id="zgE"></textarea></div>
          <div class="field full"><label>Lỗi thường gặp</label><input id="zgW"></div>
        </div>
        <div class="formactions"><button type="button" class="secondary" id="zhC">Hủy</button><button type="button" id="zhSaveG">Lưu</button></div>
      `;
      zhDlg.showModal();
      document.getElementById('zhX').onclick = document.getElementById('zhC').onclick = () => zhDlg.close();
      document.getElementById('zhSaveG').onclick = () => {
        const pattern = document.getElementById('zgP').value.trim();
        if (!pattern) return SWM.toast('Hãy nhập cấu trúc.', 'err');
        const d = SWM.getChinese();
        d.grammar.unshift({ id: 'zhg-' + Date.now(), pattern, level: document.getElementById('zgL').value.trim(), meaning: document.getElementById('zgM').value.trim(), example: document.getElementById('zgE').value.trim(), mistake: document.getElementById('zgW').value.trim() });
        SWM.saveChinese(d); zhDlg.close(); SWM.toast('Đã lưu ngữ pháp ♡', 'ok'); renderChinese();
      };
    } else if (act === 'addRead' || act === 'addListen' || act === 'addWrite') {
      const k = act === 'addRead' ? 'reading' : act === 'addListen' ? 'listening' : 'writing';
      zhDlg.innerHTML = `
        <div class="d-head"><h3>＋ Thêm bài ${k === 'reading' ? 'Đọc' : k === 'listening' ? 'Nghe' : 'Nói / Viết'}</h3><button type="button" class="icon" id="zhX">✕</button></div>
        <div class="grid2">
          <div class="field"><label>Tiêu đề *</label><input id="zrT"></div>
          <div class="field"><label>Cấp HSK</label><input id="zrL" value="HSK 3"></div>
          ${k === 'listening' ? '<div class="field full"><label>Link audio / video</label><input id="zrU" placeholder="https://..."></div>' : ''}
          <div class="field full"><label>Nội dung / Transcript</label><textarea id="zrC" rows="4"></textarea></div>
          ${k === 'writing' ? '<div class="field full"><label>Bản đã sửa (nếu có)</label><textarea id="zrF" rows="3"></textarea></div>' : ''}
          <div class="field full"><label>Ghi chú</label><input id="zrN"></div>
        </div>
        <div class="formactions"><button type="button" class="secondary" id="zhC">Hủy</button><button type="button" id="zhSaveR">Lưu</button></div>
      `;
      zhDlg.showModal();
      document.getElementById('zhX').onclick = document.getElementById('zhC').onclick = () => zhDlg.close();
      document.getElementById('zhSaveR').onclick = () => {
        const title = document.getElementById('zrT').value.trim();
        if (!title) return SWM.toast('Hãy nhập tiêu đề.', 'err');
        const d = SWM.getChinese();
        if (!d[k]) d[k] = [];
        d[k].unshift({ id: 'zhr-' + Date.now(), title, level: document.getElementById('zrL').value.trim(), url: document.getElementById('zrU')?.value.trim() || '', content: document.getElementById('zrC').value.trim(), fixed: document.getElementById('zrF')?.value.trim() || '', note: document.getElementById('zrN').value.trim() });
        SWM.saveChinese(d); zhDlg.close(); SWM.toast('Đã lưu bài học tiếng Trung ♡', 'ok'); renderChinese();
      };
    } else if (act === 'addMistake') {
      zhDlg.innerHTML = `
        <div class="d-head"><h3>⚠️ Ghi lỗi thường gặp</h3><button type="button" class="icon" id="zhX">✕</button></div>
        <div class="field"><label>Câu / cách dùng sai *</label><input id="zmW"></div>
        <div class="field" style="margin-top:8px"><label>Cách dùng đúng *</label><input id="zmR"></div>
        <div class="field" style="margin-top:8px"><label>Giải thích ngắn</label><textarea id="zmN"></textarea></div>
        <div class="formactions"><button type="button" class="secondary" id="zhC">Hủy</button><button type="button" id="zhSaveM">Lưu</button></div>
      `;
      zhDlg.showModal();
      document.getElementById('zhX').onclick = document.getElementById('zhC').onclick = () => zhDlg.close();
      document.getElementById('zhSaveM').onclick = () => {
        const wrong = document.getElementById('zmW').value.trim(), right = document.getElementById('zmR').value.trim();
        if (!wrong || !right) return SWM.toast('Hãy nhập cả câu sai và câu đúng.', 'err');
        const d = SWM.getChinese();
        d.mistakes.unshift({ id: 'zhm-' + Date.now(), wrong, right, note: document.getElementById('zmN').value.trim() });
        SWM.saveChinese(d); zhDlg.close(); SWM.toast('Đã lưu lỗi thường gặp ♡', 'ok'); renderChinese();
      };
    }
  }

  // ===== 3. OTHER LANGUAGES HUB =====
  function renderLanguages() {
    const el = document.getElementById('languagesView');
    if (!el) return;
    const list = SWM.getLanguages();
    el.innerHTML = `
      <div class="panel">
        <div class="panel-head">
          <h3>🌍 Ngôn ngữ khác (Multilingual Hub)</h3>
          <button type="button" id="addLangBtn">＋ Thêm ngôn ngữ mới</button>
        </div>
        <p class="small">StudywithMinYeol dùng một Kho từ vựng và Flashcard thống nhất cho mọi ngôn ngữ. Bạn có thể bật hoặc thêm tiếng Nhật, Hàn, Pháp, Đức, Tây Ban Nha… bất cứ lúc nào.</p>
        <div class="swm-grid2" style="margin-top:12px">
          ${list.map(l => {
            const cnt = items.filter(x => x.lang === l.code && x.kind !== 'Mẫu câu').length;
            return `<div class="panel" style="margin-bottom:0">
              <div class="panel-head">
                <h3 style="font-size:20px">${esc(l.flag || '🌐')} ${esc(l.name)} <span class="small">(${esc(l.native || l.code)})</span></h3>
                <span class="pill">${esc(l.system || 'CEFR')}: ${esc(l.current || '—')} → ${esc(l.target || '—')}</span>
              </div>
              <p class="small">📚 <b>${cnt}</b> từ vựng trong Kho</p>
              <div class="row" style="margin-top:8px">
                <button type="button" class="soft" data-lang-go="lib:${esc(l.code)}">📚 Xem từ vựng</button>
                <button type="button" class="secondary" data-lang-go="fc:${esc(l.code)}">🧠 Ôn Flashcard</button>
                ${!['en', 'zh'].includes(l.code) ? `<button type="button" class="danger" data-lang-del="${esc(l.code)}">Xóa</button>` : ''}
              </div>
            </div>`;
          }).join('')}
        </div>
      </div>
    `;
  }

  document.addEventListener('click', e => {
    const fw3d = e.target.closest('[data-open-footwear-3d]');
    if (fw3d) {
      setView('footwear');
      if (window.SWM_FOOTWEAR && SWM_FOOTWEAR.openTab) SWM_FOOTWEAR.openTab('3d');
      return;
    }
    const fwPart = e.target.closest('[data-open-footwear-part]');
    if (fwPart) {
      const code = fwPart.dataset.openFootwearPart;
      setView('footwear');
      if (window.SWM_FOOTWEAR && SWM_FOOTWEAR.focusPart) SWM_FOOTWEAR.focusPart(code);
      return;
    }
    const zt = e.target.closest('[data-zh-tab]');
    if (zt) { zhTab = zt.dataset.zhTab; renderChinese(); return; }
    const za = e.target.closest('[data-zh-act]');
    if (za) {
      if (za.dataset.zhAct === 'fcZh') {
        setView('review');
        document.getElementById('rLang').value = 'zh';
        buildDeck();
      } else openZhModal(za.dataset.zhAct);
      return;
    }
    const zd = e.target.closest('[data-zh-del]');
    if (zd) {
      if (!confirm('Xóa mục này?')) return;
      const [k, id] = zd.dataset.zhDel.split(':');
      const d = SWM.getChinese();
      d[k] = (d[k] || []).filter(x => x.id !== id);
      SWM.saveChinese(d);
      renderChinese();
      return;
    }
    const lg = e.target.closest('[data-lang-go]');
    if (lg) {
      const [mode, code] = lg.dataset.langGo.split(':');
      if (mode === 'lib') {
        setView('library');
        const sel = document.getElementById('libLang');
        if (sel) { sel.value = langs[code] ? code : 'other'; render(); }
      } else {
        setView('review');
        const sel = document.getElementById('rLang');
        if (sel) { sel.value = langs[code] ? code : 'other'; buildDeck(); }
      }
      return;
    }
    const ldel = e.target.closest('[data-lang-del]');
    if (ldel) {
      if (!confirm('Xóa ngôn ngữ này khỏi danh sách? (Từ vựng đã lưu không bị xóa.)')) return;
      SWM.saveLanguages(SWM.getLanguages().filter(x => x.code !== ldel.dataset.langDel));
      renderLanguages();
      return;
    }
    if (e.target.id === 'addLangBtn') {
      zhDlg.innerHTML = `
        <div class="d-head"><h3>🌍 Thêm ngôn ngữ mới</h3><button type="button" class="icon" id="zhX">✕</button></div>
        <div class="grid2">
          <div class="field"><label>Mã ngôn ngữ (VD: de, es)</label><input id="nlCode" placeholder="es"></div>
          <div class="field"><label>Cờ (Emoji)</label><input id="nlFlag" value="🇪🇸"></div>
          <div class="field"><label>Tên tiếng Việt *</label><input id="nlName" placeholder="Tiếng Tây Ban Nha"></div>
          <div class="field"><label>Tên bản ngữ</label><input id="nlNat" placeholder="Español"></div>
          <div class="field"><label>Hệ cấp độ</label><input id="nlSys" value="CEFR"></div>
          <div class="field"><label>Mục tiêu</label><input id="nlTgt" placeholder="B1"></div>
        </div>
        <div class="formactions"><button type="button" class="secondary" id="zhC">Hủy</button><button type="button" id="nlSave">Thêm ngôn ngữ</button></div>
      `;
      zhDlg.showModal();
      document.getElementById('zhX').onclick = document.getElementById('zhC').onclick = () => zhDlg.close();
      document.getElementById('nlSave').onclick = () => {
        const code = document.getElementById('nlCode').value.trim().toLowerCase();
        const name = document.getElementById('nlName').value.trim();
        if (!code || !name) return SWM.toast('Hãy nhập mã và tên ngôn ngữ.', 'err');
        const list = SWM.getLanguages();
        if (list.some(x => x.code === code)) return SWM.toast('Ngôn ngữ này đã tồn tại.', 'err');
        list.push({ code, name, native: document.getElementById('nlNat').value.trim() || name, flag: document.getElementById('nlFlag').value.trim() || '🌐', system: document.getElementById('nlSys').value.trim() || 'CEFR', current: 'A1', target: document.getElementById('nlTgt').value.trim() || 'B1', active: true });
        SWM.saveLanguages(list);
        langs[code] = name;
        zhDlg.close();
        SWM.toast(`Đã thêm ${name} ♡`, 'ok');
        renderLanguages();
      };
    }
  });

  document.addEventListener('change', e => {
    if (e.target.id === 'zhHskSel') { zhHskFilter = e.target.value; renderChinese(); }
    if (e.target.id === 'zhFwCatSel') { zhFwCatFilter = e.target.value; renderChinese(); }
  });
  document.addEventListener('input', e => {
    if (e.target.id === 'zhSearchQ') {
      zhSearchQ = e.target.value;
      renderChinese();
      const inp = document.getElementById('zhSearchQ');
      if (inp) { inp.focus(); inp.setSelectionRange(zhSearchQ.length, zhSearchQ.length); }
    }
    if (e.target.id === 'zhFwSearchQ') {
      zhFwSearchQ = e.target.value;
      renderChinese();
      const inp = document.getElementById('zhFwSearchQ');
      if (inp) { inp.focus(); inp.setSelectionRange(zhFwSearchQ.length, zhFwSearchQ.length); }
    }
  });

  SWM.registerView('chinese', renderChinese);
  SWM.registerView('languages', renderLanguages);

  const origRender = window.render;
  window.render = function () {
    origRender();
    if (view === 'lessons') renderIeltsHeader();
  };
})();
