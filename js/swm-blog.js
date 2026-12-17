/* ===== StudywithMinYeol: Blog / Knowledge Journal + Smart Knowledge Extractor ===== */
(() => {
  const DRAFT_KEY = 'swmBlogDraftV1';
  let blogMode = 'list'; // 'list' | 'editor' | 'read'
  let activeBlogId = '';
  let blogSearch = '';
  let blogPendingSel = '';

  const blogDlg = document.createElement('dialog');
  blogDlg.id = 'swmBlogDlg';
  document.body.appendChild(blogDlg);

  const blogSelMenu = document.createElement('div');
  blogSelMenu.className = 'dict-sel-menu hidden';
  blogSelMenu.id = 'blogSelMenu';
  blogSelMenu.innerHTML = `<button type="button" id="blogSaveSelBtn">✨ Save to Knowledge Base</button>`;
  document.body.appendChild(blogSelMenu);

  function extractYtId(u) {
    const s = String(u || '').trim();
    const m = s.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([a-zA-Z0-9_-]{11})/);
    return m ? m[1] : (/^[a-zA-Z0-9_-]{11}$/.test(s) ? s : '');
  }

  // Rule-based Knowledge Extractor (ONLY extracts items actually present in the blog post — never fabricates!)
  function extractKnowledgeFromBlog(blog) {
    const candidates = [];
    const seen = new Set();
    const addCand = (type, text, explanation = '', originTag = 'Nội dung gốc') => {
      const t = String(text || '').trim().replace(/^["“”'‘’\-•*]+|["“”'‘’]+$/g, '').trim();
      if (!t || t.length < 2) return;
      const key = type + '|' + t.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      candidates.push({ checked: true, type, text: t, explanation, originTag });
    };

    // 1. Original sentence
    if (blog.originalSentence) {
      addCand('sentence', blog.originalSentence, blog.meaning || '', 'Nội dung gốc');
    }
    // 2. Explicit Vocabulary / Collocations lines if user wrote them
    String(blog.vocabRaw || '').split(/[\n,;]+/).forEach(v => {
      if (!v.trim()) return;
      const words = v.trim().split(/\s+/).length;
      addCand(words >= 2 ? 'collocation' : 'vocabulary', v.trim(), '', 'Nội dung gốc');
    });
    String(blog.collocRaw || '').split(/[\n,;]+/).forEach(c => {
      if (c.trim()) addCand('collocation', c.trim(), '', 'Nội dung gốc');
    });
    // 3. Quoted English sentences or marked phrases [[...]] or "..." inside content
    const body = String(blog.content || '');
    [...body.matchAll(/\[\[([^\]]{2,100})\]\]/g)].forEach(m => addCand('vocabulary', m[1], '', 'Đánh dấu trong bài'));
    [...body.matchAll(/["“]([A-Za-z][^"”]{10,180})["”]/g)].forEach(m => addCand('sentence', m[1], '', 'Trích dẫn gốc'));
    // 4. Bullet points starting with "- " or "• " that contain English phrases
    body.split('\n').forEach(line => {
      const m = line.trim().match(/^[-•*]\s+([A-Za-z][^:\n]{2,90})(?:\s*[:–-]\s*(.+))?$/);
      if (m) {
        const ph = m[1].trim(), exp = (m[2] || '').trim();
        const wc = ph.split(/\s+/).length;
        addCand(wc >= 6 ? 'sentence' : wc >= 2 ? 'collocation' : 'vocabulary', ph, exp, 'Phát hiện từ bài viết');
      }
    });
    // 5. If user wrote an explanation / idea paragraph, offer as an Idea note
    if (blog.context && blog.context.length > 20) {
      addCand('ideas', `${blog.title}: ${blog.context}`, blog.content ? blog.content.slice(0, 220) : '', 'Ngữ cảnh từ bài Blog');
    }
    return candidates;
  }

  function openExtractorModal(blog) {
    const cands = extractKnowledgeFromBlog(blog);
    blogDlg.innerHTML = `
      <div class="d-head">
        <h3>✨ Trích xuất kiến thức từ bài Blog</h3>
        <button type="button" class="icon" id="bdX">✕</button>
      </div>
      <p class="small">Chỉ trích xuất nội dung <b>thực sự có trong bài viết</b>. Bạn có thể bỏ chọn, chỉnh sửa hoặc đổi danh mục trước khi lưu vào Knowledge Base chung.</p>
      ${cands.length ? `
        <div style="max-height:52vh;overflow:auto;margin-top:8px">
          ${cands.map((c, i) => `
            <div class="item-card" style="padding:10px">
              <input type="checkbox" class="ext-chk" data-i="${i}" checked style="width:auto;margin-top:6px">
              <div class="body">
                <div class="row" style="margin-bottom:5px">
                  <select class="ext-type" data-i="${i}" style="width:auto;padding:4px 8px;font-size:12px">
                    <option value="vocabulary" ${c.type === 'vocabulary' ? 'selected' : ''}>📘 Vocabulary</option>
                    <option value="collocation" ${c.type === 'collocation' ? 'selected' : ''}>🔗 Collocation / Idiom</option>
                    <option value="sentence" ${c.type === 'sentence' ? 'selected' : ''}>💬 Sentence</option>
                    <option value="paraphrase" ${c.type === 'paraphrase' ? 'selected' : ''}>🔁 Paraphrase</option>
                    <option value="grammar" ${c.type === 'grammar' ? 'selected' : ''}>🧩 Grammar</option>
                    <option value="ideas" ${c.type === 'ideas' ? 'selected' : ''}>💡 Ideas / IELTS</option>
                  </select>
                  <span class="pill sentence">${esc(c.originTag)}</span>
                </div>
                <input class="ext-txt" data-i="${i}" value="${esc(c.text)}" style="margin-bottom:4px">
                <input class="ext-exp" data-i="${i}" value="${esc(c.explanation)}" placeholder="Nghĩa / giải thích (tùy chọn — không tự bịa)...">
              </div>
            </div>
          `).join('')}
        </div>
        <div class="formactions">
          <button type="button" class="secondary" id="bdCancel">Hủy</button>
          <button type="button" id="bdConfirmExt">💾 Xác nhận lưu vào Knowledge Base</button>
        </div>
      ` : '<div class="empty">Chưa phát hiện cụm từ/câu nào để trích xuất. Bạn có thể bôi đen trực tiếp bất kỳ cụm từ nào trong bài hoặc dùng [[cụm từ]] để đánh dấu nhé ♡</div><div class="formactions"><button type="button" class="secondary" id="bdCancel">Đóng</button></div>'}
    `;
    blogDlg.showModal();
    document.getElementById('bdX').onclick = document.getElementById('bdCancel').onclick = () => blogDlg.close();
    const btn = document.getElementById('bdConfirmExt');
    if (btn) {
      btn.onclick = () => {
        let saved = 0, merged = 0;
        const notes = SWM.getNotes();
        const nowIso = new Date().toISOString();
        blogDlg.querySelectorAll('.ext-chk:checked').forEach(chk => {
          const i = chk.dataset.i;
          const type = blogDlg.querySelector(`.ext-type[data-i="${i}"]`).value;
          const text = blogDlg.querySelector(`.ext-txt[data-i="${i}"]`).value.trim();
          const exp = blogDlg.querySelector(`.ext-exp[data-i="${i}"]`).value.trim();
          if (!text) return;

          if (type === 'vocabulary' || type === 'collocation' || type === 'sentence') {
            const existing = items.find(x => x.lang === 'en' && norm(x.phrase) === norm(text));
            if (existing) {
              if (exp && !existing.meaning) existing.meaning = exp;
              if (window.V6 && V6.addSense) {
                V6.addSense(existing, { text, context: blog.originalSentence || blog.context || '', meaning: exp, source: 'Blog', title: blog.source || blog.title, chapter: blog.timestamp || '', url: blog.videoUrl || '' });
              }
              existing.updatedAt = nowIso;
              merged++;
            } else {
              items.unshift({
                id: makeId(), lang: 'en',
                kind: type === 'sentence' ? 'Mẫu câu' : 'Từ / cụm từ',
                phrase: text, meaning: exp,
                example: blog.originalSentence || '',
                context: blog.context || '',
                source: blog.source || 'Blog',
                title: blog.title,
                chapter: blog.timestamp || '',
                url: blog.videoUrl || '',
                topic: (blog.topics || [])[0] || '',
                notes: `Từ Blog: ${blog.title} ${(blog.tags || []).map(t => '#' + t).join(' ')}`,
                status: exp ? 'done' : 'pending',
                createdAt: nowIso, updatedAt: nowIso
              });
              saved++;
            }
          } else {
            notes.unshift({
              id: 'nb-' + Date.now() + '-' + i,
              type,
              title: text,
              mainIdea: text,
              explanation: exp,
              example: blog.originalSentence || '',
              skill: 'General English',
              topics: blog.topics || [],
              tags: [...(blog.tags || []), 'Blog'],
              source: `Blog · ${blog.title}`,
              favorite: false, learned: false,
              createdAt: nowIso, updatedAt: nowIso
            });
            saved++;
          }
        });
        persist();
        SWM.saveNotes(notes);
        blogDlg.close();
        SWM.toast(`Đã lưu ${saved} kiến thức mới${merged ? `, gộp ${merged} mục trùng` : ''} vào Knowledge Base ♡`, 'ok');
        render();
      };
    }
  }

  function renderBlog() {
    const el = document.getElementById('blogView');
    if (!el) return;
    const all = SWM.getBlogs().sort((a, b) => String(b.updatedAt || b.createdAt).localeCompare(String(a.updatedAt || a.createdAt)));

    if (blogMode === 'editor') {
      const ed = activeBlogId ? all.find(x => x.id === activeBlogId) : (JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null') || {});
      el.innerHTML = `
        <div class="panel">
          <div class="panel-head">
            <h3>✍️ ${activeBlogId ? 'Chỉnh sửa bài Blog' : 'Viết bài Blog / Knowledge Post mới'}</h3>
            <button type="button" class="secondary" data-bl-mode="list">← Danh sách Blog</button>
          </div>
          <div class="grid2">
            <div class="field full"><label>Tiêu đề bài viết *</label><input id="blTitle" value="${esc(ed.title || '')}" placeholder="VD: Useful English Expressions from Friends S01E02"></div>
            <div class="field"><label>Nguồn (Tên phim / sách / video)</label><input id="blSource" value="${esc(ed.source || '')}" placeholder="VD: Friends, TED-Ed, Cambridge 18..."></div>
            <div class="field"><label>Timestamp (nếu từ video)</label><input id="blTs" value="${esc(ed.timestamp || '')}" placeholder="VD: 00:02:35"></div>
            <div class="field full"><label>YouTube / Video URL (tùy chọn — tự nhúng vào bài)</label><input id="blVideo" value="${esc(ed.videoUrl || '')}" placeholder="https://www.youtube.com/watch?v=..."></div>
            <div class="field full"><label>Context (Ngữ cảnh nhân vật / tình huống)</label><textarea id="blCtx" rows="2" placeholder="Nhân vật sử dụng cụm từ này trong tình huống nào?">${esc(ed.context || '')}</textarea></div>
            <div class="field full"><label>Original Sentence (Câu gốc ấn tượng)</label><textarea id="blOrig" rows="2" placeholder='"I&#39;ve been meaning to tell you something."'>${esc(ed.originalSentence || '')}</textarea></div>
            <div class="field"><label>Vocabulary (mỗi từ 1 dòng hoặc dấu phẩy)</label><textarea id="blVoc" rows="3" placeholder="mean to do something&#10;tell someone something">${esc(ed.vocabRaw || '')}</textarea></div>
            <div class="field"><label>Collocations / Idioms / Expressions</label><textarea id="blCol" rows="3" placeholder="I've been meaning to...&#10;mean to ask someone something">${esc(ed.collocRaw || '')}</textarea></div>
            <div class="field full"><label>Nghĩa & Giải thích của tôi (có thể dùng [[cụm từ]] để đánh dấu trích xuất)</label><textarea id="blBody" rows="5" placeholder="Giải thích cách dùng, sắc thái, ghi chú cá nhân...">${esc(ed.content || '')}</textarea></div>
            <div class="field"><label>Chủ đề (Topics)</label><input id="blTopics" value="${esc((ed.topics || []).join(', '))}" placeholder="VD: Relationships, Daily Life, Environment"></div>
            <div class="field"><label>Tags</label><input id="blTags" value="${esc((ed.tags || []).join(', '))}" placeholder="VD: movie, speaking, expression"></div>
          </div>
          <div class="formactions">
            <button type="button" class="secondary" data-bl-mode="list">Hủy</button>
            <button type="button" id="blSaveBtn">💾 Lưu bài Blog</button>
          </div>
        </div>
      `;
      return;
    }

    if (blogMode === 'read') {
      const b = all.find(x => x.id === activeBlogId);
      if (!b) { blogMode = 'list'; renderBlog(); return; }
      const vid = extractYtId(b.videoUrl);
      el.innerHTML = `
        <div class="panel">
          <div class="panel-head">
            <div>
              <h3>${esc(b.title)}</h3>
              <div class="small">🎬 ${esc(b.source || 'Personal Blog')} ${b.timestamp ? ' · ⏱ ' + esc(b.timestamp) : ''} · 📅 ${(b.createdAt || '').slice(0, 10)}</div>
            </div>
            <div class="row">
              <button type="button" id="blExtractBtn">✨ Trích xuất vào Knowledge Base</button>
              <button type="button" class="secondary" data-bl-edit="${esc(b.id)}">✎ Sửa</button>
              <button type="button" class="danger" data-bl-del="${esc(b.id)}">Xóa</button>
              <button type="button" class="secondary" data-bl-mode="list">← Quay lại</button>
            </div>
          </div>
          ${vid ? `<div class="dict-video-wrap" style="max-width:680px;margin:12px auto"><iframe src="https://www.youtube.com/embed/${encodeURIComponent(vid)}?rel=0" frameborder="0" allowfullscreen></iframe></div>` : ''}
          <p class="small">💡 <i>Mẹo: Bôi đen bất kỳ từ hoặc cụm từ nào bên dưới để lưu ngay vào Knowledge Base!</i></p>
          <div class="blog-readable">
            ${b.context ? `<div class="sec"><h4>🎭 Context</h4><p class="pre">${esc(b.context)}</p></div>` : ''}
            ${b.originalSentence ? `<div class="sec"><h4>💬 Original Sentence</h4><div class="notice"><b>${esc(b.originalSentence)}</b></div></div>` : ''}
            ${b.vocabRaw ? `<div class="sec"><h4>📘 Vocabulary</h4><p class="pre">${esc(b.vocabRaw)}</p></div>` : ''}
            ${b.collocRaw ? `<div class="sec"><h4>🔗 Collocations / Expressions</h4><p class="pre">${esc(b.collocRaw)}</p></div>` : ''}
            ${b.content ? `<div class="sec"><h4>✍️ My Explanation & Notes</h4><p class="pre">${esc(b.content)}</p></div>` : ''}
          </div>
          <div class="chips" style="margin-top:12px">
            ${(b.topics || []).map(t => `<button type="button" class="chip" data-nb-tophub="${esc(t)}" style="cursor:pointer">🗂 ${esc(t)}</button>`).join('')}
            ${(b.tags || []).map(t => `<span class="chip">#${esc(t)}</span>`).join('')}
          </div>
        </div>
      `;
      return;
    }

    // List mode
    const filtered = blogSearch
      ? all.filter(b => [b.title, b.source, b.context, b.originalSentence, b.content, ...(b.topics || []), ...(b.tags || [])].some(s => String(s || '').toLowerCase().includes(blogSearch.toLowerCase())))
      : all;

    el.innerHTML = `
      <div class="panel">
        <div class="panel-head">
          <h3>📝 Blog & Knowledge Journal (${all.length})</h3>
          <button type="button" id="blNewBtn">＋ Viết bài Blog mới</button>
        </div>
        <p class="small">Ghi chép kiến thức tiếng Anh từ phim, video YouTube, sách hoặc bài đọc — sau đó tự động trích xuất từ vựng, collocations, idioms và câu mẫu vào Knowledge Base chung.</p>
        <div class="toolbar" style="margin-top:10px">
          <input id="blSearchIn" value="${esc(blogSearch)}" placeholder="🔍 Tìm bài Blog theo tiêu đề, tên phim, nội dung, chủ đề...">
        </div>
        ${filtered.length ? filtered.map(b => `
          <div class="item-card"><div class="body">
            <p><strong class="lnk" data-bl-read="${esc(b.id)}">${esc(b.title)}</strong> ${b.source ? `<span class="pill">${esc(b.source)}</span>` : ''} ${b.timestamp ? `<span class="pill sentence">⏱ ${esc(b.timestamp)}</span>` : ''}</p>
            ${b.originalSentence ? `<p class="small">💬 “${esc(b.originalSentence)}”</p>` : ''}
            ${b.content ? `<p class="small">${esc(b.content.slice(0, 180))}${b.content.length > 180 ? '…' : ''}</p>` : ''}
            <div class="chips">${(b.topics || []).map(t => `<span class="chip">🗂 ${esc(t)}</span>`).join('')}</div>
            <div class="row" style="margin-top:8px">
              <button type="button" class="soft" data-bl-read="${esc(b.id)}">📖 Đọc & Trích xuất</button>
              <button type="button" class="secondary" data-bl-edit="${esc(b.id)}">✎ Sửa</button>
              <button type="button" class="danger" data-bl-del="${esc(b.id)}">Xóa</button>
            </div>
          </div></div>
        `).join('') : '<div class="empty">Chưa có bài Blog nào. Hãy viết bài ghi chép đầu tiên từ bộ phim hoặc video YouTube bạn đang học nhé ♡</div>'}
      </div>
    `;
  }

  // Highlight text inside Blog Read view -> Save to Knowledge Base
  document.addEventListener('mouseup', () => {
    if (view !== 'blog' || blogMode !== 'read') return;
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed) { blogSelMenu.classList.add('hidden'); return; }
    const txt = sel.toString().trim();
    const node = sel.anchorNode && (sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentElement);
    if (!txt || txt.length > 220 || !node || !node.closest('.blog-readable')) { blogSelMenu.classList.add('hidden'); return; }
    const rect = sel.getRangeAt(0).getBoundingClientRect();
    blogPendingSel = txt;
    blogSelMenu.classList.remove('hidden');
    blogSelMenu.style.top = Math.max(10, rect.top - 46) + 'px';
    blogSelMenu.style.left = Math.max(10, Math.min(rect.left, window.innerWidth - 240)) + 'px';
  });

  // Auto-save draft (for new posts) & silent auto-save (for existing posts after 1.5s idle)
  let blAutoTimer = null;
  document.addEventListener('input', e => {
    if (e.target.id === 'blSearchIn') {
      blogSearch = e.target.value; renderBlog();
      const inp = document.getElementById('blSearchIn');
      if (inp) { inp.focus(); inp.setSelectionRange(blogSearch.length, blogSearch.length); }
      return;
    }
    if (view === 'blog' && blogMode === 'editor') {
      const g = id => document.getElementById(id)?.value || '';
      if (!activeBlogId) {
        localStorage.setItem(DRAFT_KEY, JSON.stringify({
          title: g('blTitle'), source: g('blSource'), timestamp: g('blTs'), videoUrl: g('blVideo'),
          context: g('blCtx'), originalSentence: g('blOrig'), vocabRaw: g('blVoc'), collocRaw: g('blCol'), content: g('blBody')
        }));
      } else {
        if (blAutoTimer) clearTimeout(blAutoTimer);
        blAutoTimer = setTimeout(() => {
          const title = g('blTitle').trim();
          if (!title) return;
          const list = SWM.getBlogs();
          const i = list.findIndex(x => x.id === activeBlogId);
          if (i < 0) return;
          list[i] = Object.assign({}, list[i], {
            title, source: g('blSource').trim(), timestamp: g('blTs').trim(), videoUrl: g('blVideo').trim(),
            context: g('blCtx').trim(), originalSentence: g('blOrig').trim(), vocabRaw: g('blVoc').trim(),
            collocRaw: g('blCol').trim(), content: g('blBody').trim(),
            topics: g('blTopics').split(/[,;]+/).map(x => x.trim()).filter(Boolean),
            tags: g('blTags').split(/[,;]+/).map(x => x.trim()).filter(Boolean),
            updatedAt: new Date().toISOString()
          });
          SWM.saveBlogs(list);
        }, 1500);
      }
    }
  });

  document.addEventListener('click', e => {
    if (e.target.id === 'blogSaveSelBtn') {
      blogSelMenu.classList.add('hidden');
      const b = SWM.getBlogs().find(x => x.id === activeBlogId);
      if (window.SWMNotebook) {
        SWMNotebook.openQuickAdd('vocabulary', {
          type: 'vocabulary',
          phrase: blogPendingSel,
          example: b?.originalSentence || '',
          source: b ? `Blog · ${b.title}` : 'Blog',
          topics: b?.topics || [],
          tags: [...(b?.tags || []), 'Blog']
        });
      }
      return;
    }
    if (!e.target.closest('#blogSelMenu')) blogSelMenu.classList.add('hidden');

    if (e.target.id === 'blNewBtn') { activeBlogId = ''; blogMode = 'editor'; renderBlog(); return; }
    const bm = e.target.closest('[data-bl-mode]');
    if (bm) { blogMode = bm.dataset.blMode; renderBlog(); return; }
    const br = e.target.closest('[data-bl-read]');
    if (br) { activeBlogId = br.dataset.blRead; blogMode = 'read'; renderBlog(); return; }
    const be = e.target.closest('[data-bl-edit]');
    if (be) { activeBlogId = be.dataset.blEdit; blogMode = 'editor'; renderBlog(); return; }
    const bd = e.target.closest('[data-bl-del]');
    if (bd) {
      if (!confirm('Xóa bài Blog này?')) return;
      SWM.saveBlogs(SWM.getBlogs().filter(x => x.id !== bd.dataset.blDel));
      blogMode = 'list'; activeBlogId = ''; SWM.toast('Đã xóa bài Blog.'); renderBlog(); return;
    }
    if (e.target.id === 'blExtractBtn') {
      const b = SWM.getBlogs().find(x => x.id === activeBlogId);
      if (b) openExtractorModal(b);
      return;
    }
    if (e.target.id === 'blSaveBtn') {
      const g = id => (document.getElementById(id)?.value || '').trim();
      const title = g('blTitle');
      if (!title) return SWM.toast('Hãy nhập tiêu đề bài Blog.', 'err');
      const list = SWM.getBlogs();
      const nowIso = new Date().toISOString();
      const rec = {
        id: activeBlogId || ('blog-' + Date.now()),
        title,
        source: g('blSource'),
        timestamp: g('blTs'),
        videoUrl: g('blVideo'),
        context: g('blCtx'),
        originalSentence: g('blOrig'),
        vocabRaw: g('blVoc'),
        collocRaw: g('blCol'),
        content: g('blBody'),
        topics: g('blTopics').split(/[,;]+/).map(x => x.trim()).filter(Boolean),
        tags: g('blTags').split(/[,;]+/).map(x => x.trim()).filter(Boolean),
        createdAt: activeBlogId ? (list.find(x => x.id === activeBlogId)?.createdAt || nowIso) : nowIso,
        updatedAt: nowIso
      };
      if (activeBlogId) {
        const i = list.findIndex(x => x.id === activeBlogId);
        if (i >= 0) list[i] = rec;
      } else {
        list.unshift(rec);
        localStorage.removeItem(DRAFT_KEY);
      }
      SWM.saveBlogs(list);
      activeBlogId = rec.id;
      blogMode = 'read';
      SWM.toast('Đã lưu bài Blog ♡', 'ok');
      renderBlog();
    }
  });

  SWM.registerView('blog', renderBlog);
})();
