/* ===== StudywithMinYeol: Interactive IELTS Reading Questions & Independent Attempt History =====
 * - Supports 10 IELTS Reading Question Types:
 *     multiple_choice, tfng, ynng, matching_headings, matching_info,
 *     matching_features, sentence_completion, summary_completion,
 *     note_table_completion, short_answer
 * - Per-question: answer input, personal note, mark for review, passage evidence paragraph link.
 * - STRICT INTEGRITY: NEVER invents answer keys or explanations! Missing keys are marked
 *   "Chưa chấm tự động" (status: 'ungradable') and excluded from fabricated scoring.
 * - Independent Attempt Snapshots: EVERY submission creates a brand-new record in
 *   swmReadingPracticeV1 (kind: 'reading_attempt'), preserving full answersSnapshot,
 *   questionTypeBreakdown, timeSpentSec, and editable Mistake Category + Mistake Analysis notes.
 * - Supports Attempt Review, Incorrect-Only Review, Side-by-Side Attempt Comparison, and Retry.
 */
(() => {
  const RP_KEY = 'swmReadingPracticeV1';

  const QUESTION_TYPES = [
    { id: 'tfng',                  label: 'TRUE / FALSE / NOT GIVEN', short: 'T/F/NG',      options: ['TRUE', 'FALSE', 'NOT GIVEN'] },
    { id: 'ynng',                  label: 'YES / NO / NOT GIVEN',     short: 'Y/N/NG',      options: ['YES', 'NO', 'NOT GIVEN'] },
    { id: 'multiple_choice',       label: 'Multiple Choice',          short: 'MC',          options: null },
    { id: 'matching_headings',     label: 'Matching Headings',        short: 'Match Head',  options: null },
    { id: 'matching_info',         label: 'Matching Information',     short: 'Match Info',  options: null },
    { id: 'matching_features',     label: 'Matching Features',        short: 'Match Feat',  options: null },
    { id: 'sentence_completion',   label: 'Sentence Completion',      short: 'Sentence',    options: null },
    { id: 'summary_completion',    label: 'Summary Completion',       short: 'Summary',     options: null },
    { id: 'note_table_completion', label: 'Note / Table Completion',  short: 'Note/Table',  options: null },
    { id: 'short_answer',          label: 'Short Answer',             short: 'Short Ans',   options: null }
  ];
  const QTYPE_MAP = Object.fromEntries(QUESTION_TYPES.map(t => [t.id, t]));

  const MISTAKE_CATEGORIES = [
    { id: 'vocab',          label: 'Không hiểu từ vựng (Vocabulary)',                    short: 'Từ vựng' },
    { id: 'paraphrase',     label: 'Không nhận ra paraphrase (Paraphrasing)',            short: 'Paraphrase' },
    { id: 'misread_q',      label: 'Hiểu nhầm câu hỏi (Misunderstood question)',         short: 'Hiểu nhầm câu hỏi' },
    { id: 'false_vs_ng',    label: 'Nhầm FALSE và NOT GIVEN (FALSE vs NG)',              short: 'Nhầm FALSE/NG' },
    { id: 'wrong_evidence', label: 'Định vị sai dẫn chứng (Incorrect passage evidence)', short: 'Sai vị trí dẫn chứng' },
    { id: 'grammar',        label: 'Hiểu nhầm ngữ pháp / cấu trúc (Grammar)',            short: 'Ngữ pháp' },
    { id: 'careless',       label: 'Sơ suất / giới hạn từ / chính tả (Careless)',        short: 'Sơ suất / Chính tả' },
    { id: 'other',          label: 'Lý do khác (Other)',                                 short: 'Khác' }
  ];
  const MISTAKE_MAP = Object.fromEntries(MISTAKE_CATEGORIES.map(m => [m.id, m]));

  const escH = s => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = p => p + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
  const fmtClock = sec => {
    sec = Math.max(0, Math.floor(Number(sec) || 0));
    const m = Math.floor(sec / 60), s = sec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  function loadArr(k) {
    try { const a = JSON.parse(localStorage.getItem(k) || '[]'); return Array.isArray(a) ? a : []; }
    catch (_) { return []; }
  }
  function saveArr(k, a) {
    try { localStorage.setItem(k, JSON.stringify(a)); } catch (_) {}
  }

  function getAllAttempts(passageId) {
    const all = loadArr(RP_KEY).filter(x => !x.deleted && x.kind === 'reading_attempt');
    const filtered = passageId ? all.filter(x => x.passageId === passageId) : all;
    return filtered.sort((a, b) => String(b.submittedAt || b.createdAt || '').localeCompare(String(a.submittedAt || a.createdAt || '')));
  }

  function saveAttemptRecord(rec) {
    const all = loadArr(RP_KEY);
    all.unshift(rec);
    saveArr(RP_KEY, all);
    return rec;
  }

  function updateAttemptRecord(attemptId, updater) {
    const all = loadArr(RP_KEY);
    const idx = all.findIndex(x => x.id === attemptId || x.attemptId === attemptId);
    if (idx < 0) return null;
    const updated = updater(Object.assign({}, all[idx]));
    updated.updatedAt = new Date().toISOString();
    all[idx] = updated;
    saveArr(RP_KEY, all);
    return updated;
  }

  // ===== 1. ANSWER NORMALIZATION & GRADING (NEVER INVENTS KEYS) =====
  const ROMAN_RE = /^(x{0,2}(?:ix|iv|v?i{1,3})|v)$/i;

  function normAns(val, type) {
    let s = String(val || '').trim().toLowerCase();
    s = s.replace(/[“”‘’]/g, "'").replace(/\s+/g, ' ').replace(/[.?!,;:]+$/g, '').trim();
    if (type === 'tfng') {
      if (s === 't' || s === 'true') return 'true';
      if (s === 'f' || s === 'false') return 'false';
      if (s === 'ng' || s === 'not given' || s === 'notgiven') return 'not given';
    }
    if (type === 'ynng') {
      if (s === 'y' || s === 'yes') return 'yes';
      if (s === 'n' || s === 'no') return 'no';
      if (s === 'ng' || s === 'not given' || s === 'notgiven') return 'not given';
    }
    if (type === 'multiple_choice' || type === 'matching_info' || type === 'matching_features') {
      const m = s.match(/^([a-z])(?:[.)\-–:\s]|$)/i);
      if (m) return m[1].toLowerCase();
    }
    if (type === 'matching_headings') {
      const rm = s.match(/^(x{0,2}(?:ix|iv|v?i{1,3})|v)(?:[.)\-–:\s]|$)/i);
      if (rm) return rm[1].toLowerCase();
      const lm = s.match(/^([a-z])(?:[.)\-–:\s]|$)/i);
      if (lm) return lm[1].toLowerCase();
    }
    return s;
  }

  function gradeSingleQuestion(q, userAnswerRaw) {
    const userAnswer = String(userAnswerRaw || '').trim();
    const keyRaw = String(q.answerKey || '').trim();

    // STRICT INTEGRITY: Missing answer key -> ungradable, never fabricate!
    if (!keyRaw) {
      return { status: 'ungradable', isCorrect: null, normalizedKey: '' };
    }
    if (!userAnswer) {
      return { status: 'unanswered', isCorrect: false, normalizedKey: keyRaw };
    }
    // Support multiple acceptable answers separated by "/" or "|" or " OR "
    const acceptable = keyRaw.split(/\s*(?:\||\/|\bOR\b)\s*/i).map(k => normAns(k, q.type)).filter(Boolean);
    const uNorm = normAns(userAnswer, q.type);
    const matched = acceptable.includes(uNorm);
    return { status: matched ? 'correct' : 'incorrect', isCorrect: matched, normalizedKey: keyRaw };
  }

  // ===== 2. NON-DESTRUCTIVE PARSER FROM RAW TEXT FIELDS =====
  function parseQuestionsFromRawText(questionsText, answerKeyText, explanationsText) {
    const qLines = String(questionsText || '').replace(/\r\n/g, '\n').split('\n');
    const ansMap = {};
    const expMap = {};

    String(answerKeyText || '').replace(/\r\n/g, '\n').split('\n').forEach(line => {
      const m = line.trim().match(/^(?:Q\s*)?(\d+)\s*[.):\-–]\s*(.+)$/i);
      if (m) ansMap[Number(m[1])] = m[2].trim();
    });
    String(explanationsText || '').replace(/\r\n/g, '\n').split('\n').forEach(line => {
      const m = line.trim().match(/^(?:Q\s*)?(\d+)\s*[.):\-–]\s*(.+)$/i);
      if (m) expMap[Number(m[1])] = m[2].trim();
    });

    const parsed = [];
    let current = null;
    for (const rawLine of qLines) {
      const line = rawLine.trim();
      if (!line) continue;
      const qMatch = line.match(/^(?:Q\s*)?(\d+)\s*[.):\-–]\s*(.+)$/i);
      if (qMatch) {
        if (current) parsed.push(current);
        const num = Number(qMatch[1]);
        const prompt = qMatch[2].trim();
        const key = ansMap[num] || '';
        const keyUp = key.toUpperCase();
        let guessType = 'short_answer';
        if (/^(TRUE|FALSE|NOT GIVEN|T|F|NG)$/.test(keyUp)) guessType = 'tfng';
        else if (/^(YES|NO|NOT GIVEN|Y|N|NG)$/.test(keyUp)) guessType = 'ynng';
        else if (ROMAN_RE.test(key.trim())) guessType = 'matching_headings';
        else if (/^[A-H]$/.test(keyUp)) guessType = 'multiple_choice';
        else if (/_{2,}|\.{3,}/.test(prompt)) guessType = 'sentence_completion';
        current = {
          id: uid('rq'),
          number: num,
          type: guessType,
          prompt,
          options: [],
          answerKey: key,
          explanation: expMap[num] || '',
          evidencePara: ''
        };
      } else if (current) {
        const romanOptMatch = line.match(/^(x{0,2}(?:ix|iv|v?i{1,3})|v)\s*[.)\-–:]\s*(.+)$/i);
        const letterOptMatch = line.match(/^([A-H])\s*[.)\-–:]\s*(.+)$/i);
        if (romanOptMatch && (romanOptMatch[1].length > 1 || romanOptMatch[1] === romanOptMatch[1].toLowerCase())) {
          current.options.push(`${romanOptMatch[1].toLowerCase()}. ${romanOptMatch[2].trim()}`);
          if (current.type === 'short_answer' || current.type === 'multiple_choice') current.type = 'matching_headings';
        } else if (letterOptMatch) {
          current.options.push(`${letterOptMatch[1].toUpperCase()}. ${letterOptMatch[2].trim()}`);
          if (current.type === 'short_answer') current.type = 'multiple_choice';
        } else {
          current.prompt += '\n' + line;
        }
      }
    }
    if (current) parsed.push(current);
    return parsed;
  }

  // ===== 3. COMPUTE FULL ATTEMPT SNAPSHOT =====
  function createAttemptSnapshot(rd, questions, draftState, startedAtMs) {
    const nowIso = new Date().toISOString();
    const startIso = startedAtMs ? new Date(startedAtMs).toISOString() : nowIso;
    const timeSpentSec = startedAtMs ? Math.max(1, Math.round((Date.now() - startedAtMs) / 1000)) : 0;

    let gradableCount = 0;
    let ungradableCount = 0;
    let correct = 0;
    let incorrect = 0;
    let unanswered = 0;
    const typeBreakdown = {};

    const answersSnapshot = questions.map((q, idx) => {
      const st = (draftState && draftState[q.id]) || {};
      const userAnswer = String(st.answer || '').trim();
      const g = gradeSingleQuestion(q, userAnswer);

      const tId = QTYPE_MAP[q.type] ? q.type : 'short_answer';
      if (!typeBreakdown[tId]) {
        typeBreakdown[tId] = { type: tId, total: 0, gradable: 0, ungradable: 0, correct: 0, incorrect: 0, unanswered: 0 };
      }
      typeBreakdown[tId].total++;

      if (g.status === 'ungradable') {
        ungradableCount++;
        typeBreakdown[tId].ungradable++;
      } else {
        gradableCount++;
        typeBreakdown[tId].gradable++;
        if (g.status === 'correct') { correct++; typeBreakdown[tId].correct++; }
        else if (g.status === 'incorrect') { incorrect++; typeBreakdown[tId].incorrect++; }
        else { unanswered++; typeBreakdown[tId].unanswered++; }
      }

      return {
        questionId: q.id,
        number: q.number || (idx + 1),
        type: tId,
        prompt: q.prompt || '',
        options: Array.isArray(q.options) ? q.options.slice() : [],
        userAnswer,
        correctAnswer: String(q.answerKey || '').trim(),
        status: g.status, // 'correct' | 'incorrect' | 'unanswered' | 'ungradable'
        explanation: q.explanation || '',
        evidencePara: st.evidencePara || q.evidencePara || '',
        personalNote: st.note || '',
        markedForReview: !!st.marked,
        mistakeCategory: '',
        mistakeNote: ''
      };
    });

    const percentage = gradableCount > 0 ? Math.round((correct / gradableCount) * 100) : null;
    const attemptId = uid('ratt');

    return {
      id: attemptId,
      attemptId,
      kind: 'reading_attempt',
      sourceType: 'reading',
      passageId: rd.id,
      readingId: rd.readingId || rd.id,
      passageTitle: rd.title || 'Untitled Passage',
      source: rd.source || '',
      book: rd.testNumber || rd.source || '',
      unit: rd.passageNumber || '',
      bookTest: rd.testNumber || rd.source || 'IELTS Reading',
      passageOrPart: rd.passageNumber || rd.title || 'Passage',
      questionSetVersion: rd.questionSetVersion || 1,
      startedAt: startIso,
      submittedAt: nowIso,
      completedAt: nowIso,
      timeSpentSec,
      durationSec: timeSpentSec,
      totalQuestions: questions.length,
      gradableCount,
      ungradableCount,
      correct,
      incorrect,
      unanswered,
      score: gradableCount > 0 ? `${correct}/${gradableCount}` : 'Chưa chấm tự động',
      percentage,
      accuracy: percentage,
      questionTypeBreakdown: typeBreakdown,
      answersSnapshot,
      createdAt: nowIso,
      updatedAt: nowIso
    };
  }

  // ===== 4. QUESTION BUILDER / EDITOR MODAL =====
  function openQuestionEditorModal(rd, onSaved, editQuestionId) {
    let dlg = document.getElementById('swmRdQDlg');
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'swmRdQDlg';
      dlg.style.maxWidth = '640px';
      dlg.style.width = '94vw';
      document.body.appendChild(dlg);
    }
    const questions = Array.isArray(rd.structuredQuestions) ? rd.structuredQuestions : [];
    const existing = editQuestionId ? questions.find(q => q.id === editQuestionId) : null;
    const nextNum = existing ? existing.number : (questions.length ? Math.max(...questions.map(q => Number(q.number) || 0)) + 1 : 1);

    dlg.innerHTML = `
      <div class="row" style="justify-content:space-between;align-items:center;margin-bottom:8px">
        <h3 style="margin:0">${existing ? `✏️ Sửa câu hỏi #${existing.number}` : '➕ Thêm câu hỏi IELTS Reading'}</h3>
        <button type="button" class="secondary" id="rqClose">✕</button>
      </div>
      <div class="swm-grid-2">
        <div class="field"><label>Số thứ tự câu</label><input type="number" id="rqNum" min="1" value="${escH(nextNum)}"></div>
        <div class="field">
          <label>Dạng câu hỏi (IELTS Type)</label>
          <select id="rqType">
            ${QUESTION_TYPES.map(t => `<option value="${t.id}" ${(existing ? existing.type : 'tfng') === t.id ? 'selected' : ''}>${escH(t.label)}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="field"><label>Nội dung câu hỏi *</label><textarea id="rqPrompt" rows="3" placeholder="VD: The author suggests that urban farming reduces transport emissions.">${escH(existing ? existing.prompt : '')}</textarea></div>
      <div class="field"><label>Các lựa chọn (mỗi dòng 1 lựa chọn, dùng cho Multiple Choice / Matching — tùy chọn)</label><textarea id="rqOpts" rows="3" placeholder="A. First option&#10;B. Second option&#10;C. Third option&#10;D. Fourth option">${escH(existing && existing.options ? existing.options.join('\n') : '')}</textarea></div>
      <div class="swm-grid-2">
        <div class="field">
          <label>Đáp án chuẩn (Answer Key — để trống nếu chưa có)</label>
          <input id="rqKey" placeholder="VD: TRUE · hoặc A · hoặc word1 | word2" value="${escH(existing ? existing.answerKey : '')}">
          <div class="small" style="margin-top:3px">ℹ️ Nếu để trống, câu sẽ được đánh dấu “Chưa chấm tự động”.</div>
        </div>
        <div class="field">
          <label>Đoạn dẫn chứng (VD: P2)</label>
          <input id="rqEv" placeholder="VD: P1, P3..." value="${escH(existing ? existing.evidencePara : '')}">
        </div>
      </div>
      <div class="field"><label>Giải thích đáp án (tùy chọn — không tự bịa)</label><textarea id="rqExp" rows="2" placeholder="Trích dẫn hoặc giải thích từ tài liệu gốc...">${escH(existing ? existing.explanation : '')}</textarea></div>
      <div class="row" style="justify-content:space-between;margin-top:14px">
        ${existing ? '<button type="button" class="danger" id="rqDel">🗑️ Xóa câu</button>' : '<span></span>'}
        <div class="row" style="gap:8px">
          <button type="button" class="secondary" id="rqCancel">Hủy</button>
          <button type="button" id="rqSave">💾 Lưu câu hỏi</button>
        </div>
      </div>
    `;

    dlg.querySelector('#rqClose').onclick = () => dlg.close();
    dlg.querySelector('#rqCancel').onclick = () => dlg.close();
    dlg.querySelector('#rqSave').onclick = () => {
      const prompt = dlg.querySelector('#rqPrompt').value.trim();
      if (!prompt) return alert('Vui lòng nhập nội dung câu hỏi.');
      const opts = dlg.querySelector('#rqOpts').value.split('\n').map(s => s.trim()).filter(Boolean);
      const qRec = {
        id: existing ? existing.id : uid('rq'),
        number: Math.max(1, Number(dlg.querySelector('#rqNum').value) || nextNum),
        type: dlg.querySelector('#rqType').value,
        prompt,
        options: opts,
        answerKey: dlg.querySelector('#rqKey').value.trim(),
        evidencePara: dlg.querySelector('#rqEv').value.trim(),
        explanation: dlg.querySelector('#rqExp').value.trim()
      };
      const nextList = existing
        ? questions.map(q => q.id === existing.id ? qRec : q)
        : [...questions, qRec];
      nextList.sort((a, b) => (Number(a.number) || 0) - (Number(b.number) || 0));
      dlg.close();
      if (onSaved) onSaved(nextList);
    };
    const delBtn = dlg.querySelector('#rqDel');
    if (delBtn) delBtn.onclick = () => {
      if (!confirm('Xóa câu hỏi này khỏi bài đọc? (Các lần làm bài cũ trong History vẫn được giữ nguyên!)')) return;
      const nextList = questions.filter(q => q.id !== existing.id);
      dlg.close();
      if (onSaved) onSaved(nextList);
    };
    if (!dlg.open) dlg.showModal();
  }

  // ===== 5. RENDER INTERACTIVE QUESTION CARD =====
  function renderQuestionInput(q, currentVal, disabled) {
    const dis = disabled ? 'disabled' : '';
    const t = QTYPE_MAP[q.type] || QTYPE_MAP.short_answer;
    if (t.options && t.options.length) {
      return `<div class="swm-rq-opts">${t.options.map(opt => {
        const checked = normAns(currentVal, q.type) === normAns(opt, q.type);
        return `<label class="swm-rq-opt ${checked ? 'selected' : ''}">
          <input type="radio" name="rq_${escH(q.id)}" value="${escH(opt)}" data-q-ans="${escH(q.id)}" ${checked ? 'checked' : ''} ${dis}>
          <span>${escH(opt)}</span>
        </label>`;
      }).join('')}</div>`;
    }
    if (q.options && q.options.length) {
      return `<div class="swm-rq-opts swm-rq-opts-col">${q.options.map((opt, idx) => {
        const romanM = opt.match(/^(x{0,2}(?:ix|iv|v?i{1,3})|v)\s*[.)\-–:]/i);
        const letterM = opt.match(/^([A-H])\s*[.)\-–:]/i);
        let token = String.fromCharCode(65 + idx);
        if (romanM && (q.type === 'matching_headings' || romanM[1].length > 1 || romanM[1] === romanM[1].toLowerCase())) {
          token = romanM[1].toLowerCase();
        } else if (letterM) {
          token = letterM[1].toUpperCase();
        }
        const checked = normAns(currentVal, q.type) === normAns(token, q.type);
        return `<label class="swm-rq-opt ${checked ? 'selected' : ''}">
          <input type="radio" name="rq_${escH(q.id)}" value="${escH(token)}" data-q-ans="${escH(q.id)}" ${checked ? 'checked' : ''} ${dis}>
          <span>${escH(opt)}</span>
        </label>`;
      }).join('')}</div>`;
    }
    return `<input type="text" class="swm-rq-text" data-q-ans="${escH(q.id)}" value="${escH(currentVal || '')}" placeholder="Nhập câu trả lời của bạn..." ${dis}>`;
  }

  // ===== 6. RENDER ATTEMPT REVIEW PANEL (WITH MISTAKE ANALYSIS & EVIDENCE JUMP) =====
  function renderAttemptReviewHtml(attempt, opts) {
    const onlyWrong = !!(opts && opts.onlyWrong);
    const rows = (attempt.answersSnapshot || []).filter(a => !onlyWrong || a.status === 'incorrect' || a.status === 'unanswered');
    const pctText = attempt.percentage != null ? `${attempt.percentage}%` : 'Chưa chấm tự động';
    return `
      <div class="swm-attempt-review">
        <div class="swm-attempt-banner">
          <div>
            <div style="font-weight:700;font-size:15px">📋 Kết quả lần làm bài — ${escH(attempt.passageTitle)}</div>
            <div class="small" style="margin-top:2px">
              Nộp lúc ${escH((attempt.submittedAt || '').slice(0, 16).replace('T', ' '))}
              · ⏱️ ${fmtClock(attempt.timeSpentSec)}
              · <b>${escH(attempt.score)}</b> (${pctText})
              ${attempt.ungradableCount ? ` · <span style="color:#9A6700">⚠️ ${attempt.ungradableCount} câu chưa chấm tự động (thiếu đáp án gốc)</span>` : ''}
            </div>
          </div>
          <div class="row" style="gap:6px;flex-wrap:wrap">
            <button type="button" class="swm-mini-btn ${onlyWrong ? 'active' : ''}" data-att-toggle-wrong="${escH(attempt.id)}">${onlyWrong ? '👁️ Hiện tất cả' : '❌ Chỉ xem câu sai'}</button>
            <button type="button" class="soft" data-att-retry="${escH(attempt.passageId)}">🔄 Làm lại bài này</button>
          </div>
        </div>

        ${rows.length ? `<div style="display:flex;flex-direction:column;gap:10px;margin-top:10px">${rows.map(ans => {
          const stBadge = ans.status === 'correct'
            ? '<span class="swm-q-badge ok">✅ Đúng</span>'
            : ans.status === 'incorrect'
              ? '<span class="swm-q-badge err">❌ Sai</span>'
              : ans.status === 'unanswered'
                ? '<span class="swm-q-badge warn">⚪ Bỏ trống</span>'
                : '<span class="swm-q-badge neutral">📝 Chưa chấm tự động</span>';
          const tLabel = (QTYPE_MAP[ans.type] && QTYPE_MAP[ans.type].short) || ans.type;
          return `
            <article class="swm-rq-card status-${escH(ans.status)}">
              <div class="row" style="justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap">
                <div class="row" style="gap:6px;align-items:center">
                  <strong>Q${escH(ans.number)}</strong>
                  <span class="pill">${escH(tLabel)}</span>
                  ${stBadge}
                  ${ans.markedForReview ? '<span class="pill">⚑ Đã đánh dấu</span>' : ''}
                </div>
                ${ans.evidencePara ? `<button type="button" class="swm-mini-btn" data-jump-para="${escH(ans.evidencePara)}">📍 Xem đoạn ${escH(ans.evidencePara)}</button>` : ''}
              </div>
              <div style="margin:6px 0;font-size:13.5px;white-space:pre-line">${escH(ans.prompt)}</div>
              <div class="swm-rq-ans-compare">
                <span><b>Bạn chọn:</b> ${ans.userAnswer ? escH(ans.userAnswer) : '<i>(Chưa trả lời)</i>'}</span>
                ${ans.correctAnswer ? `<span><b>Đáp án chuẩn:</b> <strong style="color:#15803D">${escH(ans.correctAnswer)}</strong></span>` : '<span class="small"><i>Chưa có đáp án gốc để chấm tự động</i></span>'}
              </div>
              ${ans.explanation ? `<div class="small" style="margin-top:6px;background:#FFF9F7;padding:6px 8px;border-radius:8px"><b>💡 Giải thích:</b> ${escH(ans.explanation)}</div>` : ''}
              ${ans.personalNote ? `<div class="small" style="margin-top:4px"><b>📝 Ghi chú khi làm bài:</b> ${escH(ans.personalNote)}</div>` : ''}

              ${(ans.status === 'incorrect' || ans.status === 'unanswered' || ans.mistakeCategory || ans.mistakeNote) ? `
                <div class="swm-mistake-box">
                  <div class="small" style="font-weight:700;margin-bottom:4px">🔍 Phân tích lỗi sai (tự động lưu vào lần làm bài này):</div>
                  <div class="swm-grid-2" style="gap:6px">
                    <select class="swm-mini-sel" data-mk-cat="${escH(attempt.id)}" data-mk-qid="${escH(ans.questionId)}">
                      <option value="">— Chọn nguyên nhân lỗi sai —</option>
                      ${MISTAKE_CATEGORIES.map(m => `<option value="${m.id}" ${ans.mistakeCategory === m.id ? 'selected' : ''}>${escH(m.label)}</option>`).join('')}
                    </select>
                    <input type="text" placeholder="Ghi chú rút kinh nghiệm cho câu này..." value="${escH(ans.mistakeNote || '')}" data-mk-note="${escH(attempt.id)}" data-mk-qid="${escH(ans.questionId)}">
                  </div>
                </div>
              ` : ''}
            </article>
          `;
        }).join('')}</div>` : '<div class="empty" style="margin-top:10px">🎉 Tuyệt vời! Không có câu sai nào trong lần làm bài này.</div>'}
      </div>
    `;
  }

  // ===== 7. SIDE-BY-SIDE ATTEMPT COMPARISON HTML =====
  function renderCompareAttemptsHtml(attA, attB) {
    if (!attA || !attB) return '';
    // Ensure older is left, newer is right
    const [older, newer] = String(attA.submittedAt) <= String(attB.submittedAt) ? [attA, attB] : [attB, attA];
    const pctDelta = (older.percentage != null && newer.percentage != null) ? (newer.percentage - older.percentage) : null;
    const timeDelta = (newer.timeSpentSec || 0) - (older.timeSpentSec || 0);
    const mapOld = new Map((older.answersSnapshot || []).map(a => [a.number, a]));

    return `
      <div class="panel" style="margin-top:12px;border:2px solid var(--accent,#A52A42)">
        <div class="row" style="justify-content:space-between;align-items:center;margin-bottom:8px">
          <h4 style="margin:0">⚖️ So sánh 2 lần làm bài — ${escH(newer.passageTitle)}</h4>
          <button type="button" class="secondary" id="rqCloseCompare">✕ Đóng so sánh</button>
        </div>
        <div class="swm-kpi-grid" style="margin-bottom:10px">
          <div class="swm-kpi">
            <div class="small">Lần trước (${escH((older.submittedAt || '').slice(0, 10))})</div>
            <div class="v">${escH(older.score)} ${older.percentage != null ? `(${older.percentage}%)` : ''}</div>
            <div class="small">⏱️ ${fmtClock(older.timeSpentSec)}</div>
          </div>
          <div class="swm-kpi">
            <div class="small">Lần mới (${escH((newer.submittedAt || '').slice(0, 10))})</div>
            <div class="v">${escH(newer.score)} ${newer.percentage != null ? `(${newer.percentage}%)` : ''}</div>
            <div class="small">⏱️ ${fmtClock(newer.timeSpentSec)}</div>
          </div>
          <div class="swm-kpi">
            <div class="small">Thay đổi điểm</div>
            <div class="v" style="color:${pctDelta > 0 ? '#15803D' : pctDelta < 0 ? '#B91C1C' : 'inherit'}">${pctDelta == null ? '—' : (pctDelta > 0 ? '+' + pctDelta + '%' : pctDelta + '%')}</div>
            <div class="small">Thời gian: ${timeDelta > 0 ? '+' + fmtClock(timeDelta) : '-' + fmtClock(Math.abs(timeDelta))}</div>
          </div>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Câu</th><th>Dạng</th><th>Lần trước</th><th>Lần mới</th><th>Đáp án chuẩn</th></tr></thead>
            <tbody>
              ${(newer.answersSnapshot || []).map(n => {
                const o = mapOld.get(n.number);
                const icon = s => s === 'correct' ? '✅' : s === 'incorrect' ? '❌' : s === 'ungradable' ? '📝' : '⚪';
                return `<tr>
                  <td><b>Q${escH(n.number)}</b></td>
                  <td><span class="small">${escH((QTYPE_MAP[n.type] && QTYPE_MAP[n.type].short) || n.type)}</span></td>
                  <td>${o ? `${icon(o.status)} ${escH(o.userAnswer || '—')}` : '—'}</td>
                  <td>${icon(n.status)} ${escH(n.userAnswer || '—')}</td>
                  <td><strong style="color:#15803D">${escH(n.correctAnswer || 'Chưa có')}</strong></td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  window.SWM_RD_Q = {
    QUESTION_TYPES,
    QTYPE_MAP,
    MISTAKE_CATEGORIES,
    MISTAKE_MAP,
    getAllAttempts,
    saveAttemptRecord,
    updateAttemptRecord,
    parseQuestionsFromRawText,
    gradeSingleQuestion,
    createAttemptSnapshot,
    openQuestionEditorModal,
    renderQuestionInput,
    renderAttemptReviewHtml,
    renderCompareAttemptsHtml,
    fmtClock
  };
})();
