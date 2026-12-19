/* ===== StudywithMinYeol sm-v43: Translated IELTS & Pathways Question Bank =====
 * - 60+ Official Pathways Units 1–10 + IELTS Equivalent Questions (English + Vietnamese translation)
 * - Grouped by Question Pattern ("Do you like...?", "What do you think...?", "Why/How...?", "Describe...", "Compare/Adv-Disadv", "Should/Future")
 * - Filterable by Skill, Topic, Question Pattern, Unit, and Answered/Unanswered status
 * - Editable auto-saved Answer Box (swmQBankAnswersV1) + Q&A Memorization Mode (hide/reveal answers)
 * - Built-in TTS Listen + Stop button on every question & answer
 */
(() => {
  const ANS_KEY = 'swmQBankAnswersV1';
  const CUSTOM_KEY = 'swmQBankCustomV1';

  const PATTERNS = [
    'Do you like / prefer...?',
    'What do you think about...?',
    'Why / How does...?',
    'Describe / Tell about...',
    'Compare / Adv & Disadv',
    'Should / Future Predictions'
  ];

  // Tuple: [id, unit, skill, topic, pattern, en, vi, vocabHint]
  const SEED_QUESTIONS = [
    // --- UNIT 1: DAILY LIFE & WORK ---
    ['qb-u1-01', 1, 'Speaking', 'Daily Life & Work', 'Do you like / prefer...?',
      'Do you prefer having a fixed daily schedule or a flexible routine? Why?',
      'Bạn thích có lịch trình hằng ngày cố định hay thói quen linh hoạt hơn? Vì sao?',
      'schedule · depend on · spend time · normal'],
    ['qb-u1-02', 1, 'Speaking', 'Daily Life & Work', 'Describe / Tell about...',
      'Describe your dream job and explain what skills you need to succeed in it.',
      'Hãy miêu tả công việc mơ ước của bạn và giải thích bạn cần những kỹ năng gì để thành công.',
      'curiosity · communication skills · responsible for · adventure'],
    ['qb-u1-03', 1, 'Speaking', 'Daily Life & Work', 'What do you think about...?',
      'What do you think makes a job truly satisfying — high salary or passion?',
      'Bạn nghĩ điều gì làm nên một công việc thực sự đáng hài lòng — lương cao hay đam mê?',
      'ordinary · extraordinary · quit · realize'],
    ['qb-u1-04', 1, 'Writing', 'Daily Life & Work', 'Describe / Tell about...',
      'Write a paragraph describing your typical weekday routine and how you balance work and rest.',
      'Viết đoạn văn mô tả một ngày làm việc điển hình của bạn và cách cân bằng giữa công việc và nghỉ ngơi.',
      'Simple Present · save time · take care of'],
    ['qb-u1-05', 1, 'Review', 'Daily Life & Work', 'Why / How does...?',
      'How do you communicate with people when you do not speak their language?',
      'Bạn giao tiếp với người khác như thế nào khi không biết ngôn ngữ của họ?',
      'get over shyness · gesture · communicate'],

    // --- UNIT 2: EDUCATION & MEMORIES ---
    ['qb-u2-01', 2, 'Speaking', 'Education & Memories', 'Should / Future Predictions',
      'Do you think children everywhere should be able to attend primary school for free? Explain.',
      'Bạn có nghĩ trẻ em ở khắp mọi nơi nên được đi học tiểu học miễn phí không? Hãy giải thích.',
      'attend · primary school · free · government'],
    ['qb-u2-02', 2, 'Speaking', 'Education & Memories', 'Why / How does...?',
      'What do you do to stay motivated when studying for a difficult exam like IELTS?',
      'Bạn làm gì để giữ động lực khi ôn luyện cho một kỳ thi khó như IELTS?',
      'motivated · give up · inspire · develop'],
    ['qb-u2-03', 2, 'Speaking', 'Education & Memories', 'Describe / Tell about...',
      'Describe a special object or photograph from your past and explain why it is memorable.',
      'Hãy miêu tả một kỷ vật hoặc bức ảnh đặc biệt từ quá khứ và giải thích vì sao nó đáng nhớ.',
      'memorable · remind · grow up · discovery'],
    ['qb-u2-04', 2, 'Speaking', 'Education & Memories', 'Do you like / prefer...?',
      'Do you like learning new skills on your own or in a classroom with a teacher?',
      'Bạn thích tự học kỹ năng mới hay học trong lớp cùng giáo viên hơn?',
      'skill · leader · advice · program'],
    ['qb-u2-05', 2, 'Writing', 'Education & Memories', 'Describe / Tell about...',
      'Write a paragraph about an important life goal you want to achieve and the steps you need to take.',
      'Viết đoạn văn về một mục tiêu quan trọng trong đời bạn muốn đạt được và các bước bạn cần làm.',
      'want to / need to · decide · solve'],
    ['qb-u2-06', 2, 'Review', 'Education & Memories', 'What do you think about...?',
      'Who or what inspires you to keep going even when you fail at first?',
      'Ai hoặc điều gì truyền cảm hứng để bạn tiếp tục cố gắng ngay cả khi thất bại lúc đầu?',
      'inspire · fail · give up · hope'],

    // --- UNIT 3: SHOPPING & MARKETING ---
    ['qb-u3-01', 3, 'Speaking', 'Shopping & Marketing', 'Do you like / prefer...?',
      'Do you prefer shopping online or buying items in a physical store? Why?',
      'Bạn thích mua sắm trực tuyến hay mua trực tiếp tại cửa hàng hơn? Vì sao?',
      'instead of · avoid · attractive · store'],
    ['qb-u3-02', 3, 'Speaking', 'Shopping & Marketing', 'Why / How does...?',
      'How have your shopping habits changed over the last few years?',
      'Thói quen mua sắm của bạn đã thay đổi như thế nào trong vài năm gần đây?',
      'habit · customer · take control of · limit'],
    ['qb-u3-03', 3, 'Speaking', 'Shopping & Marketing', 'Why / How does...?',
      'Why do supermarkets place expensive brands at eye level and snacks near the checkout?',
      'Tại sao siêu thị lại đặt hàng đắt tiền ngang tầm mắt và đồ ăn vặt gần quầy thanh toán?',
      'eye level · impulse purchase · strategy · persuade'],
    ['qb-u3-04', 3, 'Speaking', 'Shopping & Marketing', 'What do you think about...?',
      'What makes an advertisement memorable and persuasive to consumers?',
      'Điều gì khiến một quảng cáo trở nên đáng nhớ và có sức thuyết phục với người tiêu dùng?',
      'message · notice · attitude · product'],
    ['qb-u3-05', 3, 'Writing', 'Shopping & Marketing', 'Compare / Adv & Disadv',
      'What are the advantages and disadvantages of advertising aimed at children?',
      'Ưu điểm và nhược điểm của quảng cáo nhắm tới trẻ em là gì?',
      'persuade · control · limit · influence'],
    ['qb-u3-06', 3, 'Review', 'Shopping & Marketing', 'What do you think about...?',
      'Do you think brand mascots and graphic design strongly affect what people buy?',
      'Bạn có nghĩ linh vật thương hiệu và thiết kế đồ họa ảnh hưởng mạnh đến quyết định mua hàng không?',
      'product · sign · attractive · probably'],

    // --- UNIT 4: ENVIRONMENT & WEATHER ---
    ['qb-u4-01', 4, 'Speaking', 'Environment & Weather', 'Do you like / prefer...?',
      'What kind of weather do you like best, and what weather do you dislike most?',
      'Bạn thích kiểu thời tiết nào nhất và ghét kiểu thời tiết nào nhất?',
      'condition · annoying · drought · flood'],
    ['qb-u4-02', 4, 'Speaking', 'Environment & Weather', 'Why / How does...?',
      'What can individuals and governments do to deal with plastic waste and air pollution?',
      'Cá nhân và chính phủ có thể làm gì để giải quyết rác thải nhựa và ô nhiễm không khí?',
      'deal with · recycle · pollute · natural environment'],
    ['qb-u4-03', 4, 'Speaking', 'Environment & Weather', 'Describe / Tell about...',
      'Describe an amazing experience you had in nature or a memorable storm you witnessed.',
      'Hãy kể về một trải nghiệm tuyệt vời trong thiên nhiên hoặc một cơn bão đáng nhớ bạn từng chứng kiến.',
      'Simple Past · environment · damage · predict'],
    ['qb-u4-04', 4, 'Writing', 'Environment & Weather', 'Compare / Adv & Disadv',
      'Has the natural environment improved or become worse since 1970? Give reasons and examples.',
      'Môi trường tự nhiên đã tốt lên hay xấu đi kể từ năm 1970? Hãy nêu lý do và ví dụ.',
      'improve · increase · trend · expert'],
    ['qb-u4-05', 4, 'Review', 'Environment & Weather', 'Should / Future Predictions',
      'How might extreme weather change the future of outdoor sports and daily life?',
      'Thời tiết cực đoan có thể thay đổi tương lai của thể thao ngoài trời và đời sống như thế nào?',
      'predict · prevent · average · condition'],

    // --- UNIT 5: FOOD & NUTRITION ---
    ['qb-u5-01', 5, 'Speaking', 'Food & Nutrition', 'Do you like / prefer...?',
      'Do you like trying unfamiliar dishes from other cultures? Why or why not?',
      'Bạn có thích thử các món ăn lạ từ những nền văn hóa khác không? Vì sao có hoặc không?',
      'dish · culture · taste · experience'],
    ['qb-u5-02', 5, 'Speaking', 'Food & Nutrition', 'Why / How does...?',
      'Why do so many people enjoy taking and sharing pictures of their food on social media?',
      'Tại sao rất nhiều người thích chụp và chia sẻ ảnh đồ ăn lên mạng xã hội?',
      'share · popular · experience · variety'],
    ['qb-u5-03', 5, 'Speaking', 'Food & Nutrition', 'What do you think about...?',
      'What do you think about buying "ugly" fruits and vegetables to reduce food waste?',
      'Bạn nghĩ gì về việc mua rau củ quả "xấu mã" để giảm lãng phí thực phẩm?',
      'throw out · fresh · offer · argue'],
    ['qb-u5-04', 5, 'Speaking', 'Food & Nutrition', 'Compare / Adv & Disadv',
      'Are plant-based diets always healthier than meat-based diets? Explain your view.',
      'Chế độ ăn thuần thực vật có phải lúc nào cũng lành mạnh hơn chế độ ăn thịt không? Hãy giải thích.',
      'plant-based diet · processed food · ingredient · fresh'],
    ['qb-u5-05', 5, 'Writing', 'Food & Nutrition', 'Should / Future Predictions',
      'Should people drink tap water instead of bottled water to protect the environment?',
      'Mọi người có nên uống nước máy thay vì nước đóng chai để bảo vệ môi trường không?',
      'tap water · bottled water · industry · scientific'],
    ['qb-u5-06', 5, 'Review', 'Food & Nutrition', 'Do you like / prefer...?',
      'Which of the five senses (sight, smell, taste, touch, sound) affects your enjoyment of food most?',
      'Trong năm giác quan (thị, khứu, vị, xúc, thính giác), giác quan nào ảnh hưởng đến cảm nhận món ăn của bạn nhất?',
      'senses · taste · fresh · prepare'],

    // --- UNIT 6: FUTURE & CITIES ---
    ['qb-u6-01', 6, 'Speaking', 'Future & Cities', 'Should / Future Predictions',
      'What do you think daily life, homes, and transportation will be like in 2050?',
      'Bạn nghĩ cuộc sống hằng ngày, nhà ở và giao thông vào năm 2050 sẽ như thế nào?',
      'will / be going to · intelligent · system · traffic'],
    ['qb-u6-02', 6, 'Speaking', 'Future & Cities', 'Compare / Adv & Disadv',
      'What are the pros and cons of working alongside robots (cobots) in the future?',
      'Ưu điểm và nhược điểm của việc làm việc cùng robot cộng tác (cobots) trong tương lai là gì?',
      'colleague · adapt · take away · allow'],
    ['qb-u6-03', 6, 'Speaking', 'Future & Cities', 'What do you think about...?',
      'What do you think about modern architecture and micro-apartments in crowded cities?',
      'Bạn nghĩ gì về kiến trúc hiện đại và căn hộ siêu nhỏ ở các thành phố đông đúc?',
      'architect · crowded · private · option'],
    ['qb-u6-04', 6, 'Writing', 'Future & Cities', 'Why / How does...?',
      'How can urban planners solve housing shortages and traffic congestion in megacities?',
      'Các nhà quy hoạch đô thị có thể giải quyết tình trạng thiếu nhà ở và tắc đường ở siêu đô thị bằng cách nào?',
      'demand · suggest · necessary · figure out'],
    ['qb-u6-05', 6, 'Review', 'Future & Cities', 'Do you like / prefer...?',
      'Would you prefer to live in a smart high-tech apartment or a quiet house in the countryside?',
      'Bạn thích sống trong căn hộ thông minh công nghệ cao hay một ngôi nhà yên tĩnh ở vùng quê hơn?',
      'intelligent · noise · crowded · private'],

    // --- UNIT 7: HEALTH & HUMAN BODY ---
    ['qb-u7-01', 7, 'Speaking', 'Health & Human Body', 'Do you like / prefer...?',
      'Do you like doing physical exercise regularly? What kind of exercise do you enjoy most?',
      'Bạn có thích tập thể dục thường xuyên không? Bạn thích loại hình vận động nào nhất?',
      'physical exercise · active · muscle · benefit'],
    ['qb-u7-02', 7, 'Speaking', 'Health & Human Body', 'Why / How does...?',
      'How does regular exercise benefit both our physical body and our brain memory?',
      'Việc tập thể dục đều đặn mang lại lợi ích như thế nào cho cả cơ thể lẫn trí nhớ não bộ?',
      'benefit · cell · memory · stressed'],
    ['qb-u7-03', 7, 'Writing', 'Health & Human Body', 'Should / Future Predictions',
      'What practical steps should busy students and workers take to maintain a healthy lifestyle?',
      'Sinh viên và người đi làm bận rộn nên thực hiện những bước thực tế nào để duy trì lối sống lành mạnh?',
      'should / ought to · lifestyle · protect · positive'],
    ['qb-u7-04', 7, 'Speaking', 'Health & Human Body', 'What do you think about...?',
      'Do you think all bacteria are harmful? Why are some bacteria actually beneficial?',
      'Bạn có nghĩ tất cả vi khuẩn đều có hại không? Tại sao một số vi khuẩn lại thực sự có lợi?',
      'bacteria · disease · cause · positive'],
    ['qb-u7-05', 7, 'Review', 'Health & Human Body', 'Should / Future Predictions',
      'How do you think the human body and medical care will change over the next 100 years?',
      'Bạn nghĩ cơ thể con người và y học sẽ thay đổi ra sao trong 100 năm tới?',
      'will / might · cell · disease · lifestyle'],

    // --- UNIT 8: MUSIC & ART ---
    ['qb-u8-01', 8, 'Speaking', 'Music & Art', 'Do you like / prefer...?',
      'Do you like listening to traditional music or modern international pop music? Why?',
      'Bạn thích nghe nhạc truyền thống hay nhạc pop quốc tế hiện đại hơn? Vì sao?',
      'traditional · international · lively · escape'],
    ['qb-u8-02', 8, 'Speaking', 'Music & Art', 'Describe / Tell about...',
      'Describe an inspiring musician, song, or piece of public art that left a strong impression on you.',
      'Hãy miêu tả một nhạc sĩ truyền cảm hứng, một bài hát hoặc tác phẩm nghệ thuật công cộng để lại ấn tượng mạnh với bạn.',
      'perform · audience · instrument · opportunity'],
    ['qb-u8-03', 8, 'Speaking', 'Music & Art', 'What do you think about...?',
      'What do you think about temporary art (like ice sculptures or street murals)? Is it worth funding?',
      'Bạn nghĩ gì về nghệ thuật tạm thời (như điêu khắc băng hay tranh tường đường phố)? Nó có đáng được tài trợ không?',
      'temporary · decorate · appearance · encourage'],
    ['qb-u8-04', 8, 'Writing', 'Music & Art', 'Compare / Adv & Disadv',
      'Should governments spend public money on music and art programs, or focus only on basic needs?',
      'Chính phủ nên chi ngân sách công cho các chương trình âm nhạc và nghệ thuật, hay chỉ tập trung vào nhu cầu thiết yếu?',
      'generation · conversation · situation · encourage'],
    ['qb-u8-05', 8, 'Review', 'Music & Art', 'Why / How does...?',
      'How can music and art help bring different generations and communities together?',
      'Âm nhạc và nghệ thuật có thể giúp gắn kết các thế hệ và cộng đồng khác nhau như thế nào?',
      'generation · documentary · disability · message'],

    // --- UNIT 9: ANIMALS & NATURE ---
    ['qb-u9-01', 9, 'Speaking', 'Animals & Nature', 'Do you like / prefer...?',
      'Do you like keeping pets? Why are animals such important companions for many people?',
      'Bạn có thích nuôi thú cưng không? Tại sao động vật lại là người bạn đồng hành quan trọng của nhiều người?',
      'companion · relationship · appreciate · reward'],
    ['qb-u9-02', 9, 'Speaking', 'Animals & Nature', 'What do you think about...?',
      'Do you believe animals like monkeys and dogs have real feelings and a sense of fairness?',
      'Bạn có tin các loài vật như khỉ và chó có cảm xúc thật và ý thức về sự công bằng không?',
      'fair · cooperate · response · exchange'],
    ['qb-u9-03', 9, 'Writing', 'Animals & Nature', 'Compare / Adv & Disadv',
      'Compare two animals you find fascinating in terms of their intelligence, behavior, and habitat.',
      'Hãy so sánh hai loài động vật bạn thấy thú vị về trí thông minh, hành vi và môi trường sống.',
      'Comparative / Superlative · powerful · species'],
    ['qb-u9-04', 9, 'Speaking', 'Animals & Nature', 'Why / How does...?',
      'How can coastal towns and cities reduce conflict between local residents and wild animals?',
      'Các thị trấn ven biển và thành phố có thể giảm xung đột giữa cư dân và động vật hoang dã bằng cách nào?',
      'wildlife · conflict · work out · take part'],
    ['qb-u9-05', 9, 'Review', 'Animals & Nature', 'Should / Future Predictions',
      'What should tourists do to protect endangered species when visiting natural reserves?',
      'Khách du lịch nên làm gì để bảo vệ các loài có nguy cơ tuyệt chủng khi tham quan khu bảo tồn thiên nhiên?',
      'approach · species · willing · appreciate'],

    // --- UNIT 10: COMMUNICATION & IMAGES ---
    ['qb-u10-01', 10, 'Speaking', 'Communication & Images', 'Do you like / prefer...?',
      'Do you like taking photographs when you travel, or do you prefer enjoying the moment without a camera?',
      'Bạn thích chụp ảnh khi đi du lịch hay thích tận hưởng khoảnh khắc mà không cầm máy ảnh hơn?',
      'capture · scene · remind · visual'],
    ['qb-u10-02', 10, 'Speaking', 'Communication & Images', 'Describe / Tell about...',
      'Describe a famous or personal photograph that made you feel a strong emotion.',
      'Hãy miêu tả một bức ảnh nổi tiếng hoặc ảnh cá nhân từng khiến bạn xúc động mạnh.',
      'emotion · well-known · attention · incredible'],
    ['qb-u10-03', 10, 'Speaking', 'Communication & Images', 'Why / How does...?',
      'Why are hand gestures and facial expressions so important in face-to-face communication?',
      'Tại sao cử chỉ tay và biểu cảm khuôn mặt lại quan trọng đến vậy trong giao tiếp trực tiếp?',
      'gesture · pay attention · point out · according to'],
    ['qb-u10-04', 10, 'Writing', 'Communication & Images', 'Compare / Adv & Disadv',
      'Has smartphone messaging improved human communication or made it less personal?',
      'Tin nhắn qua điện thoại thông minh đã cải thiện giao tiếp của con người hay làm nó kém gần gũi hơn?',
      'in addition to · quality · visual · emotion'],
    ['qb-u10-05', 10, 'Review', 'Communication & Images', 'What do you think about...?',
      'How can misunderstandings happen when people from different cultures communicate?',
      'Những hiểu nhầm có thể xảy ra như thế nào khi người từ các nền văn hóa khác nhau giao tiếp với nhau?',
      'gesture · ceremony · point out · rare']
  ];

  // State
  let fPart = 'all'; // 'all' | 'Part 1' | 'Part 2' | 'Part 3' | 'Writing'
  let fSkill = 'all';
  let fTopic = 'all';
  let fPattern = 'all';
  let fUnit = 'all';
  let fStatus = 'all'; // 'all' | 'sample' | 'answered' | 'unanswered'
  let fQuery = '';
  let studyMode = false; // Hide/Reveal answers for memorization
  let showBandGuide = true;
  let revealedIds = new Set();

  const PART_ORDER = { 'Part 1': 1, 'Part 2': 2, 'Part 3': 3, 'Writing': 4 };
  const PART_META = {
    'Part 1': { label: '🗣️ Speaking Part 1', sub: 'Cá nhân & Thói quen hằng ngày (20–40 giây)', cls: 'swm-part-1' },
    'Part 2': { label: '🎤 Speaking Part 2', sub: 'Cue Card — Nói liên tục 1.5–2 phút', cls: 'swm-part-2' },
    'Part 3': { label: '🧠 Speaking Part 3', sub: 'Thảo luận sâu, Xã hội & Giải pháp (45–60 giây)', cls: 'swm-part-3' },
    'Writing': { label: '✍️ IELTS Writing', sub: 'Task 1 / Task 2 / Paragraph', cls: 'swm-part-w' }
  };

  function classifySpeakingPart(item) {
    if (item.speakingPart) return item.speakingPart;
    if (item.skill === 'Writing') return 'Writing';
    const en = String(item.en || '').trim();
    if (/^describe\b/i.test(en)) return 'Part 2';
    if (item.pattern === 'Do you like / prefer...?' || /^(what kind of|what is the weather|do you like|do you prefer|do you enjoy|is there much advertising|would you like to be|what do you do to stay|how have your shopping|how do you communicate|which of the five senses|who or what inspires you)/i.test(en)) {
      return 'Part 1';
    }
    return 'Part 3';
  }

  function buildBandGuide(item, part) {
    const hints = String(item.vocabHint || '').split('·').map(s => s.trim()).filter(Boolean);
    const basicVoc = hints.slice(0, 2).join(', ') || 'từ vựng cơ bản theo chủ đề';
    const advVoc = hints.slice(0, 4).join(' · ') || 'collocations học thuật';

    if (part === 'Part 1') {
      return {
        b56: {
          steps: 'Trả lời thẳng (Yes/No hoặc lựa chọn) → Nêu 1 lý do đơn giản (because...) → Thêm 1 ví dụ thói quen thực tế (2–3 câu, 20–30 giây).',
          frame: `"Well, I really like/prefer [ý chính] because [lý do đơn giản]. For example, I usually [thói quen thực tế]. That’s why [chốt ngắn]."`,
          focus: `Dùng câu ngắn rõ ràng, chia đúng thì Hiện tại đơn. Gợi ý: ${basicVoc}.`
        },
        b67: {
          steps: 'Paraphrase lại câu hỏi + Mở đầu linh hoạt (Generally speaking / It depends...) → Giải thích sâu bằng từ nối tự nhiên → Thêm 1 ý tương phản/ngoại lệ nhẹ (Having said that / However...).',
          frame: `"Generally speaking, I’m quite drawn to [paraphrase] since [lý do cụ thể]. Having said that, [ngoại lệ/mặt khác], so I tend to [thói quen nâng cao]."`,
          focus: `Tránh lặp nguyên từ trong câu hỏi; chèn cụm Collocations: ${advVoc}.`
        }
      };
    }
    if (part === 'Part 2') {
      return {
        b56: {
          steps: 'Đi đủ 4 ý Cue Card: (1) Giới thiệu đối tượng → (2) Bối cảnh (When/Where/Who) → (3) 2 chi tiết mô tả rõ → (4) Cảm xúc & lý do đáng nhớ (1.5 phút).',
          frame: `"I would like to talk about [đối tượng]. I first [bối cảnh quá khứ]. It is special because [chi tiết 1 & 2]. It means a lot to me because [cảm xúc]."`,
          focus: `Giữ mạch kể rõ ràng, chia đúng thì Quá khứ đơn khi kể kỷ niệm. Gợi ý: ${basicVoc}.`
        },
        b67: {
          steps: 'Mở bài tự nhiên (If I had to pick one...) → Dùng biển báo chuyển ý (What stood out to me most was... / Looking back...) → Kết hợp linh hoạt Quá khứ + Hiện tại → Kết bằng bài học/tác động lâu dài (2 phút trọn vẹn).',
          frame: `"If I had to choose one..., it would definitely be [đối tượng]. What stood out to me most was [điểm nhấn cảm xúc]. Looking back, this experience/person taught me that [bài học]."`,
          focus: `Ngắt nghỉ tự nhiên, nâng cấp tính từ mô tả & cụm từ ăn điểm: ${advVoc}.`
        }
      };
    }
    if (part === 'Part 3') {
      return {
        b56: {
          steps: 'Đưa quan điểm rõ (I think that...) → Nêu 2 lý do rõ ràng (First... Second...) → Minh họa bằng 1 ví dụ thực tế tại Việt Nam (3–4 câu, ~40 giây).',
          frame: `"I think [quan điểm rõ]. First, [lý do 1]. Second, [lý do 2]. For example, in my country, [ví dụ cụ thể]."`,
          focus: `Trả lời đúng trọng tâm xã hội thay vì chỉ kể về bản thân. Gợi ý: ${basicVoc}.`
        },
        b67: {
          steps: 'Nhìn nhận 2 chiều (While A..., B...) → Phân tích Nguyên nhân–Hệ quả (There is a direct link between... / This leads to...) → Đề xuất giải pháp/dự đoán tương lai cân bằng (~50–60 giây).',
          frame: `"From a broader perspective, while [mặt 1], [mặt 2] plays a crucial role. There is a direct link between [A] and [B]; therefore, [giải pháp/xu hướng tương lai]."`,
          focus: `Dùng cấu trúc nhượng bộ (While/Although), Hedging (tend to / likely to) & Collocations: ${advVoc}.`
        }
      };
    }
    return null;
  }

  const escH = s => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function loadAnswers() {
    try { return JSON.parse(localStorage.getItem(ANS_KEY) || '{}') || {}; }
    catch (_) { return {}; }
  }
  function saveAnswers(map) {
    try { localStorage.setItem(ANS_KEY, JSON.stringify(map)); } catch (_) {}
  }
  function loadCustom() {
    try { const a = JSON.parse(localStorage.getItem(CUSTOM_KEY) || '[]'); return Array.isArray(a) ? a : []; }
    catch (_) { return []; }
  }
  function saveCustom(arr) {
    try { localStorage.setItem(CUSTOM_KEY, JSON.stringify(arr)); } catch (_) {}
  }

  function getAllQuestions() {
    const pack = window.SWM_CHATGPT_PACK || {};
    const enrich = pack.enrichExisting || {};
    const base = SEED_QUESTIONS.map(([id, unit, skill, topic, pattern, en, vi, vocabHint]) => {
      const ex = enrich[id] || {};
      const obj = { id, unit, skill, topic, pattern, en, vi, vocabHint, sampleAnswer: ex.sampleAnswer || '', vocabNotes: ex.vocabNotes || '' };
      obj.speakingPart = classifySpeakingPart(obj);
      return obj;
    });
    const extra = (Array.isArray(pack.newQuestions) ? pack.newQuestions : []).map(x => ({ ...x, speakingPart: classifySpeakingPart(x) }));
    const custom = loadCustom().map(x => ({ ...x, speakingPart: classifySpeakingPart(x) }));
    return [...custom, ...extra, ...base];
  }

  function openAddQuestionModal(onSaved) {
    let dlg = document.getElementById('swmQbAddDlg');
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'swmQbAddDlg';
      dlg.className = 'swm-rd-dlg';
      dlg.addEventListener('close', () => { dlg.innerHTML = ''; });
      document.body.appendChild(dlg);
    }
    const topics = [...new Set(SEED_QUESTIONS.map(q => q[3]))];
    dlg.innerHTML = `
      <div class="d-head"><h3>＋ Thêm câu hỏi vào Question Bank</h3><button type="button" class="icon" id="qbX">✕</button></div>
      <div class="grid2">
        <div class="field"><label>Kỹ năng</label>
          <select id="qbSk"><option>Speaking</option><option>Writing</option><option>Reading</option><option>Listening</option><option>Review</option></select>
        </div>
        <div class="field"><label>Dạng câu hỏi</label>
          <select id="qbPat">${PATTERNS.map(p => `<option value="${escH(p)}">${escH(p)}</option>`).join('')}</select>
        </div>
        <div class="field"><label>Chủ đề</label>
          <input id="qbTop" list="qbTopList" placeholder="VD: Food & Nutrition" value="${escH(topics[0])}">
          <datalist id="qbTopList">${topics.map(t => `<option value="${escH(t)}">`).join('')}</datalist>
        </div>
        <div class="field"><label>Unit (1–10 hoặc 0 nếu ngoài sách)</label><input id="qbUnit" type="number" min="0" max="20" value="0"></div>
        <div class="field full"><label>Câu hỏi Tiếng Anh *</label><textarea id="qbEn" rows="2" placeholder="VD: Do you like cooking at home? Why or why not?"></textarea></div>
        <div class="field full"><label>Dịch Tiếng Việt *</label><textarea id="qbVi" rows="2" placeholder="VD: Bạn có thích nấu ăn ở nhà không? Vì sao?"></textarea></div>
        <div class="field full"><label>Từ vựng gợi ý (tùy chọn)</label><input id="qbHint" placeholder="VD: fresh ingredients · save money · healthy lifestyle"></div>
      </div>
      <div class="row" style="justify-content:flex-end;margin-top:12px;gap:8px">
        <button type="button" class="secondary" id="qbCancel">Hủy</button>
        <button type="button" id="qbSave">💾 Lưu vào Question Bank</button>
      </div>
    `;
    dlg.querySelector('#qbX').onclick = dlg.querySelector('#qbCancel').onclick = () => dlg.close();
    dlg.querySelector('#qbSave').onclick = () => {
      const en = dlg.querySelector('#qbEn').value.trim();
      const vi = dlg.querySelector('#qbVi').value.trim();
      if (!en) return alert('Vui lòng nhập câu hỏi tiếng Anh.');
      const list = loadCustom();
      list.unshift({
        id: 'qb-user-' + Date.now().toString(36),
        unit: Number(dlg.querySelector('#qbUnit').value) || 0,
        skill: dlg.querySelector('#qbSk').value,
        topic: dlg.querySelector('#qbTop').value.trim() || 'IELTS General',
        pattern: dlg.querySelector('#qbPat').value,
        en,
        vi: vi || '(Chưa dịch tiếng Việt)',
        vocabHint: dlg.querySelector('#qbHint').value.trim()
      });
      saveCustom(list);
      dlg.close();
      SWM.toast('Đã thêm câu hỏi mới vào Question Bank ♡', 'ok');
      if (onSaved) onSaved();
    };
    if (!dlg.open) dlg.showModal();
  }

  function renderQuestionBank(container) {
    if (!container) return;
    const all = getAllQuestions();
    const answers = loadAnswers();
    const topics = [...new Set(all.map(q => q.topic))];
    const q = fQuery.trim().toLowerCase();

    const filtered = all.filter(item => {
      if (fPart !== 'all' && item.speakingPart !== fPart) return false;
      if (fSkill !== 'all' && item.skill !== fSkill) return false;
      if (fTopic !== 'all' && item.topic !== fTopic) return false;
      if (fPattern !== 'all' && item.pattern !== fPattern) return false;
      if (fUnit !== 'all' && String(item.unit) !== String(fUnit)) return false;
      const hasAns = !!(answers[item.id] && answers[item.id].trim());
      const hasSample = !!(item.sampleAnswer && item.sampleAnswer.trim());
      if (fStatus === 'answered' && !hasAns) return false;
      if (fStatus === 'unanswered' && hasAns) return false;
      if (fStatus === 'sample' && !hasSample) return false;
      if (q && !`${item.en} ${item.vi} ${item.topic} ${item.pattern} ${item.speakingPart} ${item.vocabHint} ${item.sampleAnswer || ''} ${item.vocabNotes || ''} ${answers[item.id] || ''}`.toLowerCase().includes(q)) return false;
      return true;
    }).sort((a, b) => {
      const po = (PART_ORDER[a.speakingPart] || 9) - (PART_ORDER[b.speakingPart] || 9);
      if (po !== 0) return po;
      const tc = String(a.topic || '').localeCompare(String(b.topic || ''));
      if (tc !== 0) return tc;
      return (a.unit || 0) - (b.unit || 0);
    });

    const answeredCnt = all.filter(x => answers[x.id] && answers[x.id].trim()).length;
    const sampleCnt = all.filter(x => x.sampleAnswer && x.sampleAnswer.trim()).length;
    const cntPart = p => all.filter(x => x.speakingPart === p).length;

    // Group filtered items by Speaking Part -> Topic
    const groupedSections = [];
    const groupMap = new Map();
    filtered.forEach(item => {
      const key = `${item.speakingPart}__${item.topic}`;
      if (!groupMap.has(key)) {
        const g = { part: item.speakingPart, topic: item.topic, items: [] };
        groupMap.set(key, g);
        groupedSections.push(g);
      }
      groupMap.get(key).items.push(item);
    });

    container.innerHTML = `
      <div class="panel" style="margin-bottom:12px">
        <div class="row" style="justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
          <div>
            <h3 style="margin:0">❓ Question Bank — Phân Loại Speaking Part 1·2·3 & Chủ Đề (${filtered.length}/${all.length})</h3>
            <p class="small" style="margin:3px 0 0">Tự động sắp xếp theo <b>IELTS Speaking Part 1 → Part 2 → Part 3 → Writing</b> và nhóm theo <b>Chủ đề</b>, kèm hướng dẫn trả lời <b>Band 5.0–6.0 vs 6.0–7.0</b> & bài mẫu ChatGPT.</p>
          </div>
          <div class="row" style="gap:6px;flex-wrap:wrap">
            <button type="button" class="${showBandGuide ? '' : 'soft'}" id="qbBandToggle">🎯 ${showBandGuide ? 'Đang hiện HD Band 5.0–7.0' : 'Hiện HD Band 5.0–7.0'}</button>
            <button type="button" class="${studyMode ? '' : 'soft'}" id="qbStudyToggle">🃏 ${studyMode ? 'Đang bật Học thuộc' : 'Học thuộc Q&A'}</button>
            <button type="button" id="qbAddBtn">＋ Thêm câu hỏi</button>
          </div>
        </div>

        <div class="chips" style="margin:0 0 10px">
          <button type="button" class="swm-mini-btn ${fPart === 'all' ? 'active' : ''}" data-qbpart="all">📚 Tất cả (${all.length})</button>
          <button type="button" class="swm-mini-btn ${fPart === 'Part 1' ? 'active' : ''}" data-qbpart="Part 1">🗣️ Speaking Part 1 (${cntPart('Part 1')})</button>
          <button type="button" class="swm-mini-btn ${fPart === 'Part 2' ? 'active' : ''}" data-qbpart="Part 2">🎤 Speaking Part 2 (${cntPart('Part 2')})</button>
          <button type="button" class="swm-mini-btn ${fPart === 'Part 3' ? 'active' : ''}" data-qbpart="Part 3">🧠 Speaking Part 3 (${cntPart('Part 3')})</button>
          <button type="button" class="swm-mini-btn ${fPart === 'Writing' ? 'active' : ''}" data-qbpart="Writing">✍️ Writing (${cntPart('Writing')})</button>
        </div>

        <div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:8px">
          <input id="qbSearchIn" value="${escH(fQuery)}" placeholder="🔍 Tìm câu hỏi (English / Tiếng Việt / chủ đề...)" style="flex:1;min-width:210px">
          <select id="qbSkillSel" class="swm-mini-sel">
            <option value="all" ${fSkill === 'all' ? 'selected' : ''}>Mọi kỹ năng</option>
            <option value="Speaking" ${fSkill === 'Speaking' ? 'selected' : ''}>🗣️ Speaking</option>
            <option value="Writing" ${fSkill === 'Writing' ? 'selected' : ''}>✍️ Writing</option>
            <option value="Review" ${fSkill === 'Review' ? 'selected' : ''}>🔁 Unit Review</option>
            <option value="Reading" ${fSkill === 'Reading' ? 'selected' : ''}>📖 Reading</option>
            <option value="Listening" ${fSkill === 'Listening' ? 'selected' : ''}>🎧 Listening</option>
          </select>
          <select id="qbTopicSel" class="swm-mini-sel">
            <option value="all" ${fTopic === 'all' ? 'selected' : ''}>Tất cả chủ đề (${topics.length})</option>
            ${topics.map(t => `<option value="${escH(t)}" ${fTopic === t ? 'selected' : ''}>${escH(t)}</option>`).join('')}
          </select>
          <select id="qbUnitSel" class="swm-mini-sel">
            <option value="all" ${fUnit === 'all' ? 'selected' : ''}>Tất cả Units</option>
            ${[1,2,3,4,5,6,7,8,9,10].map(u => `<option value="${u}" ${String(fUnit) === String(u) ? 'selected' : ''}>Unit ${u}</option>`).join('')}
          </select>
          <select id="qbStatSel" class="swm-mini-sel">
            <option value="all" ${fStatus === 'all' ? 'selected' : ''}>Tất cả trạng thái</option>
            <option value="sample" ${fStatus === 'sample' ? 'selected' : ''}>✨ Có bài mẫu ChatGPT (${sampleCnt})</option>
            <option value="answered" ${fStatus === 'answered' ? 'selected' : ''}>✅ Đã soạn đáp án riêng (${answeredCnt})</option>
            <option value="unanswered" ${fStatus === 'unanswered' ? 'selected' : ''}>📝 Chưa soạn đáp án</option>
          </select>
        </div>

        <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center">
          <span class="small" style="font-weight:700">🧩 Dạng câu hỏi:</span>
          <button type="button" class="chip ${fPattern === 'all' ? 'active' : ''}" data-qbpat="all" style="cursor:pointer">Tất cả</button>
          ${PATTERNS.map(p => `<button type="button" class="chip ${fPattern === p ? 'active' : ''}" data-qbpat="${escH(p)}" style="cursor:pointer">${escH(p)}</button>`).join('')}
        </div>
      </div>

      ${groupedSections.length ? `
        <div class="swm-qb-list">
          ${groupedSections.map(sec => {
            const pMeta = PART_META[sec.part] || PART_META['Part 3'];
            return `
              <div class="swm-qb-group-hd">
                <span class="pill ${pMeta.cls}">${pMeta.label}</span>
                <strong>🏷️ ${escH(sec.topic)}</strong>
                <span class="small">(${sec.items.length} câu · ${pMeta.sub})</span>
              </div>
              ${sec.items.map((item, idx) => {
                const ans = answers[item.id] || '';
                const isHidden = studyMode && !revealedIds.has(item.id);
                const guide = showBandGuide ? buildBandGuide(item, item.speakingPart) : null;
                return `
                  <article class="swm-qb-card">
                    <div class="row" style="justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px">
                      <div class="row" style="gap:5px;flex-wrap:wrap;align-items:center">
                        <span class="pill ${pMeta.cls}" style="font-size:11.5px">${pMeta.label}</span>
                        ${item.unit ? `<span class="chip">Unit ${item.unit}</span>` : ''}
                        <span class="chip">${escH(item.topic)}</span>
                        <span class="chip" style="background:#EFF6FF;color:#1D4ED8;border-color:#BFDBFE">${escH(item.pattern)}</span>
                      </div>
                      <div class="row" style="gap:4px">
                        <button type="button" class="swm-mini-btn" data-qbspeak="${escH(item.id)}" title="Nghe câu hỏi">🔊 Nghe</button>
                        <button type="button" class="swm-mini-btn" data-qbstop="1" title="Dừng đọc">⏹ Dừng</button>
                      </div>
                    </div>

                    <div style="font-size:15px;font-weight:700;color:var(--ink);line-height:1.5">${idx + 1}. ${escH(item.en)}</div>
                    <div class="small" style="margin:4px 0 6px;color:#52434A;font-size:13.2px">🇻🇳 ${escH(item.vi)}</div>
                    ${item.vocabHint ? `<div class="small" style="margin-bottom:8px;color:#6D28D9">✨ <b>Từ vựng gợi ý:</b> ${escH(item.vocabHint)}</div>` : ''}

                    ${guide ? `
                      <div class="swm-band-grid">
                        <div class="swm-band-box is-b56">
                          <div class="swm-band-hd">🟢 Hướng dẫn Band 5.0 – 6.0 (Dễ nói, chắc điểm)</div>
                          <div class="swm-band-txt"><b>Cách triển khai:</b> ${escH(guide.b56.steps)}</div>
                          <div class="swm-band-frame">💬 ${escH(guide.b56.frame)}</div>
                          <div class="small" style="margin-top:3px">📌 ${escH(guide.b56.focus)}</div>
                        </div>
                        <div class="swm-band-box is-b67">
                          <div class="swm-band-hd">🟣 Hướng dẫn Band 6.0 – 7.0 (Nâng band & Paraphrase)</div>
                          <div class="swm-band-txt"><b>Cách nâng cấp:</b> ${escH(guide.b67.steps)}</div>
                          <div class="swm-band-frame">✨ ${escH(guide.b67.frame)}</div>
                          <div class="small" style="margin-top:3px">🚀 ${escH(guide.b67.focus)}</div>
                        </div>
                      </div>
                    ` : ''}

                    ${studyMode ? `
                      <div style="margin-top:6px">
                        ${isHidden ? `
                          <button type="button" class="soft" data-qbrev="${escH(item.id)}" style="font-size:12.5px">👁️ Hiện đáp án & bài mẫu để đối chiếu (${ans.trim() ? 'đã soạn' : (item.sampleAnswer ? 'có bài mẫu' : 'chưa soạn')})</button>
                        ` : `
                          ${item.sampleAnswer ? `
                            <div class="swm-qb-sample-box" style="margin-bottom:8px">
                              <div class="row" style="justify-content:space-between;align-items:center;margin-bottom:4px;gap:6px;flex-wrap:wrap">
                                <span class="small" style="font-weight:800;color:#A52A42">✨ Bài mẫu tham khảo (ChatGPT):</span>
                                <div class="row" style="gap:5px">
                                  <button type="button" class="swm-mini-btn" data-qbspeaksmp="${escH(item.id)}">🔊 Nghe mẫu</button>
                                  <button type="button" class="swm-mini-btn" data-qbstop="1">⏹ Dừng</button>
                                  <button type="button" class="swm-mini-btn" data-qbrev="${escH(item.id)}">🙈 Ẩn lại</button>
                                </div>
                              </div>
                              <div style="white-space:pre-wrap;font-size:13.6px;line-height:1.65">${escH(item.sampleAnswer)}</div>
                              ${item.vocabNotes ? `<div class="swm-qb-vnote">📌 <b>Note từ vựng cho mẫu này:</b> ${escH(item.vocabNotes)}</div>` : ''}
                            </div>
                          ` : ''}
                          <div class="swm-qb-ans-box">
                            <div class="row" style="justify-content:space-between;align-items:center;margin-bottom:4px">
                              <span class="small" style="font-weight:700;color:#15803D">📝 Đáp án của bạn (học thuộc):</span>
                              <div class="row" style="gap:5px">
                                ${ans.trim() ? `<button type="button" class="swm-mini-btn" data-qbspeakans="${escH(item.id)}">🔊 Nghe đáp án</button>` : ''}
                                ${!item.sampleAnswer ? `<button type="button" class="swm-mini-btn" data-qbrev="${escH(item.id)}">🙈 Ẩn lại</button>` : ''}
                              </div>
                            </div>
                            <div style="white-space:pre-wrap;font-size:13.8px;line-height:1.6">${ans.trim() ? escH(ans) : '<i class="small">Bạn chưa soạn đáp án riêng cho câu này.</i>'}</div>
                          </div>
                        `}
                      </div>
                    ` : `
                      ${item.sampleAnswer ? `
                        <div class="swm-qb-sample-box" style="margin:8px 0">
                          <div class="row" style="justify-content:space-between;align-items:center;margin-bottom:5px;gap:6px;flex-wrap:wrap">
                            <span class="small" style="font-weight:800;color:#A52A42">✨ Bài mẫu tham khảo (ChatGPT):</span>
                            <div class="row" style="gap:5px;flex-wrap:wrap">
                              <button type="button" class="swm-mini-btn" data-qbspeaksmp="${escH(item.id)}">🔊 Nghe mẫu</button>
                              <button type="button" class="swm-mini-btn" data-qbstop="1">⏹ Dừng</button>
                              <button type="button" class="swm-mini-btn" data-qbcopy="${escH(item.id)}" title="Chép mẫu này xuống ô đáp án để tự chỉnh sửa">📋 Chép xuống đáp án</button>
                            </div>
                          </div>
                          <div style="white-space:pre-wrap;font-size:13.6px;line-height:1.65">${escH(item.sampleAnswer)}</div>
                          ${item.vocabNotes ? `<div class="swm-qb-vnote">📌 <b>Note từ vựng cho mẫu này:</b> ${escH(item.vocabNotes)}</div>` : ''}
                        </div>
                      ` : ''}
                      <div class="field" style="margin:6px 0 0">
                        <div class="row" style="justify-content:space-between;align-items:center;margin-bottom:3px">
                          <label style="font-size:12px;margin:0">📝 Đáp án / Dàn ý của tôi (tự động lưu):</label>
                          ${ans.trim() ? `<button type="button" class="swm-mini-btn" data-qbspeakans="${escH(item.id)}" style="font-size:11.5px;padding:2px 8px">🔊 Nghe đáp án</button>` : ''}
                        </div>
                        <textarea class="swm-qb-ta" data-qbans="${escH(item.id)}" rows="2" placeholder="Nhập câu trả lời mẫu hoặc dàn ý của bạn tại đây để sau học thuộc lòng...">${escH(ans)}</textarea>
                      </div>
                    `}
                  </article>
                `;
              }).join('')}
            `;
          }).join('')}
        </div>
      ` : '<div class="empty">Không có câu hỏi nào khớp bộ lọc.</div>'}
    `;

    // Wire Filters
    const searchEl = container.querySelector('#qbSearchIn');
    if (searchEl) {
      searchEl.oninput = () => {
        fQuery = searchEl.value;
        renderQuestionBank(container);
        const ref = container.querySelector('#qbSearchIn');
        if (ref) { ref.focus(); ref.setSelectionRange(ref.value.length, ref.value.length); }
      };
    }
    container.querySelector('#qbSkillSel').onchange = e => { fSkill = e.target.value; renderQuestionBank(container); };
    container.querySelector('#qbTopicSel').onchange = e => { fTopic = e.target.value; renderQuestionBank(container); };
    container.querySelector('#qbUnitSel').onchange = e => { fUnit = e.target.value; renderQuestionBank(container); };
    container.querySelector('#qbStatSel').onchange = e => { fStatus = e.target.value; renderQuestionBank(container); };
    container.querySelectorAll('[data-qbpart]').forEach(b => {
      b.onclick = () => { fPart = b.dataset.qbpart; renderQuestionBank(container); };
    });
    container.querySelector('#qbBandToggle').onclick = () => {
      showBandGuide = !showBandGuide;
      renderQuestionBank(container);
    };
    container.querySelectorAll('[data-qbpat]').forEach(b => {
      b.onclick = () => { fPattern = b.dataset.qbpat; renderQuestionBank(container); };
    });
    container.querySelector('#qbStudyToggle').onclick = () => {
      studyMode = !studyMode;
      revealedIds.clear();
      renderQuestionBank(container);
    };
    container.querySelector('#qbAddBtn').onclick = () => openAddQuestionModal(() => renderQuestionBank(container));

    // Wire Auto-Save Answer Textareas
    container.querySelectorAll('[data-qbans]').forEach(ta => {
      let tmr = null;
      ta.oninput = () => {
        clearTimeout(tmr);
        tmr = setTimeout(() => {
          const map = loadAnswers();
          map[ta.dataset.qbans] = ta.value;
          saveAnswers(map);
        }, 250);
      };
    });

    // Wire Reveal/Hide in Study Mode
    container.querySelectorAll('[data-qbrev]').forEach(b => {
      b.onclick = () => {
        const id = b.dataset.qbrev;
        if (revealedIds.has(id)) revealedIds.delete(id); else revealedIds.add(id);
        renderQuestionBank(container);
      };
    });

    // Wire TTS Listen + Stop
    const byId = new Map(all.map(x => [x.id, x]));
    container.querySelectorAll('[data-qbspeak]').forEach(b => {
      b.onclick = () => {
        const it = byId.get(b.dataset.qbspeak);
        if (it && window.SWM_TTS) SWM_TTS.speak(it.en, { kind: 'sentence' });
      };
    });
    container.querySelectorAll('[data-qbspeakans]').forEach(b => {
      b.onclick = () => {
        const txt = loadAnswers()[b.dataset.qbspeakans] || '';
        if (txt.trim() && window.SWM_TTS) SWM_TTS.speak(txt, { kind: 'sentence' });
      };
    });
    container.querySelectorAll('[data-qbspeaksmp]').forEach(b => {
      b.onclick = () => {
        const it = byId.get(b.dataset.qbspeaksmp);
        if (it && it.sampleAnswer && window.SWM_TTS) SWM_TTS.speak(it.sampleAnswer.replace(/【[^】]+】/g, ''), { kind: 'sentence' });
      };
    });
    container.querySelectorAll('[data-qbcopy]').forEach(b => {
      b.onclick = () => {
        const it = byId.get(b.dataset.qbcopy);
        if (!it || !it.sampleAnswer) return;
        const map = loadAnswers();
        map[it.id] = it.sampleAnswer;
        saveAnswers(map);
        SWM.toast('Đã chép bài mẫu xuống ô đáp án của bạn ♡', 'ok');
        renderQuestionBank(container);
      };
    });
    container.querySelectorAll('[data-qbstop]').forEach(b => {
      b.onclick = () => { if (window.SWM_TTS) SWM_TTS.stop(); };
    });
  }

  window.SWM_QUESTION_BANK = {
    renderQuestionBank,
    get count() { return getAllQuestions().length; },
    getAllQuestions
  };
})();
