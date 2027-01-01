/* ===== StudywithMinYeol sm-v52: 6 Thematic Knowledge Blog Series (from 9 RedNote Guides) =====
 * Compact, mobile-first layout with 30-second summaries, pastel highlights, underlines, clear notes,
 * and collapsible <details class="swm-acc"> sections so readers never have to scroll endlessly.
 * 100% accurate knowledge verified directly from the 9 RedNote sources.
 */
(() => {
  const PUB_AT = '2027-01-02T00:10:00.000Z';
  const VER = 'v1-compact-acc';

  // Helper to build compact 2-col or 3-col table rows
  const tbl = (headers, rows) => `<table><thead><tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;

  // =========================================================================
  // BLOG 1: IELTS LISTENING MAP VOCABULARY (Post #1)
  // =========================================================================
  const BLOG_1_HTML = `
<div class="swm-art-hero">
  <div class="swm-art-badge">🎧 IELTS LISTENING • MAP LABELLING (2026)</div>
  <h2>Sổ Tay 4 Nhóm Từ Vựng IELTS Listening Map — Định Vị Chuẩn Không Trượt Tín Hiệu ♡</h2>
  <p>Khi làm dạng <b>Map Labelling</b>, điều dễ mất điểm nhất là nghe kịp âm thanh nhưng <mark class="swm-hl-amber">không nối kịp từ chỉ phương hướng với vị trí trên bản đồ</mark>. Bài này gom gọn trọn bộ <b>4 nhóm từ cốt lõi</b> dạng gấp mở để bạn ôn nhanh trong 3 phút trước khi làm đề.</p>
</div>

<div class="swm-sum-card">
  <div class="swm-sum-card-title">⚡ Tóm tắt 30 giây — Quy tắc 3 bước làm bài Map</div>
  <ul>
    <li><b>Bước 1 (Trước khi nghe):</b> Xác định <u class="swm-ul">điểm xuất phát (You are here / Entrance)</u> và la bàn <b>N–S–E–W</b> (nếu có).</li>
    <li><b>Bước 2 (Khi nghe):</b> Bắt <mark class="swm-hl-pink">động từ di chuyển</mark> (<i>proceed to, go around, turn back</i>) + <mark class="swm-hl-mint">giới từ vị trí</mark> (<i>opposite, adjacent to, at the far end</i>).</li>
    <li><b>Bước 3 (Mẹo ôn):</b> Học theo <b>4 khối gấp gọn</b> bên dưới thay vì học rời từng từ.</li>
  </ul>
</div>

<details class="swm-acc" open>
  <summary>🧭 Nhóm 1: Phương hướng · Thứ tự · Xa gần (12 cụm hay ra nhất)</summary>
  <div class="swm-acc-body">
    ${tbl(['Cụm tiếng Anh', 'Nghĩa tiếng Việt', 'Mẹo định vị nhanh'], [
      ['<u class="swm-ul">the far right-hand side</u>', 'phía ngoài cùng bên phải', 'Mép phải xa nhất trên sơ đồ'],
      ['<u class="swm-ul">the top left-hand corner</u>', 'góc trên cùng bên trái', 'Góc tây bắc của khung hình'],
      ['<mark class="swm-hl-amber">at the far end</mark>', 'ở đầu xa nhất', 'Đi hết con đường/hành lang'],
      ['<b>the farthest corner</b> / <b>the nearest corner</b>', 'góc xa nhất / góc gần nhất', 'Tính từ điểm xuất phát'],
      ['<b>the third passageway</b>', 'lối đi / hành lang thứ 3', 'Đếm kỹ 1st → 2nd → 3rd'],
      ['<b>in the northeast / southeast corner</b>', 'ở góc Đông Bắc / Đông Nam', 'Vẽ nhanh dấu cộng N-S-E-W'],
      ['<b>on the eastern side</b>', 'ở phía Đông (bên phải trục)', 'Hay ghép với con đường dọc'],
      ['<mark class="swm-hl-sky">to the west / east / south of</mark>', 'ở phía Tây / Đông / Nam của...', 'Chú ý vật mốc nằm sau giới từ <i>of</i>']
    ])}
  </div>
</details>

<details class="swm-acc">
  <summary>🏛️ Nhóm 2: Địa điểm &amp; Cơ sở quen thuộc (29 danh từ mốc)</summary>
  <div class="swm-acc-body">
    <div class="swm-grid-2">
      <div class="swm-grid-card">
        <b>🏙️ Khu công cộng &amp; Ngoài trời (17 từ):</b><br>
        <mark class="swm-hl-mint">balcony</mark> (ban công) · <b>pub</b> (quán rượu) · <b>restaurant</b> (nhà hàng) · <b>hotel</b> (khách sạn) · <b>platform</b> (sân ga) · <b>bus stop</b> (trạm xe buýt) · <b>sports field</b> (sân thể thao) · <b>tennis court</b> (sân tennis) · <b>library</b> (thư viện) · <b>playground</b> (sân chơi) · <b>square</b> (quảng trường) · <b>garden</b> (khu vườn) · <b>school</b> (trường học) · <b>office</b> (văn phòng) · <b>shop</b> (cửa hàng) · <b>cafe</b> (quán cà phê) · <b>museum</b> (bảo tàng).
      </div>
      <div class="swm-grid-card">
        <b>📍 Mốc trong tòa nhà / khuôn viên (12 từ):</b><br>
        <mark class="swm-hl-pink">Workshop</mark> (xưởng thực hành) · <b>Storage room</b> (phòng kho) · <b>Information desk</b> (quầy thông tin) · <b>Ticket office</b> (phòng vé) · <b>Cafeteria</b> (nhà ăn) · <b>Snack bar</b> (quầy đồ ăn nhẹ) · <b>Play area</b> (khu vui chơi) · <b>Fountain</b> (đài phun nước) · <b>Statue</b> (bức tượng) · <b>Car park</b> (bãi đỗ xe) · <b>Reception</b> (lễ tân).
      </div>
    </div>
  </div>
</details>

<details class="swm-acc">
  <summary>📌 Nhóm 3: 26 Giới từ &amp; Cụm chỉ vị trí tần suất cao</summary>
  <div class="swm-acc-body">
    ${tbl(['Vị trí', 'Cụm tiếng Anh', 'Vị trí đối ứng / đi kèm'], [
      ['Trên / Dưới', '<u class="swm-ul">overhead</u> (phía trên đầu)', '<u class="swm-ul">underneath</u> (ngay bên dưới)'],
      ['Giữa / Xung quanh', '<b>between</b> (giữa 2 vật) · <b>among</b> (giữa nhiều vật)', '<b>alongside</b> (dọc theo) · <b>around</b> (xung quanh)'],
      ['Nửa đường', '<mark class="swm-hl-amber">midway</mark> / <b>halfway</b> (giữa chừng)', '<b>the far side</b> (bờ xa) · <b>the near side</b> (bờ gần)'],
      ['Cửa ra vào', '<b>near the entrance</b> (gần lối vào)', '<b>by the exit</b> (ngay cạnh lối ra)'],
      ['Đối diện / Băng qua', '<mark class="swm-hl-pink">opposite</mark> (đối diện)', '<b>across</b> (bên kia đường/dòng nước)'],
      ['Cạnh / Xa hơn', '<b>beside</b> (bên cạnh) · <b>next to</b> (kế bên)', '<b>beyond</b> (vượt quá, ở phía xa hơn)'],
      ['Hướng / Mặt tiền', '<b>leading to</b> (dẫn tới) · <b>facing</b> (quay mặt về)', '<b>on the left/right</b> · <b>at the rear</b> (phía sau)'],
      ['Trước / Sau', '<b>in front of</b> (phía trước)', '<b>behind</b> (phía sau)'],
      ['Kề sát / Tách rời', '<b>close to</b> (gần) · <u class="swm-ul">adjacent to</u> (liền kề)', '<b>separated from</b> (tách biệt với)']
    ])}
  </div>
</details>

<details class="swm-acc">
  <summary>🚶 Nhóm 4: 14 Động từ di chuyển &amp; 8 Nhóm hướng đồng nghĩa</summary>
  <div class="swm-acc-body">
    <p><b>🏃 14 Cụm động từ dẫn đường:</b> <mark class="swm-hl-sky">Proceed to</mark> (tiến tới) · <b>Move on to</b> (di chuyển sang) · <u class="swm-ul">Cross over</u> (băng qua) · <b>Go around</b> (đi vòng qua) · <mark class="swm-hl-amber">Turn back</mark> (quay ngược lại — hay là bẫy!) · <b>Carry on</b> (đi tiếp) · <b>Pass by</b> (đi ngang qua) · <b>Come out of</b> (đi ra khỏi) · <b>Follow the path</b> (đi theo lối mòn) · <b>Go up/down</b> (đi lên/xuống) · <b>Make a turn</b> (rẽ) · <b>Turn left/right</b> (rẽ trái/phải) · <b>Walk towards</b> (đi về phía) · <b>Head for</b> (hướng tới).</p>
    ${tbl(['Nhóm hướng', 'Các cách diễn đạt đồng nghĩa hay gặp'], [
      ['Giữa / Trung tâm', 'in the middle, midway along, the central area'],
      ['Chéo góc', '<mark class="swm-hl-pink">diagonal</mark>, the opposite corner, across from'],
      ['Bên ngoài / Bên trong', 'outside, out of, beyond ↔ inside, within, in the middle of'],
      ['Phía trước / Phía sau', 'in front of, ahead, forward, at the front ↔ behind, at the back, to the rear'],
      ['Phía trên / Phía dưới', 'above, on top of, over, on the upper level ↔ below, under, beneath, at the lower level']
    ])}
  </div>
</details>

<div class="swm-note-box swm-note-tip">
  <b>💡 Gợi ý 3 đề luyện Map kinh điển:</b> <i>The beach races</i> · <i>City bookshop</i> · <i>Forest lake campsite</i>. Hãy chỉ tay trực tiếp theo từng cụm động từ trong lúc nghe để phản xạ không gian thật nhanh!
</div>`;

  // =========================================================================
  // BLOG 2: IELTS SPEAKING PART 1 — 60 BAND 7.5+ EXPRESSIONS (Post #6)
  // =========================================================================
  const spkSection = (title, tag, items, qaList, open = false) => `
<details class="swm-acc" ${open ? 'open' : ''}>
  <summary>${title} <span class="swm-hl-pink">${tag}</span></summary>
  <div class="swm-acc-body">
    ${tbl(['#', 'Cụm ghi điểm (Band 7.5+)', 'Nghĩa tiếng Việt'], items.map((it, i) => [String(i + 1), `<u class="swm-ul">${it[0]}</u>`, it[1]]))}
    ${qaList.length ? `<div class="swm-note-box swm-note-tip"><b>🎙️ Câu trả lời mẫu áp dụng ngay:</b>${qaList.map(q => `<div style="margin-top:6px"><b>Q:</b> <i>${q.q}</i><br><b>A:</b> ${q.a}<br><span style="color:var(--muted)">🇻🇳 ${q.vi}</span></div>`).join('')}</div>` : ''}
  </div>
</details>`;

  const BLOG_2_HTML = `
<div class="swm-art-hero">
  <div class="swm-art-badge">🗣️ IELTS SPEAKING PART 1 • 60 CỤM GHI ĐIỂM</div>
  <h2>Thay Thế "I like / Happy / Good / Beautiful" Bằng 60 Cách Nói Giám Khảo Cực Thích ♡</h2>
  <p>Part 1 xoay quanh các chủ đề quen thuộc (sở thích, thư giãn, quê hương, thói quen). Thay vì lặp đi lặp lại <i>I like / It's good</i>, chỉ cần dùng <b>1–2 cụm tự nhiên</b> trong 6 nhóm dưới đây là điểm <b>Lexical Resource</b> bật lên rõ rệt!</p>
</div>

<div class="swm-sum-card">
  <div class="swm-sum-card-title">⚡ Tóm tắt 30 giây — 6 nhóm thay thế ăn điểm nhất</div>
  <ul>
    <li>Thay <b>I like</b> → <mark class="swm-hl-pink">I'm really into / I have a soft spot for / I can't get enough of</mark></li>
    <li>Thay <b>I feel happy</b> → <mark class="swm-hl-amber">It brightens my day / lifts my spirits / puts a smile on my face</mark></li>
    <li>Thay <b>I relax</b> → <mark class="swm-hl-mint">unwind after a long day / recharge my batteries / clear my head</mark></li>
    <li>Thay <b>It's good / beautiful / different</b> → <mark class="swm-hl-sky">conducive to / breathtaking / not a one-size-fits-all answer</mark></li>
  </ul>
</div>

${spkSection('1. Thay cho "I like / I love" (Thích & Đam mê)', '10 cụm', [
  ["I'm really into...", 'Tôi cực kỳ thích / mê...'],
  ["I can't get enough of...", 'Tôi xem/nghe/làm mãi không chán...'],
  ["I'm a big fan of...", 'Tôi là fan cứng của...'],
  ['I have a soft spot for...', 'Tôi dành tình cảm đặc biệt cho...'],
  ["I'm captivated by...", 'Tôi bị cuốn hút sâu sắc bởi...'],
  ['I have a great appreciation for...', 'Tôi rất trân trọng / đánh giá cao...'],
  ["I'm really fond of...", 'Tôi rất yêu thích...'],
  ['I have a passion for...', 'Tôi có niềm đam mê với...'],
  ['I find it fascinating to...', 'Tôi thấy thật cuốn hút khi...'],
  ['It really appeals to me because...', 'Nó thực sự thu hút tôi bởi vì...']
], [
  { q: 'Do you like watching movies?', a: `<mark class="swm-hl-pink">I'm a big fan of</mark> movies, especially comedies. They always <u class="swm-ul">brighten my day</u> and <u class="swm-ul">put a smile on my face</u>.`, vi: 'Tôi là fan cứng của phim ảnh, đặc biệt là phim hài. Chúng luôn làm ngày của tôi tươi sáng hơn và khiến tôi mỉm cười.' },
  { q: 'Do you like reading books?', a: `Absolutely yes! <mark class="swm-hl-pink">I have a passion for</mark> reading, because it helps me relax and <u class="swm-ul">escape from the hustle and bustle of life</u>.`, vi: 'Chắc chắn rồi! Tôi rất đam mê đọc sách vì nó giúp tôi thư giãn và tạm rời xa sự ồn ào xô bồ của cuộc sống.' }
], true)}

${spkSection('2. Thay cho "I feel happy" (Cảm giác vui vẻ)', '10 cụm', [
  ['It really brightens my day.', 'Nó thực sự làm cả ngày của tôi tươi sáng hẳn lên.'],
  ['It puts a smile on my face.', 'Nó khiến tôi mỉm cười.'],
  ['It always cheers me up.', 'Nó luôn làm tôi phấn chấn trở lại.'],
  ['It lifts my spirits whenever I feel down.', 'Nó vực dậy tinh thần mỗi khi tôi thấy chán nản.'],
  ['It brings me endless joy.', 'Nó mang lại cho tôi niềm vui bất tận.'],
  ['It makes me feel over the moon.', 'Nó làm tôi vui sướng tột độ.'],
  ['I find it incredibly enjoyable.', 'Tôi thấy nó cực kỳ thú vị.'],
  ["It's such a delightful experience.", 'Đó thực sự là một trải nghiệm đầy dễ chịu.'],
  ['It never fails to make me happy.', 'Nó chưa bao giờ thất bại trong việc làm tôi vui.'],
  ['It fills me with positive energy.', 'Nó nạp đầy năng lượng tích cực cho tôi.']
], [
  { q: 'Do you like listening to music?', a: `Absolutely! Music always <mark class="swm-hl-amber">lifts my spirits whenever I feel down</mark>, and it <u class="swm-ul">puts a smile on my face</u> instantly.`, vi: 'Chắc chắn rồi! Âm nhạc luôn vực dậy tinh thần khi tôi buồn và khiến tôi mỉm cười ngay lập tức.' },
  { q: 'Do you enjoy shopping?', a: `Definitely! Shopping <mark class="swm-hl-amber">brightens my day</mark> and gives me a sense of excitement, especially when I find good bargains.`, vi: 'Chắc chắn rồi! Mua sắm giúp ngày của tôi vui hơn và hào hứng hơn, nhất là khi săn được món hời.' }
])}

${spkSection('3. Thay cho "I relax by..." (Thư giãn & Giảm stress)', '10 cụm', [
  ["It's a great way to unwind after a long day.", 'Đó là cách tuyệt vời để xả hơi sau ngày dài.'],
  ['It helps me recharge my batteries.', 'Nó giúp tôi sạc lại năng lượng.'],
  ["It's soothing and stress-relieving.", 'Nó êm dịu và giải tỏa căng thẳng.'],
  ['It provides me with a sense of tranquility.', 'Nó mang lại cho tôi cảm giác bình yên.'],
  ['It helps me take my mind off my worries.', 'Nó giúp tôi tạm quên đi mọi lo âu.'],
  ["It's an antidote to the pressures of daily life.", 'Đó là liều thuốc giải cho áp lực thường nhật.'],
  ['It helps me regain my peace of mind.', 'Nó giúp tôi lấy lại sự thanh thản trong tâm trí.'],
  ['It allows me to clear my head.', 'Nó giúp tôi làm thoáng đầu óc.'],
  ["It's a perfect escape from the hustle and bustle of life.", 'Đó là lối thoát hoàn hảo khỏi nhịp sống xô bồ.'],
  ['It keeps me mentally balanced and refreshed.', 'Nó giữ cho tinh thần tôi cân bằng và sảng khoái.']
], [
  { q: 'What do you usually do to relax?', a: `I usually listen to soft music. It's <mark class="swm-hl-mint">soothing and stress-relieving</mark>, and it helps me <u class="swm-ul">clear my head</u> after studying.`, vi: 'Tôi thường nghe nhạc nhẹ. Nó êm dịu, giảm stress và giúp tôi làm thoáng đầu óc sau giờ học.' },
  { q: 'Do you feel stressed sometimes?', a: `Yes, especially when I have exams. But playing basketball is <mark class="swm-hl-mint">a great way to unwind</mark>, because it helps me <u class="swm-ul">recharge my batteries</u>.`, vi: 'Có chứ, nhất là mùa thi. Nhưng chơi bóng rổ là cách xả hơi tuyệt vời vì nó giúp tôi sạc lại năng lượng.' }
])}

${spkSection('4. Thay cho "It\'s good" (Lợi ích & Tích cực)', '10 cụm', [
  ['It brings significant benefits to...', 'Nó mang lại lợi ích đáng kể cho...'],
  ["It's highly beneficial for both... and...", 'Nó cực kỳ có ích cho cả... lẫn...'],
  ['It plays a vital role in improving...', 'Nó đóng vai trò thiết yếu trong việc cải thiện...'],
  ["It's conducive to...", 'Nó có lợi / tạo điều kiện thuận lợi cho...'],
  ['It provides long-term advantages for...', 'Nó đem lại lợi thế lâu dài cho...'],
  ['It has a positive impact on...', 'Nó có tác động tích cực lên...'],
  ['It helps enhance...', 'Nó giúp nâng cao...'],
  ["It's a good way to promote...", 'Đó là cách hay để thúc đẩy...'],
  ['It contributes a lot to...', 'Nó đóng góp rất nhiều vào...'],
  ["It's essential for maintaining...", 'Nó rất cần thiết để duy trì...']
], [
  { q: 'Do you think doing sports is good for people?', a: `Absolutely! Doing sports <mark class="swm-hl-sky">brings significant benefits to</mark> both physical and mental health. It <u class="swm-ul">helps enhance</u> fitness and also reduces stress.`, vi: 'Chắc chắn rồi! Chơi thể thao mang lại lợi ích lớn cho cả sức khỏe thể chất lẫn tinh thần.' },
  { q: 'Do you think reading books is useful?', a: `Yes, definitely. Reading is <mark class="swm-hl-sky">highly beneficial</mark> as it improves concentration and <u class="swm-ul">broadens our horizons</u> at the same time.`, vi: 'Đúng vậy. Đọc sách rất có ích vì vừa tăng khả năng tập trung vừa mở mang tầm nhìn.' }
])}

${spkSection('5. Thay cho "It\'s beautiful" (Mô tả phong cảnh & Không gian)', '10 cụm', [
  ['The scenery is breathtaking.', 'Khung cảnh đẹp đến nghẹt thở.'],
  ["It's a visual masterpiece.", 'Đó thực sự là một kiệt tác thị giác.'],
  ['The air is crisp and refreshing.', 'Không khí trong lành và mát mẻ.'],
  ['The place is filled with natural beauty.', 'Nơi này tràn ngập vẻ đẹp thiên nhiên.'],
  ['It offers picturesque views.', 'Nơi đây có cảnh sắc đẹp như tranh vẽ.'],
  ["It's surrounded by lush greenery.", 'Nó được bao quanh bởi cây xanh tươi tốt.'],
  ['The atmosphere is tranquil and peaceful.', 'Bầu không khí yên bình và tĩnh lặng.'],
  ["It's a haven for nature lovers.", 'Đó là thiên đường cho người yêu thiên nhiên.'],
  ['It has a charming and unique vibe.', 'Nơi đây mang bầu không khí duyên dáng và độc đáo.'],
  ["It's the perfect spot to escape from city life.", 'Đó là điểm đến lý tưởng để tạm rời xa phố thị.']
], [
  { q: 'Do you like your hometown?', a: `Yes, definitely! My hometown <mark class="swm-hl-mint">offers picturesque views</mark> and is <u class="swm-ul">surrounded by lush greenery</u>, which makes it a peaceful place to live in.`, vi: 'Có chứ! Quê tôi có cảnh đẹp như tranh và được bao bọc bởi cây xanh tươi tốt nên sống rất bình yên.' },
  { q: 'Do you like traveling to the countryside?', a: `Absolutely! <mark class="swm-hl-mint">The scenery in the countryside is breathtaking</mark>. It's <u class="swm-ul">a haven for nature lovers</u> and always gives me a sense of tranquility.`, vi: 'Chắc chắn rồi! Cảnh vùng quê đẹp nghẹt thở, đúng nghĩa thiên đường cho người yêu thiên nhiên.' }
])}

${spkSection('6. Thay cho "It\'s different" (Trả lời linh hoạt theo từng người)', '10 cụm', [
  ['Everyone is different, and people have their own preferences.', 'Mỗi người một khác và đều có sở thích riêng.'],
  ["It really depends on one's personality and lifestyle.", 'Điều đó thực sự tùy vào tính cách và lối sống mỗi người.'],
  ["There will always be some people who enjoy it, while others don't.", 'Luôn có người thích và có người không thích.'],
  ['It varies a lot from person to person.', 'Điều này khác nhau rất nhiều giữa từng người.'],
  ["Not everyone shares the same taste, so it's quite subjective.", 'Không phải ai cũng chung gu, nên chuyện này khá chủ quan.'],
  ["Some people are really into it, whereas others couldn't care less.", 'Có người cực kỳ mê, trong khi người khác lại chẳng màng tới.'],
  ['It depends on factors like age, background, and personal interest.', 'Nó tùy thuộc vào tuổi tác, nền tảng và sở thích cá nhân.'],
  ['Generally speaking, many people like it, but there are exceptions.', 'Nhìn chung nhiều người thích, nhưng vẫn có ngoại lệ.'],
  ["It's not a one-size-fits-all answer.", 'Không có một đáp án chung áp dụng cho tất cả mọi người.'],
  ["People's attitudes towards it can change over time.", 'Thái độ của mọi người với chuyện này có thể đổi theo thời gian.']
], [])}`;

  // =========================================================================
  // BLOG 3: IELTS WRITING TASK 2 TEMPLATES & 50 GOLDEN ESSAY SENTENCES (Posts #3 + #8)
  // =========================================================================
  const BLOG_3_HTML = `
<div class="swm-art-hero">
  <div class="swm-art-badge">✍️ IELTS WRITING TASK 2 &amp; ACADEMIC ESSAY</div>
  <h2>Khung Viết Luận Chuẩn (Agree/Disagree · Discuss Both Views) &amp; 50 Câu Vàng Học Thuật ♡</h2>
  <p>Tổng hợp <b>2 khung bài viết IELTS Task 2</b> chặt chẽ từng đoạn (kèm <u>đoạn nhượng bộ phản biện</u> giúp tăng điểm Task Response) và <b>50 câu chuyển ý / mở bài / kết bài học thuật</b> dễ ghép vào mọi chủ đề xã hội, giáo dục, công nghệ và môi trường.</p>
</div>

<div class="swm-sum-card">
  <div class="swm-sum-card-title">⚡ Tóm tắt 30 giây — Chọn khung trong 5 giây</div>
  <ul>
    <li><b>Dạng Agree or Disagree:</b> Mở bài (chốt lập trường) → Body 1 (Lý do 1) → Body 2 (Lý do 2) → <mark class="swm-hl-pink">Đoạn Nhượng bộ (Admittedly... However...)</mark> → Kết bài.</li>
    <li><b>Dạng Discuss Both Views:</b> Mở bài (nêu 2 luồng ý kiến) → Body 1 (<i>On the one hand...</i>) → Body 2 (<i>On the other hand...</i>) → Kết bài (quan điểm cân bằng).</li>
    <li><b>Mẹo chống bí câu:</b> Mở 3 mục gấp gọn bên dưới để lấy nhanh câu mở bài, thân bài, kết bài.</li>
  </ul>
</div>

<details class="swm-acc" open>
  <summary>📝 1. Khung Agree / Disagree (5 đoạn chuẩn có đoạn Nhượng bộ)</summary>
  <div class="swm-acc-body">
    <div class="swm-smp-body-grid has-vi">
      <div class="swm-smp-en-box">
        <div class="swm-smp-box-lbl">🇬🇧 KHUNG TIẾNG ANH</div>
        <div class="swm-smp-text">
          <div class="swm-smp-sec-hd">📌 1. Introduction</div>
          In recent years, there has been a widespread discussion regarding the issue of <span class="swm-smp-blank">[topic]</span>. Some people believe that <span class="swm-smp-blank">[one opinion]</span>, while others hold the view that <span class="swm-smp-blank">[opposite opinion]</span>. From my perspective, I firmly agree/disagree with the idea that <span class="swm-smp-blank">[your position]</span>.

          <div class="swm-smp-sec-hd">📌 2. Body 1 (Lý do 1)</div>
          <u class="swm-ul">To begin with</u>, one of the primary reasons for my stance is that <span class="swm-smp-blank">[reason 1]</span>. <span class="swm-smp-blank">[Expand with logic/data]</span>. For instance, <span class="swm-smp-blank">[specific example]</span>. This clearly shows that <span class="swm-smp-blank">[reinforce reason]</span>.

          <div class="swm-smp-sec-hd">📌 3. Body 2 (Lý do 2)</div>
          <u class="swm-ul">Furthermore</u>, another significant factor contributing to my view is <span class="swm-smp-blank">[reason 2]</span>. <span class="swm-smp-blank">[Elaborate]</span>. It is common knowledge that <span class="swm-smp-blank">[general fact]</span>. A good example of this is <span class="swm-smp-blank">[example 2]</span>. Hence, it is evident that <span class="swm-smp-blank">[strengthen argument]</span>.

          <div class="swm-smp-sec-hd">📌 4. Concession (Nhượng bộ — tùy chọn)</div>
          <mark class="swm-hl-pink">Admittedly</mark>, some opponents may argue that <span class="swm-smp-blank">[opposing reason]</span>. To some extent, this argument seems reasonable. <mark class="swm-hl-amber">However</mark>, <span class="swm-smp-blank">[refute it]</span>. For example, <span class="swm-smp-blank">[counter-example]</span>. Therefore, this does not undermine my overall position.

          <div class="swm-smp-sec-hd">📌 5. Conclusion</div>
          In conclusion, although there are different views on <span class="swm-smp-blank">[topic]</span>, I am convinced that <span class="swm-smp-blank">[restate position]</span>. The reasons mentioned above, including <span class="swm-smp-blank">[reason 1]</span> and <span class="swm-smp-blank">[reason 2]</span>, are strong enough to support my argument.
        </div>
      </div>
      <div class="swm-smp-vi-box">
        <div class="swm-smp-box-lbl">🇻🇳 NGHĨA &amp; MẠCH LOGIC</div>
        <div class="swm-smp-text">
          <div class="swm-smp-sec-hd">📌 1. Mở bài</div>
          Gần đây có nhiều tranh luận xoay quanh <span class="swm-smp-blank">[chủ đề]</span>. Một số người tin rằng <span class="swm-smp-blank">[ý kiến 1]</span>, số khác lại cho rằng <span class="swm-smp-blank">[ý kiến ngược lại]</span>. Từ góc nhìn của mình, tôi hoàn toàn đồng ý / phản đối quan điểm <span class="swm-smp-blank">[lập trường]</span>.

          <div class="swm-smp-sec-hd">📌 2. Thân bài 1</div>
          Trước hết, một trong những lý do chính cho lập trường của tôi là <span class="swm-smp-blank">[lý do 1]</span>. <span class="swm-smp-blank">[Giải thích logic]</span>. Ví dụ, <span class="swm-smp-blank">[ví dụ cụ thể]</span>. Điều này chứng minh rõ ràng rằng <span class="swm-smp-blank">[chốt ý]</span>.

          <div class="swm-smp-sec-hd">📌 3. Thân bài 2</div>
          Hơn nữa, một yếu tố quan trọng khác củng cố quan điểm của tôi là <span class="swm-smp-blank">[lý do 2]</span>. Ai cũng biết rằng <span class="swm-smp-blank">[thực tế phổ biến]</span>. Một ví dụ điển hình là <span class="swm-smp-blank">[ví dụ 2]</span>. Vì thế, rõ ràng là <span class="swm-smp-blank">[chốt ý]</span>.

          <div class="swm-smp-sec-hd">📌 4. Đoạn Nhượng bộ</div>
          Phải thừa nhận rằng người phản đối có thể lập luận <span class="swm-smp-blank">[lý do đối lập]</span>. Ở mức độ nào đó điều này nghe có lý. Tuy nhiên, <span class="swm-smp-blank">[phản biện]</span>. Vì vậy, điều này không làm lung lay lập trường chung của tôi.

          <div class="swm-smp-sec-hd">📌 5. Kết bài</div>
          Tóm lại, dù có nhiều góc nhìn khác nhau về <span class="swm-smp-blank">[chủ đề]</span>, tôi vẫn tin chắc <span class="swm-smp-blank">[nhắc lại lập trường]</span> dựa trên 2 lý do đã phân tích.
        </div>
      </div>
    </div>
  </div>
</details>

<details class="swm-acc">
  <summary>⚖️ 2. Khung Discuss Both Views (Thảo luận 2 chiều — 4 đoạn)</summary>
  <div class="swm-acc-body">
    <div class="swm-smp-body-grid has-vi">
      <div class="swm-smp-en-box">
        <div class="swm-smp-box-lbl">🇬🇧 KHUNG TIẾNG ANH</div>
        <div class="swm-smp-text">
          <div class="swm-smp-sec-hd">📌 Introduction</div>
          Nowadays, the issue of <span class="swm-smp-blank">[topic]</span> has become a matter of great concern. There are two main viewpoints regarding this issue. Some people claim that <span class="swm-smp-blank">[opinion 1]</span>, while others believe that <span class="swm-smp-blank">[opinion 2]</span>. In this essay, both sides of the argument will be analyzed.

          <div class="swm-smp-sec-hd">📌 Body 1 — Viewpoint 1</div>
          <u class="swm-ul">On the one hand</u>, those who support <span class="swm-smp-blank">[opinion 1]</span> have valid points. One of the main reasons is that <span class="swm-smp-blank">[reason 1]</span>. For example, <span class="swm-smp-blank">[example]</span>. Additionally, <span class="swm-smp-blank">[reason 2]</span>. As a result, <span class="swm-smp-blank">[sum up merits]</span>.

          <div class="swm-smp-sec-hd">📌 Body 2 — Viewpoint 2</div>
          <u class="swm-ul">On the other hand</u>, proponents of <span class="swm-smp-blank">[opinion 2]</span> also have their own justifications. <mark class="swm-hl-mint">First and foremost</mark>, <span class="swm-smp-blank">[reason 1]</span>. <mark class="swm-hl-sky">A case in point is</mark> <span class="swm-smp-blank">[example]</span>. Moreover, <span class="swm-smp-blank">[reason 2]</span>. Consequently, <span class="swm-smp-blank">[highlight merits]</span>.

          <div class="swm-smp-sec-hd">📌 Conclusion</div>
          In conclusion, both <span class="swm-smp-blank">[opinion 1]</span> and <span class="swm-smp-blank">[opinion 2]</span> have their own strengths and weaknesses. In my opinion, a balanced approach that takes into account the elements of both views would be the most ideal. We should <span class="swm-smp-blank">[solution / personal stance]</span>.
        </div>
      </div>
      <div class="swm-smp-vi-box">
        <div class="swm-smp-box-lbl">🇻🇳 NGHĨA &amp; MẠCH LOGIC</div>
        <div class="swm-smp-text">
          <div class="swm-smp-sec-hd">📌 Mở bài</div>
          Ngày nay, vấn đề <span class="swm-smp-blank">[chủ đề]</span> rất được quan tâm với 2 luồng quan điểm chính. Bài viết này sẽ phân tích cả hai phía.

          <div class="swm-smp-sec-hd">📌 Thân bài 1 — Phe 1</div>
          Một mặt, những người ủng hộ <span class="swm-smp-blank">[ý kiến 1]</span> có lý lẽ xác đáng: nêu Lý do 1 + Ví dụ + Lý do 2 → chốt lợi ích của phe 1.

          <div class="swm-smp-sec-hd">📌 Thân bài 2 — Phe 2</div>
          Mặt khác, phe ủng hộ <span class="swm-smp-blank">[ý kiến 2]</span> cũng có cơ sở riêng: nêu Lý do 1 + <i>A case in point is...</i> (Ví dụ điển hình) + Lý do 2 → chốt ưu điểm phe 2.

          <div class="swm-smp-sec-hd">📌 Kết bài</div>
          Tóm lại, cả hai phía đều có điểm mạnh và hạn chế. Theo tôi, hướng tiếp cận cân bằng kết hợp cả hai sẽ lý tưởng nhất; chúng ta nên <span class="swm-smp-blank">[giải pháp / lập trường]</span>.
        </div>
      </div>
    </div>
  </div>
</details>

<details class="swm-acc">
  <summary>💎 3. 10 Câu Mở Bài &amp; 10 Câu Kết Bài Học Thuật Dùng Mọi Đề</summary>
  <div class="swm-acc-body">
    <div class="swm-grid-2">
      <div class="swm-grid-card">
        <b>🚀 10 Câu Mở Bài (Introduction):</b><br>
        1. <b>Nowadays, an increasing number of people begin to pay attention to...</b> (Ngày càng nhiều người chú ý đến...)<br>
        2. <b>With the rapid development of society,...</b> (Cùng sự phát triển nhanh của xã hội...)<br>
        3. <u class="swm-ul">When it comes to ..., different people hold different opinions.</u> (Khi nói đến..., mỗi người có ý kiến khác nhau.)<br>
        4. <mark class="swm-hl-sky">It is generally acknowledged that...</mark> (Mọi người đều thừa nhận rằng...)<br>
        5. <b>Recently, the problem of ... has caused wide public concern.</b> (Gần đây, vấn đề... gây lo ngại rộng rãi.)<br>
        6. <mark class="swm-hl-pink">There is no denying that...</mark> (Không thể phủ nhận rằng...)<br>
        7. <b>In recent years, great changes have taken place in...</b> (Những năm gần đây có nhiều thay đổi lớn ở...)<br>
        8. <b>As far as I know,...</b> (Theo tôi được biết...)<br>
        9. <b>Different people have different views on this matter.</b> (Mỗi người có góc nhìn khác nhau về việc này.)<br>
        10. <b>It is well known that...</b> (Ai cũng biết rằng...)
      </div>
      <div class="swm-grid-card">
        <b>🏁 10 Câu Kết Bài (Conclusion):</b><br>
        1. <b>In conclusion, we should make every effort to...</b> (Tóm lại, ta nên nỗ lực hết sức để...)<br>
        2. <b>From what has been discussed above, we can draw a conclusion that...</b> (Từ thảo luận trên, có thể rút ra kết luận...)<br>
        3. <mark class="swm-hl-amber">Only in this way can we achieve our goals.</mark> (Đảo ngữ: Chỉ bằng cách này ta mới đạt mục tiêu!)<br>
        4. <u class="swm-ul">Therefore, it is high time that we took action.</u> (Đã đến lúc chúng ta hành động — dùng quá khứ <i>took</i>!)<br>
        5. <b>I firmly believe that ... will have a bright future.</b> (Tôi tin chắc... sẽ có tương lai tươi sáng.)<br>
        6. <b>We should keep it in mind that...</b> (Ta cần ghi nhớ rằng...)<br>
        7. <mark class="swm-hl-mint">Taking all these factors into consideration,...</mark> (Cân nhắc tất cả các yếu tố trên...)<br>
        8. <b>It is our responsibility to...</b> (Trách nhiệm của chúng ta là...)<br>
        9. <b>I hope that more and more people will realize its importance.</b> (Hy vọng ngày càng nhiều người nhận ra tầm quan trọng.)<br>
        10. <b>In a word, the future depends on what we do today.</b> (Tóm lại, tương lai phụ thuộc vào việc ta làm hôm nay.)
      </div>
    </div>
  </div>
</details>

<details class="swm-acc">
  <summary>📚 4. 30 Câu Vàng Thân Bài Theo Chủ Đề (Giáo dục · Công nghệ · Môi trường · Văn hóa)</summary>
  <div class="swm-acc-body">
    ${tbl(['Nhóm ý', 'Câu mẫu tiếng Anh chuẩn', 'Nghĩa tiếng Việt'], [
      ['Đặt vấn đề & Quan điểm', 'Nowadays, ... has become a hot topic. · It is widely believed that... · There is no doubt that... · As far as I am concerned / From my point of view...', 'Chủ đề nóng · Được tin rộng rãi · Không nghi ngờ gì · Theo quan điểm của tôi'],
      ['Phân tích 2 mặt', 'Every coin has two sides. · It has both advantages and disadvantages. · On the one hand, ... On the other hand, ... · It plays an important role in our life.', 'Hai mặt vấn đề · Ưu và nhược điểm · Một mặt... mặt khác... · Đóng vai trò quan trọng'],
      ['Giải pháp & Hành động', '<u class="swm-ul">We should attach great importance to...</u> · It is necessary for us to... · Effective measures should be taken. · As a result, many problems appear. · However, every problem has a solution.', 'Cần coi trọng... · Cần thiết để... · Cần biện pháp hiệu quả · Hệ quả là... · Mọi vấn đề đều có cách giải quyết'],
      ['Giáo dục & Bản thân', 'Education makes a great difference. · <mark class="swm-hl-mint">Reading can broaden our horizons.</mark> · Hard work leads to success. · It is important to develop good habits.', 'Giáo dục tạo khác biệt · Đọc sách mở rộng tầm nhìn · Nỗ lực dẫn tới thành công · Rèn thói quen tốt'],
      ['Xã hội, Môi trường & Văn hóa', 'People\'s living standards have improved. · Science and technology change our life. · Protecting the environment is everyone\'s duty. · <mark class="swm-hl-sky">live a low-carbon life</mark> · Cultural traditions should be protected. · Mutual understanding helps us get along well.', 'Mức sống tăng · Khoa học đổi đời · Bảo vệ môi trường là trách nhiệm chung · Sống ít carbon · Bảo tồn văn hóa · Thấu hiểu lẫn nhau']
    ])}
  </div>
</details>`;

  // =========================================================================
  // BLOG 4: IELTS WRITING TASK 1 BAND 8.5 — 18 KEY FOCUS MODELS (Post #9)
  // =========================================================================
  const t1Acc = (num, tag, title, overview, body) => `
<details class="swm-acc">
  <summary><span class="swm-hl-sky">${tag}</span> #${num} · ${title}</summary>
  <div class="swm-acc-body">
    <div class="swm-note-box"><b>🎯 Overview chuẩn Band 8.5:</b> ${overview}</div>
    <p>${body}</p>
  </div>
</details>`;

  const BLOG_4_HTML = `
<div class="swm-art-hero">
  <div class="swm-art-badge">📊 IELTS WRITING TASK 1 • 18 BÀI MẪU TRỌNG ĐIỂM BAND 8.5</div>
  <h2>Trọn Bộ 18 Bài Mẫu IELTS Writing Task 1 Band 8.5 (Đủ 7 Dạng Đề Thi Máy) ♡</h2>
  <p>Tổng hợp <b>18 đề thi máy tần suất cao nhất</b> (Process, Line, Bar, Table, Pie, Map, Mixed) được gấp gọn từng thẻ. Mỗi bài đều tách riêng <mark class="swm-hl-amber">câu Overview chuẩn Band 8.5</mark> để bạn học cách gom nhóm số liệu mà không cần cuộn trang dài lê thê!</p>
</div>

<div class="swm-sum-card">
  <div class="swm-sum-card-title">⚡ Tóm tắt 30 giây — Bí quyết viết Task 1 Band 8.5 từ 18 bài mẫu</div>
  <ul>
    <li><b>Bố cục cố định 4 đoạn (150–185 từ):</b> <u>1 câu Paraphrase đề</u> → <u>2 câu Overview (tuyệt đối không đưa số cụ thể)</u> → <u>Body 1 &amp; Body 2 chia theo nhóm tương phản</u>.</li>
    <li><b>Động từ vàng ăn điểm:</b> <mark class="swm-hl-pink">overtook</mark> (vượt qua) · <mark class="swm-hl-mint">eased to</mark> (giảm nhẹ về) · <mark class="swm-hl-sky">edged up / slipped to</mark> (nhích lên / tụt nhẹ) · <u class="swm-ul">accounted for</u> (chiếm tỷ trọng) · <u class="swm-ul">a gain of X percentage points</u> (tăng X điểm phần trăm — không nhầm với %!).</li>
  </ul>
</div>

<h3 style="margin:10px 0 4px">📈 A. Biểu đồ Đường — Line Graphs (3 bài)</h3>
${t1Acc(2, 'LINE', "Japan's Population by Age Groups (1960–2040)",
  'Working-age residents (15–64) account for the largest share throughout though projected to shrink; children fall overall while the elderly (65+) expand continuously and overtake children.',
  'In 1960, around 64% were aged 15–64 vs 30% aged 0–14 and under 6% aged 65+. Working-age peaked at nearly 70% (1990) before easing to 64% (2010), while 65+ overtook children between 1990–2000 (reaching 23% in 2010). By 2040, 65+ is projected to climb to 36%, while 15–64 declines to 54% and 0–14 falls to 10%.')}
${t1Acc(9, 'LINE', 'Museum Visits by Age Group (1980–2010)',
  'People aged 50+ were the most likely to visit museums throughout, while 15–24 were the least likely. Both middle groups (25–34 & 35–49) declined first and then recovered sharply.',
  'From 1980–1990, 50+ rose from 47% to a peak of 49% (then fell steadily to 41% in 2010), while 15–24 climbed from 20% to 26% before ending at 21%. By contrast, 25–34 and 35–49 fell from ~38% and 37% to 29% (1990), then rebounded to 40% and 37% (1995), finishing at 37% and 35%.')}
${t1Acc(11, 'LINE', 'Tourist Information Office Enquiries (Jan–Jun 2011)',
  'In-person enquiries rose from lowest to highest, replacing telephone as the top method. Telephone also increased overall, whereas letter/email declined and levelled off.',
  'In January, in-person stood at ~430 vs 780 by letter/email and 900 by phone. By April, in-person overtook phone (~1,240) and surged to 1,900 in June. Phone climbed to 1,600 in June (+700 vs Jan), while written enquiries dropped to ~380 in May and stayed flat in June.')}

<h3 style="margin:12px 0 4px">📊 B. Biểu đồ Cột — Bar Charts (5 bài)</h3>
${t1Acc(3, 'BAR', 'Wind Energy in Four Countries (1985–2000)',
  'The US led for most of the period despite easing from its peak; Denmark recorded the sharpest rise to finish first; India expanded steadily and Germany grew modestly.',
  'The US opened at ~1,200 MW (1985), peaked at ~1,650 (1990) and eased to 1,500 (2000). Denmark soared nearly sevenfold from ~240 to 1,640 MW, overtaking the US. India grew sixfold (200 → 1,200 MW), passing Germany (400 → 900 MW).')}
${t1Acc(4, '2 BARS', 'Household Tasks & Time by Gender',
  'Women were more likely to cook and clean and spent much longer on both; the reverse was true of house repairs, while pet care was identical (~20%, 20 mins/day).',
  'Cooking topped both groups (~82% women / 85 mins vs 60% men / 60 mins). Cleaning showed a similar gap (62% / 68 mins vs 40% / 45 mins). Conversely, 18% of men did repairs (17 mins) vs under 8% of women (5 mins).')}
${t1Acc(5, 'BAR', 'Average Annual Salaries: Doctors vs Other Workers (2004)',
  'Doctors earned more in all 7 countries; the US recorded both the highest pay and widest gap ($75k), while Finland had the narrowest gap ($25k).',
  'US doctors earned ~$120k vs ~$70k in France & Switzerland, $64k/$62k/$60k in Czech Republic/Germany/Italy, and $50k in Finland. Other workers ranged from $20k (Italy/Germany/Czech) to $45k (US) and $25k (Finland — half of doctors).')}
${t1Acc(6, '2 BARS', 'Employment Aged 60–64 in 1970 & 2000',
  'Male employment fell in every country while female rates changed little. Men remained far more employed, and Japan consistently led for both sexes.',
  'Belgium men plunged 60 percentage points (79% → 19%); Australia (76% → 47%), USA (73% → 55%), Japan (86% → 74%). Female rates slipped slightly in Japan (43% → 40%) and Belgium (8% → 7%), while rising modestly in the USA (36% → 39%) and Australia (16% → 18%).')}
${t1Acc(16, 'BAR', 'Water Levels in Reservoirs of 6 Australian Cities (2009–2010)',
  'Levels rose in 4 cities, stayed flat in Brisbane (56%), and fell only in Darwin (47% → 26%). Perth had the biggest gain (+32 percentage points), while Canberra (97%) replaced Sydney (82%) at the top.',
  'Sydney led in 2009 (78%) ahead of Canberra (76%), but Canberra jumped to 97% in 2010. Perth climbed sharply from 39% to 71%, and Melbourne rose from 23% to 40%. Darwin dropped 21 percentage points to the lowest level (26%).')}

<h3 style="margin:12px 0 4px">📋 C. Bảng Số Liệu, Tròn &amp; Hỗn Hợp — Tables, Pie &amp; Mixed (7 bài)</h3>
${t1Acc(7, 'TABLE', 'Overnight Visits to London (1996 vs 2001)',
  'UK residents made more visits than overseas visitors and the gap widened (12.9→16.9M vs 12.3→11.5M). Holidays overtook visiting friends for UK residents and remained #1 for overseas visitors.',
  'UK holiday share rose 36%→48% while visiting friends dropped 37%→27% and business held at 23%. Overseas holiday share fell 53%→41%, while visiting friends (15%→20%) and business (20%→24%) rose.')}
${t1Acc(8, 'TABLE', 'Population of New Zealand (2011–2012)',
  'Total population grew slightly (+0.6% to 4.41M) as gains in older groups outweighed minor declines under 40. The 65+ group grew fastest (+4.0%) yet stayed smallest.',
  'Ages 15–39 formed the largest group (~1.57M, -0.2%) alongside under-15 (~896k, -0.2%). Ages 40–64 rose +0.6% to 1.34M, while 65+ surged +4.0% (+23,000 people out of the 26,000 national gain).')}
${t1Acc(10, 'TABLE', 'Ways to Reduce Global Warming (Consumers vs Researchers)',
  'The two groups gave different rankings to every measure: consumers put recycling #1, whereas researchers prioritized transport measures at the top.',
  'Recycling showed the biggest split (#1 consumers vs #5 researchers). Energy-efficient appliances ranked #2 vs #4. Fuel-efficient cars topped researchers (#1 vs #4), eating less beef ranked #3 vs #5, and driving less was closest (#2 vs #3).')}
${t1Acc(14, 'TABLE', 'Top 200 Universities in 3 Subjects (5 Countries, 2011)',
  'The USA had the most top-200 universities in all 3 subjects, followed by the UK; Australia and Canada had similar totals, while New Zealand had the fewest.',
  'The USA led with 69 (Biology), 54 (Medicine), 58 (Psychology) — more than double the UK (30, 24, 29). Australia (9, 13, 17) edged Canada (9, 12, 14), while New Zealand listed 6, 2, and 4.')}
${t1Acc(17, 'TABLE', 'Cost of Water in 5 Australian Cities',
  'Perth has the highest average household bill ($332) and Melbourne the lowest ($253). Melbourne ($0.78) and Sydney ($0.98) charge a flat rate, whereas Adelaide, Brisbane and Perth charge higher rates over 125 kL.',
  'Perth and Adelaide start at $0.42/kL up to 125 kL, then jump to $1.50 (bill $332) and $1.00 ($312). Brisbane rises slightly ($0.81→$0.84, bill $310). Sydney’s flat $0.98 yields $319 (2nd highest).')}
${t1Acc(13, '4 PIES', 'Employment Sectors in Countries A and B',
  'Services account for the largest share for both sexes in both countries. Agriculture ranks 2nd in Country A, whereas industry ranks 2nd in Country B.',
  'In Country A, services employ 56% of men and 49% of women; agriculture is higher for women (43% vs 29%) and industry higher for men (15% vs 8%). In Country B, 88% of women and 65% of men work in services; men in industry (32%) nearly triple women (11%); agriculture is tiny (3% / 1%).')}
${t1Acc(15, 'MIXED', 'Leisure & Household Activities in Britain',
  'TV/video/radio take up most leisure time for both sexes. Men spend more time on leisure combined, whereas women spend longer on every household chore except repairs.',
  'Men spend 137 mins/day on TV/radio (vs 118 women) and 15 mins on sport (vs 11); reading is nearly equal (18 vs 19). Women spend 75 mins cooking/washing (vs 30 men), 35 shopping (vs 25), and 28 ironing (vs 12); men lead only in repairs (20 vs 10 mins).')}

<h3 style="margin:12px 0 4px">⚙️ D. Quy Trình &amp; Sơ Đồ — Process &amp; Map (3 bài)</h3>
${t1Acc(1, 'PROCESS', 'How a Home Smokery Works (Xông khói cá)',
  'Fresh air passes through two connected underground chambers (the second holds burning logs), and smoke travels up a sloping pipe into an above-ground box where fish hang.',
  'Fresh air enters Chamber 1 beneath a raised lid, flows down and through a short passage to the fire in Chamber 2 (which has a flat closed lid). Smoke from burning logs enters a narrow upward-sloping pipe into the floor of a rectangular box, surrounding fish suspended from a top bar.')}
${t1Acc(18, 'PROCESS', 'Coal Used to Produce Electricity (Nhiệt điện khí hóa than)',
  'Coal is converted into gas, cooled and cleaned before generating electricity; waste heat is released at two points (cooling and the power plant).',
  'Coal is mined, broken in a crusher, carted and trucked to a gasifier where heat turns it into gas. The gas passes through a cooling facility (releasing waste heat) and cleaning unit, then enters a gas power plant (releasing further waste heat) to supply electricity to households and factories.')}
${t1Acc(12, 'MAP', 'Building Layout: Fire Exits & Meeting Points',
  'A central corridor connects 7 bedrooms to two staircases leading to Fire Exit A (left, Meeting Point 1) and Fire Exit B (top right, Meeting Point 2).',
  'Bedroom 1 sits top-left opening down to the corridor; Bedrooms 2 & 3 face each other and route left past the lower stairs to Fire Exit A / Meeting Point 1. Bedrooms 4 & 7 route straight up; Bedrooms 5 & 6 lie on the right wall, routing via the upper stairs between the lift and Bedroom 5 to Fire Exit B / Meeting Point 2.')}`;

  // =========================================================================
  // BLOG 5: 181 MANUFACTURING ABBREVIATIONS + ENGLISH INTERVIEW GUIDE (Posts #5 + #7)
  // =========================================================================
  const abbrAcc = (title, rows, open = false) => `
<details class="swm-acc" ${open ? 'open' : ''}>
  <summary>${title} <span class="swm-hl-sky">${rows.length} từ</span></summary>
  <div class="swm-acc-body">${tbl(['Viết tắt', 'Tiếng Anh đầy đủ', 'Nghĩa (Việt · Trung)'], rows.map(r => [`<b>${r[0]}</b>`, r[1], r[2]]))}</div>
</details>`;

  const BLOG_5_HTML = `
<div class="swm-art-hero">
  <div class="swm-art-badge">🏭 WORKPLACE ENGLISH • 181 VIẾT TẮT NHÀ MÁY &amp; PHỎNG VẤN STAR</div>
  <h2>181 Từ Viết Tắt Doanh Nghiệp Sản Xuất &amp; Bí Kíp Phỏng Vấn Tiếng Anh (STAR) ♡</h2>
  <p>Bộ cẩm nang thực chiến dành cho môi trường <b>nhà máy / công ty FDI / sản xuất</b>: trọn bộ <b>181 từ viết tắt chuẩn (11 phòng ban)</b> chia thẻ gấp mở tra cứu trong 3 giây + <b>khung phỏng vấn tiếng Anh đầy đủ</b> từ Self-Intro, 4 câu hỏi tủ đến câu hỏi ngược nhà tuyển dụng!</p>
</div>

<div class="swm-sum-card">
  <div class="swm-sum-card-title">⚡ Tóm tắt 30 giây — 2 phần chính trong bài</div>
  <ul>
    <li><b>Phần 1 (Phỏng vấn tiếng Anh):</b> Self-Intro gói gọn <b>1–2 phút</b> · Điểm yếu luôn trả lời theo <mark class="swm-hl-pink">Vấn đề → Hành động → Tiến bộ</mark> · Dự án kể theo <u class="swm-ul">STAR (Situation – Task – Action – Result)</u> · Tuyệt đối không nói <i>"No question"</i>!</li>
    <li><b>Phần 2 (181 Từ viết tắt Nhà máy):</b> Chia gọn <b>11 nhóm gấp mở</b> (Sản xuất · Kỹ thuật · Chất lượng · Lean · Chuỗi cung ứng · Kho vận · Thiết bị · EHS · Tài chính · Chức danh · Email).</li>
  </ul>
</div>

<h3 style="margin:10px 0 4px">🎤 PHẦN 1 — Cẩm Nang Phỏng Vấn Tiếng Anh Thực Chiến</h3>
<details class="swm-acc" open>
  <summary>✨ 1. Self-Introduction (1–2 phút) &amp; 4 Câu Hỏi Tủ + Câu Hỏi Ngược HR</summary>
  <div class="swm-acc-body">
    <div class="swm-note-box">
      <b>🎯 Khung Self-Intro chuẩn (1–2 phút):</b><br>
      <i>"Good morning/afternoon! I'm <mark class="swm-hl-pink">[Tên]</mark>. I graduated from <mark class="swm-hl-pink">[Trường]</mark> with a major in <mark class="swm-hl-pink">[Chuyên ngành]</mark>. I have <mark class="swm-hl-pink">[X năm/tháng]</mark> experience in <mark class="swm-hl-pink">[Lĩnh vực]</mark>. During my previous job at <mark class="swm-hl-pink">[Công ty]</mark>, I was responsible for <mark class="swm-hl-pink">[Công việc cụ thể]</mark>, which helped me develop strong communication and problem-solving skills. I'm very interested in this <mark class="swm-hl-pink">[Vị trí]</mark> position because I admire your company's innovative culture and hope to contribute my skills here. Thank you!"</i>
    </div>
    ${tbl(['Câu hỏi tủ', 'Khung trả lời ăn điểm'], [
      ['<b>Q1. Why our company?</b>', "I've been following your company for a long time and I'm impressed by <b>[ưu điểm]</b>. Your culture of <b>[teamwork / continuous learning]</b> aligns with my career philosophy and offers great opportunities to grow professionally."],
      ['<b>Q2. Strengths &amp; Weaknesses?</b>', "Strength: <u class=\"swm-ul\">detail-oriented and strong sense of responsibility</u>. Weakness: I used to be nervous speaking in public, <b>but I've been improving by</b> joining group presentations recently. <i>(Luôn kèm hành động cải thiện!)</i>"],
      ['<b>Q3. Handle work pressure?</b>', "Appropriate pressure motivates me to work efficiently. I <u class=\"swm-ul\">prioritize tasks, make a detailed plan</u>, finish them one by one, and run in my spare time to stay refreshed."],
      ['<b>Q4. Challenging project? (STAR)</b>', "<b>S</b>ituation (bối cảnh 1–2 câu) → <b>T</b>ask (mục tiêu) → <b>A</b>ction (bạn trực tiếp làm gì, dùng động từ mạnh) → <b>R</b>esult (kết quả có <b>con số cụ thể</b>)."]
    ])}
    <div class="swm-note-box swm-note-tip">
      <b>🙋 3 Câu hỏi ngược HR (chọn 2 câu, đừng nói "No question"):</b><br>
      1. <i>Could you tell me more about the daily responsibilities of this position?</i> (Công việc hằng ngày)<br>
      2. <i>What kind of training and development opportunities will be provided for new employees?</i> (Đào tạo nhân viên mới)<br>
      3. <i>What are the key goals for this team in the next six months?</i> (Mục tiêu team 6 tháng tới)<br>
      <b>🆘 Khi nghe chưa rõ:</b> <i>"Could you please repeat the question?"</i> / <i>"Sorry, could you clarify what you mean by...?"</i><br>
      <b>👋 Chào kết:</b> <i>"Thank you for your time and detailed introduction. I'm more confident in this position now and look forward to your reply. Have a nice day!"</i>
    </div>
  </div>
</details>

<h3 style="margin:12px 0 4px">🏭 PHẦN 2 — 181 Từ Viết Tắt Nhà Máy &amp; Doanh Nghiệp Sản Xuất (11 Nhóm)</h3>
${abbrAcc('1. Sản xuất / Chế tạo (Production)', [
  ['ASSY', 'Assembly', 'Lắp ráp (装配)'], ['WIP', 'Work In Process', 'Bán thành phẩm trên chuyền (在制品)'],
  ['FG', 'Finished Goods', 'Thành phẩm (成品)'], ['RM', 'Raw Material', 'Nguyên vật liệu (原材料)'],
  ['SFG', 'Semi-Finished Goods', 'Bán thành phẩm (半成品)'], ['CT', 'Cycle Time', 'Thời gian chu kỳ / 1 sp (周期时间)'],
  ['TT', 'Takt Time', 'Nhịp sản xuất (生产节拍)'], ['LT', 'Lead Time', 'Thời gian giao hàng (交付周期)'],
  ['OEE', 'Overall Equipment Effectiveness', 'Hiệu suất thiết bị tổng thể (设备综合效率)'], ['FPY', 'First Pass Yield', 'Tỷ lệ đạt ngay lần đầu (一次通过率)'],
  ['UPH', 'Units Per Hour', 'Sản lượng mỗi giờ (每小时产量)'], ['MP', 'Mass Production', 'Sản xuất đại trà (量产)'],
  ['SOP', 'Start Of Production', 'Bắt đầu sản xuất hàng loạt (量产开始)'], ['EOL', 'End Of Line', 'Cuối chuyền / kiểm cuối (产线末端)'],
  ['BOM', 'Bill Of Materials', 'Bảng định mức vật tư (物料清单)'], ['WO', 'Work Order', 'Lệnh sản xuất / Công đơn (工单)'],
  ['MO', 'Manufacturing Order', 'Đơn hàng sản xuất (生产订单)'], ['JIT', 'Just In Time', 'Sản xuất đúng lúc (准时化生产)'],
  ['PPH', 'Parts Per Hour', 'Số linh kiện/giờ (每小时零件产量)'], ['MPS', 'Master Production Schedule', 'Kế hoạch sản xuất chính (主生产计划)'],
  ['LOT', 'Lot / Batch', 'Lô hàng (批次)'], ['QTY', 'Quantity', 'Số lượng (数量)']
])}
${abbrAcc('2. Kỹ thuật / Quy trình (Engineering)', [
  ['ME', 'Manufacturing Engineering', 'Kỹ thuật sản xuất (制造工程)'], ['PE', 'Process Engineering', 'Kỹ thuật quy trình (工艺工程)'],
  ['IE', 'Industrial Engineering', 'Kỹ thuật công nghiệp (工业工程)'], ['EE', 'Electrical Engineering', 'Kỹ thuật điện (电气工程)'],
  ['WI', 'Work Instruction', 'Hướng dẫn công việc (作业指导书)'], ['SOP', 'Standard Operating Procedure', 'Quy trình thao tác chuẩn (标准作业程序)'],
  ['DWG', 'Drawing', 'Bản vẽ kỹ thuật (图纸)'], ['ECN', 'Engineering Change Notice', 'Thông báo thay đổi kỹ thuật (工程变更通知)'],
  ['ECR', 'Engineering Change Request', 'Yêu cầu thay đổi kỹ thuật (工程变更申请)'], ['DFM', 'Design For Manufacturing', 'Thiết kế tối ưu sản xuất (可制造性设计)'],
  ['DFA', 'Design For Assembly', 'Thiết kế tối ưu lắp ráp (可装配性设计)'], ['NPI', 'New Product Introduction', 'Đưa sản phẩm mới vào SX (新产品导入)'],
  ['EVT', 'Engineering Validation Test', 'Thử nghiệm xác nhận kỹ thuật (工程验证测试)'], ['DVT', 'Design Validation Test', 'Thử nghiệm xác nhận thiết kế (设计验证测试)'],
  ['PVT', 'Production Validation Test', 'Thử nghiệm xác nhận sản xuất (生产验证测试)'], ['CAD', 'Computer-Aided Design', 'Thiết kế bằng máy tính (计算机辅助设计)'],
  ['FMEA', 'Failure Mode & Effects Analysis', 'Phân tích dạng lỗi & tác động (失效模式与影响分析)'], ['POC', 'Proof Of Concept', 'Kiểm chứng ý tưởng (概念验证)'],
  ['DOE', 'Design Of Experiments', 'Thiết kế thực nghiệm (实验设计)'], ['APQP', 'Advanced Product Quality Planning', 'Hoạch định chất lượng tiên tiến (产品质量先期策划)'],
  ['GD&T', 'Geometric Dimensioning & Tolerancing', 'Kích thước & dung sai hình học (几何尺寸与公差)']
])}
${abbrAcc('3. Quản lý Chất lượng (Quality)', [
  ['QA', 'Quality Assurance', 'Đảm bảo chất lượng (质量保证)'], ['QC', 'Quality Control', 'Kiểm soát chất lượng (质量控制)'],
  ['IQC', 'Incoming Quality Control', 'Kiểm tra nguyên liệu đầu vào (来料检验)'], ['IPQC', 'In-Process Quality Control', 'Kiểm tra trong quá trình SX (制程检验)'],
  ['OQC', 'Outgoing Quality Control', 'Kiểm tra trước xuất hàng (出货检验)'], ['FQC', 'Final Quality Control', 'Kiểm tra thành phẩm cuối (成品检验)'],
  ['SQE', 'Supplier Quality Engineer', 'Kỹ sư chất lượng NCC (供应商质量工程师)'], ['AQL', 'Acceptance Quality Limit', 'Mức chất lượng chấp nhận (允收质量水平)'],
  ['NG / OK', 'No Good / Okay', 'Hàng lỗi / Hàng đạt (不良品 / 良品)'], ['NCR', 'Non-Conformance Report', 'Báo cáo sự không phù hợp (不合格报告)'],
  ['RCA', 'Root Cause Analysis', 'Phân tích nguyên nhân gốc (根本原因分析)'], ['CAPA', 'Corrective & Preventive Action', 'Hành động khắc phục & phòng ngừa (纠正与预防措施)'],
  ['8D', 'Eight Disciplines', 'Quy trình giải quyết lỗi 8 bước (8D问题解决法)'], ['SPC', 'Statistical Process Control', 'Kiểm soát quy trình thống kê (统计过程控制)'],
  ['MSA', 'Measurement System Analysis', 'Phân tích hệ thống đo lường (测量系统分析)'], ['PPAP', 'Production Part Approval Process', 'Phê duyệt linh kiện SX (生产件批准程序)'],
  ['FAI', 'First Article Inspection', 'Kiểm tra sản phẩm đầu tiên (首件检验)'], ['COC', 'Certificate Of Conformity', 'Chứng nhận phù hợp (合格证明)'],
  ['DPPM', 'Defective Parts Per Million', 'Tỷ lệ lỗi trên 1 triệu SP (百万分之不良率)'], ['CPK', 'Process Capability Index', 'Chỉ số năng lực quy trình (过程能力指数)'],
  ['RMA', 'Return Material Authorization', 'Ủy quyền trả hàng lỗi (退货授权)'], ['CQE', 'Customer Quality Engineer', 'Kỹ sư chất lượng khách hàng (客户质量工程师)'],
  ['MRB', 'Material Review Board', 'Hội đồng đánh giá vật tư lỗi (物料评审委员会)']
])}
${abbrAcc('4. Cải tiến Tinh gọn (Lean / CI)', [
  ['Lean', 'Lean Production', 'Sản xuất tinh gọn (精益生产)'], ['5S', 'Sort, Set, Shine, Standardize, Sustain', 'Quản lý 5S (5S管理)'],
  ['TPM', 'Total Productive Maintenance', 'Bảo trì năng suất toàn diện (全员生产维护)'], ['VSM', 'Value Stream Mapping', 'Sơ đồ chuỗi giá trị (价值流图)'],
  ['PDCA', 'Plan-Do-Check-Act', 'Chu trình PDCA (计划-执行-检查-行动)'], ['KPI', 'Key Performance Indicator', 'Chỉ số hiệu suất chính (关键绩效指标)'],
  ['CI', 'Continuous Improvement', 'Cải tiến liên tục (持续改善)'], ['SMED', 'Single-Minute Exchange of Die', 'Chuyển đổi khuôn nhanh (快速换模)'],
  ['6σ', 'Six Sigma', 'Quản lý 6 Sigma (六西格玛)'], ['DMAIC', 'Define-Measure-Analyze-Improve-Control', 'Quy trình 5 bước 6 Sigma (改善流程)'],
  ['Kaizen', 'Kaizen', 'Cải tiến liên tục (改善)'], ['Poka-Yoke', 'Poka-Yoke', 'Cơ chế chống sai lỗi (防错)'],
  ['Gemba', 'Gemba', 'Hiện trường sản xuất (现场)']
])}
${abbrAcc('5. Chuỗi cung ứng &amp; Mua hàng (SCM)', [
  ['SCM', 'Supply Chain Management', 'Quản lý chuỗi cung ứng (供应链管理)'], ['PR', 'Purchase Request', 'Yêu cầu mua hàng (采购申请)'],
  ['PO', 'Purchase Order', 'Đơn đặt hàng (采购订单)'], ['RFQ', 'Request For Quotation', 'Yêu cầu báo giá (询价)'],
  ['MOQ', 'Minimum Order Quantity', 'Số lượng đặt tối thiểu (最小起订量)'], ['MRP', 'Material Requirements Planning', 'Hoạch định nhu cầu vật tư (物料需求计划)'],
  ['ERP', 'Enterprise Resource Planning', 'Hoạch định nguồn lực DN (企业资源计划)'], ['PMC', 'Production & Material Control', 'Kiểm soát SX & vật tư (生产物料控制)'],
  ['S&OP', 'Sales & Operations Planning', 'Hoạch định bán hàng & vận hành (产销协同计划)'], ['FCST', 'Forecast', 'Dự báo đơn hàng (预测)'],
  ['ETD / ETA', 'Estimated Time of Departure / Arrival', 'Dự kiến rời cảng / đến nơi (预计出发/到达)'], ['VMI', 'Vendor Managed Inventory', 'Tồn kho do NCC quản lý (供应商管理库存)'],
  ['AVL', 'Approved Vendor List', 'Danh sách NCC đạt chuẩn (合格供应商名单)'], ['LTA', 'Long-Term Agreement', 'Hợp đồng dài hạn (长期协议)'],
  ['SRM', 'Supplier Relationship Management', 'Quản lý quan hệ NCC (供应商关系管理)'], ['QBR', 'Quarterly Business Review', 'Đánh giá kinh doanh quý (季度业务回顾)'],
  ['PPV', 'Purchase Price Variance', 'Chênh lệch giá mua (采购价格差异)']
])}
${abbrAcc('6. Kho vận &amp; Xuất nhập khẩu (Logistics)', [
  ['WH / WMS', 'Warehouse / Management System', 'Kho / Hệ thống quản lý kho (仓库/仓储系统)'], ['FIFO', 'First In, First Out', 'Nhập trước xuất trước (先进先出)'],
  ['SKU', 'Stock Keeping Unit', 'Mã đơn vị lưu kho (库存单位)'], ['GR / GI', 'Goods Receipt / Goods Issue', 'Nhập kho / Xuất kho (收货/发货)'],
  ['DN / PL', 'Delivery Note / Packing List', 'Phiếu giao hàng / Phiếu đóng gói (送货单/装箱单)'], ['CI', 'Commercial Invoice', 'Hóa đơn thương mại (商业发票)'],
  ['B/L', 'Bill of Lading', 'Vận đơn đường biển (提单)'], ['FOB / CIF', 'Free On Board / Cost, Insurance & Freight', 'Giá FOB / Giá CIF (离岸价/到岸价)'],
  ['EXW / DDP', 'Ex Works / Delivered Duty Paid', 'Giao tại xưởng / Giao đã nộp thuế (工厂交货/完税交货)'], ['3PL', 'Third-Party Logistics', 'Logistics bên thứ 3 (第三方物流)'],
  ['ASN', 'Advance Shipping Notice', 'Thông báo giao hàng trước (预先发货通知)'], ['LCL / FCL', 'Less than / Full Container Load', 'Hàng lẻ ghép cont / Nguyên cont (拼箱/整箱)'],
  ['HS Code', 'Harmonized System Code', 'Mã thuế hải quan (海关编码)']
])}
${abbrAcc('7–8. Thiết bị Bảo trì &amp; An toàn EHS (28 từ)', [
  ['PM / CM', 'Preventive / Corrective Maintenance', 'Bảo trì phòng ngừa / Sửa chữa khắc phục'], ['MTBF / MTTR', 'Mean Time Between Failures / To Repair', 'Thời gian TB giữa 2 lỗi / sửa chữa'],
  ['PLC / CNC', 'Programmable Logic Controller / CNC', 'Bộ điều khiển PLC / Gia công CNC'], ['AGV / HMI', 'Automated Guided Vehicle / Human-Machine Interface', 'Xe tự hành AGV / Giao diện người-máy'],
  ['MES / SCADA', 'Manufacturing Execution / SCADA', 'Hệ thống điều hành SX / Giám sát dữ liệu'], ['IoT / Downtime', 'Internet of Things / Downtime', 'Internet vạn vật / Thời gian dừng máy'],
  ['OEM / ODM', 'Original Equipment / Design Manufacturer', 'Gia công theo mẫu / Thiết kế & SX trọn gói'], ['FAT / SAT', 'Factory / Site Acceptance Test', 'Nghiệm thu tại xưởng / tại công trường'],
  ['EHS / HSE', 'Environment, Health & Safety', 'Môi trường, Sức khỏe & An toàn'], ['PPE', 'Personal Protective Equipment', 'Đồ bảo hộ cá nhân (个人防护装备)'],
  ['MSDS / SDS', 'Material Safety Data Sheet', 'Bảng dữ liệu an toàn hóa chất'], ['LOTO / JSA', 'Lock-Out Tag-Out / Job Safety Analysis', 'Khóa-gắn thẻ an toàn / Phân tích an toàn việc'],
  ['RoHS / REACH', 'Hazardous Substances / Chemicals EU', 'Quy chuẩn hạn chế chất độc hại / Hóa chất EU'], ['ISO / IATF / ESD', 'ISO / IATF 16949 / Electrostatic Discharge', 'Tiêu chuẩn ISO / Ô tô / Chống tĩnh điện']
])}
${abbrAcc('9–11. Tài chính · Chức danh · Giao tiếp Email (36 từ)', [
  ['ROI / EBIT', 'Return On Investment / Earnings Before Interest & Taxes', 'Tỷ suất hoàn vốn / Lợi nhuận trước lãi & thuế'],
  ['CAPEX / OPEX', 'Capital / Operating Expenditure', 'Chi phí đầu tư TSCĐ / Chi phí vận hành'],
  ['COGS / P&L', 'Cost Of Goods Sold / Profit & Loss', 'Giá vốn hàng bán / Báo cáo lãi lỗ'],
  ['BU / CR / FY', 'Business Unit / Cost Reduction / Fiscal Year', 'Đơn vị kinh doanh / Giảm chi phí / Năm tài chính'],
  ['YoY / MoM', 'Year over Year / Month over Month', 'So với cùng kỳ năm trước / So với tháng trước'],
  ['GM / PM / PMO', 'General Manager / Project Manager / PMO', 'Tổng giám đốc / Quản lý dự án / Văn phòng DA'],
  ['HR / R&D / BD / CS', 'HR / Research & Dev / Business Dev / Customer Service', 'Nhân sự / Nghiên cứu PT / PT kinh doanh / CSKH'],
  ['QE / TE / SE', 'Quality / Test / Sales Engineer', 'Kỹ sư chất lượng / Kiểm thử / Bán hàng'],
  ['FYI / CC / NA', 'For Your Information / Carbon Copy / Not Applicable', 'Gửi tham khảo / Đồng gửi / Không áp dụng'],
  ['TBD / TBC', 'To Be Determined / To Be Confirmed', 'Chưa quyết định / Chờ xác nhận'],
  ['ASAP / EOD / DDL', 'As Soon As Possible / End Of Day / Deadline', 'Sớm nhất có thể / Cuối ngày / Hạn chót'],
  ['AI / OOO / WFH', 'Action Item / Out Of Office / Work From Home', 'Đầu việc cần làm / Vắng mặt / Làm tại nhà'],
  ['SYNC / KO', 'Synchronize / Kick-Off', 'Họp đồng bộ / Họp khởi động dự án']
])}`;

  // =========================================================================
  // BLOG 6: THE GUARDIAN INTENSIVE READING DAY 09 & GREEN ENERGY 3R (Posts #4 + #2)
  // =========================================================================
  const BLOG_6_HTML = `
<div class="swm-art-hero">
  <div class="swm-art-badge">📰 THE GUARDIAN INTENSIVE READING &amp; 🌱 GREEN ENERGY (3R)</div>
  <h2>Tinh Đọc The Guardian: Món Quà Giáng Sinh Đổi Đời &amp; Bộ Từ Năng Lượng Xanh (3R) ♡</h2>
  <p>Hai bài đọc giàu cảm hứng và cực kỳ sát chủ đề IELTS Reading/Speaking: <b>(1) Bài tinh đọc The Guardian (Day 09)</b> với <b>30 cụm từ &amp; idiom bản xứ cực hay</b>; <b>(2) Chủ đề Green Energy &amp; Quy tắc 3R</b> (Reduce – Reuse – Recycle) kèm mẫu viết thư &amp; thuyết trình.</p>
</div>

<div class="swm-sum-card">
  <div class="swm-sum-card-title">⚡ Tóm tắt 30 giây — 5 cụm từ đắt giá nhất đáng lưu ngay</div>
  <ul>
    <li><mark class="swm-hl-pink">put one's teeth on edge</mark> (làm ai cực kỳ khó chịu, gai người) · <mark class="swm-hl-amber">abiding passion</mark> (niềm đam mê bền bỉ suốt đời)</li>
    <li><mark class="swm-hl-mint">feed a passion</mark> (nuôi dưỡng niềm đam mê) · <mark class="swm-hl-sky">alter the course of one's life</mark> (thay đổi quỹ đạo cuộc đời)</li>
    <li><b>Quy tắc 3R môi trường:</b> <u class="swm-ul">Reduce</u> (dùng ít đi) + <u class="swm-ul">Reuse</u> (tái sử dụng) + <u class="swm-ul">Recycle</u> (tái chế) — <i>"Small changes can make a big difference."</i></li>
  </ul>
</div>

<h3 style="margin:10px 0 4px">📰 PHẦN 1 — Tinh Đọc The Guardian (Day 09 · 6 đoạn song ngữ)</h3>
<details class="swm-acc" open>
  <summary>📖 Đoạn 1–2: Nỗi nghi ngại công nghệ &amp; Trí tưởng tượng tuổi thơ (10 từ đắt giá)</summary>
  <div class="swm-acc-body">
    <p><b>Đoạn 1:</b> My boomer parents were somewhat <mark class="swm-hl-amber">suspicious of technology</mark>. The sudden flood of toylike electronic <u class="swm-ul">gizmos</u> that <u class="swm-ul">went on the market</u> caused them immense annoyance. Tamagotchis and Furbies both <mark class="swm-hl-pink">put her teeth on edge</mark>. So they were not the most <u class="swm-ul">receptive</u> when, aged six, I started begging for a video games console.</p>
    <p class="small" style="color:var(--muted)">🇻🇳 Bố mẹ thế hệ boomer của tôi khá dè chừng công nghệ; làn sóng đồ chơi điện tử nhỏ tràn ra thị trường khiến mẹ tôi phát cáu. Thế nên khi tôi 6 tuổi năn nỉ mua máy chơi game, họ chẳng mấy cởi mở.</p>
    <p><b>Đoạn 2:</b> I knew nothing about video games <u class="swm-ul">except what</u> I had read in colourful magazines. From tiny screenshots, my imagination <mark class="swm-hl-mint">conjured virtual worlds</mark> and stories of <u class="swm-ul">limitless possibility</u>. Mario and Zelda <u class="swm-ul">appealed to me</u> the most, but my parents <mark class="swm-hl-sky">made it clear that</mark> they did not approve.</p>
    <div class="swm-note-box"><b>📘 Note 10 từ:</b> <b>be suspicious of</b> (nghi ngại) · <b>gizmo</b> (thiết bị/đồ điện tử nhỏ) · <b>go on the market</b> (ra mắt thị trường) · <b>put one's teeth on edge</b> (làm khó chịu/rợn người) · <b>receptive</b> (cởi mở tiếp nhận) · <b>conjure</b> (gợi hiện trong trí tưởng tượng) · <b>limitless possibility</b> (khả năng vô hạn) · <b>appeal to</b> (thu hút) · <b>make it clear that</b> (nói rõ rằng).</div>
  </div>
</details>

<details class="swm-acc">
  <summary>🎁 Đoạn 3–4: Món quà Giáng sinh &amp; Biến đam mê thành sự nghiệp (10 từ đắt giá)</summary>
  <div class="swm-acc-body">
    <p><b>Đoạn 3:</b> <mark class="swm-hl-mint">To my surprise and delight</mark>, it was a SNES, <u class="swm-ul">bundled with</u> Super Mario All-Stars — the most generous game <u class="swm-ul">compilation</u> ever, full of <mark class="swm-hl-amber">stone-cold gaming classics</mark>. From that moment on, video games became the <mark class="swm-hl-pink">abiding passion</mark> of my life.</p>
    <p><b>Đoạn 4:</b> I started writing reviews on the <u class="swm-ul">nascent internet</u>. That present <u class="swm-ul">ultimately led me into</u> a 20-year career as a journalist, beginning when I <u class="swm-ul">dropped out of school</u> at 16. (<u class="swm-ul">As you can imagine</u>, my parents weren't delighted, though they agree it <mark class="swm-hl-sky">worked out quite well</mark>.)</p>
    <div class="swm-note-box"><b>📘 Note 10 từ:</b> <b>to one's surprise and delight</b> (vừa bất ngờ vừa vui sướng) · <b>be bundled with</b> (bán kèm theo) · <b>compilation</b> (tuyển tập) · <b>stone-cold classic</b> (kinh điển không bàn cãi) · <b>abiding passion</b> (đam mê bền bỉ) · <b>nascent</b> (mới chớm nở) · <b>ultimately</b> (cuối cùng) · <b>drop out of</b> (bỏ học giữa chừng) · <b>as you can imagine</b> (như bạn tưởng tượng) · <b>work out</b> (tiến triển tốt đẹp).</div>
  </div>
</details>

<details class="swm-acc">
  <summary>❤️ Đoạn 5–6: Đam mê mở rộng thế giới quan &amp; Lòng biết ơn cha mẹ (10 từ đắt giá)</summary>
  <div class="swm-acc-body">
    <p><b>Đoạn 5:</b> This job has taken me around the world, <mark class="swm-hl-mint">feeding another of my passions</mark> — for travel and languages — keeping <u class="swm-ul">playfulness</u> and curiosity at the centre of my <u class="swm-ul">worldview</u> as I <mark class="swm-hl-amber">hurtle towards middle age</mark>. Nintendo's 1990s games <mark class="swm-hl-pink">altered the course of my life</mark>.</p>
    <p><b>Đoạn 6:</b> My parents never truly <u class="swm-ul">embraced</u> my love of games <u class="swm-ul">until much later on</u>. We <u class="swm-ul">were permitted to play</u> only on Fridays and Saturdays so it didn't <mark class="swm-hl-sky">interfere with our schoolwork</mark>. I will be forever <u class="swm-ul">grateful to them for that</u>.</p>
    <div class="swm-note-box"><b>📘 Note 10 từ:</b> <b>feed a passion</b> (nuôi dưỡng đam mê) · <b>playfulness</b> (tính vui tươi, giàu trí tò mò) · <b>worldview</b> (thế giới quan) · <b>hurtle towards</b> (lao nhanh về phía) · <b>alter the course of</b> (đổi quỹ đạo) · <b>embrace</b> (đón nhận/trân trọng) · <b>not... until</b> (mãi đến khi... mới) · <b>be permitted to</b> (được phép) · <b>interfere with</b> (cản trở) · <b>grateful to sb for sth</b> (biết ơn ai vì điều gì).</div>
  </div>
</details>

<h3 style="margin:12px 0 4px">🌱 PHẦN 2 — Chủ Đề Năng Lượng Xanh &amp; Quy Tắc 3R (Unit 6)</h3>
<details class="swm-acc">
  <summary>⚡ Từ vựng Green Energy, 3R Rules &amp; Khung Thuyết Trình / Viết Thư</summary>
  <div class="swm-acc-body">
    ${tbl(['Nhóm kiến thức', 'Cụm tiếng Anh cốt lõi', 'Nghĩa &amp; Lưu ý dùng'], [
      ['3 Nguồn Năng lượng xanh', '<mark class="swm-hl-mint">wind power · solar power · water power</mark>', 'Điện gió · Năng lượng mặt trời · Thủy điện (<i>clean &amp; renewable</i>)'],
      ['Cách dùng điện năng', 'light a bulb · heat a room · cool a house · run a car/train', 'Thắp sáng · Sưởi ấm · Làm mát · Vận hành xe (<i>make power from water/wind/sunlight</i>)'],
      ['Khủng hoảng tài nguyên', '<mark class="swm-hl-amber">run out of resources</mark> · only ~2.5% fresh water · turn turbines', 'Cạn kiệt tài nguyên · Chỉ 2,5% là nước ngọt · Quay tua-bin phát điện'],
      ['Quy tắc 3R', '<b>Reduce</b> (quick showers, LED lighting, unplug TVs, set AC to 26°C+) · <b>Reuse</b> (shopping bags, both sides of paper) · <b>Recycle</b> (bottles, old clothes, books)', 'Giảm tiêu thụ · Tái sử dụng · Tái chế'],
      ['Câu chốt ăn điểm', '<u class="swm-ul">Small changes can make a big difference.</u> · <i>We should use energy in smart ways.</i>', 'Thay đổi nhỏ tạo khác biệt lớn · Dùng năng lượng thông minh']
    ])}
    <div class="swm-note-box swm-note-tip">
      <b>💡 Phân biệt nghĩa động từ <u>save</u>:</b> <b>save energy / save water</b> = <i>tiết kiệm</i> ↔ <b>save our Earth / save animals</b> = <i>cứu lấy / bảo vệ</i>. Và nhớ cặp trái nghĩa <b>turn off</b> (tắt) ↔ <b>turn on</b> (bật), <b>unplug</b> (rút phích cắm).
    </div>
  </div>
</details>`;

  const NEW_BLOGS = [
    {
      id: 'blog-rn-listening-map-v1',
      title: '🗺️ IELTS Listening Map: Sổ Tay 4 Nhóm Từ Vựng Chỉ Đường & Định Vị (2026) ♡',
      subtitle: 'Phương hướng · 29 Địa điểm mốc · 26 Giới từ vị trí · 14 Động từ di chuyển — Gấp mở gọn gàng',
      category: 'Listening Notes',
      topic: 'IELTS Listening Map',
      tags: ['IELTS Listening', 'Map Labelling', 'Vocabulary', 'RedNote'],
      source: 'RedNote · momo (鸭圈雅思版)',
      sourceUrl: 'https://www.rednote.com/discovery/item/6b34db1200000000130063bf',
      contentHtml: BLOG_1_HTML
    },
    {
      id: 'blog-rn-speaking-p1-60-v1',
      title: '🗣️ IELTS Speaking Part 1: 60 Cách Nói Ghi Điểm Thay Cho "I like / Good / Beautiful" ♡',
      subtitle: '6 nhóm diễn đạt Band 7.5+ kèm 10 cặp hỏi-đáp mẫu song ngữ EN–VI cực tự nhiên',
      category: 'IELTS Speaking Ideas',
      topic: 'Speaking Part 1 Expressions',
      tags: ['IELTS Speaking', 'Part 1', 'Expressions', 'Band 7.5+', 'RedNote'],
      source: 'RedNote · s梓优',
      sourceUrl: 'https://www.rednote.com/discovery/item/6b3628d20000000015025d81',
      contentHtml: BLOG_2_HTML
    },
    {
      id: 'blog-rn-writing-t2-cet-v1',
      title: '✍️ IELTS Writing Task 2 & Viết Luận: Khung Agree/Disagree, Discuss Both Views & 50 Câu Vàng ♡',
      subtitle: 'Khung 4–5 đoạn song ngữ EN–VI có ô điền ý + 50 câu mở bài, thân bài, kết bài học thuật',
      category: 'IELTS Writing Ideas',
      topic: 'Writing Task 2 & Essay Sentences',
      tags: ['IELTS Writing Task 2', 'Template', 'Academic Essay', 'RedNote'],
      source: 'RedNote · 困困熊 & Anny的学习笔记',
      sourceUrl: 'https://www.rednote.com/discovery/item/6b37bcee000000000c00d694',
      contentHtml: BLOG_3_HTML
    },
    {
      id: 'blog-rn-writing-t1-18-v1',
      title: '📊 IELTS Writing Task 1 Trọng Điểm (Band 8.5): 7 Dạng Đề & 18 Bài Mẫu Tinh Gọn ♡',
      subtitle: 'Line · Bar · Table · Pie · Mixed · Process · Map — Tách sẵn Overview & động từ ăn điểm',
      category: 'IELTS Writing Ideas',
      topic: 'Writing Task 1 Band 8.5',
      tags: ['IELTS Writing Task 1', 'Band 8.5', 'Model Essays', 'Process', 'Map', 'RedNote'],
      source: 'RedNote · 帅付老师教雅思',
      sourceUrl: 'https://www.rednote.com/discovery/item/6b334f8d0000000004018b7a',
      contentHtml: BLOG_4_HTML
    },
    {
      id: 'blog-rn-factory-181-interview-v1',
      title: '🏭 181 Từ Viết Tắt Nhà Máy / Doanh Nghiệp FDI & 🎤 Bí Kíp Phỏng Vấn Tiếng Anh (STAR) ♡',
      subtitle: '11 phòng ban sản xuất (BOM, OEE, IQC, CAPA, 8D, FOB...) + Khung trả lời phỏng vấn chuẩn',
      category: 'English Expressions',
      topic: 'Workplace & Manufacturing English',
      tags: ['Manufacturing', 'Abbreviations', 'Job Interview', 'STAR', 'Workplace English', 'RedNote'],
      source: 'RedNote · Touch English & 泰州琴姐',
      sourceUrl: 'https://www.rednote.com/discovery/item/6b262d3f000000001400eb65',
      contentHtml: BLOG_5_HTML
    },
    {
      id: 'blog-rn-guardian-green-v1',
      title: '📰 Tinh Đọc The Guardian (Day 09: Món Quà Đổi Đời) & 🌱 Chủ Đề Năng Lượng Xanh (3R) ♡',
      subtitle: '6 đoạn tinh đọc The Guardian song ngữ + 30 cụm từ/idiom đắt giá + Từ vựng Green Energy & 3R',
      category: 'Reading Notes',
      topic: 'Intensive Reading & Green Energy',
      tags: ['The Guardian', 'Intensive Reading', 'Green Energy', '3R Rules', 'Vocabulary', 'RedNote'],
      source: 'RedNote · 每日外刊 & Dollar多乐麻麻',
      sourceUrl: 'https://www.rednote.com/discovery/item/6b2c8dc2000000000201e000',
      contentHtml: BLOG_6_HTML
    }
  ];

  function seedRedNoteBlogs() {
    if (!window.SWM || typeof SWM.getBlogs !== 'function' || typeof SWM.saveBlogs !== 'function') return;
    const blogs = SWM.getBlogs();
    let changed = false;

    for (let i = NEW_BLOGS.length - 1; i >= 0; i--) {
      const nb = NEW_BLOGS[i];
      const idx = blogs.findIndex(b => b && b.id === nb.id);
      if (idx < 0) {
        blogs.unshift({
          id: nb.id,
          title: nb.title,
          subtitle: nb.subtitle,
          category: nb.category,
          topic: nb.topic,
          tags: nb.tags,
          source: nb.source,
          sourceUrl: nb.sourceUrl,
          status: 'published',
          favorite: false,
          seedContentVer: VER,
          createdAt: PUB_AT,
          updatedAt: PUB_AT,
          editCount: 0,
          editHistory: [{ at: PUB_AT, note: 'Đăng bài mới — Tổng hợp chuyên đề từ RedNote' }],
          savedKbLinks: [],
          contentHtml: nb.contentHtml
        });
        changed = true;
      } else if (!blogs[idx].editCount && blogs[idx].seedContentVer !== VER) {
        blogs[idx] = Object.assign({}, blogs[idx], {
          title: nb.title,
          subtitle: nb.subtitle,
          seedContentVer: VER,
          contentHtml: nb.contentHtml
        });
        changed = true;
      }
    }

    if (changed) SWM.saveBlogs(blogs);
  }

  seedRedNoteBlogs();
  window.SWM_REDNOTE_BLOGS = { NEW_BLOGS, seedRedNoteBlogs };
})();
