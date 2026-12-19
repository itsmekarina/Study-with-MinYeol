/* ===== StudywithMinYeol sm-v44: Authentic Pathways 3e Level 1 Student's Book Interactive Exercises (Units 1–10) =====
 * Extracted verbatim from PLATINUM Reading Writing SB.pdf (Pages 9, 37, 57, 77, 97, 117, 137, 157, 185, 206):
 *  - Real Word Bank Fill-in-the-Blank ("BUILD VOCABULARY") & Definition MCQ exercises for ALL 10 Units!
 *  - Every question includes detailed Vietnamese "Tại sao ĐÚNG" & "Tại sao SAI" explanations + Grammar/Vocab Tip.
 *  - All target words are already synced in English Vocabulary Bank (`englishPocketV3`).
 */
(() => {
  const SB_EXERCISES = [
    // ===== UNIT 1 · READING 1 (EXACTLY MATCHING STUDENT'S BOOK PAGE 4 / HÌNH 5) =====
    {
      id: 'sb-u1-r1',
      skill: 'Reading',
      unit: 1,
      unitLabel: 'Unit 1 · Reading 1 (SB p.4)',
      title: 'Unit 1 — Build Vocabulary: Life in a Day (Word Bank & Context)',
      topic: 'Daily Life & Culture',
      questionTypes: ['Build Vocabulary (Word Bank)', 'Context Clues'],
      recommendedMin: 8,
      audioUrl: './audio/pathways/pw-rw-u1-p1.mp3',
      listeningTestId: '',
      wordBank: ['extraordinary (adj)', 'normal (adj)', 'project (n)', 'similar (adj)', 'team (n)', 'communicate (v)', 'connect (v)', 'explain (v)', 'produce (v)', 'take care of (phr)'],
      passage: `PREPARING TO READ — UNIT 1: LIFE IN A DAY (Student's Book p.4)\n\nPart A — Word Bank:\nextraordinary (adj) · normal (adj) · project (n) · similar (adj) · team (n)\n\nPart B — Definitions & Context:\n• If you communicate, you share information, usually by speaking or writing.\n• When you connect two people or things, you bring them together.\n• If you explain something to someone, you make it clear and easy to understand.\n• When you produce something, you make it.\n• If you take care of people, you make sure they have everything they need.`,
      highlightsGuide: [
        { type: 'Word Form', text: 'extraordinary (adj) / normal (adj) / similar (adj)', note: 'Tính từ đứng sau động từ "is / are" để miêu tả tính chất.' },
        { type: 'Collocation', text: 'work together on a project / take care of / communicate by email', note: 'Cụm từ ăn điểm cho IELTS Speaking & Writing chủ đề Daily Life.' },
        { type: 'Tip', text: 'Chú ý chia động từ ngôi thứ 3 số ít ở Hiện tại đơn (VD: my teacher explains)!', note: 'Bẫy chia động từ rất hay gặp trong Gap Fill.' }
      ],
      questions: [
        {
          id: 'u1q1', num: 1, qType: 'Build Vocabulary (Word Bank)', kind: 'gap',
          prompt: 'If something is _____________, it is wonderful and unusual.',
          answer: 'extraordinary', accept: ['extraordinary'],
          evidence: 'wonderful and unusual = extraordinary (phi thường, khác thường)',
          explainRight: 'Chính xác! "extraordinary" (adj) mang nghĩa phi thường, tuyệt vời và khác thường — khớp hoàn toàn với "wonderful and unusual".',
          explainWrong: 'Cần một tính từ (adj) mang nghĩa "wonderful and unusual" (tuyệt vời và khác thường) → đáp án là "extraordinary", không phải "normal" (bình thường).',
          tip: 'Gốc từ: extra (vượt ngoài) + ordinary (bình thường) = extraordinary (phi thường).'
        },
        {
          id: 'u1q2', num: 2, qType: 'Build Vocabulary (Word Bank)', kind: 'gap',
          prompt: 'A(n) _____________ is a group of people who work together (blank 1).',
          answer: 'team', accept: ['team'],
          evidence: 'a group of people who work together = team (đội, nhóm)',
          explainRight: 'Chính xác! "team" (n) là một nhóm người làm việc cùng nhau.',
          explainWrong: 'Sau "A(n)" cần danh từ số ít chỉ "a group of people who work together" → đáp án là "team".',
          tip: 'Nhận diện định nghĩa: "a group of people who work together" luôn chỉ "team".'
        },
        {
          id: 'u1q3', num: 3, qType: 'Build Vocabulary (Word Bank)', kind: 'gap',
          prompt: 'A(n) team is a group of people who work together, for example, on a(n) _____________. (blank 2)',
          answer: 'project', accept: ['project'],
          evidence: 'work together on a project = cùng làm một dự án',
          explainRight: 'Chính xác! Collocation chuẩn: "work on a project" (cùng thực hiện một dự án).',
          explainWrong: 'Sau giới từ "on a(n)" cần danh từ chỉ công việc/dự án làm chung → "project".',
          tip: 'Nhớ cụm cố định: work on a project.'
        },
        {
          id: 'u1q4', num: 4, qType: 'Build Vocabulary (Word Bank)', kind: 'gap',
          prompt: 'If something is _____________, it is usual and not very special.',
          answer: 'normal', accept: ['normal'],
          evidence: 'usual and not very special = normal (bình thường)',
          explainRight: 'Chính xác! "normal" (adj) = thông thường, không có gì quá đặc biệt ("usual and not very special").',
          explainWrong: 'Từ đồng nghĩa trực tiếp của "usual and not very special" trong Word Bank là "normal".',
          tip: 'Cặp trái nghĩa quan trọng: normal ↔ extraordinary.'
        },
        {
          id: 'u1q5', num: 5, qType: 'Build Vocabulary (Word Bank)', kind: 'gap',
          prompt: 'If two things are _____________, they are nearly, but not exactly, the same.',
          answer: 'similar', accept: ['similar'],
          evidence: 'nearly, but not exactly, the same = similar (tương tự)',
          explainRight: 'Chính xác! "similar" (adj) nghĩa là gần giống nhau nhưng không hoàn toàn y hệt.',
          explainWrong: 'Đọc kỹ định nghĩa "nearly, but not exactly, the same" → đáp án duy nhất khớp là "similar".',
          tip: 'Trong IELTS Writing Task 1, dùng "be similar to" để so sánh số liệu gần bằng nhau.'
        },
        {
          id: 'u1q6', num: 6, qType: 'Context Clues', kind: 'gap',
          prompt: 'Social media sites, such as Instagram, _____________ people from all over the world.',
          answer: 'connect', accept: ['connect'],
          evidence: 'When you connect two people or things, you bring them together.',
          explainRight: 'Chính xác! Chủ ngữ số nhiều "Social media sites" → dùng động từ nguyên mẫu "connect" (kết nối mọi người).',
          explainWrong: 'Ngữ cảnh mạng xã hội đưa mọi người lại gần nhau = "connect". Chủ ngữ số nhiều nên không thêm -s.',
          tip: 'Xác định chủ ngữ chính "sites" (số nhiều) trước khi chia động từ.'
        },
        {
          id: 'u1q7', num: 7, qType: 'Context Clues', kind: 'gap',
          prompt: 'When I don’t understand a grammar point, my teacher _____________ it to me.',
          answer: 'explains', accept: ['explains', 'explain'],
          evidence: 'If you explain something to someone, you make it clear and easy to understand.',
          explainRight: 'Chính xác! "explain something to someone" (giải thích cho ai hiểu), chia ngôi 3 số ít với "my teacher" → "explains".',
          explainWrong: 'Khi không hiểu ngữ pháp, giáo viên làm cho dễ hiểu = "explain". Nhớ chia số ít: "explains"!',
          tip: 'Cấu trúc chuẩn: explain + sth + to + sb (KHÔNG dùng "explain me").'
        },
        {
          id: 'u1q8', num: 8, qType: 'Context Clues', kind: 'gap',
          prompt: 'I _____________ my baby brother when my parents are working.',
          answer: 'take care of', accept: ['take care of'],
          evidence: 'If you take care of people, you make sure they have everything they need.',
          explainRight: 'Chính xác! Cụm động từ "take care of" = chăm sóc (em trai nhỏ khi bố mẹ đi làm).',
          explainWrong: 'Cụm từ mang nghĩa chăm sóc người thân là "take care of" (đồng nghĩa: look after).',
          tip: 'Chủ ngữ "I" → giữ nguyên "take care of".'
        },
        {
          id: 'u1q9', num: 9, qType: 'Context Clues', kind: 'gap',
          prompt: 'Pixar and Disney _____________ a lot of movies and TV shows.',
          answer: 'produce', accept: ['produce'],
          evidence: 'When you produce something, you make it.',
          explainRight: 'Chính xác! "produce" = sản xuất phim và chương trình TV. Hai hãng (số nhiều) → "produce".',
          explainWrong: 'Ngữ cảnh hãng phim làm ra phim ảnh → dùng "produce".',
          tip: 'Họ từ hay: produce (v) → production (n) → product (n) → productive (adj).'
        },
        {
          id: 'u1q10', num: 10, qType: 'Context Clues', kind: 'gap',
          prompt: 'I usually _____________ with my boss by email.',
          answer: 'communicate', accept: ['communicate'],
          evidence: 'If you communicate, you share information, usually by speaking or writing.',
          explainRight: 'Chính xác! "communicate with sb by email" = giao tiếp/trao đổi với sếp qua email.',
          explainWrong: 'Có dấu hiệu giới từ "with my boss by email" → động từ đúng là "communicate".',
          tip: 'Nhớ cặp giới từ chuẩn: communicate WITH someone BY email/phone.'
        }
      ]
    },

    // ===== UNIT 2 · READING 1 (SB p.24) =====
    {
      id: 'sb-u2-r1',
      skill: 'Reading',
      unit: 2,
      unitLabel: 'Unit 2 · Reading 1 (SB p.24)',
      title: 'Unit 2 — Build Vocabulary: Education & Motivation',
      topic: 'Education & Memories',
      questionTypes: ['Build Vocabulary (Word Bank)', 'Multiple Choice'],
      recommendedMin: 8,
      audioUrl: '',
      listeningTestId: '',
      wordBank: ['primary school', 'decide', 'government', 'free', 'attend'],
      passage: `PREPARING TO READ — UNIT 2: KEEP GOING! (Student's Book p.24)\n\nResearch shows that a good education helps children be successful. Sadly, many children are not able to attend school. One reason is that the governments of many poorer countries do not have money for school facilities. Whiteboards, desks, and school buildings are not free. Also, some people believe that education—even primary school—is more important for boys than for girls. As a result, families often decide to keep their daughters at home.`,
      highlightsGuide: [
        { type: 'Collocation', text: 'attend school / primary school / start their own business', note: 'Từ vựng cốt lõi chủ đề IELTS Education.' },
        { type: 'Structure', text: 'decide + to-V / inspire sb + to-V', note: 'Động từ đi với to-infinitive (Pathways Grammar U2).' },
        { type: 'Tip', text: 'Đọc ngữ cảnh cả câu xung quanh từ in xanh để đoán đúng nghĩa trắc nghiệm.', note: 'Kỹ năng Context Clues cho IELTS Reading.' }
      ],
      questions: [
        {
          id: 'u2q1', num: 1, qType: 'Build Vocabulary (Word Bank)', kind: 'gap',
          prompt: '(n) usually the first three to six years of school → _____________',
          answer: 'primary school', accept: ['primary school'],
          evidence: 'education—even primary school—is more important for boys than for girls.',
          explainRight: 'Chính xác! "primary school" = trường tiểu học (những năm học đầu tiên).',
          explainWrong: 'Định nghĩa "the first three to six years of school" chỉ bậc tiểu học → "primary school".',
          tip: 'Hệ thống giáo dục: primary school → secondary/high school → university.'
        },
        {
          id: 'u2q2', num: 2, qType: 'Build Vocabulary (Word Bank)', kind: 'gap',
          prompt: '(v) to choose something after thinking about it → _____________',
          answer: 'decide', accept: ['decide'],
          evidence: 'families often decide to keep their daughters at home.',
          explainRight: 'Chính xác! "decide" (v) = quyết định sau khi cân nhắc.',
          explainWrong: 'Động từ mang nghĩa "chọn lựa sau khi suy nghĩ" trong đoạn văn là "decide".',
          tip: 'Cấu trúc: decide + to V (quyết định làm gì).'
        },
        {
          id: 'u2q3', num: 3, qType: 'Build Vocabulary (Word Bank)', kind: 'gap',
          prompt: '(n) the group of people who control and organize a country → _____________',
          answer: 'government', accept: ['government', 'governments'],
          evidence: 'the governments of many poorer countries do not have money for school facilities.',
          explainRight: 'Chính xác! "government" = chính phủ (cơ quan điều hành đất nước).',
          explainWrong: 'Danh từ chỉ bộ máy điều hành quốc gia là "government".',
          tip: 'Chú ý chính tả có chữ "n": gover-n-ment (rất hay viết thiếu chữ n trong IELTS!).'
        },
        {
          id: 'u2q4', num: 4, qType: 'Build Vocabulary (Word Bank)', kind: 'gap',
          prompt: '(v) to go to a place, such as school or work, regularly → _____________',
          answer: 'attend', accept: ['attend'],
          evidence: 'many children are not able to attend school.',
          explainRight: 'Chính xác! "attend school" = đi học đều đặn (KHÔNG dùng "attend to school").',
          explainWrong: 'Động từ trang trọng thay cho "go to school regularly" là "attend".',
          tip: 'Lưu ý: attend + N trực tiếp (attend class / attend university), không thêm "to".'
        },
        {
          id: 'u2q5', num: 5, qType: 'Multiple Choice', kind: 'mcq',
          prompt: 'Anna is really MOTIVATED to get a new job. She applies for at least five a week! What does "motivated" mean?',
          options: ['A. having an interest and strong drive to do something', 'B. having very high intelligence'],
          answer: 'A',
          evidence: 'She applies for at least five a week! → thể hiện quyết tâm & động lực mạnh.',
          explainRight: 'Đáp án A chính xác! Việc nộp ít nhất 5 đơn mỗi tuần chứng tỏ Anna cực kỳ có động lực ("motivated").',
          explainWrong: 'Câu sau nói cô ấy nộp 5 đơn/tuần (nỗ lực hành động), không nói về trí thông minh → chọn A.',
          tip: 'Đọc câu ngay sau để lấy manh mối ngữ cảnh (Context Clue).'
        },
        {
          id: 'u2q6', num: 6, qType: 'Multiple Choice', kind: 'mcq',
          prompt: 'My parents worked hard to start their own business. They INSPIRE me to work hard, too. What does "inspire" mean?',
          options: ['A. to make you want to do something', 'B. to learn how to do something'],
          answer: 'A',
          evidence: 'They inspire me to work hard, too.',
          explainRight: 'Đáp án A! "inspire someone to do sth" = truyền cảm hứng khiến ai đó muốn làm điều tốt đẹp.',
          explainWrong: '"inspire" mang nghĩa truyền động lực/cảm hứng (make you want to do sth), không phải "học cách làm".',
          tip: 'Cấu trúc vàng Speaking Part 2: "X really inspires me to..."'
        }
      ]
    },

    // ===== UNIT 3 · READING 1 & 2 (SB p.44 & p.50) =====
    {
      id: 'sb-u3-r1',
      skill: 'Reading',
      unit: 3,
      unitLabel: 'Unit 3 · Reading 1–2 (SB p.44)',
      title: 'Unit 3 — Build Vocabulary: Why We Buy & Online Shopping',
      topic: 'Shopping & Marketing',
      questionTypes: ['Build Vocabulary (Word Bank)', 'Context Clues'],
      recommendedMin: 8,
      audioUrl: './audio/pathways/pw-rw-u3-p1.mp3',
      listeningTestId: '',
      wordBank: ['attractive', 'instead of', 'store', 'avoid', 'percent', 'customers', 'limit', 'attitude', 'persuade', 'notice'],
      passage: `PREPARING TO READ — UNIT 3: WHY WE BUY (Student's Book p.44 & p.50)\n\nIn 2020, there were over two billion people shopping online—about 25 percent of the world’s population. Thirty years ago, there were very few online shoppers. Then, in 1994, Pizza Hut started a website that let customers order a pizza online instead of calling a restaurant. Buying food, clothes, and books online quickly became an attractive option for many people. It allowed them to shop at any time of the day and avoid busy stores.`,
      highlightsGuide: [
        { type: 'Collocation', text: 'attractive option / avoid busy stores / attract customers / change our attitude', note: 'Từ vựng cốt lõi chủ đề Shopping & Advertising.' },
        { type: 'Grammar', text: 'instead of + V-ing / N (thay vì...)', note: 'Sau "instead of" luôn dùng danh từ hoặc V-ing!' }
      ],
      questions: [
        {
          id: 'u3q1', num: 1, qType: 'Build Vocabulary (Word Bank)', kind: 'gap',
          prompt: '(adj) nice, appealing → _____________',
          answer: 'attractive', accept: ['attractive'],
          evidence: 'Buying food, clothes, and books online quickly became an attractive option.',
          explainRight: 'Chính xác! "attractive" (adj) = hấp dẫn, thu hút ("nice, appealing").',
          explainWrong: 'Tính từ đồng nghĩa với "nice, appealing" trong đoạn văn là "attractive".',
          tip: 'Họ từ: attract (v) → attractive (adj) → attraction (n).'
        },
        {
          id: 'u3q2', num: 2, qType: 'Build Vocabulary (Word Bank)', kind: 'gap',
          prompt: '(prep) in place of, as another option → _____________',
          answer: 'instead of', accept: ['instead of'],
          evidence: 'order a pizza online instead of calling a restaurant.',
          explainRight: 'Chính xác! "instead of" = thay vì (luôn đứng trước V-ing hoặc Danh từ).',
          explainWrong: 'Cụm giới từ mang nghĩa "in place of" (thay thế cho) là "instead of".',
          tip: 'Phân biệt: "instead of + N/V-ing" vs "instead" đứng riêng cuối/đầu câu.'
        },
        {
          id: 'u3q3', num: 3, qType: 'Build Vocabulary (Word Bank)', kind: 'gap',
          prompt: '(v) to stay away from something → _____________',
          answer: 'avoid', accept: ['avoid'],
          evidence: 'It allowed them to shop at any time of the day and avoid busy stores.',
          explainRight: 'Chính xác! "avoid" = tránh né (đám đông/cửa hàng đông đúc).',
          explainWrong: 'Động từ mang nghĩa "stay away from" là "avoid".',
          tip: 'Sau "avoid" luôn dùng V-ing hoặc Danh từ (avoid going / avoid busy stores).'
        },
        {
          id: 'u3q4', num: 4, qType: 'Context Clues', kind: 'gap',
          prompt: 'Credit cards have a(n) _____________ on how much money you can spend.',
          answer: 'limit', accept: ['limit'],
          evidence: 'When there is a limit on something, there is a fixed level or amount allowed.',
          explainRight: 'Chính xác! "a limit on something" = hạn mức chi tiêu của thẻ tín dụng.',
          explainWrong: 'Danh từ chỉ mức tối đa được phép chi tiêu đi với giới từ "on" là "limit".',
          tip: 'Collocation chuẩn: set a limit on / have a limit on.'
        },
        {
          id: 'u3q5', num: 5, qType: 'Context Clues', kind: 'gap',
          prompt: 'A positive online review may even _____________ us to buy an item.',
          answer: 'persuade', accept: ['persuade'],
          evidence: 'If you persuade people, you change the way they act or think.',
          explainRight: 'Chính xác! "persuade someone to do sth" = thuyết phục ai làm gì.',
          explainWrong: 'Động từ mang nghĩa thuyết phục khách hàng mua sản phẩm là "persuade".',
          tip: 'Cấu trúc: persuade + O + to-V.'
        },
        {
          id: 'u3q6', num: 6, qType: 'Context Clues', kind: 'gap',
          prompt: 'Many shopping malls don’t have windows, so people may not _____________ how much time they spend inside.',
          answer: 'notice', accept: ['notice'],
          evidence: 'When you notice something, you see or become aware of it.',
          explainRight: 'Chính xác! "notice" = nhận ra, để ý thấy (thời gian trôi qua).',
          explainWrong: 'Ngữ cảnh không có cửa sổ khiến khách không nhận ra thời gian → "notice".',
          tip: 'Đồng nghĩa học thuật: notice = become aware of.'
        }
      ]
    },

    // ===== UNIT 4 · READING 1–2 (SB p.64 & p.70) =====
    {
      id: 'sb-u4-r1',
      skill: 'Reading',
      unit: 4,
      unitLabel: 'Unit 4 · Reading 1–2 (SB p.64)',
      title: 'Unit 4 — Build Vocabulary: Green Living & Upcycling',
      topic: 'Environment & Weather',
      questionTypes: ['Build Vocabulary (Word Bank)', 'Context Clues'],
      recommendedMin: 8,
      audioUrl: '',
      listeningTestId: '',
      wordBank: ['environment', 'average', 'condition', 'healthy', 'pollute', 'create', 'damage', 'recycle', 'throw out'],
      passage: `PREPARING TO READ — UNIT 4: GREEN LIVING (Student's Book p.64 & p.70)\n\nFresh fruit and vegetables often travel hundreds of kilometers to get to your local supermarket. In fact, the average travel time from farm to store is three days. Moving fresh food long distances by truck uses a lot of gasoline, which pollutes the air. When the produce finally arrives at the stores, it is not always in great condition. Experts suggest we buy locally grown produce instead. Transporting it is less harmful to the environment, and the food has more vitamins you need to stay healthy.`,
      highlightsGuide: [
        { type: 'Collocation', text: 'protect the environment / in excellent condition / stay healthy / pollute the air', note: 'Cụm từ ăn điểm tuyệt đối cho IELTS Environment.' },
        { type: 'Phrasal Verb', text: 'throw out (vứt bỏ) / deal with (xử lý)', note: 'Cụm động từ thường xuất hiện trong bài đọc & bài nghe môi trường.' }
      ],
      questions: [
        {
          id: 'u4q1', num: 1, qType: 'Build Vocabulary (Word Bank)', kind: 'gap',
          prompt: 'Many young people are worried about protecting the _____________.',
          answer: 'environment', accept: ['environment'],
          evidence: 'Transporting it is less harmful to the environment.',
          explainRight: 'Chính xác! Collocation kinh điển: "protect the environment" (bảo vệ môi trường).',
          explainWrong: 'Sau "protecting the" cần danh từ chỉ môi trường tự nhiên → "environment".',
          tip: 'Chú ý chính tả: en-vi-ron-ment (có chữ "n" giữa o và m).'
        },
        {
          id: 'u4q2', num: 2, qType: 'Build Vocabulary (Word Bank)', kind: 'gap',
          prompt: 'This desert receives a(n) _____________ of less than five centimeters of rain a year.',
          answer: 'average', accept: ['average'],
          evidence: 'the average travel time from farm to store is three days.',
          explainRight: 'Chính xác! "an average of + số liệu" = mức trung bình (cực hay dùng trong Writing Task 1!).',
          explainWrong: 'Cụm từ cố định đi với số liệu trung bình hàng năm là "an average of".',
          tip: 'Ghi nhớ cho Task 1: "an average of + number".'
        },
        {
          id: 'u4q3', num: 3, qType: 'Build Vocabulary (Word Bank)', kind: 'gap',
          prompt: 'Although it is 100 years old, the house is in excellent _____________.',
          answer: 'condition', accept: ['condition'],
          evidence: 'it is not always in great condition.',
          explainRight: 'Chính xác! "in excellent/great condition" = vẫn ở trong tình trạng rất tốt.',
          explainWrong: 'Cụm giới từ cố định "in + adj + condition" (trong tình trạng như thế nào) → "condition".',
          tip: 'Collocation: in good/poor/excellent condition.'
        },
        {
          id: 'u4q4', num: 4, qType: 'Build Vocabulary (Word Bank)', kind: 'gap',
          prompt: 'In many cities, cars seriously _____________ the air.',
          answer: 'pollute', accept: ['pollute'],
          evidence: 'Moving fresh food long distances by truck uses a lot of gasoline, which pollutes the air.',
          explainRight: 'Chính xác! "pollute the air" = gây ô nhiễm không khí. Chủ ngữ số nhiều "cars" → giữ nguyên "pollute".',
          explainWrong: 'Cần một động từ mang nghĩa làm ô nhiễm không khí → "pollute" (không phải danh từ pollution).',
          tip: 'Phân biệt: pollute (v) — pollution (n) — polluted (adj).'
        },
        {
          id: 'u4q5', num: 5, qType: 'Context Clues', kind: 'gap',
          prompt: '(phr v) to get rid of something because you don’t want or need it → _____________',
          answer: 'throw out', accept: ['throw out', 'throw away'],
          evidence: 'reuse old furniture instead of throwing it out.',
          explainRight: 'Chính xác! "throw out" = vứt bỏ đồ không dùng nữa.',
          explainWrong: 'Cụm động từ mang nghĩa "get rid of" (vứt đi) trong Word Bank là "throw out".',
          tip: 'Đồng nghĩa: throw out = throw away = dispose of (formal).'
        }
      ]
    },

    // ===== UNIT 5 · READING 1–2 (SB p.84 & p.90) =====
    {
      id: 'sb-u5-r1',
      skill: 'Reading',
      unit: 5,
      unitLabel: 'Unit 5 · Reading 1–2 (SB p.84)',
      title: 'Unit 5 — Build Vocabulary: Food Journeys & Recipes',
      topic: 'Food & Nutrition',
      questionTypes: ['Build Vocabulary (Word Bank)', 'Context Clues'],
      recommendedMin: 8,
      audioUrl: '',
      listeningTestId: '',
      wordBank: ['culture', 'offer', 'share', 'taste', 'typical', 'argue', 'popular', 'break', 'recipe', 'ingredients'],
      passage: `PREPARING TO READ — UNIT 5: FOOD JOURNEYS (Student's Book p.84 & p.90)\n\nMany types of edible plants grow in Mediterranean countries such as Italy and Greece. People often pick these plants and use them right away while they are still fresh. They often use olive oil to prepare food—for example, fried fish and a salad of fresh vegetables.\n\nComplete the sentences below using the correct word from the Word Bank.`,
      highlightsGuide: [
        { type: 'Collocation', text: 'a typical breakfast / take a break / the taste of / share food', note: 'Cụm từ quen thuộc cho Speaking Part 1 chủ đề Food.' },
        { type: 'Word Form', text: 'four ingredients (danh từ số nhiều sau số đếm "four")', note: 'Luôn kiểm tra số ít/số nhiều ở Gap Fill!' }
      ],
      questions: [
        {
          id: 'u5q1', num: 1, qType: 'Build Vocabulary (Word Bank)', kind: 'gap',
          prompt: 'I don’t like the _____________ of black coffee. I need to put milk and sugar in it.',
          answer: 'taste', accept: ['taste'],
          evidence: 'the taste of black coffee = vị đắng của cà phê đen',
          explainRight: 'Chính xác! "the taste of..." = hương vị của món ăn/đồ uống.',
          explainWrong: 'Sau "the ... of black coffee" cần danh từ chỉ hương vị → "taste".',
          tip: '"taste" vừa là danh từ (hương vị) vừa là động từ (nếm / có vị).'
        },
        {
          id: 'u5q2', num: 2, qType: 'Build Vocabulary (Word Bank)', kind: 'gap',
          prompt: 'A(n) _____________ breakfast in Italy includes coffee and bread.',
          answer: 'typical', accept: ['typical'],
          evidence: 'typical (adj) = điển hình, tiêu biểu của một nơi/văn hóa',
          explainRight: 'Chính xác! "a typical breakfast" = bữa sáng điển hình ở Ý.',
          explainWrong: 'Trước danh từ "breakfast" cần tính từ mang nghĩa điển hình → "typical".',
          tip: 'Dùng "a typical + N" rất tự nhiên khi mô tả văn hóa trong Speaking.'
        },
        {
          id: 'u5q3', num: 3, qType: 'Build Vocabulary (Word Bank)', kind: 'gap',
          prompt: 'Do you want to _____________ this pizza with me?',
          answer: 'share', accept: ['share'],
          evidence: 'share something with someone = chia sẻ cùng ai',
          explainRight: 'Chính xác! "share sth with sb" = ăn chung / chia sẻ cùng ai.',
          explainWrong: 'Sau "want to" cần động từ nguyên mẫu đi với "with me" → "share".',
          tip: 'Cấu trúc: share + N + with + sb.'
        },
        {
          id: 'u5q4', num: 4, qType: 'Build Vocabulary (Word Bank)', kind: 'gap',
          prompt: 'In my _____________, it is not polite to wear shoes inside.',
          answer: 'culture', accept: ['culture'],
          evidence: 'In my culture = trong nền văn hóa của tôi',
          explainRight: 'Chính xác! "In my culture" là cụm mở câu cực tự nhiên cho IELTS Speaking Part 1 & 3.',
          explainWrong: 'Phong tục cởi giày khi vào nhà thuộc về văn hóa → "culture".',
          tip: 'Mẹo Speaking: Mở đầu so sánh văn hóa bằng "In my culture, ...".'
        },
        {
          id: 'u5q5', num: 5, qType: 'Build Vocabulary (Word Bank)', kind: 'gap',
          prompt: 'You look hot. Can I _____________ you something to drink?',
          answer: 'offer', accept: ['offer'],
          evidence: 'offer someone something = mời ai thứ gì',
          explainRight: 'Chính xác! "offer you something to drink" = mời bạn chút đồ uống.',
          explainWrong: 'Sau "Can I" cần động từ nguyên mẫu mang nghĩa mời/đề nghị → "offer".',
          tip: 'Cấu trúc: offer + sb + sth (hoặc offer + to V).'
        },
        {
          id: 'u5q6', num: 6, qType: 'Context Clues', kind: 'gap',
          prompt: 'The _____________ for this dessert has only four ingredients—bananas, milk, nuts, and chocolate.',
          answer: 'recipe', accept: ['recipe'],
          evidence: 'A recipe is a set of instructions for making a type of food.',
          explainRight: 'Chính xác! "recipe" = công thức nấu ăn (gồm các nguyên liệu và cách làm).',
          explainWrong: 'Danh từ chỉ công thức làm món tráng miệng là "recipe".',
          tip: 'Phát âm chuẩn: /ˈresəpi/ (3 âm tiết, không đọc là "re-xíp"!).'
        }
      ]
    },

    // ===== UNIT 6 · READING 1–2 (SB p.104 & p.110) =====
    {
      id: 'sb-u6-r1',
      skill: 'Reading',
      unit: 6,
      unitLabel: 'Unit 6 · Reading 1–2 (SB p.104)',
      title: 'Unit 6 — Build Vocabulary: Future Living & Smart Robots',
      topic: 'Future & Cities',
      questionTypes: ['Build Vocabulary (Word Bank)', 'Context Clues'],
      recommendedMin: 8,
      audioUrl: '',
      listeningTestId: '',
      wordBank: ['colleague', 'predict', 'adapt', 'intelligent', 'simple', 'especially', 'let', 'suggest', 'traffic', 'figure out'],
      passage: `PREPARING TO READ — UNIT 6: FUTURE LIVING (Student's Book p.104 & p.110)\n\nSome people have robots in their homes to do simple jobs such as vacuuming floors. Scientists are creating more intelligent robots. Some experts predict that "smart bots" will be our friends at home and our colleagues at work. Will we adapt to having these robots in our lives? Experts think so.`,
      highlightsGuide: [
        { type: 'Collocation', text: 'adapt to + V-ing/N / figure out a way / take jobs away from', note: 'Từ vựng ăn điểm cho IELTS Writing Task 2 chủ đề Technology & AI.' },
        { type: 'Grammar', text: 'let + O + V-inf (không "to")', note: 'Rất hay nhầm thành "let sb to do"!' }
      ],
      questions: [
        {
          id: 'u6q1', num: 1, qType: 'Build Vocabulary (Word Bank)', kind: 'gap',
          prompt: '(n) someone who works with another person → _____________',
          answer: 'colleague', accept: ['colleague', 'colleagues'],
          evidence: 'they will be our colleagues at work.',
          explainRight: 'Chính xác! "colleague" = đồng nghiệp (trang trọng hơn co-worker).',
          explainWrong: 'Danh từ chỉ người làm việc cùng cơ quan là "colleague".',
          tip: 'Cách nhớ chính tả: col-league (cùng một liên đoàn/đội).'
        },
        {
          id: 'u6q2', num: 2, qType: 'Build Vocabulary (Word Bank)', kind: 'gap',
          prompt: '(v) to say that something will happen in the future → _____________',
          answer: 'predict', accept: ['predict'],
          evidence: 'Some experts predict that "smart bots" will be our friends.',
          explainRight: 'Chính xác! "predict" = dự đoán tương lai.',
          explainWrong: 'Động từ mang nghĩa nói trước điều sẽ xảy ra trong tương lai là "predict".',
          tip: 'Họ từ: predict (v) → prediction (n) → predictable (adj).'
        },
        {
          id: 'u6q3', num: 3, qType: 'Build Vocabulary (Word Bank)', kind: 'gap',
          prompt: '(v) to become comfortable with / adjust to something new → _____________',
          answer: 'adapt', accept: ['adapt'],
          evidence: 'Will we adapt to having these robots in our lives?',
          explainRight: 'Chính xác! "adapt to" = thích nghi với sự thay đổi mới.',
          explainWrong: 'Đừng nhầm "adapt" (thích nghi) với "adopt" (nhận nuôi / áp dụng)! Đáp án là "adapt".',
          tip: 'Cặp từ dễ nhầm IELTS: adapt (a = adjust) vs adopt (o = option/choose).'
        },
        {
          id: 'u6q4', num: 4, qType: 'Context Clues', kind: 'gap',
          prompt: 'Some experts think robots will be good companions to people who live alone, _____________ older people.',
          answer: 'especially', accept: ['especially'],
          evidence: 'especially older people = đặc biệt là người cao tuổi',
          explainRight: 'Chính xác! "especially" (adv) dùng để nhấn mạnh đối tượng cụ thể nổi bật nhất.',
          explainWrong: 'Cần trạng từ nhấn mạnh nhóm đối tượng "older people" → "especially".',
          tip: 'Rất hữu ích khi thu hẹp ví dụ trong Writing & Speaking.'
        },
        {
          id: 'u6q5', num: 5, qType: 'Context Clues', kind: 'gap',
          prompt: 'We need to _____________ a way to make riding in cities safer for cyclists.',
          answer: 'figure out', accept: ['figure out'],
          evidence: 'Other people think we should figure out a different approach.',
          explainRight: 'Chính xác! "figure out a way" = tìm ra giải pháp / cách thức.',
          explainWrong: 'Cụm động từ mang nghĩa tìm ra cách giải quyết vấn đề là "figure out".',
          tip: 'Đồng nghĩa học thuật: figure out = work out / devise.'
        }
      ]
    },

    // ===== UNIT 7 · READING 1–2 (SB p.124 & p.130) =====
    {
      id: 'sb-u7-r1',
      skill: 'Reading',
      unit: 7,
      unitLabel: 'Unit 7 · Reading 1–2 (SB p.124)',
      title: 'Unit 7 — Build Vocabulary: Staying Healthy & Brain Exercise',
      topic: 'Health & Human Body',
      questionTypes: ['Build Vocabulary (Word Bank)', 'Context Clues'],
      recommendedMin: 8,
      audioUrl: '',
      listeningTestId: '',
      wordBank: ['middle', 'benefit', 'active', 'exercise', 'protect', 'cause', 'quickly', 'touch', 'sick'],
      passage: `PREPARING TO READ — UNIT 7: STAYING HEALTHY (Student's Book p.124 & p.130)\n\nResearch shows that sitting for more than eight hours a day is not healthy. However, there are activities you can do to be more active. Walking is great exercise—for example, taking a 20-minute walk in the middle of the day during your lunch break. There are many surprising benefits to standing: it can protect you from heart disease, give you energy, and help with back problems.`,
      highlightsGuide: [
        { type: 'Collocation', text: 'in the middle of / regular exercise / protect sb from / health benefits', note: 'Từ vựng cốt lõi chủ đề Health.' },
        { type: 'Word Form', text: 'regular exercise (không đếm được, không thêm "s")', note: 'Lỗi rất hay gặp: "do exercises" vs "get regular exercise".' }
      ],
      questions: [
        {
          id: 'u7q1', num: 1, qType: 'Build Vocabulary (Word Bank)', kind: 'gap',
          prompt: 'If you are halfway through doing something, you are in the _____________ of it.',
          answer: 'middle', accept: ['middle'],
          evidence: 'a 20-minute walk in the middle of the day.',
          explainRight: 'Chính xác! "in the middle of" = ở chính giữa / đang giữa chừng.',
          explainWrong: '"halfway through" đồng nghĩa trực tiếp với "in the middle of".',
          tip: 'Cụm cố định: in the middle of + N/V-ing.'
        },
        {
          id: 'u7q2', num: 2, qType: 'Build Vocabulary (Word Bank)', kind: 'gap',
          prompt: 'A good result that you get from doing something is a(n) _____________.',
          answer: 'benefit', accept: ['benefit'],
          evidence: 'There are a lot of surprising benefits to standing.',
          explainRight: 'Chính xác! "benefit" (n) = lợi ích, kết quả tốt đẹp nhận được.',
          explainWrong: 'Sau "a(n)" cần danh từ số ít mang nghĩa "kết quả tốt đẹp" → "benefit".',
          tip: 'Đồng nghĩa Band 7+: benefit = advantage / positive outcome.'
        },
        {
          id: 'u7q3', num: 3, qType: 'Build Vocabulary (Word Bank)', kind: 'gap',
          prompt: 'If you do a lot of things and move around often, you are a(n) _____________ person.',
          answer: 'active', accept: ['active'],
          evidence: 'there are some activities you can do to be more active.',
          explainRight: 'Chính xác! "an active person" = người năng động, tích cực vận động.',
          explainWrong: 'Trước danh từ "person" cần tính từ mang nghĩa năng động → "active".',
          tip: 'Trái nghĩa: active ↔ sedentary (ngồi nhiều, ít vận động — từ Band 8.0!).'
        },
        {
          id: 'u7q4', num: 4, qType: 'Build Vocabulary (Word Bank)', kind: 'gap',
          prompt: 'When you _____________ something, you keep it safe from harm.',
          answer: 'protect', accept: ['protect'],
          evidence: 'It can protect you from heart disease.',
          explainRight: 'Chính xác! "protect sb/sth from harm" = bảo vệ khỏi nguy hại.',
          explainWrong: 'Động từ mang nghĩa giữ an toàn khỏi tổn hại là "protect".',
          tip: 'Cấu trúc: protect + O + from + N/V-ing.'
        },
        {
          id: 'u7q5', num: 5, qType: 'Context Clues', kind: 'gap',
          prompt: '(n) the reason why something happens (e.g., an illness) → _____________',
          answer: 'cause', accept: ['cause'],
          evidence: 'people had different ideas about the cause of the common cold.',
          explainRight: 'Chính xác! "cause" (n) = nguyên nhân gây ra một hiện tượng hay căn bệnh.',
          explainWrong: 'Danh từ chỉ "the reason why something happens" trong Word Bank là "cause".',
          tip: 'Collocation: the main cause of / a leading cause of.'
        }
      ]
    },

    // ===== UNIT 8 · READING 1–2 (SB p.144 & p.150) =====
    {
      id: 'sb-u8-r1',
      skill: 'Reading',
      unit: 8,
      unitLabel: 'Unit 8 · Reading 1–2 (SB p.150)',
      title: 'Unit 8 — Build Vocabulary: Music with a Message',
      topic: 'Music & Art',
      questionTypes: ['Build Vocabulary (Word Bank)', 'Context Clues'],
      recommendedMin: 8,
      audioUrl: '',
      listeningTestId: '',
      wordBank: ['event', 'decorated', 'opportunity', 'escaped', 'recent', 'generation', 'international', 'conversation', 'traditional', 'voice'],
      passage: `PREPARING TO READ — UNIT 8: MUSIC WITH A MESSAGE (Student's Book p.150)\n\n• escape: get away from something · conversation: a talk between people\n• decorate: add to something to make it more attractive · event: something special that happens\n• generation: all people of about the same age · opportunity: a chance to do something\n• international: involving two or more countries · recent: happened a short time ago\n• traditional: following usual old ways · voice: sound made when speaking or singing`,
      highlightsGuide: [
        { type: 'Collocation', text: 'international tours / traditional instrument / a great opportunity / parents’ generation', note: 'Từ vựng cốt lõi chủ đề Music, Art & Culture.' },
        { type: 'Grammar', text: 'escaped (Quá khứ đơn) / decorated (Quá khứ đơn)', note: 'Chú ý chia thì Quá khứ đơn khi câu kể sự việc đã diễn ra!' }
      ],
      questions: [
        {
          id: 'u8q1', num: 1, qType: 'Build Vocabulary (Word Bank)', kind: 'gap',
          prompt: 'Although it doesn’t pay a lot, the job is a great _____________ for a young musician looking for experience.',
          answer: 'opportunity', accept: ['opportunity'],
          evidence: 'An opportunity is a situation where it is possible for you to do something.',
          explainRight: 'Chính xác! "a great opportunity for sb" = một cơ hội tuyệt vời để tích lũy kinh nghiệm.',
          explainWrong: 'Danh từ mang nghĩa "cơ hội" đi sau "a great" là "opportunity".',
          tip: 'Collocation: a golden opportunity / seize an opportunity.'
        },
        {
          id: 'u8q2', num: 2, qType: 'Build Vocabulary (Word Bank)', kind: 'gap',
          prompt: 'Streaming music is a(n) _____________ technology. (started a short time ago)',
          answer: 'recent', accept: ['recent'],
          evidence: 'Something that is recent happened or started a short time ago.',
          explainRight: 'Chính xác! "a recent technology" = công nghệ mới xuất hiện gần đây.',
          explainWrong: 'Tính từ mô tả điều mới xuất hiện thời gian gần đây là "recent".',
          tip: 'Thường dùng trong Writing: "In recent years, ..." + Hiện tại hoàn thành.'
        },
        {
          id: 'u8q3', num: 3, qType: 'Build Vocabulary (Word Bank)', kind: 'gap',
          prompt: 'Bands often go on large _____________ tours. They perform in many countries.',
          answer: 'international', accept: ['international'],
          evidence: 'When something is international, it involves two or more countries.',
          explainRight: 'Chính xác! "perform in many countries" khớp hoàn toàn với "international" (quốc tế).',
          explainWrong: 'Câu sau gợi ý "perform in many countries" → tính từ đúng là "international".',
          tip: 'Gốc từ: inter (giữa) + national (quốc gia) = quốc tế.'
        },
        {
          id: 'u8q4', num: 4, qType: 'Build Vocabulary (Word Bank)', kind: 'gap',
          prompt: 'People began playing the sitar, a(n) _____________ instrument from India, hundreds of years ago.',
          answer: 'traditional', accept: ['traditional'],
          evidence: 'If something is traditional, it follows the usual ways of doing something.',
          explainRight: 'Chính xác! "hundreds of years ago" gợi ý nhạc cụ truyền thống → "traditional".',
          explainWrong: 'Nhạc cụ tồn tại hàng trăm năm ở Ấn Độ → tính từ đúng là "traditional".',
          tip: 'Cặp trái nghĩa: traditional ↔ modern.'
        },
        {
          id: 'u8q5', num: 5, qType: 'Build Vocabulary (Word Bank)', kind: 'gap',
          prompt: 'The opera singer had a great _____________—he sounded amazing.',
          answer: 'voice', accept: ['voice'],
          evidence: 'Your voice is the sound that is made when you speak or sing.',
          explainRight: 'Chính xác! "have a great voice" = có giọng hát tuyệt vời.',
          explainWrong: 'Ngữ cảnh ca sĩ opera "sounded amazing" → đáp án là "voice".',
          tip: 'Phân biệt: voice (giọng nói/hát của người) vs sound (âm thanh nói chung).'
        }
      ]
    },

    // ===== UNIT 9 · READING 1–2 (SB p.164 & p.170) =====
    {
      id: 'sb-u9-r1',
      skill: 'Reading',
      unit: 9,
      unitLabel: 'Unit 9 · Reading 1–2 (SB p.170)',
      title: 'Unit 9 — Build Vocabulary: Animal Behavior & Fairness',
      topic: 'Animals & Nature',
      questionTypes: ['Build Vocabulary (Word Bank)', 'Context Clues'],
      recommendedMin: 8,
      audioUrl: '',
      listeningTestId: '',
      wordBank: ['fair', 'willing', 'cooperate', 'exchange', 'expect', 'reward', 'continue', 'relationship', 'take part', 'response'],
      passage: `PREPARING TO READ — UNIT 9: ANIMAL BEHAVIOR (Student's Book p.170)\n\n• continue: keep doing without stopping · cooperate: work together for the same goal\n• exchange: give something and get something in return · expect: think something will happen\n• fair: treat everyone the same way · response: what you do, think, or feel about something\n• relationship: connection between two people/animals · reward: something for doing a good job\n• take part: join other people in an activity · willing: happy to help`,
      highlightsGuide: [
        { type: 'Collocation', text: 'cooperate with / exchange A for B / take part in / develop a strong relationship', note: 'Cụm từ cực hay dùng cho cả IELTS Reading & Writing.' },
        { type: 'Grammar', text: 'be willing + to-V (sẵn lòng làm gì)', note: 'Dùng nhiều trong Speaking Part 3 & Writing Task 2.' }
      ],
      questions: [
        {
          id: 'u9q1', num: 1, qType: 'Build Vocabulary (Word Bank)', kind: 'gap',
          prompt: 'The law can’t treat people differently. It must be _____________ to everyone.',
          answer: 'fair', accept: ['fair'],
          evidence: 'Someone who is fair treats everyone the same way.',
          explainRight: 'Chính xác! "be fair to everyone" = công bằng với tất cả mọi người.',
          explainWrong: 'Ngữ cảnh không phân biệt đối xử ("can’t treat people differently") → "fair".',
          tip: 'Trái nghĩa: fair ↔ unfair.'
        },
        {
          id: 'u9q2', num: 2, qType: 'Build Vocabulary (Word Bank)', kind: 'gap',
          prompt: 'This food is making my dog sick, so I’m going to go back to the store and _____________ it for a different kind.',
          answer: 'exchange', accept: ['exchange'],
          evidence: 'If you exchange something, you give it to someone and get something in return.',
          explainRight: 'Chính xác! "exchange A for B" = đổi món hàng A lấy món B.',
          explainWrong: 'Cụm giới từ "... it FOR a different kind" là dấu hiệu chắc chắn của "exchange".',
          tip: 'Cấu trúc cố định: exchange + A + for + B.'
        },
        {
          id: 'u9q3', num: 3, qType: 'Build Vocabulary (Word Bank)', kind: 'gap',
          prompt: 'Scientists were surprised to see macaques use tools. They didn’t _____________ that.',
          answer: 'expect', accept: ['expect'],
          evidence: 'If you expect something, you think that it will happen.',
          explainRight: 'Chính xác! Họ ngạc nhiên vì trước đó không ngờ tới ("didn’t expect").',
          explainWrong: 'Câu trước nói "were surprised" (bất ngờ) → vế sau là "didn’t expect" (không lường trước).',
          tip: 'Sau "didn’t" luôn dùng động từ nguyên mẫu "expect".'
        },
        {
          id: 'u9q4', num: 4, qType: 'Build Vocabulary (Word Bank)', kind: 'gap',
          prompt: 'If an owner gives a dog a(n) _____________ for good behavior, it is likely to continue behaving well.',
          answer: 'reward', accept: ['reward'],
          evidence: 'A reward is something you get for doing a good job.',
          explainRight: 'Chính xác! "give a reward for good behavior" = thưởng cho hành vi tốt.',
          explainWrong: 'Danh từ chỉ phần thưởng cho hành vi tốt là "reward".',
          tip: 'Collocation: positive reward / financial reward.'
        },
        {
          id: 'u9q5', num: 5, qType: 'Build Vocabulary (Word Bank)', kind: 'gap',
          prompt: 'Some animals don’t _____________ in hunting for food until they are fully grown.',
          answer: 'take part', accept: ['take part'],
          evidence: 'If you take part in an activity, you join other people in doing it.',
          explainRight: 'Chính xác! "take part in" = tham gia vào (đồng nghĩa: participate in).',
          explainWrong: 'Thấy giới từ "in hunting" phía sau → cụm động từ duy nhất khớp là "take part".',
          tip: 'Đồng nghĩa học thuật: take part in = participate in.'
        }
      ]
    },

    // ===== UNIT 10 · READING 1 (SB p.184) =====
    {
      id: 'sb-u10-r1',
      skill: 'Reading',
      unit: 10,
      unitLabel: 'Unit 10 · Reading 1 (SB p.184)',
      title: 'Unit 10 — Build Vocabulary: The Power of Images',
      topic: 'Communication & Images',
      questionTypes: ['Build Vocabulary (Word Bank)', 'Context Clues'],
      recommendedMin: 8,
      audioUrl: '',
      listeningTestId: '',
      wordBank: ['suddenly', 'ceremony', 'point out', 'quality', 'emotions', 'visual', 'remind', 'capture', 'scene'],
      passage: `PREPARING TO READ — UNIT 10: THE POWER OF IMAGES (Student's Book p.184)\n\n• The photo captures the aurora borealis in the sky above Norway.\n• Use a professional photographer for an important ceremony, such as a wedding.\n• Good photographs often bring up emotions like happiness, sadness, or fear.\n• Annie Griffiths points out that composition, moment, and light must come together.\n• I judge the quality of a product by how well it is made.\n• Photographs can remind you of important events in your life.\n• Photography is a form of visual art, like painting or sculpture.`,
      highlightsGuide: [
        { type: 'Collocation', text: 'capture a moment / visual art / bring up emotions / remind sb of sth', note: 'Từ vựng Band 7.5+ cho Speaking Part 2 (Describe a Photo).' },
        { type: 'Phrasal Verb', text: 'point out (chỉ ra, lưu ý)', note: 'Cực hay dùng trong Writing Task 1 & 2 thay cho "say".' }
      ],
      questions: [
        {
          id: 'u10q1', num: 1, qType: 'Build Vocabulary (Word Bank)', kind: 'gap',
          prompt: '(adv) quickly and unexpectedly → _____________',
          answer: 'suddenly', accept: ['suddenly'],
          evidence: 'I was sunbathing on the beach when suddenly a huge wave hit me.',
          explainRight: 'Chính xác! "suddenly" (adv) = đột ngột, bất ngờ.',
          explainWrong: 'Trạng từ có đuôi -ly mang nghĩa "nhanh và bất ngờ" là "suddenly".',
          tip: 'Rất hữu ích khi kể chuyện bất ngờ trong Speaking Part 2.'
        },
        {
          id: 'u10q2', num: 2, qType: 'Build Vocabulary (Word Bank)', kind: 'gap',
          prompt: '(n) a type of formal event (such as a wedding or graduation) → _____________',
          answer: 'ceremony', accept: ['ceremony'],
          evidence: 'an important ceremony, such as a wedding.',
          explainRight: 'Chính xác! "ceremony" = buổi lễ trang trọng (đám cưới, lễ tốt nghiệp).',
          explainWrong: 'Danh từ chỉ nghi lễ trang trọng là "ceremony".',
          tip: 'Collocation: wedding ceremony / graduation ceremony / opening ceremony.'
        },
        {
          id: 'u10q3', num: 3, qType: 'Build Vocabulary (Word Bank)', kind: 'gap',
          prompt: '(phr v) to show or tell someone about an important fact → _____________',
          answer: 'point out', accept: ['point out'],
          evidence: 'Annie Griffiths points out that composition, moment, and light must come together.',
          explainRight: 'Chính xác! "point out" = chỉ ra, nhấn mạnh một sự thật quan trọng.',
          explainWrong: 'Cụm động từ mang nghĩa chỉ ra/lưu ý là "point out".',
          tip: 'Thay "Experts say that" bằng "Experts point out that" trong Writing Task 2!'
        },
        {
          id: 'u10q4', num: 4, qType: 'Build Vocabulary (Word Bank)', kind: 'gap',
          prompt: '(adj) related to seeing → _____________',
          answer: 'visual', accept: ['visual'],
          evidence: 'Photography is a form of visual art, like painting or sculpture.',
          explainRight: 'Chính xác! "visual" = thuộc về thị giác ("visual art" = nghệ thuật thị giác).',
          explainWrong: 'Tính từ gốc Latin "vis-" (nhìn thấy) mang nghĩa liên quan đến thị giác là "visual".',
          tip: 'Họ gốc vis/vid: visual, vision, visible, video.'
        },
        {
          id: 'u10q5', num: 5, qType: 'Build Vocabulary (Word Bank)', kind: 'gap',
          prompt: '(v) to record an event or moment in a movie or a photograph → _____________',
          answer: 'capture', accept: ['capture'],
          evidence: 'The photo captures the aurora borealis in the sky.',
          explainRight: 'Chính xác! "capture" = ghi lại / bắt trọn khoảnh khắc đẹp bằng máy ảnh.',
          explainWrong: 'Động từ chuẩn nhất khi nói chụp/ghi lại khoảnh khắc là "capture".',
          tip: 'Collocation vàng Speaking Part 2: "capture an unforgettable moment".'
        }
      ]
    }
  ];

  window.SWM_SB_EXERCISES = SB_EXERCISES;
})();
