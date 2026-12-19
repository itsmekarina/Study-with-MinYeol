/* ===== StudywithMinYeol sm-v42: Pathways 3rd Edition Level 1 Knowledge Pack =====
 * Sources:
 *  - Pathways Reading, Writing, and Critical Thinking 1 (3rd Edition) Teacher's Book & Audio
 *  - Pathways Listening, Speaking, and Critical Thinking 1 (3rd Edition) Teacher's Book & Audio Scripts
 *
 * Idempotently seeds (zero duplicates, preserves all existing user data):
 *  1. 32 IELTS & Academic Skills Tips (10 Reading · 10 Listening · 6 Writing · 6 Speaking) -> swmNotesV1 (type: 'tips')
 *  2. 36 Vocabulary, Collocations, Phrasal Verbs & Word-Building items (EN only, with IPA) -> items[] (englishPocketV3)
 *  3. 12 Grammar & Language for Writing Structures -> swmStructuresV1 + grammar notes in swmNotesV1
 *  4. 3 Official Pathways Listening Tests with real MP3 staticAudioUrl + verbatim transcripts -> swmListeningV1
 */
(() => {
  const PUB_AT = '2026-12-19T12:00:00.000Z';
  const STR_KEY = 'swmStructuresV1';
  const LST_KEY = 'swmListeningV1';

  // ===== 1. 32 OFFICIAL PATHWAYS IELTS TIPS (ALL 4 SKILLS) =====
  // Tuple: [id, skill, title, content, topic, tags]
  const PATHWAYS_TIPS = [
    // --- READING (10) ---
    ['pw-tip-r01', 'Reading', 'Skimming for Gist (Đọc lướt nắm ý chính)',
      'Đọc tiêu đề, tiêu đề phụ (headings), câu đầu tiên và câu cuối cùng của mỗi đoạn trong 60–90 giây để nắm bức tranh tổng thể trước khi đọc câu hỏi. Không dừng lại tra từ mới ở lượt đọc đầu.',
      'IELTS Reading · Skimming', ['IELTS Tips', 'Reading', 'Skimming', 'Pathways']],
    ['pw-tip-r02', 'Reading', 'Understanding Main Ideas of Paragraphs (Matching Headings)',
      'Ý chính (Main Idea) thường nằm ở Topic Sentence (câu 1 hoặc câu 2) và được tóm gọn lại ở câu cuối. Phân biệt rõ Main Idea (bao trùm cả đoạn) với Supporting Detail (ví dụ, số liệu cụ thể) để tránh bẫy Matching Headings.',
      'IELTS Reading · Matching Headings', ['IELTS Tips', 'Reading', 'Main Ideas', 'Pathways']],
    ['pw-tip-r03', 'Reading', 'Scanning for Details, Names & Numbers (Đọc quét tìm chi tiết)',
      'Khi tìm đáp án chi tiết (Gap Fill / Short Answer), khoanh từ khóa cố định khó bị paraphrase: tên riêng (Viết Hoa), năm tháng, số liệu %, địa danh. Quét mắt theo đường zic-zac để định vị câu chứa đáp án trong 5–10 giây.',
      'IELTS Reading · Scanning', ['IELTS Tips', 'Reading', 'Scanning', 'Pathways']],
    ['pw-tip-r04', 'Reading', 'Identifying Supporting Examples (Nhận diện ví dụ minh họa)',
      'Chú ý các tín hiệu mở ví dụ: for example, for instance, such as, including, like, to illustrate. Đáp án câu hỏi "Why does the writer mention X?" luôn nằm ở ý chính ngay TRƯỚC ví dụ đó.',
      'IELTS Reading · Examples', ['IELTS Tips', 'Reading', 'Supporting Details', 'Pathways']],
    ['pw-tip-r05', 'Reading', 'Recognizing Cause and Effect (Quan hệ Nguyên nhân – Kết quả)',
      'Bắt nhanh tín hiệu nguyên nhân (because, since, due to, as a result of, caused by) và kết quả (so, therefore, consequently, lead to, result in). Đặc biệt hữu ích cho dạng Flowchart / Diagram & Multiple Choice.',
      'IELTS Reading · Cause & Effect', ['IELTS Tips', 'Reading', 'Cause & Effect', 'Pathways']],
    ['pw-tip-r06', 'Reading', 'Understanding Pronoun References (Quy chiếu Đại từ)',
      'Khi gặp it, they, them, this, these, such, which — hãy đọc ngược lại danh từ gần nhất phù hợp về số ít/số nhiều ở câu trước để chắc chắn tác giả đang nói về đối tượng nào (tránh nhầm trong TFNG).',
      'IELTS Reading · Reference', ['IELTS Tips', 'Reading', 'Pronouns', 'Pathways']],
    ['pw-tip-r07', 'Reading', 'True / False / Not Given — Chiến thuật đối chiếu tuyệt đối',
      'TRUE: khớp nghĩa (thường được paraphrase). FALSE: trái ngược trực tiếp với bài đọc (chú ý từ phủ định, tần suất: always/never/only/all). NOT GIVEN: bài không đủ thông tin để khẳng định đúng hay sai — TUYỆT ĐỐI không suy diễn bằng kiến thức ngoài.',
      'IELTS Reading · TFNG', ['IELTS Tips', 'Reading', 'TFNG', 'Pathways']],
    ['pw-tip-r08', 'Reading', 'Understanding Infographics, Charts & Visual Data',
      'Với bài đọc có biểu đồ/hình minh họa: đọc tiêu đề biểu đồ, trục X/Y, đơn vị đo và chú thích (legend) trước. Số liệu trên hình thường trả lời trực tiếp cho câu hỏi Gap Fill hoặc Table Completion.',
      'IELTS Reading · Visual Data', ['IELTS Tips', 'Reading', 'Infographics', 'Pathways']],
    ['pw-tip-r09', 'Reading', 'Evaluating Arguments & Facts vs. Opinions',
      'Phân biệt Fact (sự thật có số liệu, nghiên cứu, năm tháng kiểm chứng) và Opinion (quan điểm: believe, argue, claim, seem, probably, should). Bắt buộc nắm vững cho dạng Yes/No/Not Given và Writer’s Views.',
      'IELTS Reading · Facts & Opinions', ['IELTS Tips', 'Reading', 'YNNG', 'Pathways']],
    ['pw-tip-r10', 'Reading', 'Guessing Meaning from Context (Đoán nghĩa từ qua ngữ cảnh)',
      'Gặp từ học thuật lạ: (1) xác định từ loại (N/V/Adj/Adv), (2) tìm dấu hiệu định nghĩa ngay cạnh (dấu gạch ngang —, ngoặc đơn, "or", "which means"), (3) xem ngữ cảnh tích cực hay tiêu cực của cả câu.',
      'IELTS Reading · Context Clues', ['IELTS Tips', 'Reading', 'Vocabulary', 'Pathways']],

    // --- LISTENING (10) ---
    ['pw-tip-l01', 'Listening', 'Listening for Main Ideas (Nắm ý chính bài nghe)',
      'Đừng cố hiểu 100% từng từ ở giây đầu tiên. Tập trung vào câu giới thiệu chủ đề của Host/Speaker ("Today we’re going to talk about...", "Let’s consider...") và các ý được lặp lại bằng từ đồng nghĩa.',
      'IELTS Listening · Main Ideas', ['IELTS Tips', 'Listening', 'Main Ideas', 'Pathways']],
    ['pw-tip-l02', 'Listening', 'Listening for Details & Numbers (Nghe chi tiết & Số liệu)',
      'Trước khi băng chạy, gạch chân từ khóa và ĐOÁN trước loại từ cần điền (số, ngày, danh từ số nhiều, tên địa danh). Chú ý các cặp số dễ nhầm: 15 vs 50, 14 vs 40, và đơn vị (per hour, percent, miles).',
      'IELTS Listening · Details', ['IELTS Tips', 'Listening', 'Gap Fill', 'Pathways']],
    ['pw-tip-l03', 'Listening', 'Recognizing Signposting & Transitions (Bắt từ chuyển đoạn)',
      'Người nói luôn dùng "biển báo" để báo hiệu sắp sang câu hỏi tiếp theo: First / Second / Now let’s move to / Another reason is / Finally / To sum up. Nghe thấy biển báo là mắt phải trượt ngay xuống câu hỏi kế tiếp!',
      'IELTS Listening · Signposting', ['IELTS Tips', 'Listening', 'Part 3 & 4', 'Pathways']],
    ['pw-tip-l04', 'Listening', 'Identifying Reasons & Explanations (Bắt lý do)',
      'Các cụm báo hiệu đáp án câu hỏi "Why...?": One reason is because..., That’s why..., Due to..., Since..., The problem is that... Chú ý câu trả lời thường nằm ngay sau từ nối này.',
      'IELTS Listening · Reasons', ['IELTS Tips', 'Listening', 'Cause & Effect', 'Pathways']],
    ['pw-tip-l05', 'Listening', 'Listening for Distractors & Self-Corrections (Bẫy tự sửa lời)',
      'Trong IELTS Listening Part 1 & 2, người nói rất hay đổi ý giữa chừng bằng: "Actually...", "Oh wait, sorry...", "Well, not usually...", "In fact...". Luôn nghe hết cả câu trước khi chốt đáp án cuối cùng!',
      'IELTS Listening · Distractors', ['IELTS Tips', 'Listening', 'Distractors', 'Pathways']],
    ['pw-tip-l06', 'Listening', 'Recognizing Speaker Attitude & Tone (Thái độ người nói)',
      'Trong Part 3 & Interview, chú ý ngữ điệu và từ giảm nhẹ (hedging): "Well, it’s sort of true", "I’m not sure about that", "Actually, I think...". Thái độ đồng ý một phần (partly true) hay phản đối rất hay ra ở Multiple Choice.',
      'IELTS Listening · Attitude', ['IELTS Tips', 'Listening', 'Multiple Choice', 'Pathways']],
    ['pw-tip-l07', 'Listening', 'Listening for Definitions of Unfamiliar Terms',
      'Khi gặp thuật ngữ lạ trong bài giảng (VD: Catatumbo lightning, waterspout, vegans), người nói sẽ giải thích ngay sau đó bằng "that’s people who...", "which is a...", "in other words...". Ghi nhanh định nghĩa ngắn gọn.',
      'IELTS Listening · Definitions', ['IELTS Tips', 'Listening', 'Part 4', 'Pathways']],
    ['pw-tip-l08', 'Listening', 'Note-Taking with Abbreviations & Symbols (Tốc ký)',
      'Dùng ký hiệu khi tốc ký để không lỡ đoạn sau: → (leads to / result), ↑ (increase), ↓ (decrease), w/ (with), esp. (especially), vs (contrast), e.g. (example). Chú ý kiểm tra chính tả và số ít/nhiều (-s/-es) sau khi hết băng.',
      'IELTS Listening · Note-Taking', ['IELTS Tips', 'Listening', 'Note Completion', 'Pathways']],
    ['pw-tip-l09', 'Listening', 'Listening for Comparisons & Contrasts (So sánh đối chiếu)',
      'Bắt các từ báo hiệu so sánh: smaller than, more frightening than, the opposite, whereas, however, while. Đáp án trắc nghiệm thường hỏi điểm khác biệt giữa 2 đối tượng (VD: dust devils vs normal tornadoes).',
      'IELTS Listening · Comparisons', ['IELTS Tips', 'Listening', 'Comparisons', 'Pathways']],
    ['pw-tip-l10', 'Listening', 'Handling Connected Speech, -s/-es & -ed Endings',
      'Khi nghe dictation và điền từ: chú ý âm cuối /s/, /z/, /ɪz/ (số nhiều) và /t/, /d/, /ɪd/ (quá khứ). Nếu không nghe rõ đuôi, dựa vào ngữ pháp câu (a/an vs many, thì của động từ xung quanh) để kiểm tra lại chính xác 100%.',
      'IELTS Listening · Pronunciation', ['IELTS Tips', 'Listening', 'Dictation', 'Pathways']],

    // --- WRITING (6) ---
    ['pw-tip-w01', 'Writing', 'Writing Clear Topic Sentences (Câu chủ đề chuẩn Task 2)',
      'Mỗi đoạn Body chỉ nên có 1 Topic Sentence rõ ràng nêu thẳng luận điểm chính của đoạn (không quá chung chung, không đi sâu vào ví dụ). Mọi câu sau đó đều phải giải thích hoặc chứng minh cho câu này.',
      'IELTS Writing · Paragraph Structure', ['IELTS Tips', 'Writing', 'Task 2', 'Pathways']],
    ['pw-tip-w02', 'Writing', 'Using Connecting Words & Cohesion Naturally (Liên kết mạch lạc)',
      'Dùng từ nối đa dạng theo đúng chức năng: Thêm ý (Furthermore, In addition), Đối lập (However, Whereas, On the other hand), Nguyên nhân–Kết quả (Consequently, Therefore, As a result). Không lạm dụng từ nối đầu mọi câu.',
      'IELTS Writing · Cohesion', ['IELTS Tips', 'Writing', 'Cohesion', 'Pathways']],
    ['pw-tip-w03', 'Writing', 'Supporting Ideas with Specific Examples & Reasons (PEEL)',
      'Áp dụng công thức PEEL: Point (Luận điểm) → Explanation (Giải thích vì sao) → Example (Ví dụ cụ thể, thực tế) → Link (Chốt lại câu hỏi đề bài). Ví dụ càng cụ thể, điểm Task Response càng cao.',
      'IELTS Writing · Idea Development', ['IELTS Tips', 'Writing', 'PEEL', 'Pathways']],
    ['pw-tip-w04', 'Writing', 'Writing Task 1 Overview & Key Comparisons',
      'Luôn viết đoạn Overview (2 câu) ngay sau Introduction: nêu xu hướng nổi bật nhất (cao nhất/thấp nhất, tăng mạnh nhất/giảm mạnh nhất) và KHÔNG đưa số liệu chi tiết vào Overview. Dùng cấu trúc so sánh đa dạng ở Body.',
      'IELTS Writing · Task 1', ['IELTS Tips', 'Writing', 'Task 1', 'Pathways']],
    ['pw-tip-w05', 'Writing', 'Avoiding Common Errors: Subject-Verb Agreement & Tenses',
      'Dành 3–5 phút cuối bài để soát 4 lỗi mất điểm oan nhất: (1) chia động từ theo chủ ngữ số ít/nhiều, (2) sai thì quá khứ/hiện tại, (3) thiếu mạo từ a/an/the, (4) dùng câu cụt (fragments) hoặc nối 2 mệnh đề chỉ bằng dấu phẩy (comma splice).',
      'IELTS Writing · Proofreading', ['IELTS Tips', 'Writing', 'Grammar', 'Pathways']],
    ['pw-tip-w06', 'Writing', 'Paraphrasing the Prompt Effectively (Không chép lại đề)',
      'Kết hợp 3 kỹ thuật để viết Introduction mượt mà: (1) dùng từ đồng nghĩa học thuật, (2) đổi từ loại (verb ↔ noun), (3) đổi cấu trúc chủ động ↔ bị động. Không thay những từ chuyên ngành chuẩn như "climate change" bằng từ gượng ép.',
      'IELTS Writing · Paraphrasing', ['IELTS Tips', 'Writing', 'Paraphrase', 'Pathways']],

    // --- SPEAKING (6) ---
    ['pw-tip-s01', 'Speaking', 'Extending Answers with Reasons & Examples (Part 1)',
      'Không bao giờ chỉ trả lời "Yes" hoặc "No" rồi dừng lại. Áp dụng công thức 3 bước: Trả lời trực tiếp + Lý do (because / since) + 1 ví dụ ngắn hoặc thói quen thực tế (For example, whenever I...). Độ dài lý tưởng: 2–4 câu.',
      'IELTS Speaking · Part 1', ['IELTS Tips', 'Speaking', 'Part 1', 'Pathways']],
    ['pw-tip-s02', 'Speaking', 'Structuring a 2-Minute Talk with Signposts (Part 2)',
      'Trong 1 phút chuẩn bị: ghi tối đa 6–8 từ khóa theo mạch Mở đầu → Bối cảnh (Who/Where/When) → Chi tiết/Cảm xúc → Kết bài & Bài học. Dùng cụm chuyển ý tự nhiên ("What stood out to me most was...", "Looking back...").',
      'IELTS Speaking · Part 2', ['IELTS Tips', 'Speaking', 'Part 2', 'Pathways']],
    ['pw-tip-s03', 'Speaking', 'Expressing & Justifying Opinions Politely (Part 3)',
      'Đa dạng hóa cách mở quan điểm thay vì lặp "I think": From my perspective / Personally, I’d argue that / I’m convinced that / It depends on the context. Luôn kèm ít nhất 1 góc nhìn đối lập ("Having said that...") để ăn điểm Band 7.5+.',
      'IELTS Speaking · Part 3', ['IELTS Tips', 'Speaking', 'Part 3', 'Pathways']],
    ['pw-tip-s04', 'Speaking', 'Giving Advice & Recommendations Naturally',
      'Khi đề hỏi lời khuyên hoặc giải pháp: dùng cấu trúc linh hoạt ngoài "should" — It’s worth + V-ing, I’d strongly recommend + V-ing, The key is to + V, One practical step would be to + V.',
      'IELTS Speaking · Suggestions', ['IELTS Tips', 'Speaking', 'Modals', 'Pathways']],
    ['pw-tip-s05', 'Speaking', 'Using Natural Fillers & Buying Thinking Time',
      'Gặp câu hỏi Part 3 khó, đừng im lặng quá 2 giây hoặc "ờm à". Dùng filler tự nhiên như người bản xứ: "That’s an interesting question...", "Well, I haven’t really thought about that before, but...", "Off the top of my head...".',
      'IELTS Speaking · Fluency', ['IELTS Tips', 'Speaking', 'Fluency', 'Pathways']],
    ['pw-tip-s06', 'Speaking', 'Intonation, Sentence Stress & Chunking (Ngữ điệu tự nhiên)',
      'Nhấn mạnh vào từ mang nội dung (danh từ, động từ chính, tính từ) và lướt nhẹ các từ chức năng (a, the, to, of). Ngắt nghỉ theo cụm nghĩa (chunking) thay vì đọc đều đều từng từ giúp điểm Pronunciation tăng vọt.',
      'IELTS Speaking · Pronunciation', ['IELTS Tips', 'Speaking', 'Pronunciation', 'Pathways']]
  ];

  // ===== 2. 36 PATHWAYS VOCABULARY, COLLOCATIONS & PHRASAL VERBS (EN ONLY) =====
  // Tuple: [phrase, ipa, vtype, meaning, definition, example, topic]
  const PATHWAYS_VOCAB = [
    // Collocations: verb + time (Pathways RW U1)
    ['spend time', '/spend taɪm/', 'colloc', 'dành thời gian làm gì', 'use time doing a particular activity', 'I spend most of my time with ordinary people around the world.', '⏰ Thời gian & Thói quen'],
    ['save time', '/seɪv taɪm/', 'colloc', 'tiết kiệm thời gian', 'reduce the amount of time needed to do something', 'Planning your essays in advance can save time during the IELTS exam.', '⏰ Thời gian & Thói quen'],
    ['waste time', '/weɪst taɪm/', 'colloc', 'lãng phí thời gian', 'use time badly or without achieving anything useful', 'Students should not waste time translating every single word in IELTS Reading.', '⏰ Thời gian & Thói quen'],
    ['take time', '/teɪk taɪm/', 'colloc', 'tốn thời gian / cần thời gian', 'require a certain amount of time to happen or finish', 'Building strong academic vocabulary takes time and consistent practice.', '⏰ Thời gian & Thói quen'],
    // Phrasal verbs: verb + up (Pathways RW U2)
    ['give up', '/ɡɪv ʌp/', 'phrasal', 'từ bỏ', 'stop trying to do something before finishing', 'Even when the climb became difficult, the explorers refused to give up.', '🏃 Hành động & Ý chí'],
    ['grow up', '/ɡrəʊ ʌp/', 'phrasal', 'lớn lên, trưởng thành', 'gradually become an adult', 'Many children who grow up near the ocean learn to swim very early.', '🏃 Hành động & Ý chí'],
    ['make up', '/meɪk ʌp/', 'phrasal', 'chiếm tỷ lệ / bịa ra / làm hòa', 'form a part or percentage of a whole; invent a story', 'Renewable sources now make up nearly 30 percent of the country’s energy.', '📊 IELTS Task 1 & 2'],
    ['end up', '/end ʌp/', 'phrasal', 'cuối cùng thì, kết cục là', 'finally be in a particular place or situation', 'If we buy too much fresh produce, a lot of food ends up in the trash.', '🍜 Ăn uống & Môi trường'],
    ['pick up', '/pɪk ʌp/', 'phrasal', 'nhặt lên, cuốn theo / học lỏm nhanh', 'lift something from a surface; learn a skill naturally', 'Dust devils move so fast that they can pick up objects on the ground.', '🌦️ Thiên nhiên & Thời tiết'],
    ['get over', '/ɡet ˈəʊvər/', 'phrasal', 'vượt qua (nỗi sợ, sự ngại ngùng, bệnh tật)', 'overcome a difficulty, fear, or illness', 'Annie says the key to making friends abroad is to get over your own shyness.', '🗣️ Giao tiếp & Kỹ năng'],
    // Collocations: verb + control (Pathways RW U3)
    ['take control of', '/teɪk kənˈtrəʊl əv/', 'colloc', 'nắm quyền kiểm soát', 'start having the power to direct or manage something', 'Shoppers can take control of their spending by writing a list beforehand.', '💰 Tiêu dùng & Mua sắm'],
    ['lose control of', '/luːz kənˈtrəʊl əv/', 'colloc', 'mất kiểm soát', 'no longer be able to manage or direct something', 'Without clear limits, people easily lose control of their screen time.', '💰 Tiêu dùng & Mua sắm'],
    ['be in control of', '/biː ɪn kənˈtrəʊl əv/', 'colloc', 'làm chủ, kiểm soát được', 'have the power to make decisions about something', 'Good time management helps candidates feel in control of the Reading test.', '💼 Học tập & IELTS'],
    // Collocations: natural + noun (Pathways RW U4)
    ['natural resources', '/ˈnætʃrəl rɪˈzɔːsɪz/', 'colloc', 'tài nguyên thiên nhiên', 'materials such as water, forests, and minerals found in nature', 'Governments must protect natural resources for future generations.', '🌦️ Môi trường & Địa lý'],
    ['natural disaster', '/ˈnætʃrəl dɪˈzɑːstər/', 'colloc', 'thiên tai', 'a sudden event in nature such as a flood or earthquake causing great damage', 'Early warning systems reduce the loss of life during a natural disaster.', '🌦️ Môi trường & Địa lý'],
    ['natural environment', '/ˈnætʃrəl ɪnˈvaɪrənmənt/', 'colloc', 'môi trường tự nhiên', 'all living and non-living things occurring naturally on Earth', 'Protecting the natural environment is essential for biodiversity.', '🌦️ Môi trường & Địa lý'],
    // Collocations: adjective + exercise / food (Pathways LS U5)
    ['physical exercise', '/ˈfɪzɪkl ˈeksəsaɪz/', 'colloc', 'tập thể dục thể chất', 'bodily activity that maintains or improves physical fitness', 'Doctors recommend getting regular physical exercise every day.', '🏥 Sức khỏe & Dinh dưỡng'],
    ['plant-based diet', '/ˈplɑːnt beɪst ˈdaɪət/', 'colloc', 'chế độ ăn thuần thực vật', 'a diet consisting mostly or entirely of foods derived from plants', 'A plant-based diet can be healthy if it focuses on fresh whole foods.', '🏥 Sức khỏe & Dinh dưỡng'],
    ['processed food', '/ˈprəʊsest fuːd/', 'colloc', 'thực phẩm chế biến sẵn', 'food altered from its natural state for packaging or longer shelf life', 'Many processed foods contain hidden amounts of extra salt and sugar.', '🏥 Sức khỏe & Dinh dưỡng'],
    ['tap water', '/tæp ˈwɔːtər/', 'colloc', 'nước máy', 'water supplied directly through pipes to a building', 'In many countries, drinking tap water is just as safe as bottled water.', '🏥 Sức khỏe & Dinh dưỡng'],
    // Pathways Unit 1–5 Academic Vocabulary (Reading & Listening)
    ['curiosity', '/ˌkjʊəriˈɒsəti/', 'word', 'sự tò mò, ham học hỏi', 'a strong desire to know or learn something new', 'Annie believes curiosity is the most important quality a photographer needs.', '💼 Công việc & Đam mê'],
    ['ordinary', '/ˈɔːdənri/', 'word', 'bình thường, đời thường', 'normal and not special or unusual', 'She spends most of her time documenting the lives of ordinary people.', '🗣️ Xã hội & Văn hóa'],
    ['communicate', '/kəˈmjuːnɪkeɪt/', 'word', 'giao tiếp, truyền đạt', 'share or exchange information, news, or ideas', 'Even without a shared language, people can communicate through gestures.', '🗣️ Giao tiếp & Kỹ năng'],
    ['landscape', '/ˈlændskeɪp/', 'word', 'phong cảnh, cảnh quan thiên nhiên', 'all the visible features of an area of land', 'National Geographic photographers capture breathtaking wildlife and landscapes.', '✈️ Du lịch & Địa điểm'],
    ['adventure', '/ədˈventʃər/', 'word', 'cuộc phiêu lưu, trải nghiệm mạo hiểm', 'an unusual, exciting, and possibly dangerous experience', 'Working as a photojournalist across five continents is a true adventure.', '✈️ Du lịch & Địa điểm'],
    ['predict', '/prɪˈdɪkt/', 'word', 'dự đoán, dự báo', 'say what will happen in the future based on knowledge or evidence', 'Strange weather events are much more difficult to predict than daily rain.', '🌦️ Thiên nhiên & Thời tiết'],
    ['drought', '/draʊt/', 'word', 'hạn hán', 'a long period of little or no rain causing water shortage', 'During the hot dry season, parts of Kenya sometimes suffer from severe droughts.', '🌦️ Thiên nhiên & Thời tiết'],
    ['flood', '/flʌd/', 'word', 'lũ lụt', 'an overflow of a large amount of water onto normally dry land', 'Very high rainfall during the wet season can trigger dangerous floods.', '🌦️ Thiên nhiên & Thời tiết'],
    ['measure', '/ˈmeʒər/', 'word', 'đo lường', 'find the size, amount, or degree of something using standard units', 'Meteorologists normally measure rainfall in millimeters or inches.', '🌦️ Thiên nhiên & Thời tiết'],
    ['destroy', '/dɪˈstrɔɪ/', 'word', 'phá hủy, tàn phá', 'damage something so badly that it no longer exists or works', 'Fast-moving dust devils can pick up debris and destroy small buildings.', '🌦️ Thiên nhiên & Thời tiết'],
    ['industry', '/ˈɪndəstri/', 'word', 'ngành công nghiệp', 'economic activity concerned with manufacturing or services', 'The global bottled water industry is growing by roughly 10 percent a year.', '💰 Kinh tế & Môi trường'],
    ['scientific', '/ˌsaɪənˈtɪfɪk/', 'word', 'thuộc về khoa học', 'based on or characterized by the methods of science', 'Scientific studies do not prove that drinking excessive extra water makes you healthier.', '🔬 Khoa học & Nghiên cứu'],
    ['calorie', '/ˈkæləri/', 'word', 'calo (đơn vị năng lượng thực phẩm)', 'a unit of energy provided by food', 'Two hundred calories from fresh nuts are far healthier than from a candy bar.', '🏥 Sức khỏe & Dinh dưỡng'],
    ['supermarket strategy', '/ˈsuːpəmɑːkɪt ˈstrætədʒi/', 'colloc', 'chiến lược trưng bày siêu thị', 'deliberate store layout tactics designed to increase customer spending', 'Placing fresh bakery scents near the entrance is a classic supermarket strategy.', '💰 Tiêu dùng & Mua sắm'],
    ['eye level', '/ˈaɪ levl/', 'colloc', 'ngang tầm mắt', 'the height of a standing person’s eyes', 'Supermarkets place the most expensive branded products right at eye level.', '💰 Tiêu dùng & Mua sắm'],
    ['impulse purchase', '/ˈɪmpʌls ˈpɜːtʃəs/', 'colloc', 'mua sắm bốc đồng (không dự tính)', 'buying something suddenly without planning to beforehand', 'Snacks near the checkout counter are positioned to encourage impulse purchases.', '💰 Tiêu dùng & Mua sắm']
  ];

  // ===== 3. 12 PATHWAYS GRAMMAR & LANGUAGE FOR WRITING STRUCTURES =====
  // Tuple: [id, pattern, meaning, grammarNote, followingType, structureType, examples, ieltsWriting, topic]
  const PATHWAYS_STRUCTURES = [
    ['str-pw-01', 'Simple Present for Routines, Facts & Processes', 'Hiện tại đơn cho thói quen, sự thật & quy trình',
      'Dùng V-s/es với chủ ngữ ngôi thứ 3 số ít (he/she/it). Cốt lõi cho IELTS Writing Task 1 Process và mô tả sự thật khoa học.',
      'V / V-s', 'grammar_tense',
      ['Catatumbo lightning happens around 150 nights a year.', 'Water evaporates and rises into the atmosphere.'],
      'Writing Task 1 (Process) & Task 2 (Facts)', 'Pathways Grammar · U1'],
    ['str-pw-02', 'want / need / decide + to-V (Infinitives)', 'muốn / cần / quyết định làm gì',
      'Sau want, need, decide, plan, learn luôn dùng động từ nguyên mẫu có "to" (to-infinitive).',
      'to + V-inf', 'verb_pattern',
      ['You have to wake up every morning wanting to experience something new.', 'In order to lose weight, you need to combine diet and exercise.'],
      'Writing & Speaking — Mục tiêu & Kế hoạch', 'Pathways Grammar · U2'],
    ['str-pw-03', 'because / since + Clause vs. because of / due to + Noun', 'bởi vì... (mệnh đề vs cụm danh từ)',
      'because / since đi với Mệnh đề (S + V); because of / due to đi với Danh từ / V-ing. Lỗi sai phổ biến nhất ở Band 5.5–6.0!',
      'Clause / NP', 'cause_effect',
      ['I love to travel because it allows me to learn about different cultures.', 'Sales rose rapidly due to clever supermarket layout.'],
      'Writing Task 2 — Giải thích nguyên nhân', 'Pathways Grammar · U3'],
    ['str-pw-04', 'That’s why + Result vs. One reason is that + Cause', 'Đó là lý do tại sao (Kết quả) vs Một lý do là (Nguyên nhân)',
      'Đảo chiều cực dễ nhầm: sau "That’s why" là KẾT QUẢ; sau "That’s because / One reason is" là NGUYÊN NHÂN.',
      'Clause', 'cause_effect',
      ['People throw away most plastic bottles. That’s why they are bad for the environment.', 'One reason is that many vegan foods are heavily processed.'],
      'Listening Signpost & Speaking Part 3', 'Pathways Grammar · U5'],
    ['str-pw-05', 'too much / too little + U-N vs. too many / too few + C-N', 'quá nhiều / quá ít (danh từ không đếm được vs đếm được)',
      'too much / too little + Danh từ KHÔNG đếm được (fast food, sugar, water); too many / too few + Danh từ đếm được SỐ NHIỀU (calories, plastic bottles).',
      'Noun', 'quantifiers',
      ['Doctors tell people not to eat too much fast food.', 'Throwing away too many plastic bottles harms marine life.'],
      'Writing Task 2 & Listening Gap Fill', 'Pathways Grammar · U5'],
    ['str-pw-06', 'Simple Past vs. Past Continuous (Interrupted Actions)', 'Quá khứ đơn cắt ngang Quá khứ tiếp diễn',
      'Hành động đang diễn ra (was/were + V-ing) thì hành động khác xen vào (V-ed/V2). Dùng nhiều trong Speaking Part 2 kể chuyện & Listening.',
      'V-ed / was V-ing', 'grammar_tense',
      ['While he was filming the storm, he saw a large, glowing ball in the sky.'],
      'Speaking Part 2 (Storytelling)', 'Pathways Grammar · U4'],
    ['str-pw-07', 'so + Adj/Adv + that + Clause', 'quá... đến nỗi mà...',
      'Nhấn mạnh mức độ dẫn đến hệ quả trực tiếp. Rất tự nhiên cho cả Writing và Speaking.',
      'Clause', 'result',
      ['The cloud moves so fast that it can pick up fish from the water.', 'I love so many places that it is hard to choose a favorite.'],
      'Writing Task 2 & Speaking Part 2', 'Pathways Grammar · U4'],
    ['str-pw-08', 'Comparative & Superlative: Adj-er / more + Adj + than', 'So sánh hơn & so sánh nhất',
      'Tính từ ngắn thêm -er (smaller than), tính từ dài dùng more + Adj + than (more frightening than). Dùng liên tục trong Task 1 Charts!',
      'NP', 'comparison',
      ['Dust devils are smaller than normal tornadoes, yet they can still cause damage.', 'Fresh nuts are significantly healthier than a candy bar.'],
      'Writing Task 1 (Charts & Tables)', 'Pathways Grammar · U4'],
    ['str-pw-09', 'Modals of Advice: should / ought to / have to / need to', 'Động từ khuyết thiếu đưa lời khuyên & khuyến nghị',
      'should / ought to (lời khuyên mềm), must / have to (bắt buộc). Trong Writing Task 2 kết hợp bị động: "should be strictly regulated".',
      'V-inf', 'modals',
      ['Consumers should check food labels carefully before buying.', 'Governments ought to invest more in clean tap water systems.'],
      'Writing Task 2 (Solutions) & Speaking Part 3', 'Pathways Grammar · U5'],
    ['str-pw-10', 'In order to + V-inf, S + V', 'Để làm gì đó, chủ ngữ cần...',
      'Cụm chỉ mục đích trang trọng hơn "to" đứng đầu câu. Luôn có dấu phẩy ngăn cách khi đặt ở đầu câu.',
      'V-inf', 'purpose',
      ['In order to lose weight effectively, exercise must be paired with a balanced diet.'],
      'Writing Task 2 — Mở câu giải pháp', 'Pathways Grammar · U5'],
    ['str-pw-11', 'Even if + Clause, S + will/can + V', 'Ngay cả khi..., thì vẫn...',
      'Mệnh đề nhượng bộ điều kiện cực hay cho Speaking & Writing để tăng độ phức tạp ngữ pháp (GRA).',
      'Clause', 'concession',
      ['Even if I do not know the local language, I can still communicate by smiling and gesturing.'],
      'Speaking Part 2/3 & Writing Task 2', 'Pathways Grammar · U1'],
    ['str-pw-12', 'Although / While + Clause A, Clause B', 'Mặc dù A, nhưng B...',
      'Không bao giờ dùng cả "Although" và "but" trong cùng một câu! Dùng để cân bằng 2 vế đối lập.',
      'Clause', 'concession',
      ['While bottled water is convenient, tap water is far better for the environment.'],
      'Writing Task 2 (Thesis & Body)', 'Pathways Grammar · U3']
  ];

  // ===== 4. 3 OFFICIAL PATHWAYS LISTENING TESTS (REAL MP3 + VERBATIM TRANSCRIPTS) =====
  const PATHWAYS_LISTENING_TESTS = [
    {
      id: 'pw-lst-u1-annie',
      source: 'Pathways 3e Level 1',
      book: 'Pathways Listening & Speaking 1',
      testNumber: 'Unit 1 · Living for Work',
      title: 'Pathways U1 — An Interview with Annie Griffiths',
      fullAudioMeta: null,
      parts: [
        {
          partId: 'pw-lst-u1-p1',
          partNumber: 1,
          label: 'Listening 1 · Interview',
          title: 'An Interview with Annie Griffiths (National Geographic)',
          staticAudioUrl: './audio/pathways/pw-ls-u1-annie.mp3',
          audioMeta: { fileName: 'pw-ls-u1-annie.mp3', fileSize: 2425000, durationSec: 152, isStatic: true },
          questionsText: '1. What organization does Annie Griffiths work for?\n2. What does she say is MORE frightening than wild animals?\n3. What is the key to communicating when she does not speak the local language?\n4. What does she say is the MOST important thing a photographer needs?',
          optionsText: 'Q4: A. Expensive cameras   B. Curiosity   C. Speaking many languages',
          answerKeyText: '1. National Geographic Society\n2. Places where there are wars going on\n3. Get over her own shyness (smiling, gesturing, being a little silly)\n4. B. Curiosity (and loving being creative)',
          explanationsText: 'Nghe kỹ các câu hỏi của Host Ray Bellows làm signpost chuyển ý. Chú ý so sánh "more frightening than any wild animals" ở đoạn mở đầu và "the most important thing... is curiosity" ở cuối bài.',
          transcriptText: `Host: Welcome back, viewers! I'm your host, Ray Bellows. Today we have the opportunity to talk with Annie Griffiths. She's a photographer for the National Geographic Society, and she travels the world to places such as Africa, Australia, the Middle East, and North and South America. Sometimes her work takes her to dangerous places like on top of mountains, under the water, or in jungles. But she says her experiences in places where there are wars going on are more frightening than any wild animals or faraway places. Welcome to the show, Annie.\n\nAnnie Griffiths: Thank you, Ray. I'm glad to be here.\n\nHost: Now, you travel a lot. What's your favorite part of the world?\n\nAnnie: Well, I love southern Africa. I like the energy of the people and the wildlife. I also love the Galapagos Islands and Mexico. You know, actually, I love so many places that it's hard to choose a favorite!\n\nHost: I can understand that! And why do you like to travel and explore the world so much?\n\nAnnie: Oh, I love to travel because it allows me to learn about different cultures and, you know, different views of the world. I spend most of my time with ordinary people, and I get to experience how people in different places live their lives. I also love taking pictures of wildlife and landscapes.\n\nHost: Well, your job really is an adventure! But how do you communicate with people in so many places? Say, if you don't speak the language, for example. How do you make friends?\n\nAnnie: I think the key is to get over my own shyness. I start, you know, by smiling and talking to people. Even if I don't know the local language, I'll gesture or smile and be a little silly, so that people feel more relaxed around me.\n\nHost: And that helps you to get your amazing pictures, I'm sure! So what advice do you have for someone who wants to become a photographer? Do they need any special skills?\n\nAnnie: I actually think the most important thing a photographer needs is curiosity. You've got to wake up every morning wanting to experience something new, or learn more about something familiar. It's also important to love being creative and to enjoy seeing things in new ways.\n\nHost: That makes sense. Viewers—does that sound like you? Could you be a photographer?`,
          notes: 'Audio gốc Pathways 3rd Edition Level 1 (Unit 1, p.6-7). Tập trung nghe kỹ cấu trúc "get over my own shyness" & "the most important thing is curiosity".'
        }
      ],
      createdAt: PUB_AT,
      updatedAt: PUB_AT
    },
    {
      id: 'pw-lst-u4-weather',
      source: 'Pathways 3e Level 1',
      book: 'Pathways Listening & Speaking 1',
      testNumber: 'Unit 4 · Wild Weather',
      title: 'Pathways U4 — Strange Weather Around the World',
      fullAudioMeta: null,
      parts: [
        {
          partId: 'pw-lst-u4-p1',
          partNumber: 1,
          label: 'Listening 1 · Lecture',
          title: 'Strange Weather (Catatumbo Lightning, Ball Lightning, Dust Devils, Waterspouts)',
          staticAudioUrl: './audio/pathways/pw-ls-u4-weather.mp3',
          audioMeta: { fileName: 'pw-ls-u4-weather.mp3', fileSize: 1866000, durationSec: 117, isStatic: true },
          questionsText: '1. Catatumbo lightning in Venezuela can happen up to _____ times per hour.\n2. How many nights a year does Catatumbo lightning occur? (around _____)\n3. Where did a scientist recently see ball lightning by accident?\n4. How fast can dust devils in Kenya travel? (_____ miles per hour)\n5. What actually caused "fish rain" in a town in Texas?',
          optionsText: 'Dạng bài: Note Completion & Numbers (IELTS Listening Part 4)',
          answerKeyText: '1. 280\n2. 150\n3. China\n4. 60\n5. a waterspout',
          explanationsText: 'Chú ý nghe các từ biển báo (signposts): "First", "The second type", "Now let’s go to Africa", "And finally". Các con số 280, 150, 60 được đọc rõ ràng kèm đơn vị.',
          transcriptText: `Reporter: Today, we're going to talk about strange weather. What is strange weather? Well, it's not your normal, daily weather forecast. You know what I mean. Normal weather is the kind of weather that your TV weatherperson can predict. She might say, "It's going to rain tomorrow," so you know that you need to carry an umbrella. Or she says, "This weekend will be very sunny, so wear sunscreen!"\n\nStrange weather is the opposite, and it's more difficult to predict. Let's take a look at some really strange weather around the world.\n\nFirst, let's talk about strange lightning. I want to talk about two types. Lightning is common all over the world. But in Venezuela, there's one place with a lot of it! Catatumbo lightning is a lightning storm. It happens over the Catatumbo River in Venezuela. It lasts for nine to ten hours. There can be lightning up to 280 times per hour. And it happens around 150 nights a year. No other place in the world has this kind of lightning.\n\nThe second type of strange lightning is ball lightning. Ball lightning is a round light in the sky. It happens during a storm. The balls can be red, orange, or even blue. Sometimes ball lightning also makes a noise and has a strange smell. Ball lightning is rare, and scientists don't know much about it. However, a scientist recently saw some ball lightning in China—by accident! He was studying a thunderstorm. While he was filming the storm, he saw a large, glowing ball in the sky!\n\nNow let's go to Africa and the country of Kenya. Kenya has a wet season. During this season, it can have very high rainfall and floods. But Kenya also has a dry, hot season with very high temperatures. During the dry season, the country sometimes has droughts. And sometimes, there are dust devils. Dust devils happen when there is wind and hot weather. The air moves up, and then it cools and falls. This creates small tornadoes. Dust devils are smaller than normal tornadoes, but they can travel at 60 miles per hour. As they move, they pick up objects on the ground and can destroy small buildings. So if you see one, run away from it quickly!\n\nAnd finally, here's one last example of strange weather. Normally we measure the amount of rain in centimeters or inches, but recently, a town in Texas measured it in fish! That's right. Fish fell from the sky onto the town, so some people called this weather "fish rain." In fact, it was a waterspout. That happens when cold air moves over warm water. This makes the air move around in a circle. And a long, thin cloud moves down to the water. This part of the cloud is moving around and around so fast that it can pick up fish from the water. As the cloud moves over land and loses power, it drops the fish.\n\nSo there you have it: Catatumbo lightning, ball lightning, dust devils, and waterspouts. It's a strange world with strange weather.`,
          notes: 'Audio gốc Pathways 3rd Edition Level 1 (Unit 4, p.67). Rất phù hợp luyện nghe số liệu & Dictation chuẩn IELTS Part 4.'
        }
      ],
      createdAt: PUB_AT,
      updatedAt: PUB_AT
    },
    {
      id: 'pw-lst-u5-food',
      source: 'Pathways 3e Level 1',
      book: 'Pathways Listening & Speaking 1',
      testNumber: 'Unit 5 · Food on the Move',
      title: 'Pathways U5 — Food Fact or Fiction (Doctor’s Talk)',
      fullAudioMeta: null,
      parts: [
        {
          partId: 'pw-lst-u5-p1',
          partNumber: 1,
          label: 'Listening 1 · Health Talk',
          title: 'Food Fact or Fiction — 4 Common Health Myths',
          staticAudioUrl: './audio/pathways/pw-ls-u5-food.mp3',
          audioMeta: { fileName: 'pw-ls-u5-food.mp3', fileSize: 4195000, durationSec: 262, isStatic: true },
          questionsText: '1. The bottled water industry is increasing by about _____ percent a year.\n2. Why does the doctor warn against some vegan foods?\n3. According to the doctor, when does exercise help most people lose weight?\n4. Both a few nuts and a candy bar can have _____ calories, but nuts are healthier.',
          optionsText: 'Dạng bài: Attitude, Reasons & Numbers (IELTS Listening Part 3/4)',
          answerKeyText: '1. 10\n2. Many vegan foods are processed products with extra salt or sugar\n3. Only when you also have a good diet and do not eat too much\n4. 200',
          explanationsText: 'Nghe kỹ 4 dấu mốc: "Idea number one", "Idea number two", "idea number three", "And the last idea". Chú ý thái độ thận trọng của bác sĩ ("sort of true", "not usually", "partly true").',
          transcriptText: `How much do you need to eat every day? What is the right amount of exercise? Everywhere you look—in newspapers and magazines or on TV and social media—there's different information. As a doctor, I tell people not to eat too much fast food. And I tell them to get enough physical exercise. But what exactly is too much or enough? Unfortunately, a lot of people tell us things about food and exercise that might be true, a little true, or not true at all. So let's consider some of these common ideas.\n\nIdea number one: We need to drink eight glasses of water a day—or more! Water is good for you. And it seems like many people are drinking more water. But one reason is because we're drinking more bottled water. Around the world, the industry for bottled water is increasing by about 10 percent a year. But why? Water from the tap in most countries is fine. Besides, people throw away most plastic bottles. That's why they're bad for the environment. And scientific studies don't show that drinking a lot of extra water makes you healthier. So, in my opinion, six to eight glasses of water a day is probably the right amount, but drink it from the tap, and don't use plastic bottles.\n\nIdea number two: Plant-based diets are better for you than meat-based. Well, it's sort of true. The number of vegans—that's people who only eat food from plants—is high in countries like India. But does a plant-based diet make you live longer? Well, we don't know for certain. One problem is that a lot of vegan foods are processed products, so they might have a lot of extra salt or sugar. You need to check, but my advice for both vegans and meat eaters is this: only eat fresh food!\n\nAnd now, idea number three. In order to lose weight, you need to do more exercise. Again, as a doctor, I tell everyone to get exercise. Regular physical exercise is great, but does it make you lose weight? Well, not usually. If you decide to run a marathon, then you might lose some weight. But for most people, exercise only helps when you also have a good diet and don't eat too much.\n\nAnd the last idea for today is about food plans. Is there a right way to eat? You often hear that men need to eat 2,500 calories a day and women need to eat 2,000. Some diets tell you how many calories to eat. Other diets say, eat a little bit of food five times a day. But there is no good science to support these different diets. Everyone needs a different number of calories. And some calories are better for you than others. For example, you can have a few nuts or you can buy a candy bar. They can both have 200 calories, but the nuts are fresh and healthier.\n\nSo, to sum up, all these ideas are partly true. Yes, drink a lot of water, but it doesn't have to come in a plastic bottle. Yes, eat some fresh fruit and vegetables and do some physical exercise every day. And finally, it's OK to count calories, but it's more important to eat the right kind of calories.`,
          notes: 'Audio gốc Pathways 3rd Edition Level 1 (Unit 5, p.87). Cực hay để luyện bắt thái độ người nói (hedging) và từ nối nguyên nhân (One reason is..., That’s why...).'
        }
      ],
      createdAt: PUB_AT,
      updatedAt: PUB_AT
    }
  ];

  function seedPathwaysData() {
    // 1. Seed 32 IELTS Tips + 12 Grammar Notes into swmNotesV1
    if (window.SWM && typeof SWM.getNotes === 'function' && typeof SWM.saveNotes === 'function') {
      const notes = SWM.getNotes();
      const existingIds = new Set(notes.map(n => n.id));
      const toAdd = [];

      for (const [id, skill, title, content, topic, tags] of PATHWAYS_TIPS) {
        if (existingIds.has(id)) continue;
        toAdd.push({
          id,
          type: 'tips',
          skill,
          title,
          content,
          topic,
          source: 'Pathways 3e Level 1',
          tags,
          learned: false,
          fav: false,
          createdAt: PUB_AT,
          updatedAt: PUB_AT
        });
      }

      for (const [id, pattern, meaning, grammarNote, , , examples, ieltsWriting, topic] of PATHWAYS_STRUCTURES) {
        const gId = 'note-' + id;
        if (existingIds.has(gId)) continue;
        toAdd.push({
          id: gId,
          type: 'grammar',
          skill: ieltsWriting.includes('Speaking') ? 'Speaking' : 'Writing',
          title: `${pattern} — ${meaning}`,
          content: `${grammarNote}\n💬 Ví dụ: ${examples.join(' | ')}\n🎯 Ứng dụng: ${ieltsWriting}`,
          topic,
          source: 'Pathways 3e Level 1',
          tags: ['Grammar', 'Pathways'],
          learned: false,
          fav: false,
          createdAt: PUB_AT,
          updatedAt: PUB_AT
        });
      }

      if (toAdd.length) {
        SWM.saveNotes([...toAdd, ...notes]);
      }
    }

    // 2. Seed 36 Pathways English Vocab / Collocations / Phrasal Verbs into items[] (englishPocketV3)
    try {
      const raw = localStorage.getItem('englishPocketV3');
      const arr = raw ? JSON.parse(raw) : [];
      const list = Array.isArray(arr) ? arr : [];
      const byPhrase = new Map(list.filter(x => x && x.lang !== 'zh').map(x => [String(x.phrase || '').toLowerCase().trim(), x]));
      let changed = false;

      for (let i = 0; i < PATHWAYS_VOCAB.length; i++) {
        const [phrase, ipa, vtype, meaning, definition, example, topic] = PATHWAYS_VOCAB[i];
        const key = phrase.toLowerCase().trim();
        const ex = byPhrase.get(key);
        if (ex) {
          let mod = false;
          if (!ex.pronunciation && ipa) { ex.pronunciation = ipa; mod = true; }
          if (!ex.definition && definition) { ex.definition = definition; mod = true; }
          if (!ex.example && example) { ex.example = example; mod = true; }
          if (mod) { ex.updatedAt = new Date().toISOString(); changed = true; }
          continue;
        }
        const rec = {
          id: 'pw-vocab-' + String(i + 1).padStart(3, '0'),
          lang: 'en',
          kind: 'Từ / cụm từ',
          vtype,
          phrase,
          pronunciation: ipa,
          meaning,
          definition,
          example,
          topic,
          source: 'Pathways 3e Level 1',
          notes: '#Pathways #' + (vtype === 'colloc' ? 'Collocation' : vtype === 'phrasal' ? 'PhrasalVerb' : 'Vocabulary'),
          status: 'done',
          createdAt: PUB_AT,
          updatedAt: PUB_AT
        };
        list.push(rec);
        byPhrase.set(key, rec);
        changed = true;
      }

      if (changed) {
        localStorage.setItem('englishPocketV3', JSON.stringify(list));
        // Also mirror into in-memory global items[] if already initialized
        if (typeof items !== 'undefined' && Array.isArray(items)) {
          const memIds = new Set(items.map(x => x.id));
          list.forEach(x => { if (!memIds.has(x.id)) items.push(x); });
        }
      }
    } catch (_) {}

    // 3. Seed 12 Pathways Grammar & Writing Structures into swmStructuresV1
    try {
      const curStr = JSON.parse(localStorage.getItem(STR_KEY) || '[]');
      const ids = new Set(curStr.map(s => s.id));
      const addStr = [];
      for (const [id, pattern, meaning, grammarNote, followingType, structureType, examples, ieltsWriting, topic] of PATHWAYS_STRUCTURES) {
        if (ids.has(id)) continue;
        addStr.push({
          id,
          pattern,
          meaning,
          grammarNote,
          followingType,
          structureType,
          examples,
          ieltsWriting,
          ieltsSpeaking: ieltsWriting.includes('Speaking') ? ieltsWriting : '',
          commonMistakes: '',
          relatedVocabIds: [],
          relatedStructureIds: [],
          relatedConfusingIds: [],
          ieltsSkills: ['writing', 'reading', 'listening'],
          ieltsFrequent: true,
          topic,
          tags: ['pathways', 'grammar', structureType],
          notes: 'Trích xuất từ Pathways 3rd Edition Level 1',
          createdAt: PUB_AT,
          updatedAt: PUB_AT
        });
      }
      if (addStr.length) {
        localStorage.setItem(STR_KEY, JSON.stringify([...addStr, ...curStr]));
      }
    } catch (_) {}

    // 4. Seed 3 Official Pathways Listening Tests into swmListeningV1
    try {
      const curLst = JSON.parse(localStorage.getItem(LST_KEY) || '[]');
      const lstIds = new Set(curLst.map(t => t.id));
      const addLst = PATHWAYS_LISTENING_TESTS.filter(t => !lstIds.has(t.id));
      if (addLst.length) {
        localStorage.setItem(LST_KEY, JSON.stringify([...addLst, ...curLst]));
      }
    } catch (_) {}
  }

  seedPathwaysData();
  window.SWM_PATHWAYS_DATA = {
    seedPathwaysData,
    TIPS_COUNT: PATHWAYS_TIPS.length,
    VOCAB_COUNT: PATHWAYS_VOCAB.length,
    STRUCTURES_COUNT: PATHWAYS_STRUCTURES.length,
    LISTENING_COUNT: PATHWAYS_LISTENING_TESTS.length
  };
})();
