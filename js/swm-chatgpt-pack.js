/* ===== StudywithMinYeol sm-v45: ChatGPT Speaking/Writing Master Revision & Everyday Vocab Pack =====
 * Extracted from the user's 2 ChatGPT study conversations:
 *  1. "Tổng hợp IELTS Speaking Writing" (Speaking Part 1/2/3 + Writing Task 1/2 Samples & Collocations)
 *  2. "Nghĩa disinfection supplier" (Everyday Household, Kitchen & Object Vocabulary with IPA)
 *
 * Idempotently seeds:
 *  - 74 English Vocabulary & Collocation items (strictly lang: 'en', deduplicated, with IPA + VI + example) -> englishPocketV3
 *  - 17 NEW Speaking/Writing Questions + 3 Enriched Existing Questions with ChatGPT Sample Answers & Vocab Notes -> SWM_CHATGPT_QBANK
 */
(() => {
  const PUB_AT = '2026-12-19T16:00:00.000Z';

  // ===== 1. 74 ENGLISH VOCABULARY & COLLOCATION ITEMS (STRICTLY EN, WITH IPA) =====
  // Tuple: [phrase, ipa, vtype, meaning, example, topic, source]
  const CHATGPT_VOCAB = [
    // --- Conversation 2: Everyday Objects, Household & Kitchen ---
    ['disinfection supplier', '/ˌdɪs.ɪnˈfek.ʃən səˈplaɪ.ər/', 'colloc', 'nhà cung cấp dịch vụ / sản phẩm khử trùng, khử khuẩn', 'We need to contact the disinfection supplier before opening the office.', '🏠 Đồ dùng & Đời sống', 'ChatGPT · Everyday Vocab'],
    ['hair clips', '/ˈher klɪps/', 'colloc', 'kẹp tóc (số nhiều)', 'I bought some cute hair clips to hold my hair back.', '🏠 Đồ dùng & Đời sống', 'ChatGPT · Everyday Vocab'],
    ['hair claw clip', '/ˈher klɔː klɪp/', 'colloc', 'kẹp tóc càng cua', 'She used a hair claw clip to quickly tie up her hair.', '🏠 Đồ dùng & Đời sống', 'ChatGPT · Everyday Vocab'],
    ['bobby pin', '/ˈbɑː.bi pɪn/', 'colloc', 'kẹp tăm', 'I always keep a few bobby pins in my bag.', '🏠 Đồ dùng & Đời sống', 'ChatGPT · Everyday Vocab'],
    ['power strip', '/ˈpaʊ.ər strɪp/', 'colloc', 'ổ cắm điện kéo dài nhiều lỗ', 'I need a power strip with multiple outlets for my study desk.', '🏠 Đồ dùng & Đời sống', 'ChatGPT · Everyday Vocab'],
    ['extension cord', '/ɪkˈsten.ʃən kɔːrd/', 'colloc', 'dây điện nối dài', 'Use an extension cord if the wall socket is too far away.', '🏠 Đồ dùng & Đời sống', 'ChatGPT · Everyday Vocab'],
    ['surge protector', '/ˈsɜːrdʒ prəˈtek.tər/', 'colloc', 'ổ cắm chống sốc điện / chống quá áp', 'Always plug your computer into a surge protector.', '🏠 Đồ dùng & Đời sống', 'ChatGPT · Everyday Vocab'],
    ['throw pillow', '/ˈθroʊ ˌpɪl.oʊ/', 'colloc', 'gối trang trí / gối tựa nhỏ trên sofa hoặc giường', 'I bought two fluffy throw pillows for my living room sofa.', '🏠 Đồ dùng & Đời sống', 'ChatGPT · Everyday Vocab'],
    ['cushion', '/ˈkʊʃ.ən/', 'word', 'gối tựa / đệm lót (phổ biến ở Anh-Anh)', 'She placed a soft seat cushion on her wooden desk chair.', '🏠 Đồ dùng & Đời sống', 'ChatGPT · Everyday Vocab'],
    ['spray bottle', '/ˈspreɪ ˌbɑː.t̬əl/', 'colloc', 'bình xịt / chai xịt', 'Fill the spray bottle with water to mist the indoor plants.', '🏠 Đồ dùng & Đời sống', 'ChatGPT · Everyday Vocab'],
    ['plant mister', '/plænt ˈmɪs.tər/', 'colloc', 'bình phun sương tưới cây', 'A small glass plant mister keeps ferns fresh every morning.', '🏠 Đồ dùng & Đời sống', 'ChatGPT · Everyday Vocab'],
    ['dustpan', '/ˈdʌst.pæn/', 'word', 'cái hốt rác / ky hốt rác', 'I need a broom and a dustpan to sweep dirt off the floor.', '🏠 Đồ dùng & Đời sống', 'ChatGPT · Everyday Vocab'],
    ['broom', '/bruːm/', 'word', 'cái chổi quét nhà', 'Can you pass me the broom so I can sweep the kitchen?', '🏠 Đồ dùng & Đời sống', 'ChatGPT · Everyday Vocab'],
    ['ashtray', '/ˈæʃ.treɪ/', 'word', 'gạt tàn thuốc lá', 'There is a glass ashtray on the outdoor cafe table.', '🏠 Đồ dùng & Đời sống', 'ChatGPT · Everyday Vocab'],
    ['thermos', '/ˈθɜːr.məs/', 'word', 'bình giữ nhiệt', 'I always bring a stainless steel thermos to work to keep coffee hot.', '🏠 Đồ dùng & Đời sống', 'ChatGPT · Everyday Vocab'],
    ['insulated bottle', '/ˈɪn.sə.leɪ.tɪd ˈbɑː.t̬əl/', 'colloc', 'bình cách nhiệt / giữ nhiệt', 'An insulated bottle keeps water cold for over 12 hours.', '🏠 Đồ dùng & Đời sống', 'ChatGPT · Everyday Vocab'],
    ['veggies', '/ˈvedʒ.iz/', 'word', 'rau củ (thân mật, rút gọn của vegetables)', 'I try to eat more fresh veggies every day.', '🍜 Ăn uống & Nhà bếp', 'ChatGPT · Everyday Vocab'],
    ['leafy greens', '/ˈliː.fi ɡriːnz/', 'colloc', 'các loại rau ăn lá (cải bó xôi, xà lách...)', 'Adding leafy greens like spinach makes every meal more nutritious.', '🍜 Ăn uống & Nhà bếp', 'ChatGPT · Everyday Vocab'],
    ['utensil', '/juːˈten.səl/', 'word', 'dụng cụ (nhà bếp / ăn uống)', 'We need to buy a new set of cooking utensils for the kitchen.', '🍜 Ăn uống & Nhà bếp', 'ChatGPT · Everyday Vocab'],
    ['cutlery', '/ˈkʌt.lər.i/', 'word', 'bộ dao, nĩa, thìa (Anh-Anh; Mỹ: silverware)', 'Please put the clean cutlery back into the kitchen drawer.', '🍜 Ăn uống & Nhà bếp', 'ChatGPT · Everyday Vocab'],
    ['spatula', '/ˈspætʃ.ə.lə/', 'word', 'xẻng lật thức ăn', 'Use a wooden spatula to flip the pancakes gently.', '🍜 Ăn uống & Nhà bếp', 'ChatGPT · Everyday Vocab'],
    ['ladle', '/ˈleɪ.dəl/', 'word', 'muôi / vá múc canh', 'She used a metal ladle to serve the hot chicken soup.', '🍜 Ăn uống & Nhà bếp', 'ChatGPT · Everyday Vocab'],
    ['whisk', '/wɪsk/', 'word', 'cây đánh trứng / đánh bông', 'Beat the eggs and milk together with a whisk.', '🍜 Ăn uống & Nhà bếp', 'ChatGPT · Everyday Vocab'],
    ['tongs', '/tɑːŋz/', 'word', 'kẹp gắp thức ăn', 'Use kitchen tongs to pick up hot food safely.', '🍜 Ăn uống & Nhà bếp', 'ChatGPT · Everyday Vocab'],
    ['condiments', '/ˈkɑːn.də.mənts/', 'word', 'gia vị ăn kèm / nước chấm, nước sốt (ketchup, soy sauce, mayo)', 'Could you pass me the table condiments? I would like some hot sauce.', '🍜 Ăn uống & Nhà bếp', 'ChatGPT · Everyday Vocab'],
    ['seasoning', '/ˈsiː.zən.ɪŋ/', 'word', 'gia vị nêm nếm khi nấu ăn (phân biệt với condiments ăn kèm)', 'Taste the soup and adjust the seasoning with salt and pepper.', '🍜 Ăn uống & Nhà bếp', 'ChatGPT · Everyday Vocab'],
    ['skillet', '/ˈskɪl.ɪt/', 'word', 'chảo rán đáy phẳng có cán dài (Mỹ; tương đương frying pan)', 'Heat a little olive oil in a skillet before adding the garlic.', '🍜 Ăn uống & Nhà bếp', 'ChatGPT · Everyday Vocab'],

    // --- Conversation 1: IELTS Speaking & Writing Master Revision ---
    ['hot and humid', '/hɒt ænd ˈhjuː.mɪd/', 'colloc', 'nóng và ẩm ướt', 'The weather in Ho Chi Minh City is usually hot and humid during the daytime.', '🌦️ Thời tiết & Môi trường', 'ChatGPT · IELTS Speaking'],
    ['heavy rain showers', '/ˈhevi reɪn ˈʃaʊ.ərz/', 'colloc', 'những cơn mưa rào lớn', 'Sometimes there are heavy rain showers in the afternoon.', '🌦️ Thời tiết & Môi trường', 'ChatGPT · IELTS Speaking'],
    ['feel exhausted', '/fiːl ɪɡˈzɔː.stɪd/', 'colloc', 'cảm thấy kiệt sức', 'Extreme heat makes me feel exhausted whenever I have to go outside.', '🌦️ Thời tiết & Môi trường', 'ChatGPT · IELTS Speaking'],
    ['concentrate better', '/ˈkɒn.sən.treɪt ˈbet.ər/', 'colloc', 'tập trung tốt hơn', 'I prefer cool weather because I can concentrate better and feel more energetic.', '🌦️ Thời tiết & Môi trường', 'ChatGPT · IELTS Speaking'],
    ['commercial', '/kəˈmɜː.ʃəl/', 'word', 'quảng cáo thương mại (trên TV / mạng)', 'Would you ever want to appear in a TV commercial?', '💰 Quảng cáo & Mua sắm', 'ChatGPT · IELTS Speaking'],
    ['repetitive', '/rɪˈpet.ə.tɪv/', 'word', 'lặp đi lặp lại (gây nhàm chán)', 'Some online ads are interesting, but others can be quite repetitive.', '💰 Quảng cáo & Mua sắm', 'ChatGPT · IELTS Speaking'],
    ['promote a product', '/prəˈməʊt ə ˈprɒd.ʌkt/', 'colloc', 'quảng bá sản phẩm', 'I would only appear in an ad if I could promote a product I genuinely like.', '💰 Quảng cáo & Mua sắm', 'ChatGPT · IELTS Speaking'],
    ['behind the scenes', '/bɪˈhaɪnd ðə siːnz/', 'phrase', 'ở phía sau hậu trường', 'Because I am quite introverted, I prefer working behind the scenes.', '💰 Quảng cáo & Mua sắm', 'ChatGPT · IELTS Speaking'],
    ['target audience', '/ˈtɑː.ɡɪt ˈɔː.di.əns/', 'colloc', 'đối tượng khách hàng mục tiêu', 'Creative campaigns know exactly how to appeal to their target audience.', '💰 Quảng cáo & Mua sắm', 'ChatGPT · IELTS Speaking'],
    ['catch someone’s attention', '/kætʃ ˈsʌm.wʌnz əˈten.ʃən/', 'phrase', 'thu hút sự chú ý của ai', 'A catchy melody immediately catches the audience’s attention.', '💰 Quảng cáo & Mua sắm', 'ChatGPT · IELTS Speaking'],
    ['feel nostalgic', '/fiːl nɒsˈtæl.dʒɪk/', 'colloc', 'cảm thấy hoài niệm, bồi hồi nhớ quá khứ', 'Whenever I open my old photo album, I feel happy and nostalgic.', '❤️ Kỷ niệm & Gia đình', 'ChatGPT · IELTS Speaking'],
    ['bring back memories', '/brɪŋ bæk ˈmem.ər.iz/', 'phrase', 'gợi lại những kỷ niệm cũ', 'Family photos always bring back warm memories of my childhood.', '❤️ Kỷ niệm & Gia đình', 'ChatGPT · IELTS Speaking'],
    ['mean a lot to me', '/miːn ə lɒt tuː miː/', 'phrase', 'rất có ý nghĩa đối với tôi', 'This old photo album means a lot to me because it preserves our family moments.', '❤️ Kỷ niệm & Gia đình', 'ChatGPT · IELTS Speaking'],
    ['special occasions', '/ˈspeʃ.əl əˈkeɪ.ʒənz/', 'colloc', 'những dịp đặc biệt', 'People often take food photos when dining out on special occasions.', '❤️ Kỷ niệm & Gia đình', 'ChatGPT · IELTS Speaking'],
    ['rush hour', '/rʌʃ ˈaʊ.ər/', 'colloc', 'giờ cao điểm (giao thông)', 'Air pollution becomes much worse during rush hour in big cities.', '🌦️ Thời tiết & Môi trường', 'ChatGPT · IELTS Speaking'],
    ['public transportation', '/ˈpʌb.lɪk ˌtræn.spɔːˈteɪ.ʃən/', 'colloc', 'phương tiện giao thông công cộng', 'Using public transportation helps reduce traffic jams and air pollution.', '🌦️ Thời tiết & Môi trường', 'ChatGPT · IELTS Speaking'],
    ['reduce plastic waste', '/rɪˈdjuːs ˈplæs.tɪk weɪst/', 'colloc', 'giảm thiểu rác thải nhựa', 'Everyone can help reduce plastic waste by carrying reusable bags.', '🌦️ Thời tiết & Môi trường', 'ChatGPT · IELTS Speaking'],
    ['improve productivity', '/ɪmˈpruːv ˌprɒd.ʌkˈtɪv.ə.ti/', 'colloc', 'cải thiện năng suất làm việc', 'Companies use artificial intelligence to manage information and improve productivity.', '💻 Công nghệ & Đổi mới', 'ChatGPT · IELTS Speaking'],
    ['use something responsibly', '/juːz ˈsʌm.θɪŋ rɪˈspɒn.sə.bli/', 'colloc', 'sử dụng thứ gì một cách có trách nhiệm', 'Students should learn how to use AI tools responsibly.', '💻 Công nghệ & Đổi mới', 'ChatGPT · IELTS Speaking'],
    ['wild herbs', '/waɪld hɜːbz/', 'colloc', 'rau thơm / rau dại địa phương', 'Kalitsounia from Crete is made with dough and wild herbs called horta.', '🍜 Ăn uống & Nhà bếp', 'ChatGPT · IELTS Speaking'],
    ['dough', '/dəʊ/', 'word', 'bột nhào (làm bánh)', 'The cook prepares the dough, cuts it into small squares, and wraps the herbs inside.', '🍜 Ăn uống & Nhà bếp', 'ChatGPT · IELTS Speaking'],
    ['nutritious', '/njuːˈtrɪʃ.əs/', 'word', 'giàu dinh dưỡng, bổ dưỡng', 'Homemade meals made with seasonal ingredients are usually more nutritious.', '🍜 Ăn uống & Nhà bếp', 'ChatGPT · IELTS Speaking'],
    ['relax and recharge', '/rɪˈlæks ænd ˌriːˈtʃɑːdʒ/', 'phrase', 'thư giãn và nạp lại năng lượng', 'Spending time at the beach helps me relax and recharge after a busy week.', '✈️ Thiên nhiên & Du lịch', 'ChatGPT · IELTS Speaking'],
    ['green spaces', '/ɡriːn ˈspeɪ.sɪz/', 'colloc', 'không gian xanh (công viên, cây cối)', 'Urban green spaces are essential for both physical and mental health.', '✈️ Thiên nhiên & Du lịch', 'ChatGPT · IELTS Speaking'],
    ['sort rubbish', '/sɔːt ˈrʌb.ɪʃ/', 'colloc', 'phân loại rác thải', 'Students should sort rubbish into paper, plastic, and food waste.', '🌦️ Thời tiết & Môi trường', 'ChatGPT · IELTS Writing'],
    ['reusable bags', '/ˌriːˈjuː.zə.bəl bæɡz/', 'colloc', 'túi có thể tái sử dụng', 'Bringing reusable bags to the supermarket cuts down on plastic waste.', '🌦️ Thời tiết & Môi trường', 'ChatGPT · IELTS Writing'],
    ['unpredictable', '/ˌʌn.prɪˈdɪk.tə.bəl/', 'word', 'khó dự đoán, thất thường', 'Due to climate change, the weather is becoming increasingly unpredictable.', '🌦️ Thời tiết & Môi trường', 'ChatGPT · IELTS Speaking'],
    ['catchy melody', '/ˈkætʃ.i ˈmel.ə.di/', 'colloc', 'giai điệu bắt tai, dễ nhớ', 'The Biti’s Hunter ad has a catchy melody and emotional lyrics.', '💰 Quảng cáo & Mua sắm', 'ChatGPT · IELTS Writing'],
    ['emotional lyrics', '/ɪˈməʊ.ʃən.əl ˈlɪr.ɪks/', 'colloc', 'lời bài hát giàu cảm xúc', 'Its emotional lyrics make listeners feel both happy and homesick.', '💰 Quảng cáo & Mua sắm', 'ChatGPT · IELTS Writing'],
    ['family reunion', '/ˈfæm.ə.li ˌriːˈjuː.njən/', 'colloc', 'sự đoàn tụ gia đình', 'The music video highlights warm moments of family reunion during Tet.', '❤️ Kỷ niệm & Gia đình', 'ChatGPT · IELTS Writing'],
    ['create a strong impression', '/kriˈeɪt ə strɒŋ ɪmˈpreʃ.ən/', 'colloc', 'tạo ấn tượng mạnh mẽ', 'A meaningful message helps an advertisement create a strong impression.', '💰 Quảng cáo & Mua sắm', 'ChatGPT · IELTS Writing'],
    ['step out of one’s comfort zone', '/step aʊt əv ˈkʌm.fət zəʊn/', 'phrase', 'bước ra khỏi vùng an toàn', 'My best friend encouraged me to step out of my comfort zone and practise speaking English.', '💼 Học tập & Bản thân', 'ChatGPT · IELTS Speaking'],
    ['play an important role in', '/pleɪ ən ɪmˈpɔː.tənt rəʊl ɪn/', 'phrase', 'đóng vai trò quan trọng trong', 'Education plays an important role in shaping young people’s future.', '✍️ IELTS Collocations', 'ChatGPT · IELTS Master'],
    ['have a positive impact on', '/hæv ə ˈpɒz.ə.tɪv ˈɪm.pækt ɒn/', 'phrase', 'có tác động tích cực lên', 'Regular physical exercise has a positive impact on both body and mind.', '✍️ IELTS Collocations', 'ChatGPT · IELTS Master'],
    ['take measures to', '/teɪk ˈmeʒ.ərz tuː/', 'phrase', 'thực hiện các biện pháp để', 'Governments should take measures to reduce air pollution in major cities.', '✍️ IELTS Collocations', 'ChatGPT · IELTS Master'],
    ['raise awareness of', '/reɪz əˈweə.nəs əv/', 'phrase', 'nâng cao nhận thức về', 'Schools should raise awareness of environmental protection among students.', '✍️ IELTS Collocations', 'ChatGPT · IELTS Master'],
    ['spend quality time with', '/spend ˈkwɒl.ə.ti taɪm wɪð/', 'phrase', 'dành thời gian chất lượng bên', 'I enjoy spending quality time with my family on weekends.', '✍️ IELTS Collocations', 'ChatGPT · IELTS Master'],
    ['keep in touch with', '/kiːp ɪn tʌtʃ wɪð/', 'phrase', 'giữ liên lạc với', 'Social media helps us keep in touch with friends who live abroad.', '✍️ IELTS Collocations', 'ChatGPT · IELTS Master'],
    ['make a difference', '/meɪk ə ˈdɪf.ər.əns/', 'phrase', 'tạo nên sự khác biệt', 'Even small daily recycling habits can make a difference.', '✍️ IELTS Collocations', 'ChatGPT · IELTS Master'],
    ['take responsibility for', '/teɪk rɪˌspɒn.səˈbɪl.ə.ti fɔːr/', 'phrase', 'chịu trách nhiệm cho', 'Everyone should take responsibility for keeping our planet clean.', '✍️ IELTS Collocations', 'ChatGPT · IELTS Master'],
    ['be exposed to', '/biː ɪkˈspəʊzd tuː/', 'phrase', 'tiếp xúc với / chịu ảnh hưởng từ', 'Children are exposed to hundreds of advertisements online every week.', '✍️ IELTS Collocations', 'ChatGPT · IELTS Master'],
    ['make the most of', '/meɪk ðə məʊst əv/', 'phrase', 'tận dụng tối đa', 'I want to make the most of my free time to improve my IELTS speaking.', '✍️ IELTS Collocations', 'ChatGPT · IELTS Master'],
    ['upward trend', '/ˈʌp.wəd trend/', 'colloc', 'xu hướng tăng (Writing Task 1)', 'Company C experienced a steady upward trend in waste production from 2000 to 2015.', '📊 IELTS Writing Task 1', 'ChatGPT · IELTS Writing'],
    ['downward trend', '/ˈdaʊn.wəd trend/', 'colloc', 'xu hướng giảm (Writing Task 1)', 'Both Company A and Company B showed a clear downward trend over the 15-year period.', '📊 IELTS Writing Task 1', 'ChatGPT · IELTS Writing'],
    ['overtake', '/ˌəʊ.vəˈteɪk/', 'word', 'vượt qua (số liệu — Writing Task 1)', 'Company C’s waste output increased significantly, overtaking the other two companies by 2015.', '📊 IELTS Writing Task 1', 'ChatGPT · IELTS Writing'],
    ['respectively', '/rɪˈspek.tɪv.li/', 'word', 'lần lượt là (Writing Task 1)', 'In 2000, Companies A, B, and C produced 12, 8, and 4 tonnes of waste respectively.', '📊 IELTS Writing Task 1', 'ChatGPT · IELTS Writing'],
    ['fluctuate', '/ˈflʌk.tʃu.eɪt/', 'word', 'dao động lên xuống (Writing Task 1)', 'Energy prices fluctuated sharply throughout the decade.', '📊 IELTS Writing Task 1', 'ChatGPT · IELTS Writing']
  ];

  // ===== 2. ENRICH EXISTING QUESTION BANK ITEMS WITH CHATGPT SAMPLE ANSWERS & VOCAB NOTES =====
  const ENRICH_EXISTING_QB = {
    'qb-u4-01': {
      sampleAnswer: `【Part 1 — Weather I Like】\nI really like cold weather because it makes me feel comfortable and relaxed. I don't like hot weather because I feel tired and sweaty. When the weather is cold, I can sleep better and enjoy outdoor activities. That's why winter is my favourite season.\n\n【Part 1 — Weather I Dislike】\nI don't really like hot and humid weather. It makes me feel uncomfortable and tired, especially when I have to go outside. I prefer cool weather because I can concentrate better and feel more energetic.`,
      vocabNotes: 'cold weather (thời tiết lạnh) · hot and humid (nóng ẩm) · feel comfortable (thoải mái) · concentrate better (tập trung tốt hơn) · outdoor activities (hoạt động ngoài trời) · Paraphrase: prefer cooler temperatures'
    },
    'qb-u2-03': {
      sampleAnswer: `One object that is really special to me is an old photo album.\nIt contains many pictures of my family and some important moments in my life. I don't look at it every day, but whenever I open it, I feel happy and nostalgic.\nThe photos remind me of my childhood and the time I spent with my family. Some pictures were taken during family trips and special occasions.\nThis photo album means a lot to me because it helps me keep beautiful memories. Even though I can save photos on my phone nowadays, I still think a physical photo album is more meaningful. That's why I want to keep it for a long time.`,
      vocabNotes: 'remind me of my childhood (gợi nhớ tuổi thơ) · feel nostalgic (cảm thấy hoài niệm) · bring back memories (gợi lại kỷ niệm) · mean a lot to me (rất có ý nghĩa với tôi) · special occasions (những dịp đặc biệt) · keep beautiful memories'
    },
    'qb-u5-02': {
      sampleAnswer: `Nowadays, many people enjoy taking photos of their food and sharing them on social media. I believe this is generally a positive development because it allows people to share experiences and keep memories.\n\nThere are several reasons why people do this. First, they want to show others the delicious meals they have tried. For example, when visiting a new restaurant, customers often take pictures of their dishes and upload them to TikTok or Facebook. This can also help their friends discover interesting places to eat.\n\nAnother reason is that food photos can help people save special memories. They may take pictures when having meals with their family or friends on important occasions. Looking at these photos later can remind them of happy moments.\n\nIn conclusion, I think sharing food photos online is a positive habit because it allows people to connect with others and keep memories of their experiences.`,
      vocabNotes: 'share photos online · restaurant experience · upload pictures · keep memories · special occasions · Paraphrase tránh lặp "people": individuals / social media users / customers / diners · Paraphrase "special moments": special occasions / family gatherings / memorable experiences'
    }
  };

  // ===== 3. 17 NEW QUESTIONS FROM CHATGPT CONVERSATION 1 (WITH VI TRANSLATION + SAMPLE + VOCAB NOTES) =====
  const NEW_CHATGPT_QUESTIONS = [
    {
      id: 'qb-cgpt-01', unit: 4, skill: 'Speaking', topic: 'Environment & Weather', pattern: 'Describe / Tell about...',
      en: 'What is the weather like in your hometown?',
      vi: 'Thời tiết ở quê hương / thành phố của bạn thường như thế nào?',
      vocabHint: 'hot and humid · daytime · heavy rain showers · cooler places',
      sampleAnswer: `The weather in Ho Chi Minh City is usually hot and humid. It is especially hot during the daytime. Sometimes, there are heavy rain showers in the afternoon. I think the weather can be quite uncomfortable, so I prefer cooler places.`,
      vocabNotes: 'hot and humid (nóng ẩm) · during the daytime (vào ban ngày) · heavy rain showers (những cơn mưa rào lớn) · uncomfortable (khó chịu) · cooler places (những nơi mát mẻ hơn)'
    },
    {
      id: 'qb-cgpt-02', unit: 4, skill: 'Speaking', topic: 'Environment & Weather', pattern: 'Why / How does...?',
      en: 'Has the weather changed in your country in recent years?',
      vi: 'Thời tiết ở đất nước bạn có thay đổi trong những năm gần đây không?',
      vocabHint: 'used to be cooler · nowadays · climate change · main reasons',
      sampleAnswer: `Yes, I think the weather has changed a lot. In the past, November and December used to be cooler. However, nowadays, the weather is still quite hot, even near the end of the year. I think climate change is one of the main reasons.`,
      vocabNotes: 'used to be cooler (trước đây từng mát hơn) · near the end of the year (gần cuối năm) · climate change (biến đổi khí hậu) · one of the main reasons (một trong những lý do chính)'
    },
    {
      id: 'qb-cgpt-03', unit: 3, skill: 'Speaking', topic: 'Shopping & Marketing', pattern: 'Do you like / prefer...?',
      en: 'Do you like advertisements?',
      vi: 'Bạn có thích xem quảng cáo không?',
      vocabHint: 'creative · interesting · introduce useful products · appear too frequently · annoying',
      sampleAnswer: `Yes, I do, especially advertisements that are creative and interesting. Some advertisements introduce useful products and help me discover new things. However, I don't like advertisements that appear too frequently because they can be annoying.`,
      vocabNotes: 'creative and interesting (sáng tạo & thú vị) · introduce useful products (giới thiệu sản phẩm hữu ích) · appear too frequently (xuất hiện quá thường xuyên) · annoying (gây khó chịu)'
    },
    {
      id: 'qb-cgpt-04', unit: 3, skill: 'Speaking', topic: 'Shopping & Marketing', pattern: 'What do you think about...?',
      en: 'Is there much advertising in your country?',
      vi: 'Ở đất nước bạn có nhiều quảng cáo không?',
      vocabHint: 'social media platforms · browsing the Internet · repetitive',
      sampleAnswer: `Yes, definitely. There are many advertisements in Vietnam, especially on social media platforms like TikTok, Facebook and YouTube. I often see advertisements when watching videos or browsing the Internet. Some of them are quite interesting, but others can be repetitive.`,
      vocabNotes: 'social media platforms (nền tảng mạng xã hội) · browsing the Internet (lướt mạng) · repetitive (lặp đi lặp lại) · Paraphrase: commercial / promotional content'
    },
    {
      id: 'qb-cgpt-05', unit: 3, skill: 'Speaking', topic: 'Shopping & Marketing', pattern: 'Do you like / prefer...?',
      en: 'Would you like to be in advertisements or commercials one day? Why or why not?',
      vi: 'Bạn có muốn xuất hiện trong quảng cáo một ngày nào đó không? Tại sao có hoặc không?',
      vocabHint: 'introverted · in front of a camera · behind the scenes · promote a product',
      sampleAnswer: `Not really, because I'm quite introverted and I don't feel comfortable being in front of a camera. I prefer working behind the scenes. However, I think it would be an interesting experience if I had a chance to promote a product that I really like.`,
      vocabNotes: 'introverted (hướng nội) · appear in front of a camera (xuất hiện trước máy quay) · behind the scenes (làm việc hậu trường) · promote a product (quảng bá sản phẩm)'
    },
    {
      id: 'qb-cgpt-06', unit: 2, skill: 'Speaking', topic: 'Education & Memories', pattern: 'Describe / Tell about...',
      en: 'Describe a person who has inspired you to do something interesting.',
      vi: 'Hãy miêu tả một người đã truyền cảm hứng cho bạn làm một điều thú vị.',
      vocabHint: 'hardworking · motivated · patience · step out of my comfort zone · positive influence',
      sampleAnswer: `I would like to talk about my best friend, who inspired me to learn English more seriously.\nWe have known each other for quite a long time. My friend is a hardworking and motivated person. They spend time learning English every day and always try to improve their speaking skills.\nI was inspired by their learning habits because I realised that learning English requires patience and regular practice. After seeing their progress, I decided to take English classes and practise speaking more often.\nThis person has had a positive influence on me because they encouraged me to step out of my comfort zone and work towards my goals. I really appreciate my friend because they helped me become more motivated to learn English.`,
      vocabNotes: 'hardworking and motivated (chăm chỉ & có động lực) · requires patience (đòi hỏi sự kiên nhẫn) · have a positive influence on (có ảnh hưởng tích cực lên) · step out of my comfort zone (bước ra khỏi vùng an toàn) · work towards my goals'
    },
    {
      id: 'qb-cgpt-07', unit: 7, skill: 'Speaking', topic: 'Health & Human Body', pattern: 'Why / How does...?',
      en: 'What do you do to stay healthy?',
      vi: 'Bạn làm gì để giữ gìn sức khỏe?',
      vocabHint: 'stay healthy · get enough sleep · busy schedule · take care of',
      sampleAnswer: `To stay healthy, I try to eat healthy food and get enough sleep. I also think drinking enough water and doing some exercise are important. Although I sometimes have a busy schedule, I try to take care of my health.`,
      vocabNotes: 'stay healthy (giữ sức khỏe) · get enough sleep (ngủ đủ giấc) · busy schedule (lịch trình bận rộn) · take care of my health (chăm sóc sức khỏe)'
    },
    {
      id: 'qb-cgpt-08', unit: 4, skill: 'Speaking', topic: 'Environment & Weather', pattern: 'What do you think about...?',
      en: 'Is pollution a problem where you live? Explain.',
      vi: 'Ô nhiễm có phải là một vấn đề nghiêm trọng ở nơi bạn sống không? Hãy giải thích.',
      vocabHint: 'air pollution · rush hour · difficult to breathe · direct link between A and B',
      sampleAnswer: `Yes, pollution is a serious problem where I live. There are many motorbikes and cars on the roads, so the air can become polluted, especially during rush hour. This can affect people's health and make it difficult to breathe. There is a direct link between air pollution and people's health.`,
      vocabNotes: 'polluted air (không khí ô nhiễm) · rush hour (giờ cao điểm) · difficult to breathe (khó thở) · Cấu trúc ăn điểm: "There is a direct link between A and B."'
    },
    {
      id: 'qb-cgpt-09', unit: 6, skill: 'Speaking', topic: 'Future & Cities', pattern: 'Should / Future Predictions',
      en: 'What can people do to improve your city?',
      vi: 'Mọi người có thể làm gì để cải thiện thành phố nơi bạn sống?',
      vocabHint: 'plant more trees · reduce plastic waste · public transportation · protect the environment',
      sampleAnswer: `I think people can do several things to improve the city. For example, they can plant more trees, reduce plastic waste and use public transportation. The government should also improve the public transport system and encourage people to protect the environment.`,
      vocabNotes: 'plant more trees (trồng thêm cây) · reduce plastic waste (giảm rác thải nhựa) · public transportation (giao thông công cộng) · protect the environment (bảo vệ môi trường)'
    },
    {
      id: 'qb-cgpt-10', unit: 6, skill: 'Speaking', topic: 'Future & Cities', pattern: 'Should / Future Predictions',
      en: 'Which innovation or change will be the most important in the future?',
      vi: 'Đổi mới hoặc thay đổi công nghệ nào sẽ quan trọng nhất trong tương lai?',
      vocabHint: 'artificial intelligence · save time · work efficiently · improve productivity · smart transportation',
      sampleAnswer: `【Góc nhìn 1 — Artificial Intelligence (AI)】\nI think artificial intelligence will be one of the most important innovations in the future. It can help people save time and work more efficiently. For example, students can use AI to support their learning, while companies can use it to manage information and improve productivity. However, people should learn how to use it responsibly.\n\n【Góc nhìn 2 — Smart Streets & Transportation】\nI think smart transportation systems will be one of the most important innovations in the future. They can help reduce traffic jams and make travelling safer and more convenient. For example, smart traffic lights can control traffic more effectively and reduce waiting times.`,
      vocabNotes: 'innovation (đổi mới) · artificial intelligence (AI) · work efficiently (làm việc hiệu quả) · improve productivity (cải thiện năng suất) · use responsibly (sử dụng có trách nhiệm) · smart transportation systems'
    },
    {
      id: 'qb-cgpt-11', unit: 5, skill: 'Speaking', topic: 'Food & Nutrition', pattern: 'Describe / Tell about...',
      en: 'Describe a traditional dish and explain how it is prepared.',
      vi: 'Hãy miêu tả một món ăn truyền thống và giải thích cách chế biến món đó.',
      vocabHint: 'traditional food · dough · wild herbs · olive oil · local and seasonal ingredients',
      sampleAnswer: `One traditional food I learned about is kalitsounia from Crete, Greece.\nIt is made with dough and wild herbs called horta. People also use olive oil to prepare this dish.\nStella makes the dough, cuts it into small squares and wraps the herbs inside. Then, she fries them in olive oil.\nI think this dish is special because it uses local and seasonal ingredients. It also represents the warm family culture in that area.`,
      vocabNotes: 'dough (bột nhào) · wild herbs (rau dại/rau thơm) · olive oil (dầu ô liu) · wrap (gói, cuộn) · local and seasonal ingredients (nguyên liệu địa phương theo mùa) · Khung câu: It is made from... / First... After that... Finally... / What makes this dish special is...'
    },
    {
      id: 'qb-cgpt-12', unit: 4, skill: 'Speaking', topic: 'Environment & Weather', pattern: 'Do you like / prefer...?',
      en: 'Do you enjoy spending time in nature?',
      vi: 'Bạn có thích dành thời gian hòa mình vào thiên nhiên không?',
      vocabHint: 'spend time outdoors · fresh air · beautiful views · physical and mental health · relax and recharge',
      sampleAnswer: `Yes, I do. I enjoy spending time in nature because it helps me relax and forget about my daily stress. I especially like going to the beach because I can enjoy the fresh air and beautiful views. I think spending time outdoors is good for both physical and mental health.`,
      vocabNotes: 'forget about daily stress (quên đi căng thẳng) · fresh air (không khí trong lành) · spend time outdoors (ra ngoài thiên nhiên) · physical and mental health (sức khỏe thể chất & tinh thần) · relax and recharge'
    },
    {
      id: 'qb-cgpt-13', unit: 4, skill: 'Speaking', topic: 'Environment & Weather', pattern: 'Do you like / prefer...?',
      en: 'Do you prefer the beach or the mountains? Why?',
      vi: 'Bạn thích đi biển hay đi núi hơn? Vì sao?',
      vocabHint: 'beautiful scenery · green spaces · fresh air · relax and recharge · outdoor activities',
      sampleAnswer: `Personally, I prefer going to the beach (like Vung Tau) because the sea breeze and sound of the waves help me unwind and recharge quickly. Having said that, visiting green spaces or forests is also a great way to escape city noise and enjoy fresh air.`,
      vocabNotes: 'unwind and recharge (thư giãn & nạp năng lượng) · green spaces (không gian xanh) · beautiful scenery (phong cảnh đẹp) · escape city noise'
    },
    {
      id: 'qb-cgpt-14', unit: 4, skill: 'Writing', topic: 'Environment & Weather', pattern: 'Should / Future Predictions',
      en: 'What can students and schools do to protect the environment and encourage recycling?',
      vi: 'Học sinh và nhà trường có thể làm gì để bảo vệ môi trường và khuyến khích tái chế?',
      vocabHint: 'sort rubbish · separate waste · rubbish bins · schoolyard · rewards · environmentally friendly habits',
      sampleAnswer: `Schools can encourage students to recycle in several ways. First, they should provide more rubbish bins around the schoolyard so students can separate paper, plastic and food waste. Second, teachers can organise recycling activities and give rewards to students who take part. These actions can help students understand the importance of recycling and develop environmentally friendly habits.`,
      vocabNotes: 'sort rubbish / separate waste (phân loại rác) · rubbish bins (thùng rác) · schoolyard (sân trường) · take part in (tham gia) · develop environmentally friendly habits (hình thành thói quen thân thiện môi trường)'
    },
    {
      id: 'qb-cgpt-15', unit: 4, skill: 'Speaking', topic: 'Environment & Weather', pattern: 'Why / How does...?',
      en: 'How does climate change affect your country?',
      vi: 'Biến đổi khí hậu đang ảnh hưởng đến đất nước bạn như thế nào?',
      vocabHint: 'unpredictable · heavy rain · floods · extreme heat · take action',
      sampleAnswer: `Climate change has several effects on my country. For example, temperatures are getting higher and the weather is becoming more unpredictable. We sometimes experience heavy rain, floods and extreme heat. These changes can affect people's daily lives, health and the environment. I think we should take action to protect our planet.`,
      vocabNotes: 'unpredictable (khó dự đoán) · extreme heat (nắng nóng cực đoan) · floods (lũ lụt) · natural disaster (thiên tai) · take action (hành động ngay)'
    },
    {
      id: 'qb-cgpt-16', unit: 3, skill: 'Writing', topic: 'Shopping & Marketing', pattern: 'Describe / Tell about...',
      en: 'Write a paragraph about a successful and meaningful advertisement (e.g., Biti’s Hunter "Đi để trở về").',
      vi: 'Viết đoạn văn về một quảng cáo thành công và ý nghĩa mà bạn ấn tượng (VD: Biti’s Hunter "Đi để trở về").',
      vocabHint: 'catchy melody · emotional lyrics · homesick · family reunion · meaningful message · create a strong impression',
      sampleAnswer: `The Biti's Hunter advertisement "Đi để trở về" is one of the most meaningful advertisements in Vietnam. It has a catchy melody and emotional lyrics that make listeners feel both happy and homesick. The music video also features a famous singer and shows beautiful moments between family members. I think the most special thing about this advertisement is its message about coming home and spending time with family during Tet. It reminds people that no matter how far they travel, home is always an important place to return to.`,
      vocabNotes: 'catchy melody (giai điệu bắt tai) · emotional lyrics (lời bài hát giàu cảm xúc) · homesick (nhớ nhà) · family reunion (đoàn tụ gia đình) · meaningful message (thông điệp ý nghĩa) · remind someone of'
    },
    {
      id: 'qb-cgpt-17', unit: 4, skill: 'Writing', topic: 'Environment & Weather', pattern: 'Compare / Adv & Disadv',
      en: 'IELTS Writing Task 1 (Line Graph): The graph shows the amount of waste produced by three companies (A, B, C) from 2000 to 2015.',
      vi: 'IELTS Writing Task 1 (Biểu đồ đường): Lượng rác thải (tấn) của 3 công ty A, B, C từ năm 2000 đến 2015.',
      vocabHint: 'illustrate · upward trend · downward trend · steady decline · overtake · respectively',
      sampleAnswer: `The line graph illustrates the amount of waste produced by three companies between 2000 and 2015.\n\nOverall, the amount of waste produced by Companies A and B decreased over the period, while Company C experienced an upward trend. By 2015, Company C had become the largest waste producer.\n\nIn 2000, Company A produced 12 tonnes of waste, compared with approximately 8 tonnes for Company B. Meanwhile, Company C generated only 4 tonnes.\n\nOver the following 15 years, waste production at Company A gradually fell to 8 tonnes. Company B also saw a steady decline, reaching around 3 tonnes in 2015. In contrast, Company C's waste production increased significantly from 4 to 10 tonnes, overtaking the other two companies by the end of the period.`,
      vocabNotes: 'illustrate (minh họa) · generate (tạo ra) · upward trend (xu hướng tăng) · steady decline (giảm đều) · fall gradually (giảm dần) · increase significantly (tăng đáng kể) · overtake (vượt qua) · respectively (lần lượt)'
    }
  ];

  function seedChatGptVocab() {
    try {
      const raw = localStorage.getItem('englishPocketV3');
      const arr = raw ? JSON.parse(raw) : [];
      const list = Array.isArray(arr) ? arr : [];
      const byPhrase = new Map(list.filter(x => x && x.lang !== 'zh').map(x => [String(x.phrase || '').toLowerCase().trim(), x]));
      let changed = false;

      for (let i = 0; i < CHATGPT_VOCAB.length; i++) {
        const [phrase, ipa, vtype, meaning, example, topic, source] = CHATGPT_VOCAB[i];
        const key = phrase.toLowerCase().trim();
        const ex = byPhrase.get(key);
        if (ex) {
          let mod = false;
          if (!ex.pronunciation && ipa) { ex.pronunciation = ipa; mod = true; }
          if (!ex.meaning && meaning) { ex.meaning = meaning; mod = true; }
          if (!ex.example && example) { ex.example = example; mod = true; }
          if (mod) { ex.updatedAt = new Date().toISOString(); changed = true; }
          continue;
        }
        const rec = {
          id: 'cgpt-voc-' + String(i + 1).padStart(3, '0'),
          lang: 'en',
          kind: 'Từ / cụm từ',
          vtype,
          phrase,
          pronunciation: ipa,
          meaning,
          definition: '',
          example,
          topic,
          source,
          notes: '#ChatGPT #' + (vtype === 'colloc' ? 'Collocation' : vtype === 'phrase' ? 'Phrase' : 'Vocabulary'),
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
        if (typeof items !== 'undefined' && Array.isArray(items)) {
          const memIds = new Set(items.map(x => x.id));
          list.forEach(x => { if (!memIds.has(x.id)) items.push(x); });
        }
      }
    } catch (_) {}
  }

  seedChatGptVocab();
  window.SWM_CHATGPT_PACK = {
    vocabCount: CHATGPT_VOCAB.length,
    newQuestions: NEW_CHATGPT_QUESTIONS,
    enrichExisting: ENRICH_EXISTING_QB,
    seedChatGptVocab
  };
})();
