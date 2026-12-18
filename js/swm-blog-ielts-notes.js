/* ===== StudywithMinYeol: IELTS Writing Blog Library (Seeded from User's Writing Notes) =====
 * Idempotent seed: inserts the 2 richly decorated, illustrated IELTS Writing Blog articles
 * ONLY if their stable IDs do not already exist in SWM.getBlogs() (never duplicates, never overwrites edits).
 */
(() => {
  const SEED_VERSION = '2026-12-18T16:00:00.000Z';

  const IELTS_BLOG_POSTS = [
    {
      id: 'blog-ielts-w2-adv-disadv-v1',
      title: '🌸 IELTS Writing Task 2: Advantages & Disadvantages — Khung 4 Đoạn, PEEL, Discussion Clock & Bài Mẫu',
      category: 'IELTS Writing Ideas',
      tags: ['IELTS Writing Task 2', 'Advantages & Disadvantages', 'PEEL', 'Discussion Clock', 'Paraphrase', 'Bài mẫu'],
      sourceType: 'Tài liệu học tập',
      sourceTitle: 'IELTS Tutors · Writing Notes (Advantages & Disadvantages)',
      sourceUrl: '',
      status: 'published',
      favorite: true,
      createdAt: SEED_VERSION,
      updatedAt: SEED_VERSION,
      contentHtml: `
<div class="swm-art-hero">
  <div class="swm-art-badge">✍️ IELTS WRITING TASK 2 • ESSAY TYPE</div>
  <h2>ADVANTAGES &amp; DISADVANTAGES — Cẩm Nang Từ A–Z ♡</h2>
  <p>Tóm tắt trọn bộ <b>4 tiêu chí chấm điểm</b>, <b>khung 4 đoạn 40 phút</b>, bảng <b>Synonyms Paraphrase</b>, công thức <b>PEEL</b>, <b>Discussion Clock 12 góc nhìn</b>, bài mẫu hoàn chỉnh &amp; 2 đề Homework kèm dàn ý chi tiết.</p>
</div>

<h3>🎯 1. Bốn Tiêu Chí Chấm Điểm Task 2 (Mỗi tiêu chí 25%)</h3>
<table>
  <thead><tr><th>Tiêu chí</th><th>Tên đầy đủ</th><th>Lưu ý ăn điểm (Dễ nhớ)</th></tr></thead>
  <tbody>
    <tr><td><b>TA / TR</b></td><td>Task Achievement / Response</td><td>Trả lời <b>ĐÚNG và ĐỦ</b> yêu cầu đề (thuận lợi, bất lợi, có hỏi <i>outweigh</i> không). Ý rõ ràng, có giải thích + ví dụ cụ thể.</td></tr>
    <tr><td><b>CC</b></td><td>Coherence &amp; Cohesion</td><td>Chia đúng bố cục <b>4 đoạn chuẩn</b>, KHÔNG tách đoạn lung tung. Dùng từ nối tự nhiên (<i>On the one hand, To be more specific, However...</i>).</td></tr>
    <tr><td><b>LR</b></td><td>Lexical Resource</td><td>Từ vựng đa dạng, học thuật, biết <b>paraphrase đề bài</b> và dùng collocations tự nhiên, tránh lặp từ.</td></tr>
    <tr><td><b>GRA</b></td><td>Grammatical Range &amp; Accuracy</td><td>Kết hợp câu đơn – ghép – phức; chia đúng thì, hòa hợp chủ ngữ – động từ (số ít/nhiều), hạn chế lỗi chính tả.</td></tr>
  </tbody>
</table>

<h3>⏱️ 2. Khung 4 Đoạn Chuẩn &amp; Phân Bổ 40 Phút</h3>
<table>
  <thead><tr><th>Bước / Đoạn</th><th>Thời gian</th><th>Nhiệm vụ chính (Học thuộc)</th></tr></thead>
  <tbody>
    <tr><td><b>1. Introduction</b></td><td>~5 phút</td><td>Paraphrase đề bài + nêu Thesis statement (nhiệm vụ bài viết) ngắn gọn trong <b>2 câu</b>.</td></tr>
    <tr><td><b>2. Body 1 &amp; Body 2</b></td><td>25–30 phút</td><td><b>Body 1:</b> Thuận lợi (2 ý) · <b>Body 2:</b> Bất lợi (2 ý). Mỗi ý đi theo <b>PEEL</b>, tránh lan man.</td></tr>
    <tr><td><b>3. Conclusion</b></td><td>3–5 phút</td><td>Tóm tắt lại luận điểm chính + chốt quan điểm (nếu hỏi <i>outweigh</i>). <b>KHÔNG thêm ý mới!</b></td></tr>
    <tr><td><b>4. Proofreading</b></td><td>~5 phút</td><td>Rà soát thì, số ít/nhiều, chính tả, dấu câu; <b>TRÁNH viết tắt</b> (<code>don't → do not</code>, <code>can't → cannot</code>).</td></tr>
  </tbody>
</table>

<h3>🔁 3. Đề Bài Mẫu &amp; Bảng Từ Đồng Nghĩa Paraphrase</h3>
<div class="swm-art-tip">
  <b>📋 Sample Topic:</b> <i>"In many nations, people can visit museums without paying money. What are the advantages and disadvantages of this?"</i><br>
  <span>👉 Dịch: Ở nhiều quốc gia, người dân có thể tham quan bảo tàng miễn phí. Thuận lợi và bất lợi của việc này là gì?</span>
</div>
<table>
  <thead><tr><th>Cụm từ gốc</th><th>Synonyms (Paraphrase ăn điểm)</th><th>Nghĩa tiếng Việt</th></tr></thead>
  <tbody>
    <tr><td>In many nations</td><td>In numerous countries / worldwide / across various nations</td><td>Ở nhiều quốc gia</td></tr>
    <tr><td>People</td><td>Citizens / the general public / individuals / visitors</td><td>Người dân / công chúng / du khách</td></tr>
    <tr><td>Visit</td><td>Pay a visit to / enter / explore / access</td><td>Tham quan / tiếp cận</td></tr>
    <tr><td>Without paying money</td><td>Free of charge / for free / free admission / free entrance</td><td>Miễn phí / không tốn tiền</td></tr>
    <tr><td>Many significant positives</td><td>Several major advantages / numerous benefits / notable merits / plus points</td><td>Nhiều lợi ích đáng kể</td></tr>
    <tr><td>Several problems</td><td>A number of drawbacks / certain disadvantages / potential downsides / demerits</td><td>Một số bất lợi / hạn chế</td></tr>
    <tr><td>Outweigh</td><td>Surpass / eclipse / be greater than / far exceed</td><td>Vượt trội hơn / lớn hơn</td></tr>
    <tr><td>Analyze the pros and cons</td><td>Examine the benefits and drawbacks / discuss both sides of this policy</td><td>Phân tích mặt lợi và mặt hại</td></tr>
  </tbody>
</table>

<h3>🌷 4. Cách Viết Introduction Chuẩn (2 Câu Gọn Đẹp)</h3>
<div class="swm-art-template">
  <b>📌 Khung mẫu (Template học thuộc):</b><br>
  <code>Recently, [TOPIC = N / NP / V-ing] has gained traction (in many countries). This essay will analyze / examine the pros and cons of this.</code>
</div>
<div class="swm-art-sample">
  <b>✅ Sample Introduction:</b><br>
  Recently, visiting museums without paying money has gained traction in many countries. This essay will analyze/examine the pros and cons of this policy.
</div>
<div class="swm-art-warn">
  <b>🔍 3 Lỗi học viên hay mắc cần tránh:</b><br>
  (1) Chép nguyên câu đề bài chưa paraphrase · (2) Quên chia động từ số ít (<code>this policy bring</code> → phải là <b>brings</b>) · (3) Sai chính tả (<code>assay</code> → <b>essay</b>) &amp; tách Mở bài thành 4 câu dài dòng.<br>
  <b>✨ Phiên bản sửa gọn:</b> <i>In numerous countries, citizens are allowed to enter museums free of charge. While this policy brings several notable advantages, it also poses certain disadvantages, both of which will be discussed in this essay.</i>
</div>

<h3>🧩 5. Cách Viết Body Theo PEEL &amp; Discussion Clock</h3>
<p><img src="./images/blog-adv-disadv-clock.svg" alt="Discussion Clock 12 góc nhìn và công thức PEEL" class="swm-art-img"></p>

<div class="swm-art-template">
  <b>📐 Template chuẩn Body 1 (Advantages):</b>
  <ul>
    <li><b>Topic sentence:</b> On the one hand, it is obvious that there are several advantages of <code>[TOPIC = N/NP/V-ing]</code>.</li>
    <li><b>P1 (Ý 1):</b> One of the major <b>plus points</b> is that <code>[ADV 1: S + V]</code>. <i>(Sau "One of the" danh từ PHẢI số nhiều!)</i></li>
    <li><b>E1 (Giải thích &amp; Ví dụ 5W1H):</b> In other words, <code>[S + V]</code>. For example, <code>[Who + What + How + Where + When]</code>.</li>
    <li><b>P2 (Ý 2):</b> Another positive aspect that needs to be mentioned is that <code>[ADV 2: S + V]</code>.</li>
    <li><b>E2 + L (Chốt):</b> To be more precise, <code>[S + V]</code>. For instance, <code>[5W1H]</code>. Undoubtedly, this may <code>[kết quả]</code>.</li>
  </ul>
</div>

<div class="swm-art-sample">
  <b>✅ Sample Body 1 — Advantages (Bình đẳng tiếp cận &amp; Tập trung chất lượng triển lãm):</b><br>
  On the one hand, there are several advantages of free entrance to museums. One of the major plus points is that it can help everyone regardless of / irrespective of income to visit museums. To be more specific, all people, especially the poor, have equal opportunities to enjoy cultural heritage or great masterpieces / great works of art. Obviously, this could enable / help / aid them to widen their knowledge and broaden their horizons.<br><br>
  Another positive aspect that needs to be mentioned is that museums can focus fully on presenting their exhibitions. In other words, without being overly influenced by ticket revenue, curators can concentrate on improving the quality and educational value of displays rather than chasing commercial appeal.
</div>

<div class="swm-art-sample">
  <b>✅ Sample Body 2 — Disadvantages (Quá tải dịp lễ &amp; Áp lực ngân sách ở nước đang phát triển):</b><br>
  On the other hand, there are a number of drawbacks to offering free museum admission. Firstly, free museums may easily become overcrowded. To be more specific, they tend to attract an overwhelming number of visitors during public holidays, which can lead to poor service quality and discourage guests from returning in the future.<br><br>
  Secondly, staff working at free museums in developing countries may suffer from low income. Take Vietnam as an example: due to a limited national budget, the government often lacks sufficient funds to maintain facilities and pay museum workers adequately, making it nearly impossible to sustain a completely free entry policy.
</div>

<h3>🎀 6. Cách Viết Conclusion (3 Thành Phần)</h3>
<ol>
  <li><b>Signal phrase:</b> Bắt đầu bằng <code>In conclusion,</code> hoặc <code>To sum up,</code>.</li>
  <li><b>Summarize main ideas:</b> Paraphrase ngắn gọn cả 2 bên Thuận lợi &amp; Bất lợi. <b>Tuyệt đối không thêm ý mới!</b></li>
  <li><b>Final thought / Opinion:</b> Nếu đề hỏi <i>outweigh</i> → BẮT BUỘC chốt rõ bên nào lớn hơn.</li>
</ol>
<div class="swm-art-sample">
  <b>✅ Sample Conclusion:</b><br>
  In conclusion, waiving museum entrance fees promotes equal access to culture and allows institutions to prioritize exhibition quality, yet it also risks overcrowding and financial strain on staff in less affluent nations. Therefore, governments should carefully balance public funding and visitor management to maximize the benefits of this policy.
</div>

<h3>📚 7. Homework — 2 Đề Luyện Tập Kèm Dàn Ý</h3>
<div class="swm-art-tip">
  <b>📝 Homework 1 (Cơ bản):</b> <i>In some countries, people are forced to retire when they reach a certain age. What are the advantages and disadvantages of this?</i>
  <ul>
    <li><b>ADV 1:</b> Provide opportunities for younger staff → lower recruitment budget → financial boost for company growth.</li>
    <li><b>ADV 2:</b> Give older workers free time to enjoy hobbies (e.g. gardening) after years of hard work.</li>
    <li><b>DIS 1:</b> Experienced older staff forced to leave → causes a skill shortage → hurts company development.</li>
    <li><b>DIS 2:</b> More elderly on pensions/state benefits → increased tax burden on younger generations.</li>
  </ul>
</div>
<div class="swm-art-warn">
  <b>📝 Homework 2 (Dạng OUTWEIGH):</b> <i>It is common among many young people to run their own business, rather than work for an employer. Do the advantages of working for ourselves outweigh the drawbacks?</i><br>
  <b>⚠️ Mẹo Outweigh:</b> Phải nêu rõ quan điểm ngay ở Thesis statement &amp; Kết bài (VD: <i>"While self-employment entails certain risks, I believe that its benefits far outweigh the drawbacks."</i>)
  <ul>
    <li><b>ADV 1:</b> Freedom to set own goals &amp; decisions → happier and more fulfilled.</li>
    <li><b>ADV 2:</b> Potential to make a fortune if successful → stronger motivation to work hard.</li>
    <li><b>DIS 1:</b> Financially risky (economic crises, costly mistakes) → risk of losing all savings.</li>
    <li><b>DIS 2:</b> Immense pressure &amp; full responsibility for staff/revenue → long hours &amp; chronic stress.</li>
  </ul>
</div>
      `.trim()
    },
    {
      id: 'blog-ielts-w1-trends-v1',
      title: '📈 IELTS Writing Task 1 (Week 1–2): Chart with Changing Trends — Từ Vựng, 3 Cấu Trúc GRA & Bài Mẫu',
      category: 'IELTS Writing Ideas',
      tags: ['IELTS Writing Task 1', 'Changing Trends', 'Line Graph', 'Overview', 'GRA Structures', 'Bài mẫu'],
      sourceType: 'Tài liệu học tập',
      sourceTitle: 'IELTS Tutors · Writing Notes (Week 1–2)',
      sourceUrl: '',
      status: 'published',
      favorite: true,
      createdAt: SEED_VERSION,
      updatedAt: SEED_VERSION,
      contentHtml: `
<div class="swm-art-hero">
  <div class="swm-art-badge">📊 IELTS WRITING TASK 1 • WEEK 1–2</div>
  <h2>CHART WITH CHANGING TRENDS — Biểu Đồ Có Xu Hướng ♡</h2>
  <p><b>20 phút · Tối thiểu 150 từ:</b> <b>Introduction</b> (1 câu Paraphrase) → <b>Overview</b> (2 câu, KHÔNG ghi số liệu) → <b>Body 1 &amp; 2</b> (mô tả 4 mốc trọng tâm + 3 cấu trúc GRA ăn điểm).</p>
</div>

<h3>✨ 1. Introduction — Nguyên Tắc 3 Đổi Paraphrase</h3>
<div class="swm-art-tip">
  <b>💡 Công thức 3 Đổi:</b> Đổi <b>Động từ</b> (<code>shows → illustrates / compares</code>) + Đổi <b>Đối tượng</b> (<code>the number of visitors → how many people visited</code>) + Đổi <b>Thời gian</b> (<code>between A and B → from A to B / over a X-year period starting in A</code>).
</div>
<table>
  <thead><tr><th>Cụm từ gốc</th><th>Cách Paraphrase</th><th>Nghĩa / Ghi chú</th></tr></thead>
  <tbody>
    <tr><td>gives information about / shows</td><td>illustrates / compares / depicts / shows changes in</td><td>minh họa / so sánh / cho thấy sự thay đổi</td></tr>
    <tr><td>the number of visitors to...</td><td>how many people visited... / visitor numbers to... / the number of tourists visiting...</td><td>số lượng du khách đến...</td></tr>
    <tr><td>between 2001 and 2015</td><td>from 2001 to 2015 / over a 15-year period starting in 2001</td><td>từ 2001 đến 2015 / trong giai đoạn 15 năm</td></tr>
  </tbody>
</table>
<div class="swm-art-sample">
  <b>✅ Ví dụ Paraphrase (CO₂ Emissions 1967–2007):</b><br>
  The line graph compares the average amount of CO₂ emitted per capita in four European countries (the UK, Sweden, Italy, and Portugal) over a 40-year period from 1967 to 2007.
</div>

<h3>🔑 2. Overview — 3 Ý Bắt Buộc (TUYỆT ĐỐI KHÔNG GHI SỐ LIỆU!)</h3>
<ol>
  <li><b>Direction of change (Xu hướng):</b> Nhóm nào tăng? Nhóm nào giảm?</li>
  <li><b>Size of change (Mức độ biến động):</b> Đối tượng nào thay đổi mạnh nhất?</li>
  <li><b>Highest / Lowest:</b> Đối tượng nào luôn cao nhất hoặc thấp nhất?</li>
</ol>
<p><img src="./images/blog-task1-co2.svg" alt="Biểu đồ CO2 Emissions 1967-2007 tại 4 nước châu Âu" class="swm-art-img"></p>
<div class="swm-art-sample">
  <b>✅ Overview mẫu (CO₂ Emissions):</b><br>
  Overall, while average CO₂ emissions per person increased in Italy and Portugal, the opposite trend was seen in the United Kingdom and Sweden, with Sweden experiencing the most dramatic decline. Additionally, the UK consistently recorded the highest emissions throughout the period.
</div>

<h3>📘 3. Kho Từ Vựng Mô Tả Xu Hướng &amp; Mức Độ</h3>
<table>
  <thead><tr><th>Nhóm xu hướng</th><th>Nouns (Danh từ)</th><th>Verbs (Động từ)</th><th>Nghĩa tiếng Việt</th></tr></thead>
  <tbody>
    <tr><td>📈 Tăng (Upward)</td><td>a rise · an increase · growth</td><td>rise (rose–risen) · increase · grow (grew–grown)</td><td>tăng lên / gia tăng</td></tr>
    <tr><td>🚀 Tăng mạnh</td><td>a rocket · a surge</td><td>rocket · surge</td><td>tăng vọt / đột biến</td></tr>
    <tr><td>📉 Giảm (Downward)</td><td>a decline · a drop · a slide</td><td>decline · drop · slide (slid–slid)</td><td>suy giảm / trượt giảm</td></tr>
    <tr><td>⬇️ Giảm mạnh</td><td>a plummet · a plunge</td><td>plummet · plunge</td><td>lao dốc / giảm sâu đột ngột</td></tr>
    <tr><td>➖ Đi ngang (Stable)</td><td>stagnation · a plateau</td><td>stagnate · plateau · level off</td><td>chững lại / bình ổn</td></tr>
  </tbody>
</table>

<table>
  <thead><tr><th>Mức độ</th><th>Adjectives (ADJ + N)</th><th>Adverbs (V + ADV)</th></tr></thead>
  <tbody>
    <tr><td><b>Low (Nhẹ)</b></td><td>slight · insignificant · marginal · minimal · inappreciable</td><td>slightly · insignificantly · marginally · minimally · inappreciably</td></tr>
    <tr><td><b>Medium (Vừa)</b></td><td>moderate · modest · tangible · perceptible</td><td>moderately · modestly · tangibly · perceptibly</td></tr>
    <tr><td><b>High (Mạnh)</b></td><td>decisive · significant · considerable · striking · massive · rapid</td><td>decisively · significantly · considerably · strikingly · massively · rapidly</td></tr>
  </tbody>
</table>

<div class="swm-art-tip">
  <b>⭐ Peak / Bottom &amp; Giới từ số liệu cực dễ nhầm:</b>
  <ul>
    <li><b>Peak (Đỉnh):</b> <code>to reach a peak of [số]</code> / <code>to peak at [số]</code> / <code>to reach a ceiling of [số]</code></li>
    <li><b>Bottom (Đáy):</b> <code>to reach a bottom of [số]</code> / <code>to hit a low of [số]</code> / <code>to reach a floor of [số]</code></li>
    <li><b>Giới từ:</b> <b>TO</b> (đến mức đích) · <b>FROM A TO B</b> (từ A đến B) · <b>BY</b> (tăng/giảm thêm bao nhiêu) · <b>AT</b> (đứng yên / đạt đỉnh tại mức…)</li>
  </ul>
</div>

<h3>🧩 4. Ba Cấu Trúc Câu Ăn Điểm Ngữ Pháp (GRA)</h3>
<div class="swm-art-template">
  <b>① Cấu trúc 1: <code>S + V + ADV</code></b><br>
  • The number of visitors to St. Martin's <b>rose significantly</b> from 4,000 to around 6,500 in 2015.<br>
  • The number of visitors to St. Martin's <b>rose significantly by around 2,500 to 6,500</b> in 2015 (to <b>peak at 6,500</b>).<br><br>
  <b>② Cấu trúc 2: <code>There + be + a/an + ADJ + N (+ in S)</code></b><br>
  • <b>There was a massive increase</b> in the number of visitors to St. Martin's to reach a peak of 6,500 in 2015.<br><br>
  <b>③ Cấu trúc 3: <code>NP / Name / Year + experienced / witnessed / saw / underwent + a/an + ADJ + N</code></b><br>
  • <b>St. Martin's underwent</b> a significant rise in visitor numbers to around 6,500 in 2015.<br>
  • <b>The year 2015 saw</b> a significant rise in the number of visitors to around 6,500.
</div>
<div class="swm-art-warn">
  <b>⚠️ Lưu ý đặc biệt khi dùng NĂM làm chủ ngữ:</b> KHÔNG viết <code>In 2015 saw...</code> và KHÔNG lặp lại <code>in 2015</code> ở cuối câu!
</div>

<h3>🏝️ 5. Phân Tích Bài Mẫu: Two Islands (2001–2015)</h3>
<p><img src="./images/blog-task1-islands.svg" alt="Biểu đồ Two Islands 2001-2015 với 4 mốc trọng tâm" class="swm-art-img"></p>
<div class="swm-art-sample">
  <b>📝 Introduction &amp; Overview:</b><br>
  The line graph illustrates how many people visited St. Martin's and St. Peter's islands between 2001 and 2015. Overall, there was an increase in the number of visitors to both St. Martin's and St. Peter's, with St. Martin's witnessing the most remarkable rise. In addition, St. Martin's consistently had the highest figure throughout the period.<br><br>
  <b>📝 Body 1 — Mô tả St. Martin's qua 4 mốc vàng:</b><br>
  ① <b>Start (2001):</b> The number of visitors to St. Martin's started at / began at around 4,000 in 2001.<br>
  ② <b>Drop (2001→2005):</b> In the next 4 years, it dropped significantly to roughly 3,200 visitors (despite a brief peak of 5,000 in 2004).<br>
  ③ <b>Stagnation (2006→2012) + ④ Peak (2015):</b> Over the following 6 years, there was a stagnation at around 4,000–4,200, before reaching a peak of 6,500 in 2015.
</div>

<h3>📝 6. Homework — Table with Changing Trends (Xe máy TP.HCM 2009–2010)</h3>
<table>
  <thead><tr><th>Hãng xe</th><th>2009</th><th>2010</th><th>Xu hướng &amp; Gợi ý phân nhóm</th></tr></thead>
  <tbody>
    <tr><td><b>Yamaha</b></td><td>30.1%</td><td>30.1%</td><td>Không đổi (<i>remained unchanged</i>) — Cao nhất</td></tr>
    <tr><td><b>Honda</b></td><td>28.4%</td><td>24.1%</td><td>Giảm mạnh (-4.3%) — Đứng thứ 2</td></tr>
    <tr><td><b>Suzuki</b></td><td>13.1%</td><td>17.2%</td><td>Tăng mạnh nhất (+4.1%) — Đứng thứ 3</td></tr>
    <tr><td><b>SYM</b></td><td>8.5%</td><td>10.2%</td><td>Tăng nhẹ (+1.7%)</td></tr>
    <tr><td><b>Piaggio</b></td><td>7.3%</td><td>8.8%</td><td>Tăng nhẹ (+1.5%)</td></tr>
    <tr><td><b>Vespa</b></td><td>3.1%</td><td>1.8%</td><td>Giảm (-1.3%) — Thấp nhất</td></tr>
    <tr><td><b>Others</b></td><td>5.5%</td><td>9.0%</td><td>Tăng đáng kể (+3.5%)</td></tr>
  </tbody>
</table>
<div class="swm-art-tip">
  <b>💡 Dàn ý nhanh Homework:</b>
  <ul>
    <li><b>Introduction:</b> Paraphrase thành <code>compares the percentage of the motorbike market held by different brands in HCMC in 2009 and 2010</code>.</li>
    <li><b>Overview:</b> Yamaha dẫn đầu &amp; giữ nguyên; Vespa thấp nhất. Suzuki, SYM, Piaggio &amp; Others tăng, trong khi Honda &amp; Vespa giảm.</li>
    <li><b>Body 1:</b> Nhóm ổn định &amp; giảm (Yamaha 30.1%, Honda 28.4% → 24.1%, Vespa 3.1% → 1.8%).</li>
    <li><b>Body 2:</b> Nhóm tăng trưởng (Suzuki 13.1% → 17.2%, SYM 8.5% → 10.2%, Piaggio 7.3% → 8.8%, Others 5.5% → 9.0%).</li>
  </ul>
</div>
      `.trim()
    }
  ];

  function seedIeltsWritingBlogs() {
    if (!window.SWM || typeof SWM.getBlogs !== 'function' || typeof SWM.saveBlogs !== 'function') return;
    const blogs = SWM.getBlogs();
    const existingIds = new Set(blogs.map(b => b && b.id).filter(Boolean));
    let added = 0;
    const next = blogs.slice();
    // Insert in reverse order so Article 1 appears right at the top
    for (let i = IELTS_BLOG_POSTS.length - 1; i >= 0; i--) {
      const post = IELTS_BLOG_POSTS[i];
      if (!existingIds.has(post.id)) {
        next.unshift(Object.assign({}, post));
        added++;
      }
    }
    if (added > 0) {
      SWM.saveBlogs(next);
    }
  }

  seedIeltsWritingBlogs();
})();
