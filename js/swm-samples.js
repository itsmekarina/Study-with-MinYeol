/* ===== StudywithMinYeol sm-v41: IELTS Sample & Template Library (Grouped by Question Type) =====
 * Groups all templates & reference essays of the SAME question type (e.g., Outweigh, Opinion,
 * Discuss Both Views) into one cohesive card with Variant Tabs so learners can compare 2-3
 * samples at once and star (⭐) their 1 favorite template to memorize!
 */
(() => {
  let smpOnlyFav = false;
  let smpSkill = '';
  let smpQType = '';
  let smpQuery = '';
  let activeVariantByGroup = {}; // groupKey -> sampleId
  let showViMap = {};
  let clozeMap = {};

  const smpDlg = document.createElement('dialog');
  smpDlg.id = 'swmSampleDlg';
  document.body.appendChild(smpDlg);

  function getSamples() {
    if (!window.SWM || typeof SWM.getNotes !== 'function') return [];
    return SWM.getNotes().filter(n => n && n.type === 'sample');
  }

  function detectSampleKind(s) {
    if (s && s.sampleKind) return s.sampleKind;
    return /\[[^\]]+\]/.test(String(s && s.mainIdea || '')) ? 'template' : 'essay';
  }

  function normalizeGroupName(qType) {
    const t = String(qType || '').trim();
    if (/advantage|disadvantage|outweigh/i.test(t)) return 'Advantages & Disadvantages / Outweigh';
    if (/discuss|both views/i.test(t)) return 'Discuss Both Views & Opinion';
    if (/opinion|agree|disagree/i.test(t)) return 'Opinion (Agree or Disagree)';
    if (/cause|solution|problem|report/i.test(t)) return 'Cause & Solution (Report Essay)';
    if (/line|trend|changing/i.test(t)) return 'Task 1 · Changing Trends (Line Graph)';
    if (/process|flow/i.test(t)) return 'Task 1 · Process / Flow Chart';
    if (/map/i.test(t)) return 'Task 1 · Map (Bản đồ)';
    if (/food|cuisine/i.test(t)) return 'Speaking Part 1 · Food & Cuisine';
    return t || 'General IELTS Sample';
  }

  function highlightBlanksHtml(text, clozeMode) {
    const safe = esc(text || '');
    return safe
      .replace(/【([^】]+)】/g, '<div class="swm-smp-sec-hd">📌 $1</div>')
      .replace(/\[([^\]]+)\]/g, (_, inner) => {
        if (clozeMode) {
          return `<button type="button" class="swm-smp-blank is-cloze" data-smp-reveal="${inner}" title="Bấm để hiện gợi ý">___</button>`;
        }
        return `<span class="swm-smp-blank">[${inner}]</span>`;
      })
      .replace(/\n/g, '<br>');
  }

  function openBlogById(blogId) {
    if (!blogId) return;
    if (window.SWM_BLOG && typeof SWM_BLOG.openBlog === 'function') {
      SWM_BLOG.openBlog(blogId);
      return;
    }
    setView('blog');
    setTimeout(() => {
      const card = document.querySelector(`[data-bl-read="${CSS.escape(blogId)}"]`);
      if (card) card.click();
    }, 80);
  }

  function shortVariantLabel(s, idx) {
    const isEssay = detectSampleKind(s) === 'essay';
    if (s.variantLabel) return (isEssay ? '📝 ' : '📐 ') + s.variantLabel;
    if (isEssay) return '📝 Tham khảo: ' + String(s.title || '').replace(/^Bài mẫu.*?:\s*/i, '').slice(0, 28);
    if (/simon/i.test(s.title || '')) return `📐 Mẫu ${idx + 1}: Simon Band 7.5–8.0`;
    if (/huahua/i.test(s.title || '')) return `📐 Mẫu ${idx + 1}: HuaHua Band 8.0`;
    if (/weshare|tự nhiên/i.test(s.title || '')) return `📐 Mẫu ${idx + 1}: Weshare Tự nhiên`;
    return `📐 Mẫu ${idx + 1}`;
  }

  function renderSamplesView() {
    const el = document.getElementById('samplesView');
    if (!el) return;
    const all = getSamples();
    const tplAll = all.filter(s => detectSampleKind(s) === 'template');
    const essayAll = all.filter(s => detectSampleKind(s) === 'essay');
    const favAll = all.filter(s => s.favorite);

    const skills = ['IELTS Writing Task 2', 'IELTS Writing Task 1', 'IELTS Speaking Part 1', 'IELTS Speaking Part 2', 'IELTS Speaking Part 3'];
    const q = smpQuery.trim().toLowerCase();

    const filtered = all.filter(s =>
      (!smpOnlyFav || s.favorite) &&
      (!smpSkill || s.skill === smpSkill) &&
      (!smpQType || normalizeGroupName(s.questionType) === smpQType) &&
      (!q || [s.title, s.question, s.questionType, s.mainIdea, s.explanation, s.notes, ...(s.tags || [])].some(v => String(v || '').toLowerCase().includes(q)))
    );

    // Group all matching samples by normalized Question Type!
    const groupsMap = new Map();
    filtered.forEach(s => {
      const gName = normalizeGroupName(s.questionType);
      if (!groupsMap.has(gName)) groupsMap.set(gName, []);
      groupsMap.get(gName).push(s);
    });

    // Sort each group: templates first (pinned/favorite first), then reference essays
    const groups = [...groupsMap.entries()].map(([gName, list]) => {
      const sorted = list.slice().sort((a, b) => {
        const ka = detectSampleKind(a) === 'template' ? 0 : 1;
        const kb = detectSampleKind(b) === 'template' ? 0 : 1;
        if (ka !== kb) return ka - kb;
        if (!!a.favorite !== !!b.favorite) return a.favorite ? -1 : 1;
        return String(a.id).localeCompare(String(b.id));
      });
      return { gName, list: sorted };
    });

    const allGroupNames = [...new Set(all.map(s => normalizeGroupName(s.questionType)))].sort();
    const learnedCnt = tplAll.filter(s => s.learned).length;

    const groupsHtml = groups.map(({ gName, list }) => {
      const chosenId = activeVariantByGroup[gName];
      const s = list.find(x => x.id === chosenId) || list[0];
      const isEssay = detectSampleKind(s) === 'essay';
      const showVi = showViMap[s.id] !== false;
      const isCloze = !!clozeMap[s.id];
      const tplCnt = list.filter(x => detectSampleKind(x) === 'template').length;
      const refCnt = list.length - tplCnt;

      return `
        <article class="swm-smp-card ${s.learned ? 'is-learned' : ''}">
          <div class="swm-smp-group-top">
            <div class="swm-smp-group-title">
              <span class="pill">${esc(s.skill || 'IELTS')}</span>
              <strong>🗂 Dạng đề: ${esc(gName)}</strong>
              <span class="small">(${tplCnt} khung mẫu${refCnt ? ` · ${refCnt} bài hoàn chỉnh tham khảo` : ''})</span>
            </div>
            ${list.length > 1 ? `
              <div class="swm-smp-variants">
                ${list.map((v, vi) => `
                  <button type="button" class="swm-smp-var-btn ${v.id === s.id ? 'on' : ''}" data-smp-pick-var="${esc(gName)}::${esc(v.id)}">
                    ${v.favorite ? '⭐ ' : ''}${esc(shortVariantLabel(v, vi))}
                  </button>
                `).join('')}
              </div>
            ` : ''}
          </div>

          <div class="swm-smp-head" style="margin-top:8px">
            <div>
              <div class="swm-smp-pills">
                <span class="pill ${isEssay ? '' : 'sentence'}">${isEssay ? '📝 Bài hoàn chỉnh (Tham khảo)' : '📐 Khung mẫu học thuộc'}</span>
                ${s.favorite ? '<span class="pill pending">⭐ Mẫu tủ ưu tiên</span>' : ''}
                ${s.learned ? '<span class="pill sentence">✅ Đã thuộc</span>' : ''}
              </div>
              <h4 class="swm-smp-title">${esc(s.title)}</h4>
              ${s.question ? `<div class="swm-smp-prompt">📋 <b>Đề mẫu:</b> <i>${esc(s.question)}</i></div>` : ''}
            </div>
            <div class="swm-smp-head-acts">
              <button type="button" class="icon" data-smp-act="fav:${esc(s.id)}" title="${s.favorite ? 'Bỏ chọn mẫu tủ' : 'Chọn làm mẫu tủ (⭐)'}">${s.favorite ? '⭐' : '☆'}</button>
              <button type="button" class="icon" data-smp-act="learned:${esc(s.id)}" title="${s.learned ? 'Bỏ đánh dấu đã thuộc' : 'Đánh dấu đã thuộc'}">${s.learned ? '✅' : '○'}</button>
              <button type="button" class="icon" data-smp-act="edit:${esc(s.id)}" title="Sửa Sample">✎</button>
              <button type="button" class="icon" data-smp-act="del:${esc(s.id)}" title="Xóa Sample">🗑</button>
            </div>
          </div>

          <div class="swm-smp-toolbar">
            <button type="button" class="soft swm-xs-btn" data-smp-speak="${esc(s.id)}">🔊 Nghe tiếng Anh</button>
            ${!isEssay ? `<button type="button" class="${isCloze ? '' : 'secondary'} swm-xs-btn" data-smp-cloze="${esc(s.id)}">${isCloze ? '👀 Hiện lại chỗ trống' : '🧠 Che [chỗ trống] để thuộc'}</button>` : ''}
            <button type="button" class="secondary swm-xs-btn" data-smp-togglevi="${esc(s.id)}">${showVi ? '🇻🇳 Ẩn dịch Việt' : '🇻🇳 Hiện dịch Việt'}</button>
            ${s.sourceBlogId ? `
              <button type="button" class="swm-blog-tag-btn" data-smp-blog="${esc(s.sourceBlogId)}" title="Quên cách áp dụng? Bấm để mở lại bài Blog hướng dẫn!">
                📖 Blog hướng dẫn: ${esc((s.sourceBlogTitle || 'Xem bài viết').slice(0, 40))}${(s.sourceBlogTitle || '').length > 40 ? '…' : ''} →
              </button>
            ` : ''}
          </div>

          ${s.audioUrl ? `
            <div class="swm-studio-audio-bar">
              <span class="swm-studio-audio-lbl">🎧 Giọng bản xứ AI (ttsforfree):</span>
              <audio controls preload="none" src="${esc(s.audioUrl)}" class="swm-studio-audio"></audio>
            </div>
          ` : ''}

          <div class="swm-smp-body-grid ${showVi && s.explanation ? 'has-vi' : ''}">
            <div class="swm-smp-en-box">
              <div class="swm-smp-box-lbl">🇬🇧 ${isEssay ? 'BÀI MẪU HOÀN CHỈNH (THAM KHẢO)' : 'KHUNG MẪU HỌC THUỘC TIẾNG ANH'}</div>
              <div class="swm-smp-text">${highlightBlanksHtml(s.mainIdea, isCloze)}</div>
            </div>
            ${showVi && s.explanation ? `
              <div class="swm-smp-vi-box">
                <div class="swm-smp-box-lbl">🇻🇳 DỊCH NGHĨA &amp; HIỂU CẤU TRÚC</div>
                <div class="swm-smp-text">${highlightBlanksHtml(s.explanation, false)}</div>
              </div>
            ` : ''}
          </div>

          ${s.notes ? `<div class="swm-smp-tip">💡 <b>Mẹo áp dụng nhanh phòng thi:</b> ${esc(s.notes)}</div>` : ''}
        </article>
      `;
    }).join('');

    el.innerHTML = `
      <div class="panel">
        <div class="panel-head">
          <div>
            <h3>📄 Kho Bài Mẫu &amp; Khung Viết (Gom Theo Dạng Đề)</h3>
            <p class="small" style="margin:2px 0 0">Các khung mẫu &amp; bài tham khảo cùng dạng đề được gom chung vào 1 thẻ có nút chuyển tab so sánh → bấm <b>☆</b> để ghim <b>mẫu tủ</b> bạn muốn học thuộc lòng ♡</p>
          </div>
          <div class="row">
            <button type="button" class="secondary" id="smpBackVocab">← Kho từ vựng</button>
            <button type="button" id="smpAddBtn">＋ Thêm Sample mới</button>
          </div>
        </div>

        <div class="swm-kpi-grid" style="margin-bottom:10px">
          <div class="swm-kpi tint-1"><div class="swm-kpi-label">🗂 Số dạng đề</div><div class="swm-kpi-val">${allGroupNames.length}</div></div>
          <div class="swm-kpi tint-2"><div class="swm-kpi-label">📐 Khung học thuộc</div><div class="swm-kpi-val">${tplAll.length}</div></div>
          <div class="swm-kpi tint-3"><div class="swm-kpi-label">📝 Bài tham khảo</div><div class="swm-kpi-val">${essayAll.length}</div></div>
          <div class="swm-kpi tint-4"><div class="swm-kpi-label">⭐ Mẫu tủ · ✅ Thuộc</div><div class="swm-kpi-val">${favAll.length} · ${learnedCnt}</div></div>
        </div>

        <div class="chips" style="margin-bottom:10px">
          <button type="button" class="${!smpSkill && !smpOnlyFav ? 'soft' : 'secondary'}" data-smp-skill="">📚 Tất cả (${all.length})</button>
          <button type="button" class="${smpOnlyFav ? 'soft' : 'secondary'}" id="smpFavToggle">⭐ Chỉ xem mẫu tủ đã chọn (${favAll.length})</button>
          ${skills.map(sk => {
            const cnt = all.filter(s => s.skill === sk).length;
            if (!cnt) return '';
            return `<button type="button" class="${smpSkill === sk ? 'soft' : 'secondary'}" data-smp-skill="${esc(sk)}">${esc(sk.replace('IELTS ', ''))} (${cnt})</button>`;
          }).join('')}
        </div>

        <div class="toolbar">
          <input id="smpSearchQ" value="${esc(smpQuery)}" placeholder="🔍 Tìm theo dạng đề, cụm từ mẫu, chủ đề, nghĩa tiếng Việt...">
          <select id="smpQTypeSel">
            <option value="">Mọi dạng đề (${allGroupNames.length})</option>
            ${allGroupNames.map(qt => `<option value="${esc(qt)}" ${smpQType === qt ? 'selected' : ''}>${esc(qt)}</option>`).join('')}
          </select>
        </div>

        ${groupsHtml || '<div class="empty">Chưa có mẫu nào khớp bộ lọc. Bấm “＋ Thêm Sample mới” để bổ sung khung của riêng bạn nhé ♡</div>'}
      </div>
    `;
  }

  function openSampleModal(editItem = null) {
    if (window.SWMFirebase && SWMFirebase.canContribute && !SWMFirebase.canContribute()) {
      SWMFirebase.requireLoginForContribute();
      return;
    }
    const blogs = (window.SWM && SWM.getBlogs) ? SWM.getBlogs() : [];
    const skills = ['IELTS Writing Task 2', 'IELTS Writing Task 1', 'IELTS Speaking Part 1', 'IELTS Speaking Part 2', 'IELTS Speaking Part 3'];
    smpDlg.innerHTML = `
      <div class="d-head">
        <h3>${editItem ? '✎ Sửa Sample / Khung mẫu' : '＋ Thêm Sample / Khung mẫu mới'}</h3>
        <button type="button" class="icon" id="smpDlgX">✕</button>
      </div>
      <div class="grid2">
        <div class="field full"><label>Phân loại trong Kho Samples</label>
          <select id="sfKind">
            <option value="template" ${(editItem ? detectSampleKind(editItem) : 'template') === 'template' ? 'selected' : ''}>📐 Khung mẫu học thuộc (có [chỗ trống] để điền nhanh phòng thi)</option>
            <option value="essay" ${(editItem ? detectSampleKind(editItem) : 'template') === 'essay' ? 'selected' : ''}>📝 Bài mẫu hoàn chỉnh (Gắn tag tham khảo cách viết cho cùng dạng đề)</option>
          </select>
        </div>
        <div class="field full"><label>Tiêu đề bài mẫu / Khung mẫu *</label><input id="sfTitle" value="${esc(editItem?.title || '')}" placeholder="VD: Khung mẫu Opinion Essay (Agree / Disagree)"></div>
        <div class="field"><label>Kỹ năng IELTS</label>
          <select id="sfSkill">${skills.map(sk => `<option value="${esc(sk)}" ${(editItem?.skill || 'IELTS Writing Task 2') === sk ? 'selected' : ''}>${esc(sk)}</option>`).join('')}</select>
        </div>
        <div class="field"><label>Dạng đề (Question Type) *</label><input id="sfQType" value="${esc(editItem?.questionType || '')}" placeholder="VD: Outweigh, Opinion, Cause & Solution, Map, Process..."></div>
        <div class="field full"><label>Nhãn ngắn để chuyển tab so sánh (tùy chọn)</label><input id="sfVarLbl" value="${esc(editItem?.variantLabel || '')}" placeholder="VD: Mẫu 3: Tự soạn Band 7.5"></div>
        <div class="field full"><label>Đề bài mẫu (Prompt — tùy chọn)</label><input id="sfPrompt" value="${esc(editItem?.question || '')}" placeholder="Dán câu hỏi đề bài mẫu..."></div>
        <div class="field full"><label>📖 Liên kết bài Blog hướng dẫn (Tag bài viết)</label>
          <select id="sfBlogId">
            <option value="">— Không gắn bài Blog —</option>
            ${blogs.map(b => `<option value="${esc(b.id)}" ${editItem?.sourceBlogId === b.id ? 'selected' : ''}>${esc(b.title)}</option>`).join('')}
          </select>
        </div>
        <div class="field full"><label>🇬🇧 Nội dung Sample / Khung tiếng Anh * (dùng [chỗ trống] để bôi nổi bật)</label><textarea id="sfEn" rows="6" placeholder="【Introduction】\nThe debate over [topic] ...">${esc(editItem?.mainIdea || '')}</textarea></div>
        <div class="field full"><label>🇻🇳 Bản dịch tiếng Việt (giúp dễ hiểu & nhớ cấu trúc)</label><textarea id="sfVi" rows="5" placeholder="【Mở bài】 Cuộc tranh luận về [chủ đề] ...">${esc(editItem?.explanation || '')}</textarea></div>
        <div class="field full"><label>💡 Mẹo áp dụng nhanh phòng thi</label><textarea id="sfTip" rows="2" placeholder="Lưu ý ngữ pháp hoặc cách biến tấu nhanh...">${esc(editItem?.notes || '')}</textarea></div>
      </div>
      <div class="formactions">
        <button type="button" class="secondary" id="smpDlgCancel">Hủy</button>
        <button type="button" id="smpDlgSave">💾 Lưu Sample</button>
      </div>
    `;
    smpDlg.showModal();
    document.getElementById('smpDlgX').onclick = document.getElementById('smpDlgCancel').onclick = () => smpDlg.close();
    document.getElementById('smpDlgSave').onclick = () => {
      const g = id => (document.getElementById(id)?.value || '').trim();
      const title = g('sfTitle');
      const sampleEn = g('sfEn');
      if (!title || !sampleEn) return SWM.toast('Hãy nhập tiêu đề và nội dung Sample tiếng Anh nhé.', 'err');
      const blogId = g('sfBlogId');
      const blogObj = blogs.find(b => b.id === blogId);
      const list = SWM.getNotes();
      const nowIso = new Date().toISOString();
      const rec = {
        id: editItem ? editItem.id : ('sample-' + Date.now()),
        type: 'sample',
        sampleKind: g('sfKind') || 'template',
        variantLabel: g('sfVarLbl'),
        title,
        skill: g('sfSkill') || 'IELTS Writing Task 2',
        questionType: g('sfQType') || 'General Sample',
        question: g('sfPrompt'),
        mainIdea: sampleEn,
        explanation: g('sfVi'),
        notes: g('sfTip'),
        sourceBlogId: blogId,
        sourceBlogTitle: blogObj ? blogObj.title : '',
        audioUrl: editItem?.audioUrl || '',
        topics: [g('sfQType') || 'IELTS Samples'],
        tags: [g('sfSkill') || 'Writing', g('sfQType') || 'Sample'],
        source: blogObj ? blogObj.title : 'IELTS Samples',
        favorite: editItem ? !!editItem.favorite : false,
        learned: editItem ? !!editItem.learned : false,
        createdAt: editItem ? editItem.createdAt : nowIso,
        updatedAt: nowIso
      };
      if (editItem) {
        const idx = list.findIndex(x => x.id === editItem.id);
        if (idx >= 0) list[idx] = rec;
      } else {
        list.unshift(rec);
      }
      SWM.saveNotes(list);
      smpDlg.close();
      SWM.toast('Đã lưu Sample vào Kho Bài Mẫu ♡', 'ok');
      renderSamplesView();
    };
  }

  document.addEventListener('click', e => {
    if (e.target.id === 'smpBackVocab') { setView('library'); return; }
    if (e.target.id === 'smpAddBtn') { openSampleModal(null); return; }
    if (e.target.id === 'smpFavToggle') { smpOnlyFav = !smpOnlyFav; renderSamplesView(); return; }

    const varBtn = e.target.closest('[data-smp-pick-var]');
    if (varBtn) {
      const [gName, id] = varBtn.dataset.smpPickVar.split('::');
      activeVariantByGroup[gName] = id;
      renderSamplesView();
      return;
    }

    const skBtn = e.target.closest('[data-smp-skill]');
    if (skBtn) { smpSkill = skBtn.dataset.smpSkill; smpOnlyFav = false; renderSamplesView(); return; }

    const blogBtn = e.target.closest('[data-smp-blog]');
    if (blogBtn) { openBlogById(blogBtn.dataset.smpBlog); return; }

    const revBtn = e.target.closest('[data-smp-reveal]');
    if (revBtn) {
      revBtn.textContent = '[' + revBtn.dataset.smpReveal + ']';
      revBtn.classList.remove('is-cloze');
      return;
    }

    const clzBtn = e.target.closest('[data-smp-cloze]');
    if (clzBtn) {
      const id = clzBtn.dataset.smpCloze;
      clozeMap[id] = !clozeMap[id];
      renderSamplesView();
      return;
    }

    const viBtn = e.target.closest('[data-smp-togglevi]');
    if (viBtn) {
      const id = viBtn.dataset.smpTogglevi;
      showViMap[id] = showViMap[id] === false ? true : false;
      renderSamplesView();
      return;
    }

    const spkBtn = e.target.closest('[data-smp-speak]');
    if (spkBtn) {
      const s = getSamples().find(x => x.id === spkBtn.dataset.smpSpeak);
      if (!s) return;
      const cleanEn = String(s.mainIdea || '').replace(/【[^】]+】/g, '. ').replace(/\[([^\]]+)\]/g, '$1').trim();
      if (window.SWM_TTS && typeof SWM_TTS.speakLong === 'function') {
        SWM_TTS.speakLong(cleanEn, { btnEl: spkBtn, lang: 'en-US' });
      } else if (window.SWM_TTS && typeof SWM_TTS.speak === 'function') {
        SWM_TTS.speak(cleanEn, { btnEl: spkBtn, lang: 'en-US' });
      }
      return;
    }

    const actBtn = e.target.closest('[data-smp-act]');
    if (actBtn) {
      const [cmd, id] = actBtn.dataset.smpAct.split(':');
      const list = SWM.getNotes();
      const s = list.find(x => x.id === id);
      if (!s) return;
      if (cmd === 'fav') { s.favorite = !s.favorite; SWM.saveNotes(list); renderSamplesView(); }
      else if (cmd === 'learned') { s.learned = !s.learned; SWM.saveNotes(list); renderSamplesView(); }
      else if (cmd === 'edit') { openSampleModal(s); }
      else if (cmd === 'del' && confirm('Xóa bài mẫu này khỏi Kho Samples?')) {
        SWM.saveNotes(list.filter(x => x.id !== id));
        SWM.toast('Đã xóa bài mẫu.');
        renderSamplesView();
      }
    }
  });

  document.addEventListener('input', e => {
    if (e.target.id === 'smpSearchQ') {
      smpQuery = e.target.value;
      renderSamplesView();
      const inp = document.getElementById('smpSearchQ');
      if (inp) { inp.focus(); inp.setSelectionRange(smpQuery.length, smpQuery.length); }
    }
  });

  document.addEventListener('change', e => {
    if (e.target.id === 'smpQTypeSel') { smpQType = e.target.value; renderSamplesView(); }
  });

  const mainEl = document.querySelector('main');
  if (mainEl && !document.getElementById('samplesView')) {
    const sec = document.createElement('section');
    sec.id = 'samplesView';
    sec.className = 'hidden';
    mainEl.appendChild(sec);
  }
  SWM.registerView('samples', renderSamplesView);
  window.SWMSamples = { open: () => setView('samples'), render: renderSamplesView, openModal: openSampleModal };
})();
