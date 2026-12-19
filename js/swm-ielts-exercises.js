/* ===== StudywithMinYeol sm-v42: Interactive IELTS Exercise Bank (Pathways 3e Level 1) =====
 * Features:
 *  - 6 Complete Exercises (3 Reading + 3 Listening) organized by IELTS Question Types & Topics
 *  - Real Pathways MP3 audio + verbatim scripts + 1-click Send to Dictation Center
 *  - Live Timer (Start / Pause / Reset) with automatic duration tracking
 *  - Authenticated 4-Color Text Highlighting + Personal Highlight Review panel (swmExHighlightsV1)
 *  - Instant Grading + Detailed Vietnamese Explanations (why right / why wrong) + Evidence + Structures/Collocations/Tips
 *  - Automatic Score, Band & Missed Question-Type Sync into IELTS Tracker (SWM.getIeltsTests / saveIeltsTests)
 *  - Filterable IELTS Tips Table shortcut tab inside the unified IELTS Workspace
 */
(() => {
  const HL_KEY = 'swmExHighlightsV1';
  const ATT_KEY = 'swmExAttemptsV1';

  const HL_COLORS = [
    { id: 'vocab',  label: '🟡 Từ vựng',       bg: '#FEF3C7', border: '#F59E0B' },
    { id: 'evid',   label: '🟢 Dẫn chứng',     bg: '#DCFCE7', border: '#22C55E' },
    { id: 'colloc', label: '🩷 Collocation',   bg: '#FCE7F3', border: '#EC4899' },
    { id: 'tip',    label: '🔵 Ngữ pháp/Mẹo',  bg: '#DBEAFE', border: '#3B82F6' }
  ];

  // Official IELTS Band conversion scaled to 40 questions
  function calcBandFromScore(correct, total, skill) {
    const eq = Math.round(((Number(correct) || 0) / Math.max(1, Number(total) || 1)) * 40);
    if (skill === 'Reading') {
      if (eq >= 39) return 9.0; if (eq >= 37) return 8.5; if (eq >= 35) return 8.0;
      if (eq >= 33) return 7.5; if (eq >= 30) return 7.0; if (eq >= 27) return 6.5;
      if (eq >= 23) return 6.0; if (eq >= 19) return 5.5; if (eq >= 15) return 5.0;
      if (eq >= 13) return 4.5; if (eq >= 10) return 4.0; return 3.5;
    }
    if (eq >= 39) return 9.0; if (eq >= 37) return 8.5; if (eq >= 35) return 8.0;
    if (eq >= 32) return 7.5; if (eq >= 30) return 7.0; if (eq >= 26) return 6.5;
    if (eq >= 23) return 6.0; if (eq >= 18) return 5.5; if (eq >= 16) return 5.0;
    if (eq >= 13) return 4.5; if (eq >= 10) return 4.0; return 3.5;
  }

  // ===== 6 AUTHENTIC PATHWAYS 3RD EDITION LEVEL 1 EXERCISES =====
  const EXERCISES = [
    {
      id: 'pw-ex-r1',
      skill: 'Reading',
      unitLabel: 'Pathways RW U1 · P1',
      title: 'A Day on Planet Earth (Cuộc sống thường nhật toàn cầu)',
      topic: 'Daily Life & Culture',
      questionTypes: ['True / False / Not Given', 'Scanning Details'],
      recommendedMin: 10,
      audioUrl: './audio/pathways/pw-rw-u1-p1.mp3',
      listeningTestId: '',
      highlightsGuide: [
        { type: 'Collocation', text: 'spend time / take part in / ordinary people', note: 'Cụm từ ăn điểm chủ đề Daily Routine & Culture' },
        { type: 'Structure', text: 'Simple Present for routines + "On a single day, thousands of..."', note: 'Thì Hiện tại đơn tả thói quen & số liệu toàn cầu' },
        { type: 'Tip', text: 'Quét nhanh các con số (24 hours, 80,000, 192) và từ tuyệt đối (all, only, never) cho dạng TFNG.', note: 'IELTS Reading Tip: Scanning & TFNG' }
      ],
      passage: `What happens in a single day on planet Earth? In 2010, film director Kevin Macdonald asked people around the world to film their daily lives on one specific date: July 24. The goal was to create a documentary showing what ordinary people do, love, and fear on an average day.\n\nThe response was extraordinary. More than 80,000 video clips arrived from 192 different countries, adding up to over 4,500 hours of footage. Some contributors filmed quiet morning routines—brushing teeth, making coffee, or walking to school—while others recorded dramatic moments such as weddings, births, or natural emergencies.\n\nMacdonald and his team spent months editing the submissions into a 95-minute film called Life in a Day. Although the contributors lived in very different environments and spoke dozens of languages, the finished documentary revealed striking similarities. Almost everywhere on Earth, people spend time caring for family, working hard to earn a living, and hoping for a safer future.\n\nThe project proved so popular that a second version was created ten years later in 2020. By comparing everyday moments across cultures, viewers realized that what unites humanity is far stronger than what divides us.`,
      questions: [
        {
          id: 'r1q1', num: 1, qType: 'True / False / Not Given', kind: 'tfng',
          prompt: 'Film director Kevin Macdonald asked people to record their daily lives over a period of one full month in 2010.',
          answer: 'FALSE',
          evidence: 'asked people around the world to film their daily lives on one specific date: July 24.',
          explainRight: 'Đáp án là FALSE vì bài đọc nêu rõ mọi người chỉ quay vào ĐÚNG MỘT NGÀY cụ thể (July 24), trái ngược trực tiếp với "one full month".',
          explainWrong: 'Bẫy quen thuộc của TFNG: đối chiếu thời gian "one full month" với "one specific date: July 24" → mâu thuẫn trực tiếp nên là FALSE, không phải Not Given.',
          tip: 'Luôn khoanh tròn mốc thời gian & phạm vi số lượng trước khi chọn TRUE hay FALSE.'
        },
        {
          id: 'r1q2', num: 2, qType: 'Scanning Details', kind: 'gap',
          prompt: 'More than 80,000 video clips were sent from _____ different countries. (ONE NUMBER)',
          answer: '192',
          accept: ['192'],
          evidence: 'More than 80,000 video clips arrived from 192 different countries',
          explainRight: 'Chính xác! Con số 192 đứng ngay trước cụm "different countries" ở đoạn 2.',
          explainWrong: 'Đọc quét (Scanning) tìm cụm "80,000 video clips" ở đoạn 2 sẽ thấy ngay con số 192.',
          tip: 'Với câu hỏi điền số (ONE NUMBER), quét mắt tìm chữ số trong bài để tiết kiệm thời gian.'
        },
        {
          id: 'r1q3', num: 3, qType: 'True / False / Not Given', kind: 'tfng',
          prompt: 'All of the people who submitted videos received payment from the film company.',
          answer: 'NOT GIVEN',
          evidence: '(Không có thông tin nào về việc trả thù lao / payment trong toàn bộ bài đọc)',
          explainRight: 'Đáp án là NOT GIVEN vì bài đọc hoàn toàn không đề cập liệu người gửi video có được trả tiền hay không.',
          explainWrong: 'Đừng tự suy diễn rằng dự án cộng đồng là miễn phí! Nếu bài không nhắc tới tiền bạc/payment → chọn NOT GIVEN.',
          tip: 'Quy tắc vàng IELTS: Không có thông tin xác nhận hay phủ nhận = NOT GIVEN.'
        },
        {
          id: 'r1q4', num: 4, qType: 'True / False / Not Given', kind: 'tfng',
          prompt: 'Despite cultural and language differences, the documentary highlighted many shared human experiences.',
          answer: 'TRUE',
          evidence: 'Although the contributors lived in very different environments and spoke dozens of languages, the finished documentary revealed striking similarities.',
          explainRight: 'Đáp án là TRUE! "Despite cultural and language differences" paraphrase cho "Although... very different environments and spoke dozens of languages"; "shared human experiences" khớp với "striking similarities".',
          explainWrong: 'Chú ý cặp Paraphrase kinh điển: Although = Despite; striking similarities = shared human experiences.',
          tip: 'Đáp án TRUE trong IELTS Reading hầu như luôn được diễn đạt bằng từ đồng nghĩa (Paraphrase).'
        }
      ]
    },
    {
      id: 'pw-ex-r2',
      skill: 'Reading',
      unitLabel: 'Pathways RW U3 · P1',
      title: 'Supermarket Tricks (Chiến thuật tâm lý trong siêu thị)',
      topic: 'Consumer Psychology & Shopping',
      questionTypes: ['Multiple Choice', 'Cause & Effect', 'Main Ideas'],
      recommendedMin: 12,
      audioUrl: './audio/pathways/pw-rw-u3-p1.mp3',
      listeningTestId: '',
      highlightsGuide: [
        { type: 'Collocation', text: 'eye level / impulse purchase / take control of spending', note: 'Collocations chủ đề Consumerism cực đắt giá cho IELTS Writing Task 2' },
        { type: 'Structure', text: 'so that + Clause / As a result, ... / placed at the back so customers must...', note: 'Cấu trúc chỉ Mục đích & Nguyên nhân – Kết quả' },
        { type: 'Tip', text: 'Với câu hỏi "Why does the supermarket do X?", tìm ngay từ nối "because / so that / in order to / encourages".', note: 'IELTS Reading Tip: Cause & Effect' }
      ],
      passage: `Have you ever walked into a supermarket planning to buy only milk and bread, yet left with a full shopping cart? This is rarely an accident. Modern supermarkets carefully design every detail of their store layout to encourage shoppers to spend more time—and more money—inside.\n\nFirst, notice where essential items are located. Dairy products such as milk and eggs are almost always placed at the very back of the store. As a result, customers must walk past dozens of tempting aisles filled with snacks, drinks, and promotional offers just to reach basic necessities.\n\nSecond, shelf height plays a powerful psychological role. Store managers place the most expensive, well-known brands directly at adult eye level, where shoppers look first. Meanwhile, cheaper generic brands are usually hidden on the very top or bottom shelves. Similarly, brightly colored sugary cereals are placed lower down—right at a child’s eye level—so that children will ask their parents to buy them.\n\nFinally, the checkout zone is engineered for impulse purchases. While waiting in line, tired shoppers are surrounded by small, inexpensive items like candy bars, magazines, and batteries. Because shoppers have already made dozens of decisions, their willpower is low, making it much harder to take control of their spending. Knowing these strategies helps consumers stick to a shopping list and avoid unnecessary purchases.`,
      questions: [
        {
          id: 'r2q1', num: 1, qType: 'Main Ideas', kind: 'mcq',
          prompt: 'What is the main purpose of this passage?',
          options: [
            'A. To compare prices between different supermarket chains',
            'B. To explain how supermarket design influences shoppers to spend more',
            'C. To argue that supermarkets should stop selling sugary snacks',
            'D. To teach store managers how to hire better employees'
          ],
          answer: 'B',
          evidence: 'Modern supermarkets carefully design every detail of their store layout to encourage shoppers to spend more time—and more money—inside.',
          explainRight: 'Đáp án B chính xác! Câu chủ đề đoạn 1 nêu rõ mục đích: phân tích cách siêu thị thiết kế không gian (layout, shelf height, checkout) để khiến khách chi tiêu nhiều hơn.',
          explainWrong: 'A, C, D chỉ là chi tiết bịa thêm hoặc quá hẹp. Đọc lại câu cuối đoạn 1 (Thesis Statement) để xác định Main Idea toàn bài.',
          tip: 'Câu hỏi Main Idea/Purpose của cả bài luôn khớp với Thesis Statement (cuối đoạn 1) và câu kết (cuối đoạn cuối).'
        },
        {
          id: 'r2q2', num: 2, qType: 'Cause & Effect', kind: 'mcq',
          prompt: 'Why do supermarkets usually place milk and eggs at the very back of the store?',
          options: [
            'A. Because refrigerators only fit near the back wall',
            'B. To force customers to walk past many other tempting products first',
            'C. To keep dairy products away from the checkout counter',
            'D. Because customers prefer shopping from back to front'
          ],
          answer: 'B',
          evidence: 'As a result, customers must walk past dozens of tempting aisles filled with snacks, drinks, and promotional offers just to reach basic necessities.',
          explainRight: 'Đáp án B! Từ nối "As a result" chỉ trực tiếp kết quả mong muốn: khách buộc phải đi ngang qua nhiều gian hàng hấp dẫn khác.',
          explainWrong: 'Tìm từ khóa "milk and eggs" ở đoạn 2 rồi đọc câu ngay sau đó bắt đầu bằng "As a result".',
          tip: 'Bắt tín hiệu Cause & Effect: As a result / Because / So that.'
        },
        {
          id: 'r2q3', num: 3, qType: 'Scanning Details', kind: 'mcq',
          prompt: 'Where are cheaper generic brands typically placed on supermarket shelves?',
          options: [
            'A. Directly at adult eye level',
            'B. Next to the checkout line',
            'C. On the highest or lowest shelves',
            'D. At the entrance of the store'
          ],
          answer: 'C',
          evidence: 'Meanwhile, cheaper generic brands are usually hidden on the very top or bottom shelves.',
          explainRight: 'Đáp án C! "highest or lowest shelves" là paraphrase chính xác của "very top or bottom shelves".',
          explainWrong: 'Adult eye level là nơi đặt hàng đắt tiền (most expensive brands); cheaper generic brands ở "very top or bottom shelves".',
          tip: 'Cẩn thận bẫy đối lập trong cùng 1 đoạn (Meanwhile / However).'
        },
        {
          id: 'r2q4', num: 4, qType: 'Cause & Effect', kind: 'gap',
          prompt: 'Shoppers make more _____ purchases at the checkout counter because their willpower is low. (ONE WORD)',
          answer: 'impulse',
          accept: ['impulse'],
          evidence: 'the checkout zone is engineered for impulse purchases.',
          explainRight: 'Chính xác! Collocation vàng: "impulse purchase" (mua sắm bốc đồng không dự tính trước).',
          explainWrong: 'Đọc câu đầu đoạn 4 tìm cụm "... purchases" đi với "checkout zone".',
          tip: 'Khi điền 1 từ trước danh từ "purchases", hãy tìm tính từ/danh từ bổ nghĩa ngay trước nó trong bài.'
        }
      ]
    },
    {
      id: 'pw-ex-r3',
      skill: 'Reading',
      unitLabel: 'Pathways RW U4 · P1',
      title: 'A Better Earth? (Ngày Trái Đất & Thành tựu Môi trường)',
      topic: 'Environment & Sustainability',
      questionTypes: ['True / False / Not Given', 'Gap Fill / Note Completion'],
      recommendedMin: 10,
      audioUrl: '',
      listeningTestId: '',
      highlightsGuide: [
        { type: 'Collocation', text: 'natural environment / leaded gasoline / air quality / make progress', note: 'Từ vựng cốt lõi chủ đề Environment' },
        { type: 'Structure', text: 'Although problems remain, ... / By + V-ing, governments have...', note: 'Cấu trúc nhượng bộ cân bằng cho IELTS Writing Task 2' },
        { type: 'Tip', text: 'Phân biệt rõ quá khứ (1970) và hiện tại (today) khi làm dạng TFNG & Gap Fill.', note: 'IELTS Reading Tip: Time Contrast' }
      ],
      passage: `On April 22, 1970, millions of people paraded through American cities to support the environment. It was the first Earth Day. Journalist Charles Mann remembers that the crowd had mixed feelings: people were hopeful that change was possible, yet worried because air and water pollution had reached dangerous levels.\n\nAt that time, one out of four Americans did not have safe drinking water, and leaded gasoline polluted city air across the country. Many rivers were so heavily polluted that fish could no longer survive in them.\n\nMore than fifty years later, environmental laws passed after that first Earth Day have delivered major improvements. Leaded gasoline has been phased out globally, urban air quality in many developed nations has improved significantly, and cleaner technologies are expanding rapidly. However, scientists warn that serious global challenges remain, especially climate change and plastic waste in the oceans. Still, the history of Earth Day proves that coordinated public action and strong laws can truly protect our natural environment.`,
      questions: [
        {
          id: 'r3q1', num: 1, qType: 'True / False / Not Given', kind: 'tfng',
          prompt: 'Everyone who attended the first Earth Day in 1970 felt completely optimistic about the future.',
          answer: 'FALSE',
          evidence: 'the crowd had mixed feelings: people were hopeful that change was possible, yet worried...',
          explainRight: 'Đáp án FALSE! Từ tuyệt đối "completely optimistic" mâu thuẫn trực tiếp với "mixed feelings" (vừa hy vọng vừa lo lắng).',
          explainWrong: 'Gặp từ cực đoan như "completely / everyone / always" trong câu hỏi TFNG phải kiểm tra cực kỹ — trong bài là "mixed feelings".',
          tip: 'Cảnh giác cao độ với các trạng từ tuyệt đối: completely, solely, never, always.'
        },
        {
          id: 'r3q2', num: 2, qType: 'Gap Fill / Note Completion', kind: 'gap',
          prompt: 'In 1970, _____ gasoline was a major cause of polluted city air. (ONE WORD)',
          answer: 'leaded',
          accept: ['leaded'],
          evidence: 'and leaded gasoline polluted city air across the country.',
          explainRight: 'Chính xác! "leaded gasoline" = xăng pha chì (đã bị loại bỏ toàn cầu).',
          explainWrong: 'Tìm từ khóa "gasoline" ở đoạn 2 để điền chính xác tính từ đứng ngay trước nó.',
          tip: 'Giữ nguyên dạng từ chính xác trong bài đọc, không tự ý đổi thì hoặc số nhiều.'
        },
        {
          id: 'r3q3', num: 3, qType: 'True / False / Not Given', kind: 'tfng',
          prompt: 'According to scientists, all major environmental problems have now been solved.',
          answer: 'FALSE',
          evidence: 'However, scientists warn that serious global challenges remain, especially climate change and plastic waste in the oceans.',
          explainRight: 'Đáp án FALSE! Các nhà khoa học cảnh báo những thách thức lớn vẫn còn (climate change, plastic waste), trái ngược với "all... solved".',
          explainWrong: 'Đọc câu bắt đầu bằng "However" ở đoạn 3 — từ nối đối lập luôn chứa đáp án quan trọng!',
          tip: 'Luôn chú ý câu ngay sau "However / Yet / Still" trong đoạn kết.'
        }
      ]
    },
    {
      id: 'pw-ex-l1',
      skill: 'Listening',
      unitLabel: 'Pathways LS U1 · L1',
      title: 'An Interview with Annie Griffiths (Nhiếp ảnh gia National Geographic)',
      topic: 'Jobs, Travel & Photography',
      questionTypes: ['Multiple Choice', 'Gap Fill / Note Completion'],
      recommendedMin: 8,
      audioUrl: './audio/pathways/pw-ls-u1-annie.mp3',
      listeningTestId: 'pw-lst-u1-annie',
      highlightsGuide: [
        { type: 'Collocation', text: 'get over my own shyness / ordinary people / wildlife and landscapes', note: 'Cụm từ cực hay cho IELTS Speaking Part 1 & 2' },
        { type: 'Structure', text: 'Even if I don’t know..., I’ll gesture or smile so that...', note: 'Cấu trúc Even if + so that tăng điểm Grammar' },
        { type: 'Tip', text: 'Nghe câu hỏi của Host Ray Bellows để biết chính xác khi nào chuyển sang câu hỏi kế tiếp.', note: 'IELTS Listening Tip: Signposting' }
      ],
      passage: `Host: Welcome back, viewers! I'm your host, Ray Bellows. Today we have the opportunity to talk with Annie Griffiths. She's a photographer for the National Geographic Society, and she travels the world to places such as Africa, Australia, the Middle East, and North and South America. Sometimes her work takes her to dangerous places like on top of mountains, under the water, or in jungles. But she says her experiences in places where there are wars going on are more frightening than any wild animals or faraway places. Welcome to the show, Annie.\n\nAnnie Griffiths: Thank you, Ray. I'm glad to be here.\n\nHost: Now, you travel a lot. What's your favorite part of the world?\n\nAnnie: Well, I love southern Africa. I like the energy of the people and the wildlife. I also love the Galapagos Islands and Mexico. You know, actually, I love so many places that it's hard to choose a favorite!\n\nHost: I can understand that! And why do you like to travel and explore the world so much?\n\nAnnie: Oh, I love to travel because it allows me to learn about different cultures and, you know, different views of the world. I spend most of my time with ordinary people, and I get to experience how people in different places live their lives. I also love taking pictures of wildlife and landscapes.\n\nHost: Well, your job really is an adventure! But how do you communicate with people in so many places? Say, if you don't speak the language, for example. How do you make friends?\n\nAnnie: I think the key is to get over my own shyness. I start, you know, by smiling and talking to people. Even if I don't know the local language, I'll gesture or smile and be a little silly, so that people feel more relaxed around me.\n\nHost: And that helps you to get your amazing pictures, I'm sure! So what advice do you have for someone who wants to become a photographer? Do they need any special skills?\n\nAnnie: I actually think the most important thing a photographer needs is curiosity. You've got to wake up every morning wanting to experience something new, or learn more about something familiar. It's also important to love being creative and to enjoy seeing things in new ways.`,
      questions: [
        {
          id: 'l1q1', num: 1, qType: 'Multiple Choice', kind: 'mcq',
          prompt: 'What does Annie say is MORE frightening than wild animals or faraway places?',
          options: [
            'A. Climbing on top of high mountains',
            'B. Working under the water',
            'C. Places where wars are happening',
            'D. Travelling alone in jungles'
          ],
          answer: 'C',
          evidence: 'But she says her experiences in places where there are wars going on are more frightening than any wild animals or faraway places.',
          explainRight: 'Đáp án C! Bẫy Distractor: Host nhắc tới mountains, under water, jungles trước rồi mới dùng từ nối "But" để chốt đáp án thật là "places where there are wars going on".',
          explainWrong: 'Cẩn thận bẫy liệt kê ở đầu đoạn! Nghe chữ "But... more frightening than..." để bắt đúng đáp án C.',
          tip: 'Trong IELTS Listening, đáp án thật thường xuất hiện ngay sau "But / However / Actually".'
        },
        {
          id: 'l1q2', num: 2, qType: 'Gap Fill / Note Completion', kind: 'gap',
          prompt: 'Annie says the key to making friends abroad is to get over her own _____. (ONE WORD)',
          answer: 'shyness',
          accept: ['shyness'],
          evidence: 'I think the key is to get over my own shyness.',
          explainRight: 'Chính xác! Phrasal verb hay: "get over one’s shyness" = vượt qua sự ngại ngùng của bản thân.',
          explainWrong: 'Nghe kỹ câu trả lời ngay sau câu hỏi "How do you make friends?" của Host.',
          tip: 'Dự đoán từ loại trước khi nghe: sau "her own" chắc chắn là một Danh từ (shyness).'
        },
        {
          id: 'l1q3', num: 3, qType: 'Multiple Choice', kind: 'mcq',
          prompt: 'What does Annie consider the MOST important quality for a photographer?',
          options: [
            'A. Fluency in foreign languages',
            'B. Curiosity',
            'C. Physical strength',
            'D. Expensive equipment'
          ],
          answer: 'B',
          evidence: 'I actually think the most important thing a photographer needs is curiosity.',
          explainRight: 'Đáp án B! Annie nhấn mạnh "the most important thing... is curiosity" (sự tò mò, ham khám phá điều mới mẻ mỗi sáng).',
          explainWrong: 'Nghe đoạn cuối sau câu hỏi "What advice do you have for someone who wants to become a photographer?".',
          tip: 'Bắt các từ so sánh nhất (most important / main / key) trong Listening Multiple Choice.'
        }
      ]
    },
    {
      id: 'pw-ex-l2',
      skill: 'Listening',
      unitLabel: 'Pathways LS U4 · L1',
      title: 'Strange Weather Around the World (Hiện tượng thời tiết kỳ lạ)',
      topic: 'Weather & Natural Phenomena',
      questionTypes: ['Gap Fill / Note Completion', 'Listening Details'],
      recommendedMin: 8,
      audioUrl: './audio/pathways/pw-ls-u4-weather.mp3',
      listeningTestId: 'pw-lst-u4-weather',
      highlightsGuide: [
        { type: 'Collocation', text: 'weather forecast / high rainfall / pick up objects / lose power', note: 'Từ vựng chuẩn IELTS Listening Part 4 chủ đề Thiên nhiên' },
        { type: 'Structure', text: 'While he was filming..., he saw... / so fast that it can...', note: 'Thì quá khứ tiếp diễn xen ngang & cấu trúc so...that' },
        { type: 'Tip', text: 'Dùng biển báo "First / The second type / Now let’s go to Africa / And finally" để bám sát 4 hiện tượng.', note: 'IELTS Listening Tip: Numbers & Signposting' }
      ],
      passage: `Reporter: Today, we're going to talk about strange weather. Normal weather is the kind of weather that your TV weatherperson can predict. Strange weather is the opposite, and it's more difficult to predict.\n\nFirst, let's talk about strange lightning. Catatumbo lightning is a lightning storm. It happens over the Catatumbo River in Venezuela. It lasts for nine to ten hours. There can be lightning up to 280 times per hour. And it happens around 150 nights a year.\n\nThe second type of strange lightning is ball lightning. Ball lightning is a round light in the sky during a storm. The balls can be red, orange, or even blue. However, a scientist recently saw some ball lightning in China—by accident! While he was filming the storm, he saw a large, glowing ball in the sky!\n\nNow let's go to Africa and the country of Kenya. During the dry season, the country sometimes has droughts. And sometimes, there are dust devils. Dust devils are smaller than normal tornadoes, but they can travel at 60 miles per hour. As they move, they pick up objects on the ground and can destroy small buildings.\n\nAnd finally, recently, a town in Texas measured rain in fish! Some people called this weather "fish rain." In fact, it was a waterspout. That happens when cold air moves over warm water. A long, thin cloud moves around so fast that it can pick up fish from the water. As the cloud moves over land and loses power, it drops the fish.`,
      questions: [
        {
          id: 'l2q1', num: 1, qType: 'Gap Fill / Note Completion', kind: 'gap',
          prompt: 'Catatumbo lightning in Venezuela can strike up to _____ times per hour. (NUMBER)',
          answer: '280',
          accept: ['280'],
          evidence: 'There can be lightning up to 280 times per hour.',
          explainRight: 'Chính xác! 280 times per hour (và xảy ra khoảng 150 nights a year).',
          explainWrong: 'Cẩn thận đừng nhầm giữa 9–10 hours (thời lượng), 280 (lần/giờ) và 150 (đêm/năm)!',
          tip: 'Luôn kiểm tra đơn vị đứng ngay sau chỗ trống ("times per hour") để không điền nhầm con số kế bên.'
        },
        {
          id: 'l2q2', num: 2, qType: 'Listening Details', kind: 'gap',
          prompt: 'A scientist recently spotted rare ball lightning by accident in _____. (ONE WORD)',
          answer: 'China',
          accept: ['china'],
          evidence: 'However, a scientist recently saw some ball lightning in China—by accident!',
          explainRight: 'Chính xác! China — nhà khoa học vô tình quay được khi đang ghi hình một cơn giông.',
          explainWrong: 'Nghe phần "The second type of strange lightning" và bắt tên quốc gia ngay trước "by accident".',
          tip: 'Tên quốc gia là danh từ riêng — nhớ viết hoa chữ cái đầu (China).'
        },
        {
          id: 'l2q3', num: 3, qType: 'Gap Fill / Note Completion', kind: 'gap',
          prompt: 'Dust devils in Kenya can travel at _____ miles per hour. (NUMBER)',
          answer: '60',
          accept: ['60'],
          evidence: 'Dust devils are smaller than normal tornadoes, but they can travel at 60 miles per hour.',
          explainRight: 'Chính xác! 60 miles per hour (tốc độ đủ mạnh để phá hủy các công trình nhỏ).',
          explainWrong: 'Nghe đoạn về Kenya ("Now let’s go to Africa...") và chú ý con số trước "miles per hour".',
          tip: 'Phân biệt rõ cách phát âm 16 (sixTEEN) và 60 (SIXty — trọng âm âm tiết 1).'
        },
        {
          id: 'l2q4', num: 4, qType: 'Listening Details', kind: 'gap',
          prompt: 'The "fish rain" in Texas was actually caused by a _____. (ONE WORD)',
          answer: 'waterspout',
          accept: ['waterspout', 'water spout'],
          evidence: 'In fact, it was a waterspout.',
          explainRight: 'Chính xác! "waterspout" (vòi rồng trên mặt nước) hút cá lên mây rồi thả xuống khi vào đất liền.',
          explainWrong: 'Nghe cụm đính chính "In fact, it was a..." ở đoạn cuối về Texas.',
          tip: 'Cụm "In fact, ..." luôn báo hiệu sự thật/thuật ngữ chính xác đằng sau một hiện tượng.'
        }
      ]
    },
    {
      id: 'pw-ex-l3',
      skill: 'Listening',
      unitLabel: 'Pathways LS U5 · L1',
      title: 'Food Fact or Fiction (Bác sĩ giải mã 4 lầm tưởng ăn uống)',
      topic: 'Health, Nutrition & Exercise',
      questionTypes: ['Multiple Choice', 'Attitude & Reasons', 'Gap Fill / Note Completion'],
      recommendedMin: 10,
      audioUrl: './audio/pathways/pw-ls-u5-food.mp3',
      listeningTestId: 'pw-lst-u5-food',
      highlightsGuide: [
        { type: 'Collocation', text: 'bottled water / tap water / plant-based diet / processed products / physical exercise', note: 'Bộ từ vựng vàng chủ đề Health & Environment' },
        { type: 'Structure', text: 'One reason is because... / That’s why... / In order to lose weight, ...', note: 'Tín hiệu Nguyên nhân – Kết quả & Mục đích trong Listening Part 3/4' },
        { type: 'Tip', text: 'Chú ý thái độ giảm nhẹ (hedging) của bác sĩ: "sort of true", "not usually", "partly true".', note: 'IELTS Listening Tip: Speaker Attitude' }
      ],
      passage: `As a doctor, I tell people not to eat too much fast food and to get enough physical exercise. Unfortunately, a lot of people tell us things about food and exercise that might be true, a little true, or not true at all.\n\nIdea number one: We need to drink eight glasses of water a day—or more! Around the world, the industry for bottled water is increasing by about 10 percent a year. Water from the tap in most countries is fine. Besides, people throw away most plastic bottles. That's why they're bad for the environment. And scientific studies don't show that drinking a lot of extra water makes you healthier.\n\nIdea number two: Plant-based diets are better for you than meat-based. Well, it's sort of true. One problem is that a lot of vegan foods are processed products, so they might have a lot of extra salt or sugar. My advice for both vegans and meat eaters is this: only eat fresh food!\n\nIdea number three: In order to lose weight, you need to do more exercise. Regular physical exercise is great, but does it make you lose weight? Well, not usually. For most people, exercise only helps when you also have a good diet and don't eat too much.\n\nAnd the last idea is about calories. Everyone needs a different number of calories, and some calories are better for you than others. For example, you can have a few nuts or a candy bar. They can both have 200 calories, but the nuts are fresh and healthier.`,
      questions: [
        {
          id: 'l3q1', num: 1, qType: 'Gap Fill / Note Completion', kind: 'gap',
          prompt: 'The global bottled water industry is growing by about _____ percent each year. (NUMBER)',
          answer: '10',
          accept: ['10', 'ten', '10%'],
          evidence: 'Around the world, the industry for bottled water is increasing by about 10 percent a year.',
          explainRight: 'Chính xác! "growing by" = paraphrase của "increasing by" → 10 percent.',
          explainWrong: 'Nghe phần "Idea number one" và chú ý cụm "increasing by about ... percent".',
          tip: 'Trong đề thi thật, "increasing" rất hay được đổi thành "growing / rising" ở câu hỏi.'
        },
        {
          id: 'l3q2', num: 2, qType: 'Attitude & Reasons', kind: 'mcq',
          prompt: 'Why does the doctor say plant-based diets are only "sort of true" as healthier?',
          options: [
            'A. Because vegans cannot get enough water',
            'B. Because many vegan foods are processed and contain extra salt or sugar',
            'C. Because fresh vegetables are too expensive',
            'D. Because meat is required to live longer'
          ],
          answer: 'B',
          evidence: 'One problem is that a lot of vegan foods are processed products, so they might have a lot of extra salt or sugar.',
          explainRight: 'Đáp án B! Bác sĩ dùng tín hiệu "One problem is that..." để giải thích đồ ăn thuần chay chế biến sẵn (processed products) thường chứa nhiều muối/đường.',
          explainWrong: 'Nghe phần "Idea number two" sau cụm "One problem is that...".',
          tip: 'Cụm "One problem is that..." là tín hiệu trực tiếp của đáp án câu hỏi "Why...?".'
        },
        {
          id: 'l3q3', num: 3, qType: 'Attitude & Reasons', kind: 'mcq',
          prompt: 'What is the doctor’s view on exercise for losing weight?',
          options: [
            'A. Exercise alone guarantees rapid weight loss for everyone',
            'B. Exercise is useless and people should stop doing it',
            'C. For most people, exercise only works when combined with a good diet',
            'D. Only people who eat candy bars need to exercise'
          ],
          answer: 'C',
          evidence: 'But for most people, exercise only helps when you also have a good diet and don’t eat too much.',
          explainRight: 'Đáp án C! Bác sĩ trả lời "Well, not usually" (bẫy bác bỏ giả định) rồi chốt: chỉ hiệu quả khi kết hợp chế độ ăn tốt.',
          explainWrong: 'Đừng chọn A! Bác sĩ hỏi lại "does it make you lose weight? Well, not usually" trước khi đưa điều kiện ở câu sau.',
          tip: 'Khi người nói tự đặt câu hỏi tu từ rồi trả lời "Well, not usually", đáp án thật nằm ở câu ngay sau đó.'
        },
        {
          id: 'l3q4', num: 4, qType: 'Gap Fill / Note Completion', kind: 'gap',
          prompt: 'Both a handful of nuts and a candy bar can contain _____ calories, yet nuts are healthier. (NUMBER)',
          answer: '200',
          accept: ['200'],
          evidence: 'They can both have 200 calories, but the nuts are fresh and healthier.',
          explainRight: 'Chính xác! 200 calories — ví dụ minh họa cho ý "some calories are better for you than others".',
          explainWrong: 'Đừng nhầm với 2,500 (men) hay 2,000 (women) ở đầu đoạn 4! 200 là số calo của nuts & candy bar.',
          tip: 'Khi một đoạn có nhiều con số (2,500 / 2,000 / 200), luôn gắn mỗi số với đúng đối tượng.'
        }
      ]
    }
  ];

  // ===== STATE =====
  let activeExId = '';
  let filterSkill = 'all'; // 'all' | 'vocab' | 'Reading' | 'Listening'
  let filterUnit = 'all';
  let filterQType = 'all';
  let curSkillFilter = 'all'; // 'all' | 'Reading' | 'Listening' | 'Writing' | 'Speaking' | 'Review'
  let curUnitFilter = 'all';
  let curOpenId = '';
  let curShowScript = {};
  const CUR_NOTES_KEY = 'swmPathwaysCurNotesV1';
  let userAnswers = {};    // { [qId]: string }
  let submittedMap = {};   // { [exId]: { correct, total, accuracyPct, band, elapsedSec, missedTypes, savedToTracker } }
  let showScriptMap = {};  // { [exId]: bool } for Listening script toggle
  let timerSec = 0;
  let timerRunning = false;
  let timerHandle = null;
  let pendingSelection = null; // { exId, text }

  const escH = s => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmtClock = sec => {
    sec = Math.max(0, Math.floor(Number(sec) || 0));
    const m = Math.floor(sec / 60), s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  function isLoggedIn() {
    try {
      if (window.SWMFirebase && typeof SWMFirebase.canContribute === 'function' && SWMFirebase.canContribute()) return true;
      if (window.SWMFirebase && typeof SWMFirebase.getUser === 'function' && SWMFirebase.getUser()) return true;
    } catch (_) {}
    return false;
  }

  function loadHighlights() {
    try { const a = JSON.parse(localStorage.getItem(HL_KEY) || '[]'); return Array.isArray(a) ? a : []; }
    catch (_) { return []; }
  }
  function saveHighlights(arr) {
    try { localStorage.setItem(HL_KEY, JSON.stringify(arr)); } catch (_) {}
  }
  function loadAttempts() {
    try { const a = JSON.parse(localStorage.getItem(ATT_KEY) || '[]'); return Array.isArray(a) ? a : []; }
    catch (_) { return []; }
  }
  function saveAttempts(arr) {
    try { localStorage.setItem(ATT_KEY, JSON.stringify(arr)); } catch (_) {}
  }

  function stopTimer() {
    timerRunning = false;
    if (timerHandle) { clearInterval(timerHandle); timerHandle = null; }
  }
  function startTimer() {
    if (timerRunning) return;
    timerRunning = true;
    timerHandle = setInterval(() => {
      timerSec++;
      const el = document.getElementById('swmExClock');
      if (el) el.textContent = fmtClock(timerSec);
    }, 1000);
  }

  function checkAnswer(q, rawVal) {
    const val = String(rawVal || '').trim();
    if (!val) return false;
    if (q.kind === 'gap') {
      const norm = val.toLowerCase().replace(/\s+/g, ' ');
      const list = (q.accept || [q.answer]).map(x => String(x).toLowerCase().trim());
      return list.includes(norm);
    }
    return val.toUpperCase() === String(q.answer).toUpperCase();
  }

  // Render passage text with saved user highlights applied safely
  function renderHighlightedPassage(text, exHighlights) {
    let html = escH(text).replace(/\n\n/g, '</p><p>').replace(/\n/g, '<br>');
    exHighlights.forEach(hl => {
      const target = escH(hl.text);
      if (!target || target.length < 2) return;
      const meta = HL_COLORS.find(c => c.id === hl.color) || HL_COLORS[0];
      const safeRe = target.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      try {
        const re = new RegExp(safeRe, 'i');
        html = html.replace(re, m => `<mark class="swm-ex-mark" style="background:${meta.bg};border-bottom:2px solid ${meta.border}" title="${escH(meta.label)}${hl.note ? ': ' + escH(hl.note) : ''}">${m}</mark>`);
      } catch (_) {}
    });
    return `<p>${html}</p>`;
  }

  // Compute weakest IELTS Question Types across all saved attempts
  function getWeaknessStats() {
    const attempts = loadAttempts();
    const counts = {};
    attempts.forEach(a => (a.missedTypes || []).forEach(qt => { counts[qt] = (counts[qt] || 0) + 1; }));
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }

  function getAllExercises() {
    const sb = Array.isArray(window.SWM_SB_EXERCISES) ? window.SWM_SB_EXERCISES : [];
    const extra = Array.isArray(window.SWM_SB_EXTRA_EXERCISES) ? window.SWM_SB_EXTRA_EXERCISES : [];
    const withUnit = list => list.map(e => {
      if (e.unit) return e;
      const m = String(e.unitLabel || '').match(/U(\d+)|Unit\s*(\d+)/i);
      return m ? { ...e, unit: Number(m[1] || m[2]) } : e;
    });
    return [...withUnit(sb), ...withUnit(EXERCISES), ...withUnit(extra)].sort((a, b) => (a.unit || 99) - (b.unit || 99));
  }

  // ===== MAIN RENDER =====
  function renderExercises(container) {
    if (!container) return;
    const allEx = getAllExercises();
    const allQTypes = [...new Set(allEx.flatMap(e => e.questionTypes))];
    const activeEx = allEx.find(e => e.id === activeExId) || null;

    if (activeEx) {
      renderExerciseRunner(container, activeEx);
      return;
    }

    stopTimer();
    const attempts = loadAttempts();
    const weakList = getWeaknessStats();
    const filtered = allEx.filter(e => {
      if (filterSkill === 'vocab' && !e.wordBank) return false;
      else if (filterSkill === 'Reading' && (e.skill !== 'Reading' || !!e.wordBank)) return false;
      else if (filterSkill === 'Listening' && e.skill !== 'Listening') return false;
      if (filterUnit !== 'all' && String(e.unit || '') !== String(filterUnit)) return false;
      if (filterQType !== 'all' && !e.questionTypes.includes(filterQType)) return false;
      return true;
    });
    const cntVocab = allEx.filter(e => !!e.wordBank).length;
    const cntRead = allEx.filter(e => e.skill === 'Reading' && !e.wordBank).length;
    const cntList = allEx.filter(e => e.skill === 'Listening').length;

    container.innerHTML = `
      <div class="panel" style="margin-bottom:12px">
        <div class="row" style="justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
          <div>
            <h3 style="margin:0">📚 Kho Bài Tập</h3>
            <p class="small" style="margin:3px 0 0">Đủ trọn bộ <b>Units 1–10 Pathways Student's Book (${filtered.length}/${allEx.length} đề)</b> · Trắc nghiệm, Word Bank điền từ, Audio gốc & Dictation · Đăng nhập để làm bài, tính giờ, Highlight 4 màu, xem giải thích chi tiết & lưu Band vào <b>IELTS Tracker</b>.</p>
          </div>
          <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center">
            <select id="exUnitSel" class="swm-mini-sel">
              <option value="all" ${filterUnit === 'all' ? 'selected' : ''}>Tất cả 10 Units</option>
              ${[1,2,3,4,5,6,7,8,9,10].map(u => `<option value="${u}" ${String(filterUnit) === String(u) ? 'selected' : ''}>Unit ${u}</option>`).join('')}
            </select>
            <button type="button" class="swm-mini-btn ${filterSkill === 'all' ? 'active' : ''}" data-exsk="all">Tất cả (${allEx.length})</button>
            <button type="button" class="swm-mini-btn ${filterSkill === 'vocab' ? 'active' : ''}" data-exsk="vocab">📘 Build Vocabulary (${cntVocab})</button>
            <button type="button" class="swm-mini-btn ${filterSkill === 'Reading' ? 'active' : ''}" data-exsk="Reading">📖 Reading (${cntRead})</button>
            <button type="button" class="swm-mini-btn ${filterSkill === 'Listening' ? 'active' : ''}" data-exsk="Listening">🎧 Listening (${cntList})</button>
          </div>
        </div>

        <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;margin-bottom:10px">
          <span class="small" style="font-weight:700">🎯 Lọc theo dạng đề:</span>
          <button type="button" class="chip ${filterQType === 'all' ? 'active' : ''}" data-exqt="all" style="cursor:pointer">Tất cả dạng bài</button>
          ${allQTypes.map(qt => `<button type="button" class="chip ${filterQType === qt ? 'active' : ''}" data-exqt="${escH(qt)}" style="cursor:pointer">${escH(qt)}</button>`).join('')}
        </div>

        ${weakList.length ? `
          <div class="swm-ex-weak-bar">
            <strong>📊 Dạng bài hay sai nhất (ưu tiên ôn Cambridge IELTS):</strong>
            ${weakList.slice(0, 4).map(([qt, c]) => `<span class="pill" style="background:#FEE2E2;color:#991B1B;border:1px solid #FECACA">${escH(qt)}: sai ${c} câu</span>`).join('')}
            <button type="button" class="soft" id="exGoTrackerBtn" style="margin-left:auto;font-size:12px">📈 Xem biểu đồ IELTS Tracker →</button>
          </div>
        ` : ''}
      </div>

      <div class="swm-ex-grid">
        ${filtered.map(ex => {
          const lastAtt = attempts.find(a => a.exId === ex.id);
          const hlCount = loadHighlights().filter(h => h.exId === ex.id).length;
          const badgeStyle = ex.skill === 'Listening' ? 'background:#EDE9FE;color:#6D28D9' : (ex.wordBank ? 'background:#DBEAFE;color:#1D4ED8' : 'background:#DCFCE7;color:#166534');
          const badgeIcon = ex.skill === 'Listening' ? '🎧 Listening' : (ex.wordBank ? '📘 Build Vocab' : '📖 Reading');
          return `
            <article class="swm-ex-card">
              <div class="row" style="justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap">
                <span class="pill" style="${badgeStyle}">${badgeIcon} · ${escH(ex.unitLabel)}</span>
                <span class="small">⏱ ${ex.recommendedMin} phút · ${ex.questions.length} câu</span>
              </div>
              <h4 style="margin:8px 0 4px;font-size:15.5px">${escH(ex.title)}</h4>
              <div class="small" style="margin-bottom:8px">🏷️ Chủ đề: <b>${escH(ex.topic)}</b>${ex.audioUrl ? ' · 🔊 Có Audio gốc' : ''}${ex.wordBank ? ` · 🧩 ${ex.wordBank.length} từ Word Bank` : ''}</div>
              <div class="chips" style="margin:0 0 10px">
                ${ex.questionTypes.map(qt => `<span class="chip">${escH(qt)}</span>`).join('')}
              </div>
              <div class="row" style="justify-content:space-between;align-items:center;gap:8px;margin-top:auto;padding-top:8px;border-top:1px dashed var(--line)">
                <div class="small">
                  ${lastAtt ? `<b style="color:#15803D">✓ Gần nhất: ${lastAtt.correct}/${lastAtt.total} (Band ${lastAtt.band})</b>` : 'Chưa làm bài'}
                  ${hlCount ? ` · 🖍️ ${hlCount} highlight` : ''}
                </div>
                <div class="row" style="gap:6px">
                  ${ex.listeningTestId ? `<button type="button" class="soft" data-exdict="${escH(ex.listeningTestId)}" style="font-size:12px;padding:6px 10px">✍️ Dictation</button>` : ''}
                  <button type="button" data-exopen="${escH(ex.id)}" style="font-size:12.5px;padding:7px 14px">${lastAtt ? 'Làm lại →' : 'Làm bài ngay →'}</button>
                </div>
              </div>
            </article>
          `;
        }).join('')}
      </div>
    `;

    const uSel = container.querySelector('#exUnitSel');
    if (uSel) uSel.onchange = e => { filterUnit = e.target.value; renderExercises(container); };
    container.querySelectorAll('[data-exsk]').forEach(b => {
      b.onclick = () => { filterSkill = b.dataset.exsk; renderExercises(container); };
    });
    container.querySelectorAll('[data-exqt]').forEach(b => {
      b.onclick = () => { filterQType = b.dataset.exqt; renderExercises(container); };
    });
    container.querySelectorAll('[data-exopen]').forEach(b => {
      b.onclick = () => {
        activeExId = b.dataset.exopen;
        timerSec = 0;
        pendingSelection = null;
        startTimer();
        renderExercises(container);
      };
    });
    container.querySelectorAll('[data-exdict]').forEach(b => {
      b.onclick = () => {
        if (window.SWM_IELTS_PRACTICE && typeof SWM_IELTS_PRACTICE.openDictationForListening === 'function') {
          SWM_IELTS_PRACTICE.openDictationForListening(b.dataset.exdict, 0);
        }
      };
    });
    const goTr = container.querySelector('#exGoTrackerBtn');
    if (goTr) goTr.onclick = () => { if (typeof setView === 'function') setView('tracker'); };
  }

  function loadCurNotes() {
    try { return JSON.parse(localStorage.getItem(CUR_NOTES_KEY) || '{}') || {}; }
    catch (_) { return {}; }
  }
  function saveCurNotes(map) {
    try { localStorage.setItem(CUR_NOTES_KEY, JSON.stringify(map)); } catch (_) {}
  }

  function renderFullCurriculumSection() {
    const allTasks = (window.SWM_PATHWAYS_CURRICULUM && Array.isArray(SWM_PATHWAYS_CURRICULUM.tasks)) ? SWM_PATHWAYS_CURRICULUM.tasks : [];
    if (!allTasks.length) return '';
    const notes = loadCurNotes();
    const filtered = allTasks.filter(t => {
      if (curSkillFilter !== 'all' && t.skill !== curSkillFilter) return false;
      if (curUnitFilter !== 'all' && String(t.unit) !== String(curUnitFilter)) return false;
      return true;
    });
    const cnt = sk => allTasks.filter(t => t.skill === sk).length;

    return `
      <div class="panel" style="margin-top:16px">
        <div class="row" style="justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
          <div>
            <h3 style="margin:0">📘 Toàn bộ Giáo Trình & Bài Tập Pathways 3e Level 1 (${filtered.length}/${allTasks.length} bài · Units 1–10)</h3>
            <p class="small" style="margin:3px 0 0">Đủ toàn bộ <b>Reading 1 & 2, Listening 1 & 2 (20 transcript gốc), Writing, Speaking & Unit Review</b> của cả 10 Units — có nút Nghe/Dừng, luyện Dictation và ô tự ghi bài làm tự động lưu!</p>
          </div>
          <select id="curUnitSel" class="swm-mini-sel">
            <option value="all" ${curUnitFilter === 'all' ? 'selected' : ''}>Tất cả 10 Units</option>
            ${[1,2,3,4,5,6,7,8,9,10].map(u => `<option value="${u}" ${String(curUnitFilter) === String(u) ? 'selected' : ''}>Unit ${u}</option>`).join('')}
          </select>
        </div>

        <div class="chips" style="margin:0 0 12px">
          <button type="button" class="swm-mini-btn ${curSkillFilter === 'all' ? 'active' : ''}" data-cursk="all">Tất cả (${allTasks.length})</button>
          <button type="button" class="swm-mini-btn ${curSkillFilter === 'Reading' ? 'active' : ''}" data-cursk="Reading">📖 Reading (${cnt('Reading')})</button>
          <button type="button" class="swm-mini-btn ${curSkillFilter === 'Listening' ? 'active' : ''}" data-cursk="Listening">🎧 Listening (${cnt('Listening')})</button>
          <button type="button" class="swm-mini-btn ${curSkillFilter === 'Writing' ? 'active' : ''}" data-cursk="Writing">✍️ Writing (${cnt('Writing')})</button>
          <button type="button" class="swm-mini-btn ${curSkillFilter === 'Speaking' ? 'active' : ''}" data-cursk="Speaking">🗣️ Speaking (${cnt('Speaking')})</button>
          <button type="button" class="swm-mini-btn ${curSkillFilter === 'Review' ? 'active' : ''}" data-cursk="Review">🔁 Unit Review (${cnt('Review')})</button>
        </div>

        <div class="swm-cur-list">
          ${filtered.map(t => {
            const isOpen = curOpenId === t.id;
            const myNote = notes[t.id] || '';
            const showTr = !!curShowScript[t.id];
            return `
              <article class="swm-cur-card ${isOpen ? 'is-open' : ''}">
                <div class="row" style="justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
                  <div class="row" style="gap:6px;align-items:center;flex-wrap:wrap">
                    <span class="pill swm-sk-pill swm-sk-${t.skill.toLowerCase()}">${escH(t.partLabel)}</span>
                    <strong style="font-size:14.2px">${escH(t.title)}</strong>
                    <span class="small">· ${escH(t.topic)}</span>
                    ${myNote.trim() ? '<span class="pill" style="background:#DCFCE7;color:#166534;font-size:11px">✓ Đã làm</span>' : ''}
                  </div>
                  <button type="button" class="${isOpen ? 'secondary' : 'soft'}" data-curopen="${escH(t.id)}" style="font-size:12px;padding:5px 11px">${isOpen ? 'Thu gọn ▲' : 'Mở bài tập ▼'}</button>
                </div>

                ${isOpen ? `
                  <div style="margin-top:10px;padding-top:10px;border-top:1px dashed var(--line)">
                    <div class="small" style="margin-bottom:6px;color:#6D28D9">🎯 <b>Trọng tâm kỹ năng:</b> ${escH(t.focus)}</div>
                    ${t.promptEn ? `<div style="font-size:14px;line-height:1.55;margin-bottom:4px">🇬🇧 ${escH(t.promptEn)}</div>` : ''}
                    ${t.promptVi ? `<div class="small" style="font-size:13.2px;margin-bottom:8px;color:#52434A">🇻🇳 ${escH(t.promptVi)}</div>` : ''}

                    ${t.audioUrl ? `
                      <div class="swm-ex-audio-box" style="margin:8px 0">
                        <div class="row" style="justify-content:space-between;align-items:center;margin-bottom:4px">
                          <span class="small" style="font-weight:700">🔊 Audio gốc Pathways</span>
                          <button type="button" class="swm-mini-btn" data-curstop="1">⏹ Dừng Audio</button>
                        </div>
                        <audio controls preload="metadata" src="${escH(t.audioUrl)}" style="width:100%"></audio>
                      </div>
                    ` : ''}

                    <div class="row" style="gap:6px;flex-wrap:wrap;margin:8px 0">
                      <button type="button" class="swm-mini-btn" data-curspeak="${escH(t.id)}">🔊 Nghe đọc (TTS)</button>
                      <button type="button" class="swm-mini-btn" data-curstop="1">⏹ Dừng</button>
                      ${t.transcript ? `<button type="button" class="swm-mini-btn" data-curtr="${escH(t.id)}">${showTr ? '🙈 Ẩn Script gốc' : '👁️ Hiện Script gốc'}</button>` : ''}
                      ${t.transcript ? `<button type="button" class="soft" data-curdict="${escH(t.id)}" style="font-size:12px;padding:5px 10px">✍️ Luyện Dictation bài này</button>` : ''}
                    </div>

                    ${t.transcript && showTr ? `
                      <div class="swm-ex-passage" style="background:#FFFDFD;border:1px solid var(--line);border-radius:12px;padding:12px;margin:8px 0;max-height:320px;overflow-y:auto">
                        ${escH(t.transcript).replace(/\n\n/g, '</p><p>').replace(/\n/g, '<br>')}
                      </div>
                    ` : ''}

                    <div class="field" style="margin:8px 0 0">
                      <label style="font-size:12.2px">📝 Bài làm / Ghi chú / Đáp án của bạn (tự động lưu):</label>
                      <textarea class="swm-qb-ta" data-curnote="${escH(t.id)}" rows="3" placeholder="Viết câu trả lời, bài Writing, dàn ý Speaking hoặc ghi chú ôn tập của bạn tại đây...">${escH(myNote)}</textarea>
                    </div>
                  </div>
                ` : ''}
              </article>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function wireFullCurriculumEvents(container) {
    const allTasks = (window.SWM_PATHWAYS_CURRICULUM && Array.isArray(SWM_PATHWAYS_CURRICULUM.tasks)) ? SWM_PATHWAYS_CURRICULUM.tasks : [];
    const byId = new Map(allTasks.map(t => [t.id, t]));
    const unitSel = container.querySelector('#curUnitSel');
    if (unitSel) unitSel.onchange = e => { curUnitFilter = e.target.value; renderExercises(container); };
    container.querySelectorAll('[data-cursk]').forEach(b => {
      b.onclick = () => { curSkillFilter = b.dataset.cursk; renderExercises(container); };
    });
    container.querySelectorAll('[data-curopen]').forEach(b => {
      b.onclick = () => { curOpenId = (curOpenId === b.dataset.curopen) ? '' : b.dataset.curopen; renderExercises(container); };
    });
    container.querySelectorAll('[data-curtr]').forEach(b => {
      b.onclick = () => { curShowScript[b.dataset.curtr] = !curShowScript[b.dataset.curtr]; renderExercises(container); };
    });
    container.querySelectorAll('[data-curspeak]').forEach(b => {
      b.onclick = () => {
        const t = byId.get(b.dataset.curspeak);
        if (!t || !window.SWM_TTS) return;
        const txt = t.transcript ? t.transcript.slice(0, 1200) : (t.promptEn || t.title);
        SWM_TTS.speak(txt, { kind: 'sentence' });
      };
    });
    container.querySelectorAll('[data-curstop]').forEach(b => {
      b.onclick = () => {
        if (window.SWM_TTS) SWM_TTS.stop();
        container.querySelectorAll('audio').forEach(a => { try { a.pause(); a.currentTime = 0; } catch (_) {} });
      };
    });
    container.querySelectorAll('[data-curdict]').forEach(b => {
      b.onclick = () => {
        const id = b.dataset.curdict;
        const tests = window.SWM_IELTS_PRACTICE ? SWM_IELTS_PRACTICE.getListeningTests() : [];
        const t = byId.get(id);
        const match = tests.find(x => x.id === 'pw-lst-full-' + id || (t && String(x.title || '').toLowerCase().includes(t.title.toLowerCase().slice(0, 16))));
        if (match && window.SWM_IELTS_PRACTICE) SWM_IELTS_PRACTICE.openDictationForListening(match.id, 0);
      };
    });
    container.querySelectorAll('[data-curnote]').forEach(ta => {
      let tmr = null;
      ta.oninput = () => {
        clearTimeout(tmr);
        tmr = setTimeout(() => {
          const map = loadCurNotes();
          map[ta.dataset.curnote] = ta.value;
          saveCurNotes(map);
        }, 250);
      };
    });
  }

  // ===== EXERCISE RUNNER (TIMER + AUTH HIGHLIGHTING + EXPLANATIONS + TRACKER SYNC) =====
  function renderExerciseRunner(container, ex) {
    const logged = isLoggedIn();
    const exHighlights = loadHighlights().filter(h => h.exId === ex.id);
    const result = submittedMap[ex.id] || null;
    const showScript = ex.skill === 'Reading' || !!showScriptMap[ex.id] || !!result;

    container.innerHTML = `
      <div class="panel" style="margin-bottom:12px">
        <div class="row" style="justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
          <div class="row" style="gap:8px;align-items:center;flex-wrap:wrap">
            <button type="button" class="secondary" id="exBackBtn">← Kho Bài Tập</button>
            <div>
              <h3 style="margin:0;font-size:16px">${ex.skill === 'Listening' ? '🎧' : '📖'} ${escH(ex.title)}</h3>
              <div class="small">${escH(ex.unitLabel)} · Chủ đề: <b>${escH(ex.topic)}</b> · Dạng đề: ${ex.questionTypes.map(escH).join(', ')}</div>
            </div>
          </div>

          <div class="row" style="gap:6px;align-items:center;flex-wrap:wrap">
            <div class="swm-ex-timer" title="Đồng hồ tính giờ làm bài">
              ⏱ <strong id="swmExClock">${fmtClock(timerSec)}</strong>
              <button type="button" class="icon" id="exTimerToggle" title="${timerRunning ? 'Tạm dừng' : 'Tiếp tục'}">${timerRunning ? '⏸' : '▶'}</button>
              <button type="button" class="icon" id="exTimerReset" title="Đặt lại">↺</button>
            </div>
            ${ex.listeningTestId ? `<button type="button" class="soft" id="exSendDictBtn" style="font-size:12.5px">✍️ Luyện Dictation bài này</button>` : ''}
          </div>
        </div>

        ${ex.audioUrl ? `
          <div class="swm-ex-audio-box" style="margin-top:10px">
            <div class="row" style="justify-content:space-between;align-items:center;margin-bottom:5px;gap:6px;flex-wrap:wrap">
              <span class="small" style="font-weight:700">🔊 Audio gốc Pathways 3rd Edition (${ex.skill === 'Listening' ? 'Nghe & trả lời câu hỏi — Script ẩn sẵn' : 'Nghe giọng đọc mẫu bài Reading'})</span>
              <button type="button" class="swm-mini-btn" id="exStopAudioBtn">⏹ Dừng Audio</button>
            </div>
            <audio id="exAudioEl" controls preload="metadata" src="${escH(ex.audioUrl)}" style="width:100%"></audio>
          </div>
        ` : `
          <div class="row" style="gap:6px;margin-top:8px">
            <button type="button" class="swm-mini-btn" id="exSpeakPassageBtn">🔊 Nghe đọc đoạn văn</button>
            <button type="button" class="swm-mini-btn" id="exStopAudioBtn">⏹ Dừng</button>
          </div>
        `}

        <div class="swm-ex-hl-bar" style="margin-top:10px">
          ${logged ? `
            <span class="small">🖍️ <b>Chế độ Highlight (Đã đăng nhập):</b> Bôi đen bất kỳ từ/cụm nào trong bài đọc/script để lưu ghi chú 4 màu.</span>
            <div id="exHlPopup" class="row ${pendingSelection ? '' : 'hidden'}" style="gap:5px;flex-wrap:wrap;margin-top:6px">
              <span class="small" style="background:#FFF;padding:3px 8px;border-radius:8px;border:1px solid var(--line)">Đã chọn: “<b>${escH((pendingSelection?.text || '').slice(0, 48))}</b>”</span>
              ${HL_COLORS.map(c => `<button type="button" class="swm-mini-btn" data-hlcol="${c.id}" style="background:${c.bg};border-color:${c.border};color:#1F2937">${c.label}</button>`).join('')}
            </div>
          ` : `
            <div class="row" style="justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px">
              <span class="small">🔒 <b>Đăng nhập tài khoản</b> để bôi đen highlight khi làm bài & xem lại tất cả các đoạn đã đánh dấu.</span>
              <button type="button" class="soft" id="exLoginBtn" style="font-size:12px;padding:5px 10px">🔐 Đăng nhập</button>
            </div>
          `}
        </div>
      </div>

      ${result ? `
        <div class="panel swm-ex-score-banner" style="margin-bottom:12px">
          <div class="row" style="justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
            <div>
              <h3 style="margin:0;color:#15803D">🎉 Hoàn thành bài tập — ${result.correct}/${result.total} câu đúng (${result.accuracyPct}%)</h3>
              <p class="small" style="margin:4px 0 0">
                🏅 Ước tính IELTS Band: <b>${result.band.toFixed(1)}</b> · ⏱ Thời gian: <b>${fmtClock(result.elapsedSec)}</b> ·
                ${result.missedTypes.length ? `⚠️ Dạng cần ôn: <b>${result.missedTypes.map(escH).join(', ')}</b>` : '✨ Xuất sắc — không sai dạng bài nào!'}
              </p>
              <p class="small" style="margin:3px 0 0;color:#6D28D9">✅ Đã tự động đồng bộ điểm số & Band vào <b>IELTS Tracker</b> để cập nhật biểu đồ tiến độ!</p>
            </div>
            <div class="row" style="gap:6px">
              <button type="button" class="soft" id="exViewTrackerBtn">📈 Mở IELTS Tracker</button>
              <button type="button" class="secondary" id="exRetryBtn">↺ Làm lại</button>
            </div>
          </div>
        </div>
      ` : ''}

      <div class="swm-ex-split">
        <!-- LEFT: PASSAGE / SCRIPT + SAVED HIGHLIGHTS -->
        <div class="panel">
          <div class="row" style="justify-content:space-between;align-items:center;margin-bottom:8px;gap:6px;flex-wrap:wrap">
            <h4 style="margin:0">${ex.skill === 'Listening' ? '📄 Audio Script (Transcript gốc)' : '📖 Bài đọc (Passage)'}</h4>
            ${ex.skill === 'Listening' ? `<button type="button" class="soft" id="exToggleScriptBtn" style="font-size:12px">${showScript ? '🙈 Ẩn Script' : '👁️ Hiện Script'}</button>` : ''}
          </div>

          ${showScript ? `
            <div id="exPassageBox" class="swm-ex-passage">${renderHighlightedPassage(ex.passage, exHighlights)}</div>
          ` : `
            <div class="empty" style="margin:8px 0">
              🎧 Script đang ẩn để bạn luyện nghe chuẩn IELTS.<br>
              Bấm <b>👁️ Hiện Script</b> hoặc hoàn thành bài để xem toàn bộ transcript & dẫn chứng nhé!
            </div>
          `}

          <div style="margin-top:14px;padding-top:12px;border-top:1px dashed var(--line)">
            <h4 style="margin:0 0 8px;font-size:14px">✨ Highlight Keywords, Synonyms/Antonyms, Structures, Idioms & Collocations</h4>
            <div style="display:flex;flex-direction:column;gap:6px">
              ${ex.highlightsGuide.map(g => `
                <div class="swm-ex-guide-item">
                  <span class="pill" style="font-size:11px">${escH(g.type)}</span>
                  <strong style="margin-left:4px">${escH(g.text)}</strong>
                  <div class="small" style="margin-top:2px">${escH(g.note)}</div>
                </div>
              `).join('')}
            </div>
          </div>

          ${exHighlights.length ? `
            <div style="margin-top:14px;padding-top:12px;border-top:1px dashed var(--line)">
              <div class="row" style="justify-content:space-between;align-items:center;margin-bottom:6px">
                <h4 style="margin:0;font-size:14px">📌 Highlight đã lưu của tôi (${exHighlights.length})</h4>
              </div>
              <div style="display:flex;flex-direction:column;gap:6px">
                ${exHighlights.map(hl => {
                  const meta = HL_COLORS.find(c => c.id === hl.color) || HL_COLORS[0];
                  return `
                    <div class="row" style="justify-content:space-between;align-items:center;gap:6px;background:${meta.bg};padding:6px 10px;border-radius:10px;border-left:3px solid ${meta.border}">
                      <div style="font-size:13px"><b>${escH(hl.text)}</b> <span class="small">(${meta.label})</span></div>
                      <button type="button" class="icon" data-delhl="${escH(hl.id)}" title="Xóa highlight" style="font-size:12px">✕</button>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          ` : ''}
        </div>

        <!-- RIGHT: STUDY4 QUESTION PALETTE + WORD BANK + QUESTIONS + SUBMIT -->
        <div class="panel">
          <div class="row" style="justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">
            <h4 style="margin:0">📝 Câu hỏi thực hành (${ex.questions.length} câu)</h4>
            <div class="swm-qpal-bar">
              ${ex.questions.map(q => {
                const answered = !!(userAnswers[q.id] && String(userAnswers[q.id]).trim());
                const cls = result ? (checkAnswer(q, userAnswers[q.id]) ? 'is-ok' : 'is-wrong') : (answered ? 'is-ans' : '');
                return `<button type="button" class="swm-qpal-dot ${cls}" data-qjump="qcard_${q.id}" title="Đi tới Câu ${q.num}">${q.num}</button>`;
              }).join('')}
            </div>
          </div>

          ${!logged ? `
            <div class="swm-ex-auth-gate" style="margin-bottom:10px">
              <span>🔒 <b>Đăng nhập tài khoản</b> để làm bài tập, bấm chọn Word Bank, Highlight & lưu điểm vào IELTS Tracker.</span>
              <button type="button" class="soft" id="exLoginGateBtn" style="font-size:12px;padding:5px 12px">🔐 Đăng nhập ngay</button>
            </div>
          ` : ''}

          ${Array.isArray(ex.wordBank) && ex.wordBank.length ? `
            <div class="swm-wb-box" style="margin-bottom:12px">
              <div class="small" style="font-weight:700;color:#1D4ED8;margin-bottom:6px">📘 Word Bank (Bấm vào từ để tự động điền vào ô trống đang chọn):</div>
              <div class="row" style="gap:6px;flex-wrap:wrap">
                ${ex.wordBank.map(w => {
                  const cleanW = w.replace(/\s*\([^)]*\)\s*$/, '').trim();
                  const used = Object.values(userAnswers).some(v => String(v || '').toLowerCase().trim() === cleanW.toLowerCase());
                  return `<button type="button" class="swm-wb-chip ${used ? 'is-used' : ''}" data-wbword="${escH(cleanW)}" ${(!logged || result) ? 'disabled' : ''}>${escH(w)}</button>`;
                }).join('')}
              </div>
            </div>
          ` : ''}

          <div style="display:flex;flex-direction:column;gap:12px">
            ${ex.questions.map(q => {
              const val = userAnswers[q.id] || '';
              const isOk = result ? checkAnswer(q, val) : null;
              const locked = !logged || !!result;
              return `
                <div id="qcard_${q.id}" class="swm-ex-qcard ${result ? (isOk ? 'is-ok' : 'is-wrong') : ''}">
                  <div class="row" style="justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px">
                    <strong>Câu ${q.num}</strong>
                    <span class="chip">${escH(q.qType)}</span>
                  </div>
                  <div style="font-size:14px;line-height:1.5;margin-bottom:8px">${escH(q.prompt)}</div>

                  ${q.kind === 'tfng' ? `
                    <div class="row" style="gap:6px;flex-wrap:wrap">
                      ${['TRUE', 'FALSE', 'NOT GIVEN'].map(opt => `
                        <label class="swm-ex-opt ${val === opt ? 'selected' : ''}">
                          <input type="radio" name="q_${q.id}" value="${opt}" ${val === opt ? 'checked' : ''} ${locked ? 'disabled' : ''}>
                          <span>${opt}</span>
                        </label>
                      `).join('')}
                    </div>
                  ` : q.kind === 'mcq' ? `
                    <div style="display:flex;flex-direction:column;gap:6px">
                      ${q.options.map(opt => {
                        const letter = opt.charAt(0);
                        return `
                          <label class="swm-ex-opt ${val === letter ? 'selected' : ''}">
                            <input type="radio" name="q_${q.id}" value="${letter}" ${val === letter ? 'checked' : ''} ${locked ? 'disabled' : ''}>
                            <span>${escH(opt)}</span>
                          </label>
                        `;
                      }).join('')}
                    </div>
                  ` : `
                    <input type="text" class="swm-ex-gap-in" data-gapq="${q.id}" value="${escH(val)}" placeholder="${logged ? 'Nhập hoặc bấm chọn từ ở Word Bank...' : 'Đăng nhập để điền đáp án...'}" ${locked ? 'disabled' : ''}>
                  `}

                  ${result ? `
                    <div class="swm-ex-explain">
                      <div style="font-weight:700;margin-bottom:4px;color:${isOk ? '#15803D' : '#B91C1C'}">
                        ${isOk ? '✅ Chính xác!' : `❌ Chưa đúng · Bạn điền: "${escH(val || '(bỏ trống)')}" · Đáp án đúng: "${escH(q.answer)}"`}
                      </div>
                      <div style="font-size:13px;line-height:1.55"><b>💡 ${isOk ? 'Tại sao ĐÚNG' : 'Tại sao SAI & Cách sửa'}:</b> ${escH(isOk ? q.explainRight : q.explainWrong)}</div>
                      <div style="font-size:12.5px;margin-top:4px;color:#374151"><b>📍 Dẫn chứng / Ngữ cảnh:</b> “${escH(q.evidence)}”</div>
                      <div style="font-size:12.5px;margin-top:4px;color:#6D28D9"><b>🎯 Mẹo IELTS:</b> ${escH(q.tip)}</div>
                    </div>
                  ` : ''}
                </div>
              `;
            }).join('')}
          </div>

          ${!result ? `
            <div class="row" style="justify-content:flex-end;margin-top:14px;gap:8px">
              <button type="button" id="exSubmitBtn" style="padding:10px 20px;font-weight:700" ${!logged ? 'disabled title="Đăng nhập để nộp bài"' : ''}>✅ Nộp bài, Chấm điểm & Lưu vào IELTS Tracker</button>
            </div>
          ` : ''}
        </div>
      </div>
    `;

    // Wire Back & Timer
    container.querySelector('#exBackBtn').onclick = () => { stopTimer(); activeExId = ''; renderExercises(container); };
    container.querySelector('#exTimerToggle').onclick = () => {
      if (timerRunning) stopTimer(); else startTimer();
      renderExerciseRunner(container, ex);
    };
    container.querySelector('#exTimerReset').onclick = () => {
      timerSec = 0;
      const el = document.getElementById('swmExClock');
      if (el) el.textContent = fmtClock(0);
    };

    const sendDict = container.querySelector('#exSendDictBtn');
    if (sendDict) {
      sendDict.onclick = () => {
        stopTimer();
        if (window.SWM_IELTS_PRACTICE && typeof SWM_IELTS_PRACTICE.openDictationForListening === 'function') {
          SWM_IELTS_PRACTICE.openDictationForListening(ex.listeningTestId, 0);
        }
      };
    }

    const stopAudBtn = container.querySelector('#exStopAudioBtn');
    if (stopAudBtn) {
      stopAudBtn.onclick = () => {
        if (window.SWM_TTS) SWM_TTS.stop();
        const aEl = container.querySelector('#exAudioEl');
        if (aEl) { try { aEl.pause(); aEl.currentTime = 0; } catch (_) {} }
      };
    }
    const spkPasBtn = container.querySelector('#exSpeakPassageBtn');
    if (spkPasBtn) {
      spkPasBtn.onclick = () => {
        if (window.SWM_TTS) SWM_TTS.speak(ex.passage, { kind: 'sentence' });
      };
    }

    const toggleScript = container.querySelector('#exToggleScriptBtn');
    if (toggleScript) {
      toggleScript.onclick = () => { showScriptMap[ex.id] = !showScriptMap[ex.id]; renderExerciseRunner(container, ex); };
    }

    const loginBtn = container.querySelector('#exLoginBtn');
    if (loginBtn) {
      loginBtn.onclick = () => {
        if (window.SWMFirebase && typeof SWMFirebase.openAuthModal === 'function') SWMFirebase.openAuthModal();
        else document.getElementById('swmAuthPill')?.click();
      };
    }

    // Wire text selection for Authenticated Highlighting
    const pBox = container.querySelector('#exPassageBox');
    if (pBox && logged) {
      pBox.addEventListener('mouseup', () => {
        const selText = String(window.getSelection ? window.getSelection().toString() : '').trim();
        if (selText.length >= 2 && selText.length <= 220) {
          pendingSelection = { exId: ex.id, text: selText };
          const pop = container.querySelector('#exHlPopup');
          if (pop) {
            pop.classList.remove('hidden');
            const lbl = pop.querySelector('b');
            if (lbl) lbl.textContent = selText.slice(0, 48);
          }
        }
      });
    }

    container.querySelectorAll('[data-hlcol]').forEach(b => {
      b.onclick = () => {
        if (!pendingSelection || !pendingSelection.text) return;
        const all = loadHighlights();
        all.unshift({
          id: 'hl-' + Date.now().toString(36),
          exId: ex.id,
          text: pendingSelection.text,
          color: b.dataset.hlcol,
          createdAt: new Date().toISOString()
        });
        saveHighlights(all);
        pendingSelection = null;
        try { window.getSelection()?.removeAllRanges(); } catch (_) {}
        SWM.toast('Đã lưu Highlight ✓', 'ok');
        renderExerciseRunner(container, ex);
      };
    });

    container.querySelectorAll('[data-delhl]').forEach(b => {
      b.onclick = () => {
        saveHighlights(loadHighlights().filter(h => h.id !== b.dataset.delhl));
        renderExerciseRunner(container, ex);
      };
    });

    // Wire Answer Inputs, Study4 Palette Jump & Clickable Word Bank
    let lastFocusedGapId = '';
    container.querySelectorAll('[data-qjump]').forEach(b => {
      b.onclick = () => { document.getElementById(b.dataset.qjump)?.scrollIntoView({ behavior: 'smooth', block: 'center' }); };
    });
    const gateLoginBtn = container.querySelector('#exLoginGateBtn');
    if (gateLoginBtn) {
      gateLoginBtn.onclick = () => {
        if (window.SWMFirebase && typeof SWMFirebase.openAuthModal === 'function') SWMFirebase.openAuthModal();
        else document.getElementById('swmAuthPill')?.click();
      };
    }
    container.querySelectorAll('[data-gapq]').forEach(inp => {
      inp.onfocus = () => { lastFocusedGapId = inp.dataset.gapq; };
      inp.oninput = () => {
        userAnswers[inp.dataset.gapq] = inp.value;
        const dot = container.querySelector(`[data-qjump="qcard_${inp.dataset.gapq}"]`);
        if (dot) dot.classList.toggle('is-ans', !!inp.value.trim());
      };
    });
    container.querySelectorAll('[data-wbword]').forEach(btn => {
      btn.onclick = () => {
        if (!logged || result) return;
        const word = btn.dataset.wbword;
        const gapInputs = [...container.querySelectorAll('[data-gapq]')];
        let target = gapInputs.find(i => i.dataset.gapq === lastFocusedGapId);
        if (!target || target.value.trim()) target = gapInputs.find(i => !i.value.trim()) || gapInputs[0];
        if (!target) return;
        target.value = word;
        userAnswers[target.dataset.gapq] = word;
        const dot = container.querySelector(`[data-qjump="qcard_${target.dataset.gapq}"]`);
        if (dot) dot.classList.add('is-ans');
        btn.classList.add('is-used');
        const nextEmpty = gapInputs.find(i => !i.value.trim());
        if (nextEmpty) { lastFocusedGapId = nextEmpty.dataset.gapq; nextEmpty.focus(); }
      };
    });
    container.querySelectorAll('input[type="radio"]').forEach(inp => {
      inp.onchange = () => {
        const qId = inp.name.replace(/^q_/, '');
        userAnswers[qId] = inp.value;
        inp.closest('.swm-ex-qcard')?.querySelectorAll('.swm-ex-opt').forEach(l => l.classList.remove('selected'));
        inp.closest('.swm-ex-opt')?.classList.add('selected');
        const dot = container.querySelector(`[data-qjump="qcard_${qId}"]`);
        if (dot) dot.classList.add('is-ans');
      };
    });

    // Wire Submit -> Grade + Save to IELTS Tracker
    const submitBtn = container.querySelector('#exSubmitBtn');
    if (submitBtn) {
      submitBtn.onclick = () => {
        stopTimer();
        let correct = 0;
        const missedTypes = [];
        ex.questions.forEach(q => {
          if (checkAnswer(q, userAnswers[q.id])) correct++;
          else if (!missedTypes.includes(q.qType)) missedTypes.push(q.qType);
        });
        const total = ex.questions.length;
        const accuracyPct = Math.round((correct / total) * 100);
        const band = calcBandFromScore(correct, total, ex.skill);
        const elapsedSec = Math.max(1, timerSec);
        const minutes = Math.max(1, Math.round(elapsedSec / 60));

        const summary = {
          id: 'att-' + Date.now().toString(36),
          exId: ex.id,
          skill: ex.skill,
          title: ex.title,
          correct,
          total,
          accuracyPct,
          band,
          elapsedSec,
          missedTypes,
          completedAt: new Date().toISOString()
        };
        submittedMap[ex.id] = summary;
        saveAttempts([summary, ...loadAttempts()]);

        // Auto-save to IELTS Tracker (SWM.getIeltsTests / SWM.saveIeltsTests)
        if (window.SWM && typeof SWM.getIeltsTests === 'function' && typeof SWM.saveIeltsTests === 'function') {
          const tests = SWM.getIeltsTests();
          tests.unshift({
            id: 'it-pw-' + Date.now(),
            skill: ex.skill,
            book: 'Pathways 3e Level 1',
            testNum: ex.unitLabel,
            date: SWM.todayKey(),
            totalQuestions: total,
            attempted: total,
            correct,
            incorrect: total - correct,
            unanswered: 0,
            completionPct: 100,
            accuracyPct,
            band,
            parts: [correct],
            minutes,
            missedTypes,
            mistakes: missedTypes.length ? `Cần ôn: ${missedTypes.join(', ')}` : 'Không sai câu nào!',
            notes: `Tự động lưu từ Kho Bài Tập IELTS (${ex.title})`,
            createdAt: new Date().toISOString()
          });
          SWM.saveIeltsTests(tests);
          if (typeof SWM.addSession === 'function') {
            SWM.addSession({
              date: SWM.todayKey(),
              minutes,
              lang: 'en',
              skill: ex.skill.toLowerCase(),
              note: `${ex.unitLabel} — ${ex.title} (${correct}/${total}, Band ${band})`
            });
          }
        }

        SWM.toast(`Hoàn thành ${correct}/${total} (Band ${band.toFixed(1)}) — Đã lưu vào IELTS Tracker ♡`, 'ok');
        renderExerciseRunner(container, ex);
      };
    }

    const viewTrBtn = container.querySelector('#exViewTrackerBtn');
    if (viewTrBtn) viewTrBtn.onclick = () => { if (typeof setView === 'function') setView('tracker'); };
    const retryBtn = container.querySelector('#exRetryBtn');
    if (retryBtn) {
      retryBtn.onclick = () => {
        delete submittedMap[ex.id];
        ex.questions.forEach(q => { delete userAnswers[q.id]; });
        timerSec = 0;
        startTimer();
        renderExerciseRunner(container, ex);
      };
    }
  }

  // ===== FILTERABLE IELTS TIPS TABLE INSIDE UNIFIED IELTS WORKSPACE =====
  let tipsSkillFilter = 'all';
  let tipsQuery = '';
  function renderIeltsTipsTab(container) {
    if (!container) return;
    const allNotes = (window.SWM && typeof SWM.getNotes === 'function') ? SWM.getNotes() : [];
    const getTipGuide = n => String(n.content || n.steps || n.explanation || n.notes || '').trim();
    const tips = allNotes.filter(n => n && !n.deleted && n.type === 'tips' && getTipGuide(n).length > 0);
    const q = tipsQuery.trim().toLowerCase();

    const matchesSkill = (n, sk) => {
      if (sk === 'all') return true;
      const hay = `${n.skill || ''} ${n.topic || ''} ${(n.tags || []).join(' ')} ${n.title || ''}`.toLowerCase();
      return hay.includes(sk.toLowerCase());
    };

    const filtered = tips.filter(n => {
      if (!matchesSkill(n, tipsSkillFilter)) return false;
      if (q && !`${n.title} ${getTipGuide(n)} ${n.topic} ${n.source}`.toLowerCase().includes(q)) return false;
      return true;
    });

    const skills = [
      { id: 'all', label: '📚 Tất cả', cnt: tips.length },
      { id: 'Listening', label: '🎧 Listening', cnt: tips.filter(n => matchesSkill(n, 'Listening')).length },
      { id: 'Reading', label: '📖 Reading', cnt: tips.filter(n => matchesSkill(n, 'Reading')).length },
      { id: 'Writing', label: '✍️ Writing', cnt: tips.filter(n => matchesSkill(n, 'Writing')).length },
      { id: 'Speaking', label: '🗣️ Speaking', cnt: tips.filter(n => matchesSkill(n, 'Speaking')).length }
    ];

    container.innerHTML = `
      <div class="panel">
        <div class="row" style="justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
          <div>
            <h3 style="margin:0">🎯 Bảng Mẹo Làm Bài IELTS (IELTS Tips Table — ${filtered.length}/${tips.length})</h3>
            <p class="small" style="margin:3px 0 0">Tổng hợp chiến thuật làm bài chuẩn 4 kỹ năng từ Pathways 3rd Edition & IELTS thực chiến.</p>
          </div>
          <input id="ieltsTipsQ" value="${escH(tipsQuery)}" placeholder="🔍 Tìm mẹo (TFNG, Skimming, Distractors, PEEL...)" style="max-width:280px">
        </div>

        <div class="chips" style="margin:0 0 12px">
          ${skills.map(s => `
            <button type="button" class="swm-mini-btn ${tipsSkillFilter === s.id ? 'active' : ''}" data-tskill="${s.id}">
              ${s.label} <span style="opacity:.75">(${s.cnt})</span>
            </button>
          `).join('')}
        </div>

        ${filtered.length ? `
          <div class="swm-table-wrap">
            <table class="swm-tips-table">
              <thead>
                <tr>
                  <th style="width:120px">Kỹ năng</th>
                  <th style="width:240px">Chiến thuật / Tip</th>
                  <th>Hướng dẫn áp dụng khi làm bài</th>
                  <th class="swm-hide-sm" style="width:145px">Nguồn</th>
                </tr>
              </thead>
              <tbody>
                ${filtered.map(t => {
                  const sk = /listen/i.test(t.skill || t.topic) ? 'Listening'
                    : /read/i.test(t.skill || t.topic) ? 'Reading'
                    : /writ/i.test(t.skill || t.topic) ? 'Writing'
                    : /speak/i.test(t.skill || t.topic) ? 'Speaking' : 'IELTS';
                  return `
                    <tr>
                      <td><span class="pill swm-sk-pill swm-sk-${sk.toLowerCase()}">${sk === 'Listening' ? '🎧' : sk === 'Reading' ? '📖' : sk === 'Writing' ? '✍️' : sk === 'Speaking' ? '🗣️' : '🎯'} ${sk}</span></td>
                      <td><strong>${escH(t.title)}</strong><div class="small">${escH(t.topic || '')}</div></td>
                      <td style="line-height:1.55;font-size:13.5px">${escH(getTipGuide(t))}</td>
                      <td class="swm-hide-sm small">${escH(t.source || 'IELTS')}</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        ` : '<div class="empty">Không tìm thấy IELTS Tip nào khớp bộ lọc.</div>'}
      </div>
    `;

    container.querySelectorAll('[data-tskill]').forEach(b => {
      b.onclick = () => { tipsSkillFilter = b.dataset.tskill; renderIeltsTipsTab(container); };
    });
    const qIn = container.querySelector('#ieltsTipsQ');
    if (qIn) {
      qIn.oninput = () => {
        tipsQuery = qIn.value;
        renderIeltsTipsTab(container);
        const refocus = container.querySelector('#ieltsTipsQ');
        if (refocus) { refocus.focus(); refocus.setSelectionRange(refocus.value.length, refocus.value.length); }
      };
    }
  }

  window.SWM_IELTS_EXERCISES = {
    renderExercises,
    renderIeltsTipsTab,
    getAllExercises,
    getCount: () => getAllExercises().length,
    EXERCISES,
    count: EXERCISES.length
  };
})();
