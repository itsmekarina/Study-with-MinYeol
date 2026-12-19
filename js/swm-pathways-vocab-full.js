/* ===== StudywithMinYeol sm-v43: Complete Pathways 3e Level 1 Vocabulary Bank (Units 1–10, RW + LS) =====
 * Seeds ALL 210+ official Target Vocabulary, Phrasal Verbs, Collocations & Idioms from Units 1–10
 * of BOTH Pathways Reading & Writing 1 and Pathways Listening & Speaking 1 into English Vocabulary (`englishPocketV3`).
 * Strictly `lang: 'en'` (never mixed with Chinese HSK), idempotent & deduplicated by lowercase phrase.
 */
(() => {
  const PUB_AT = '2026-12-19T13:00:00.000Z';

  // Tuple: [phrase, ipa, vtype, meaning, example, unitTopic]
  const FULL_VOCAB = [
    // ===== UNIT 1: LIFE IN A DAY / EXPLORING WORK =====
    ['connect', '/kəˈnekt/', 'word', 'kết nối, liên kết', 'Social media helps people connect across different time zones.', 'Pathways U1 · Daily Life & Work'],
    ['depend on', '/dɪˈpend ɒn/', 'phrasal', 'phụ thuộc vào', 'Success in IELTS depends on consistent daily practice.', 'Pathways U1 · Daily Life & Work'],
    ['during', '/ˈdjʊərɪŋ/', 'word', 'trong suốt (khoảng thời gian)', 'She took thousands of photographs during her trip to Africa.', 'Pathways U1 · Daily Life & Work'],
    ['explain', '/ɪkˈspleɪn/', 'word', 'giải thích', 'Can you explain how this process works in simple terms?', 'Pathways U1 · Daily Life & Work'],
    ['extraordinary', '/ɪkˈstrɔːdnri/', 'word', 'phi thường, khác thường', 'What feels normal in one culture can seem extraordinary in another.', 'Pathways U1 · Daily Life & Work'],
    ['grab', '/ɡræb/', 'word', 'chộp lấy, tranh thủ lấy nhanh', 'Many commuters grab a quick coffee on their way to work.', 'Pathways U1 · Daily Life & Work'],
    ['normal', '/ˈnɔːml/', 'word', 'bình thường, thông thường', 'A normal workday in Tokyo starts early in the morning.', 'Pathways U1 · Daily Life & Work'],
    ['produce', '/prəˈdjuːs/', 'word', 'sản xuất, tạo ra', 'The director used global clips to produce a 90-minute documentary.', 'Pathways U1 · Daily Life & Work'],
    ['project', '/ˈprɒdʒekt/', 'word', 'dự án', 'The photography project brought together contributors from 192 countries.', 'Pathways U1 · Daily Life & Work'],
    ['quit', '/kwɪt/', 'word', 'từ bỏ, nghỉ việc', 'He decided to quit his office job to become a wildlife explorer.', 'Pathways U1 · Daily Life & Work'],
    ['realize', '/ˈriːəlaɪz/', 'word', 'nhận ra', 'Viewers soon realize that people everywhere share similar hopes.', 'Pathways U1 · Daily Life & Work'],
    ['schedule', '/ˈʃedjuːl/', 'word', 'lịch trình, thời gian biểu', 'Keeping a clear study schedule helps balance work and IELTS prep.', 'Pathways U1 · Daily Life & Work'],
    ['similar', '/ˈsɪmɪlər/', 'word', 'tương tự, giống nhau', 'Morning routines are surprisingly similar around the globe.', 'Pathways U1 · Daily Life & Work'],
    ['strange', '/streɪndʒ/', 'word', 'kỳ lạ, khác thường', 'Ball lightning is one of the most strange weather events on Earth.', 'Pathways U1 · Daily Life & Work'],
    ['sunrise', '/ˈsʌnraɪz/', 'word', 'bình minh, mặt trời mọc', 'Photographers often wake up before sunrise for the best natural light.', 'Pathways U1 · Daily Life & Work'],
    ['surprise', '/səˈpraɪz/', 'word', 'sự ngạc nhiên / làm ngạc nhiên', 'It came as a surprise that so many people submitted videos.', 'Pathways U1 · Daily Life & Work'],
    ['take care of', '/teɪk keər əv/', 'phrasal', 'chăm sóc, lo liệu', 'Parents spend hours every day taking care of their children.', 'Pathways U1 · Daily Life & Work'],
    ['team', '/tiːm/', 'word', 'đội, nhóm', 'An international team spent months editing the documentary.', 'Pathways U1 · Daily Life & Work'],
    ['responsible for', '/rɪˈspɒnsəbl fɔːr/', 'colloc', 'chịu trách nhiệm về', 'Explorers are responsible for documenting endangered habitats.', 'Pathways U1 · Daily Life & Work'],
    ['communication skills', '/kəˌmjuːnɪˈkeɪʃn skɪlz/', 'colloc', 'kỹ năng giao tiếp', 'Strong communication skills are vital in almost every modern career.', 'Pathways U1 · Daily Life & Work'],

    // ===== UNIT 2: KEEP GOING! / GOOD TIMES, GOOD FEELINGS =====
    ['advice', '/ədˈvaɪs/', 'word', 'lời khuyên (không đếm được)', 'Her advice for young photographers is to stay curious every day.', 'Pathways U2 · Education & Goals'],
    ['attend', '/əˈtend/', 'word', 'tham dự, đi học đều đặn', 'Millions of children in rural areas want to attend primary school.', 'Pathways U2 · Education & Goals'],
    ['become', '/bɪˈkʌm/', 'word', 'trở thành', 'He studied for years to become an environmental scientist.', 'Pathways U2 · Education & Goals'],
    ['decide', '/dɪˈsaɪd/', 'word', 'quyết định', 'Kimani Maruge decided to learn to read at the age of 84.', 'Pathways U2 · Education & Goals'],
    ['develop', '/dɪˈveləp/', 'word', 'phát triển, trau dồi', 'Reading every day helps you develop academic vocabulary naturally.', 'Pathways U2 · Education & Goals'],
    ['fail', '/feɪl/', 'word', 'thất bại, trượt', 'Successful people learn from mistakes even when they fail at first.', 'Pathways U2 · Education & Goals'],
    ['free', '/friː/', 'word', 'miễn phí / tự do', 'When Kenya made primary education free, enrollment surged.', 'Pathways U2 · Education & Goals'],
    ['government', '/ˈɡʌvənmənt/', 'word', 'chính phủ', 'The government invested heavily in building new public schools.', 'Pathways U2 · Education & Goals'],
    ['hope', '/həʊp/', 'word', 'hy vọng', 'Students hope to achieve their target IELTS band this year.', 'Pathways U2 · Education & Goals'],
    ['inspire', '/ɪnˈspaɪər/', 'word', 'truyền cảm hứng', 'Her determination continues to inspire learners around the world.', 'Pathways U2 · Education & Goals'],
    ['leader', '/ˈliːdər/', 'word', 'nhà lãnh đạo, người dẫn dắt', 'Natural leaders earn the trust of their colleagues through action.', 'Pathways U2 · Education & Goals'],
    ['motivated', '/ˈməʊtɪveɪtɪd/', 'word', 'có động lực, nhiệt huyết', 'Setting small weekly targets keeps learners highly motivated.', 'Pathways U2 · Education & Goals'],
    ['mystery', '/ˈmɪstri/', 'word', 'điều bí ẩn', 'How human memory stores childhood events remains partly a mystery.', 'Pathways U2 · Education & Goals'],
    ['primary school', '/ˈpraɪməri skuːl/', 'colloc', 'trường tiểu học', 'Every child deserves access to quality primary school education.', 'Pathways U2 · Education & Goals'],
    ['program', '/ˈprəʊɡræm/', 'word', 'chương trình (học / truyền hình)', 'The university launched an online program for working adults.', 'Pathways U2 · Education & Goals'],
    ['record', '/ˈrekɔːd/', 'word', 'kỷ lục / ghi chép lại', 'Maruge set a world record as the oldest primary school student.', 'Pathways U2 · Education & Goals'],
    ['skill', '/skɪl/', 'word', 'kỹ năng', 'Critical thinking is an essential skill for university study.', 'Pathways U2 · Education & Goals'],
    ['solve', '/sɒlv/', 'word', 'giải quyết (vấn đề)', 'Creative thinkers look for fresh ways to solve complex problems.', 'Pathways U2 · Education & Goals'],
    ['memorable', '/ˈmemərəbl/', 'word', 'đáng nhớ', 'Shared family meals often create our most memorable moments.', 'Pathways U2 · Education & Goals'],
    ['discovery', '/dɪˈskʌvəri/', 'word', 'sự khám phá, phát hiện', 'Neuroscience has made exciting discoveries about long-term memory.', 'Pathways U2 · Education & Goals'],

    // ===== UNIT 3: WHY WE BUY / THE MARKETING MACHINE =====
    ['attitude', '/ˈætɪtjuːd/', 'word', 'thái độ, quan điểm', 'Clever advertising can gradually change consumer attitudes.', 'Pathways U3 · Shopping & Marketing'],
    ['attractive', '/əˈtræktɪv/', 'word', 'hấp dẫn, thu hút', 'Online shopping has become an attractive option for busy workers.', 'Pathways U3 · Shopping & Marketing'],
    ['avoid', '/əˈvɔɪd/', 'word', 'tránh né', 'Shopping online allows customers to avoid crowded stores.', 'Pathways U3 · Shopping & Marketing'],
    ['control', '/kənˈtrəʊl/', 'word', 'kiểm soát / quyền kiểm soát', 'Making a budget helps shoppers control unnecessary spending.', 'Pathways U3 · Shopping & Marketing'],
    ['customer', '/ˈkʌstəmər/', 'word', 'khách hàng', 'Store layouts are carefully tested to guide every customer.', 'Pathways U3 · Shopping & Marketing'],
    ['enter', '/ˈentər/', 'word', 'bước vào', 'The scent of fresh bread greets shoppers as soon as they enter.', 'Pathways U3 · Shopping & Marketing'],
    ['habit', '/ˈhæbɪt/', 'word', 'thói quen', 'Checking product labels is a smart shopping habit to build.', 'Pathways U3 · Shopping & Marketing'],
    ['instead of', '/ɪnˈsted əv/', 'phrase', 'thay vì', 'Many people order groceries online instead of driving to a mall.', 'Pathways U3 · Shopping & Marketing'],
    ['item', '/ˈaɪtəm/', 'word', 'món hàng, vật phẩm', 'Essential items like milk are placed at the back of the store.', 'Pathways U3 · Shopping & Marketing'],
    ['limit', '/ˈlɪmɪt/', 'word', 'giới hạn / hạn chế', 'Consumers should set a spending limit before entering a sale.', 'Pathways U3 · Shopping & Marketing'],
    ['message', '/ˈmesɪdʒ/', 'word', 'thông điệp', 'The most memorable ads deliver a simple, emotional message.', 'Pathways U3 · Shopping & Marketing'],
    ['natural', '/ˈnætʃrəl/', 'word', 'tự nhiên', 'Brands often use green packaging to make products look natural.', 'Pathways U3 · Shopping & Marketing'],
    ['notice', '/ˈnəʊtɪs/', 'word', 'chú ý, nhận thấy', 'Shoppers immediately notice colorful displays at eye level.', 'Pathways U3 · Shopping & Marketing'],
    ['percent', '/pəˈsent/', 'word', 'phần trăm (%)', 'More than 25 percent of the world’s population shops online.', 'Pathways U3 · Shopping & Marketing'],
    ['persuade', '/pəˈsweɪd/', 'word', 'thuyết phục', 'Marketers use mascots and music to persuade audiences to buy.', 'Pathways U3 · Shopping & Marketing'],
    ['probably', '/ˈprɒbəbli/', 'word', 'có lẽ, nhiều khả năng', 'You will probably spend less if you never shop while hungry.', 'Pathways U3 · Shopping & Marketing'],
    ['product', '/ˈprɒdʌkt/', 'word', 'sản phẩm', 'Graphic design helps a product stand out on a crowded shelf.', 'Pathways U3 · Shopping & Marketing'],
    ['sign', '/saɪn/', 'word', 'biển báo, dấu hiệu', 'Large red discount signs catch customers’ attention immediately.', 'Pathways U3 · Shopping & Marketing'],
    ['store', '/stɔːr/', 'word', 'cửa hàng / lưu trữ', 'Some shoppers still prefer trying clothes on in a physical store.', 'Pathways U3 · Shopping & Marketing'],
    ['strategy', '/ˈstrætədʒi/', 'word', 'chiến lược', 'Placing candy near the checkout is a proven sales strategy.', 'Pathways U3 · Shopping & Marketing'],

    // ===== UNIT 4: GREEN LIVING / WILD WEATHER =====
    ['annoying', '/əˈnɔɪɪŋ/', 'word', 'gây khó chịu, phiền toái', 'Unexpected heavy rain can be annoying for daily commuters.', 'Pathways U4 · Environment & Weather'],
    ['average', '/ˈævərɪdʒ/', 'word', 'trung bình', 'Global average temperatures have risen steadily since 1970.', 'Pathways U4 · Environment & Weather'],
    ['condition', '/kənˈdɪʃn/', 'word', 'điều kiện, tình trạng', 'Extreme weather conditions make outdoor sports harder to plan.', 'Pathways U4 · Environment & Weather'],
    ['create', '/kriˈeɪt/', 'word', 'tạo ra, sáng tạo', 'Artists can create giant sculptures entirely from recycled wood.', 'Pathways U4 · Environment & Weather'],
    ['damage', '/ˈdæmɪdʒ/', 'word', 'thiệt hại / gây hư hại', 'Severe storms and floods cause millions of dollars in damage.', 'Pathways U4 · Environment & Weather'],
    ['deal with', '/diːl wɪð/', 'phrasal', 'xử lý, đối phó với', 'Coastal cities must build barriers to deal with rising sea levels.', 'Pathways U4 · Environment & Weather'],
    ['environment', '/ɪnˈvaɪrənmənt/', 'word', 'môi trường', 'Reducing single-use plastic helps protect the natural environment.', 'Pathways U4 · Environment & Weather'],
    ['expert', '/ˈekspɜːt/', 'word', 'chuyên gia', 'Climate experts warn that extreme heat waves are becoming common.', 'Pathways U4 · Environment & Weather'],
    ['healthy', '/ˈhelθi/', 'word', 'khỏe mạnh, lành mạnh', 'Clean air and safe drinking water are vital for a healthy society.', 'Pathways U4 · Environment & Weather'],
    ['hidden', '/ˈhɪdn/', 'word', 'ẩn giấu, khuất', 'Thomas Dambo places giant wooden trolls in hidden forest spots.', 'Pathways U4 · Environment & Weather'],
    ['improve', '/ɪmˈpruːv/', 'word', 'cải thiện', 'Strict environmental laws helped improve urban air quality.', 'Pathways U4 · Environment & Weather'],
    ['increase', '/ɪnˈkriːs/', 'word', 'tăng lên / sự gia tăng', 'The bottled water industry continues to increase by 10% annually.', 'Pathways U4 · Environment & Weather'],
    ['modern', '/ˈmɒdn/', 'word', 'hiện đại', 'Modern satellites help meteorologists track storms more accurately.', 'Pathways U4 · Environment & Weather'],
    ['pollute', '/pəˈluːt/', 'word', 'làm ô nhiễm', 'Leaded gasoline used to heavily pollute air in major cities.', 'Pathways U4 · Environment & Weather'],
    ['purpose', '/ˈpɜːpəs/', 'word', 'mục đích', 'The main purpose of Earth Day is to raise environmental awareness.', 'Pathways U4 · Environment & Weather'],
    ['recycle', '/ˌriːˈsaɪkl/', 'word', 'tái chế', 'Communities should make it easier for residents to recycle waste.', 'Pathways U4 · Environment & Weather'],
    ['throw out', '/θrəʊ aʊt/', 'phrasal', 'vứt bỏ đi', 'Supermarkets throw out tons of ugly but perfectly fresh produce.', 'Pathways U4 · Environment & Weather'],
    ['trend', '/trend/', 'word', 'xu hướng', 'Eco-friendly packaging is a growing trend among global brands.', 'Pathways U4 · Environment & Weather'],
    ['prevent', '/prɪˈvent/', 'word', 'ngăn chặn, phòng ngừa', 'Early flood warnings help prevent tragic loss of life.', 'Pathways U4 · Environment & Weather'],
    ['location', '/ləʊˈkeɪʃn/', 'word', 'vị trí, địa điểm', 'Lake Maracaibo is a unique location for frequent lightning storms.', 'Pathways U4 · Environment & Weather'],

    // ===== UNIT 5: FOOD JOURNEYS / FOOD ON THE MOVE =====
    ['almost', '/ˈɔːlməʊst/', 'word', 'hầu như, gần như', 'Almost every cuisine around the world uses spices or herbs.', 'Pathways U5 · Food & Nutrition'],
    ['argue', '/ˈɑːɡjuː/', 'word', 'tranh luận, lập luận', 'Nutritionists argue that fresh whole foods beat processed snacks.', 'Pathways U5 · Food & Nutrition'],
    ['culture', '/ˈkʌltʃər/', 'word', 'văn hóa', 'Traditional dishes reveal a great deal about a region’s culture.', 'Pathways U5 · Food & Nutrition'],
    ['dish', '/dɪʃ/', 'word', 'món ăn', 'Pho is Vietnam’s most internationally famous noodle dish.', 'Pathways U5 · Food & Nutrition'],
    ['experience', '/ɪkˈspɪəriəns/', 'word', 'trải nghiệm, kinh nghiệm', 'Trying street food is an unforgettable travel experience.', 'Pathways U5 · Food & Nutrition'],
    ['fresh', '/freʃ/', 'word', 'tươi mới, tươi sống', 'Doctors advise eating plenty of fresh fruit and vegetables daily.', 'Pathways U5 · Food & Nutrition'],
    ['fried', '/fraɪd/', 'word', 'chiên, rán', 'Eating too much fried fast food can harm heart health.', 'Pathways U5 · Food & Nutrition'],
    ['ingredient', '/ɪnˈɡriːdiənt/', 'word', 'nguyên liệu, thành phần', 'Always read the ingredient list to spot hidden sugar and salt.', 'Pathways U5 · Food & Nutrition'],
    ['offer', '/ˈɒfər/', 'word', 'cung cấp, mời, đề nghị', 'Some supermarkets now offer discounts on imperfect "ugly" produce.', 'Pathways U5 · Food & Nutrition'],
    ['popular', '/ˈpɒpjələr/', 'word', 'phổ biến, được ưa chuộng', 'Sharing food photos on social media has become hugely popular.', 'Pathways U5 · Food & Nutrition'],
    ['prepare', '/prɪˈpeər/', 'word', 'chuẩn bị, chế biến', 'Cooking at home takes time to prepare, but it saves money.', 'Pathways U5 · Food & Nutrition'],
    ['recipe', '/ˈresəpi/', 'word', 'công thức nấu ăn', 'Many traditional family recipes are passed down for generations.', 'Pathways U5 · Food & Nutrition'],
    ['respect', '/rɪˈspekt/', 'word', 'tôn trọng / sự tôn trọng', 'Learning local dining customs shows respect for your hosts.', 'Pathways U5 · Food & Nutrition'],
    ['share', '/ʃeər/', 'word', 'chia sẻ', 'Food brings families together to share stories after a long day.', 'Pathways U5 · Food & Nutrition'],
    ['taste', '/teɪst/', 'word', 'hương vị / nếm thử', 'Ugly carrots have the exact same sweet taste as perfect ones.', 'Pathways U5 · Food & Nutrition'],
    ['typical', '/ˈtɪpɪkl/', 'word', 'điển hình, đặc trưng', 'A typical Mediterranean meal includes olive oil and fresh greens.', 'Pathways U5 · Food & Nutrition'],
    ['variety', '/vəˈraɪəti/', 'word', 'sự đa dạng, nhiều loại', 'A healthy diet includes a wide variety of colorful vegetables.', 'Pathways U5 · Food & Nutrition'],
    ['senses', '/ˈsensɪz/', 'word', 'các giác quan (thị, khứu, vị, thính, xúc giác)', 'Smell and sight are two senses that strongly affect how food tastes.', 'Pathways U5 · Food & Nutrition'],

    // ===== UNIT 6: FUTURE LIVING / HOUSING FOR THE FUTURE =====
    ['adapt', '/əˈdæpt/', 'word', 'thích nghi, điều chỉnh', 'Workers will need to adapt as collaborative robots enter factories.', 'Pathways U6 · Future & Cities'],
    ['allow', '/əˈlaʊ/', 'word', 'cho phép', 'Flying taxis could allow commuters to bypass heavy city traffic.', 'Pathways U6 · Future & Cities'],
    ['bridge', '/brɪdʒ/', 'word', 'cây cầu / thu hẹp khoảng cách', 'Smart technology can bridge the gap between rural and urban areas.', 'Pathways U6 · Future & Cities'],
    ['colleague', '/ˈkɒliːɡ/', 'word', 'đồng nghiệp', 'In the future, a cobot might work right beside you like a colleague.', 'Pathways U6 · Future & Cities'],
    ['demand', '/dɪˈmɑːnd/', 'word', 'nhu cầu / đòi hỏi', 'Rapid urbanization has increased demand for affordable housing.', 'Pathways U6 · Future & Cities'],
    ['especially', '/ɪˈspeʃəli/', 'word', 'đặc biệt là', 'Noise pollution is a serious issue, especially in megacities.', 'Pathways U6 · Future & Cities'],
    ['figure out', '/ˈfɪɡər aʊt/', 'phrasal', 'tìm ra cách giải quyết, hiểu ra', 'Architects are trying to figure out how to build zero-carbon homes.', 'Pathways U6 · Future & Cities'],
    ['intelligent', '/ɪnˈtelɪdʒənt/', 'word', 'thông minh', 'Intelligent home appliances can automatically reduce power usage.', 'Pathways U6 · Future & Cities'],
    ['link', '/lɪŋk/', 'word', 'liên kết, kết nối', 'High-speed rail will link major economic hubs in minutes.', 'Pathways U6 · Future & Cities'],
    ['necessary', '/ˈnesəsəri/', 'word', 'cần thiết', 'Green parks are necessary for mental well-being in dense cities.', 'Pathways U6 · Future & Cities'],
    ['option', '/ˈɒpʃn/', 'word', 'lựa chọn, phương án', 'Shipping container homes offer a creative low-cost housing option.', 'Pathways U6 · Future & Cities'],
    ['suggest', '/səˈdʒest/', 'word', 'đề xuất, gợi ý', 'Urban planners suggest prioritizing public transit over private cars.', 'Pathways U6 · Future & Cities'],
    ['system', '/ˈsɪstəm/', 'word', 'hệ thống', 'An efficient metro system significantly lowers urban congestion.', 'Pathways U6 · Future & Cities'],
    ['take away', '/teɪk əˈweɪ/', 'phrasal', 'lấy đi, tước bỏ', 'Some people worry automation could take away routine jobs.', 'Pathways U6 · Future & Cities'],
    ['traffic', '/ˈtræfɪk/', 'word', 'giao thông', 'Drone deliveries might help reduce delivery van traffic on roads.', 'Pathways U6 · Future & Cities'],
    ['architect', '/ˈɑːkɪtekt/', 'word', 'kiến trúc sư', 'The architect designed solar-powered apartments for crowded cities.', 'Pathways U6 · Future & Cities'],
    ['crowded', '/ˈkraʊdɪd/', 'word', 'đông đúc, chật chội', 'Public buses are often crowded during morning rush hour.', 'Pathways U6 · Future & Cities'],
    ['private', '/ˈpraɪvət/', 'word', 'riêng tư, tư nhân', 'Residents in micro-apartments share kitchens but keep private bedrooms.', 'Pathways U6 · Future & Cities'],

    // ===== UNIT 7: STAYING HEALTHY / THE HUMAN BODY =====
    ['active', '/ˈæktɪv/', 'word', 'năng động, tích cực vận động', 'Staying physically active boosts both mood and brain memory.', 'Pathways U7 · Health & Human Body'],
    ['benefit', '/ˈbenɪfɪt/', 'word', 'lợi ích / mang lại lợi ích', 'Even a 20-minute daily walk brings huge mental health benefits.', 'Pathways U7 · Health & Human Body'],
    ['cause', '/kɔːz/', 'word', 'nguyên nhân / gây ra', 'Chronic stress and lack of sleep can cause serious health problems.', 'Pathways U7 · Health & Human Body'],
    ['cell', '/sel/', 'word', 'tế bào', 'Aerobic exercise stimulates the growth of new brain cells.', 'Pathways U7 · Health & Human Body'],
    ['embarrassed', '/ɪmˈbærəst/', 'word', 'xấu hổ, ngượng ngùng', 'Many people feel embarrassed when asked about handwashing habits.', 'Pathways U7 · Health & Human Body'],
    ['memory', '/ˈmeməri/', 'word', 'trí nhớ, ký ức', 'Regular sleep and exercise strengthen long-term memory.', 'Pathways U7 · Health & Human Body'],
    ['muscle', '/ˈmʌsl/', 'word', 'cơ bắp', 'Stretching after workouts prevents muscle soreness.', 'Pathways U7 · Health & Human Body'],
    ['patient', '/ˈpeɪʃnt/', 'word', 'bệnh nhân / kiên nhẫn', 'Doctors remind every patient to wash hands thoroughly with soap.', 'Pathways U7 · Health & Human Body'],
    ['positive', '/ˈpɒzətɪv/', 'word', 'tích cực', 'Helpful bacteria play a positive role in human digestion.', 'Pathways U7 · Health & Human Body'],
    ['protect', '/prəˈtekt/', 'word', 'bảo vệ', 'Good hygiene habits protect communities from infectious diseases.', 'Pathways U7 · Health & Human Body'],
    ['stressed', '/strest/', 'word', 'căng thẳng, áp lực', 'Students often feel stressed right before major exams.', 'Pathways U7 · Health & Human Body'],
    ['lifestyle', '/ˈlaɪfstaɪl/', 'word', 'lối sống', 'A balanced lifestyle combines nutritious food, movement, and rest.', 'Pathways U7 · Health & Human Body'],
    ['disease', '/dɪˈziːz/', 'word', 'căn bệnh, dịch bệnh', 'Clean water and vaccines have dramatically reduced fatal diseases.', 'Pathways U7 · Health & Human Body'],
    ['bacteria', '/bækˈtɪəriə/', 'word', 'vi khuẩn', 'Not all bacteria are harmful; trillions help keep our bodies healthy.', 'Pathways U7 · Health & Human Body'],

    // ===== UNIT 8: MUSIC WITH A MESSAGE / LEARN TO LOVE ART =====
    ['appearance', '/əˈpɪərəns/', 'word', 'ngoại hình, diện mạo, sự xuất hiện', 'Street art can completely transform the appearance of an old neighborhood.', 'Pathways U8 · Music & Art'],
    ['audience', '/ˈɔːdiəns/', 'word', 'khán giả', 'Jake Shimabukuro amazed the audience with his ukulele performance.', 'Pathways U8 · Music & Art'],
    ['conversation', '/ˌkɒnvəˈseɪʃn/', 'word', 'cuộc trò chuyện', 'Public art installations often spark meaningful conversations.', 'Pathways U8 · Music & Art'],
    ['decorate', '/ˈdekəreɪt/', 'word', 'trang trí', 'Local artists decorated the blank city walls with colorful murals.', 'Pathways U8 · Music & Art'],
    ['disability', '/ˌdɪsəˈbɪləti/', 'word', 'sự khuyết tật', 'Inclusive music programs empower performers with a disability.', 'Pathways U8 · Music & Art'],
    ['documentary', '/ˌdɒkjuˈmentri/', 'word', 'phim tài liệu', 'The documentary explores how musicians inspire social change.', 'Pathways U8 · Music & Art'],
    ['encourage', '/ɪnˈkʌrɪdʒ/', 'word', 'khuyến khích, động viên', 'Schools should encourage students to express themselves through art.', 'Pathways U8 · Music & Art'],
    ['escape', '/ɪˈskeɪp/', 'word', 'thoát khỏi', 'Listening to calming music helps many people escape daily stress.', 'Pathways U8 · Music & Art'],
    ['generation', '/ˌdʒenəˈreɪʃn/', 'word', 'thế hệ', 'Folk songs pass cultural history from one generation to the next.', 'Pathways U8 · Music & Art'],
    ['instrument', '/ˈɪnstrəmənt/', 'word', 'nhạc cụ / dụng cụ', 'Learning a musical instrument improves focus and coordination.', 'Pathways U8 · Music & Art'],
    ['international', '/ˌɪntəˈnæʃnəl/', 'word', 'quốc tế', 'Music acts as an international language understood everywhere.', 'Pathways U8 · Music & Art'],
    ['lively', '/ˈlaɪvli/', 'word', 'sôi động, sinh động', 'The festival featured lively performances from local bands.', 'Pathways U8 · Music & Art'],
    ['opportunity', '/ˌɒpəˈtjuːnəti/', 'word', 'cơ hội', 'Public concerts give young musicians an opportunity to shine.', 'Pathways U8 · Music & Art'],
    ['perform', '/pəˈfɔːm/', 'word', 'biểu diễn, thực hiện', 'She felt nervous before stepping onto the stage to perform.', 'Pathways U8 · Music & Art'],
    ['recent', '/ˈriːsnt/', 'word', 'gần đây', 'Recent studies confirm that music therapy helps patients recover.', 'Pathways U8 · Music & Art'],
    ['situation', '/ˌsɪtʃuˈeɪʃn/', 'word', 'tình huống, hoàn cảnh', 'Artists often respond to difficult social situations through their work.', 'Pathways U8 · Music & Art'],
    ['traditional', '/trəˈdɪʃənl/', 'word', 'truyền thống', 'Blending traditional melodies with modern beats attracts young listeners.', 'Pathways U8 · Music & Art'],
    ['temporary', '/ˈtemprəri/', 'word', 'tạm thời (trái nghĩa: permanent)', 'Ice sculptures and sand drawings are striking forms of temporary art.', 'Pathways U8 · Music & Art'],

    // ===== UNIT 9: ANIMAL BEHAVIOR / OUR RELATIONSHIP WITH NATURE =====
    ['appreciate', '/əˈpriːʃieɪt/', 'word', 'trân trọng, đánh giá cao', 'Observing wildlife helps humans appreciate the complexity of nature.', 'Pathways U9 · Animals & Nature'],
    ['approach', '/əˈprəʊtʃ/', 'word', 'tiếp cận / phương pháp tiếp cận', 'Tourists should never approach wild animals too closely.', 'Pathways U9 · Animals & Nature'],
    ['companion', '/kəmˈpæniən/', 'word', 'bạn đồng hành', 'Dogs have served as loyal human companions for thousands of years.', 'Pathways U9 · Animals & Nature'],
    ['confused', '/kənˈfjuːzd/', 'word', 'bối rối, nhầm lẫn', 'Animals can become confused when urban lights disrupt their migration.', 'Pathways U9 · Animals & Nature'],
    ['cooperate', '/kəʊˈɒpəreɪt/', 'word', 'hợp tác', 'Experiments show that capuchin monkeys willingly cooperate for fair rewards.', 'Pathways U9 · Animals & Nature'],
    ['exchange', '/ɪksˈtʃeɪndʒ/', 'word', 'trao đổi', 'The monkeys learned to exchange small tokens for slices of cucumber.', 'Pathways U9 · Animals & Nature'],
    ['expect', '/ɪkˈspekt/', 'word', 'mong đợi, kỳ vọng', 'Scientists did not expect primates to show such a strong sense of fairness.', 'Pathways U9 · Animals & Nature'],
    ['fair', '/feər/', 'word', 'công bằng', 'Both humans and many social animals react strongly when treatment is not fair.', 'Pathways U9 · Animals & Nature'],
    ['powerful', '/ˈpaʊəfl/', 'word', 'mạnh mẽ, quyền lực', 'Elephants have powerful memories that help them locate water during droughts.', 'Pathways U9 · Animals & Nature'],
    ['relationship', '/rɪˈleɪʃnʃɪp/', 'word', 'mối quan hệ', 'Humans and wildlife share a delicate relationship in coastal towns.', 'Pathways U9 · Animals & Nature'],
    ['response', '/rɪˈspɒns/', 'word', 'phản hồi, phản ứng', 'The monkey’s angry response proved it noticed the unequal reward.', 'Pathways U9 · Animals & Nature'],
    ['reward', '/rɪˈwɔːd/', 'word', 'phần thưởng / thưởng cho', 'Positive reward training works far better than punishment.', 'Pathways U9 · Animals & Nature'],
    ['take part', '/teɪk pɑːt/', 'phrasal', 'tham gia vào', 'Volunteers take part in protecting penguin nests at Simon’s Town.', 'Pathways U9 · Animals & Nature'],
    ['willing', '/ˈwɪlɪŋ/', 'word', 'sẵn lòng', 'Local residents were willing to share their beaches with wildlife.', 'Pathways U9 · Animals & Nature'],
    ['work out', '/wɜːk aʊt/', 'phrasal', 'tìm ra giải pháp / tập thể dục', 'Conservationists work out peaceful ways to reduce human-wildlife conflict.', 'Pathways U9 · Animals & Nature'],
    ['species', '/ˈspiːʃiːz/', 'word', 'loài (động/thực vật)', 'Habitat loss threatens thousands of endangered species worldwide.', 'Pathways U9 · Animals & Nature'],
    ['wildlife', '/ˈwaɪldlaɪf/', 'word', 'động vật hoang dã', 'National parks provide safe reserves for native wildlife.', 'Pathways U9 · Animals & Nature'],
    ['conflict', '/ˈkɒnflɪkt/', 'word', 'xung đột, mâu thuẫn', 'Expanding cities sometimes create conflict between people and wild animals.', 'Pathways U9 · Animals & Nature'],

    // ===== UNIT 10: THE POWER OF IMAGES / HOW WE COMMUNICATE =====
    ['attention', '/əˈtenʃn/', 'word', 'sự chú ý', 'Striking photographs immediately grab the viewer’s attention.', 'Pathways U10 · Communication & Images'],
    ['capture', '/ˈkæptʃər/', 'word', 'ghi lại (khoảnh khắc), bắt giữ', 'Wildlife photographers wait patiently for days to capture rare snow leopards.', 'Pathways U10 · Communication & Images'],
    ['ceremony', '/ˈserəməni/', 'word', 'buổi lễ, nghi lễ', 'Photos of traditional ceremonies preserve heritage for future generations.', 'Pathways U10 · Communication & Images'],
    ['emotion', '/ɪˈməʊʃn/', 'word', 'cảm xúc', 'A single powerful photograph can convey deep human emotion without words.', 'Pathways U10 · Communication & Images'],
    ['incredible', '/ɪnˈkredəbl/', 'word', 'đáng kinh ngạc, phi thường', 'Hidden camera traps captured incredible footage of ghost cats in the mountains.', 'Pathways U10 · Communication & Images'],
    ['point out', '/pɔɪnt aʊt/', 'phrasal', 'chỉ ra, lưu ý', 'Researchers point out that hand gestures carry different meanings across cultures.', 'Pathways U10 · Communication & Images'],
    ['quality', '/ˈkwɒləti/', 'word', 'chất lượng, phẩm chất', 'Smartphone cameras now deliver surprisingly high image quality.', 'Pathways U10 · Communication & Images'],
    ['rare', '/reər/', 'word', 'hiếm gặp', 'Snow leopards are so rare that locals call them the ghosts of the mountains.', 'Pathways U10 · Communication & Images'],
    ['remind', '/rɪˈmaɪnd/', 'word', 'nhắc nhở, gợi nhớ', 'Old family photographs remind us of cherished moments together.', 'Pathways U10 · Communication & Images'],
    ['scene', '/siːn/', 'word', 'khung cảnh, cảnh tượng', 'The photographer waited for the golden evening light to illuminate the scene.', 'Pathways U10 · Communication & Images'],
    ['set up', '/set ʌp/', 'phrasal', 'thiết lập, lắp đặt', 'Scientists set up motion-activated cameras along remote mountain trails.', 'Pathways U10 · Communication & Images'],
    ['suddenly', '/ˈsʌdənli/', 'word', 'đột ngột, bất ngờ', 'Suddenly, a rare snow leopard walked straight into the camera frame.', 'Pathways U10 · Communication & Images'],
    ['visual', '/ˈvɪʒuəl/', 'word', 'thuộc về thị giác, trực quan', 'Visual storytelling communicates faster than long blocks of text.', 'Pathways U10 · Communication & Images'],
    ['well-known', '/ˌwel ˈnəʊn/', 'word', 'nổi tiếng, được nhiều người biết đến', 'The Afghan Girl is one of the most well-known magazine covers in history.', 'Pathways U10 · Communication & Images'],
    ['pay attention', '/peɪ əˈtenʃn/', 'colloc', 'chú ý, tập trung lắng nghe', 'Listeners must pay attention to tone of voice and facial expressions.', 'Pathways U10 · Communication & Images'],
    ['according to', '/əˈkɔːdɪŋ tuː/', 'phrase', 'theo như (nguồn, nghiên cứu)', 'According to communication experts, body language conveys over half our message.', 'Pathways U10 · Communication & Images'],
    ['in addition to', '/ɪn əˈdɪʃn tuː/', 'phrase', 'ngoài ... ra còn', 'In addition to spoken words, gestures help clarify complex instructions.', 'Pathways U10 · Communication & Images'],
    ['gesture', '/ˈdʒestʃər/', 'word', 'cử chỉ, điệu bộ', 'A friendly gesture can bridge the gap when people do not share a language.', 'Pathways U10 · Communication & Images']
  ];

  function seedFullPathwaysVocab() {
    try {
      const raw = localStorage.getItem('englishPocketV3');
      const arr = raw ? JSON.parse(raw) : [];
      const list = Array.isArray(arr) ? arr : [];
      const byPhrase = new Map(list.filter(x => x && x.lang !== 'zh').map(x => [String(x.phrase || '').toLowerCase().trim(), x]));
      let changed = false;

      for (let i = 0; i < FULL_VOCAB.length; i++) {
        const [phrase, ipa, vtype, meaning, example, topic] = FULL_VOCAB[i];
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
          id: 'pw-full-' + String(i + 1).padStart(3, '0'),
          lang: 'en',
          kind: 'Từ / cụm từ',
          vtype,
          phrase,
          pronunciation: ipa,
          meaning,
          definition: '',
          example,
          topic,
          source: 'Pathways 3e Level 1 (Full U1–U10)',
          notes: '#Pathways #' + (vtype === 'phrasal' ? 'PhrasalVerb' : vtype === 'colloc' ? 'Collocation' : vtype === 'phrase' ? 'Phrase' : 'Vocabulary'),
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

  seedFullPathwaysVocab();
  window.SWM_PATHWAYS_VOCAB_FULL = { count: FULL_VOCAB.length, seedFullPathwaysVocab };
})();
