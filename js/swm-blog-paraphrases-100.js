/* ===== StudywithMinYeol: 100 High-Frequency IELTS Listening & Reading Paraphrases (EN · ZH · VI) =====
 * Source: RedNote — "我愿称最适用于雅思听阅的100组高频同义替" (Author: 憶)
 * Seeds idempotently:
 *   1. Natural, warm, trilingual illustrated Blog article (`blog-ielts-100-paraphrases-v1`)
 *   2. 100 structured Paraphrase rows (`para-ielts-001` .. `para-ielts-100`) in swmNotesV1 (type: 'paraphrase')
 *      with baseWord, synonyms, antonyms, meaningZh, meaningVi, and nuance notes for table & Flashcard study!
 */
(() => {
  const PUBLISHED_AT = '2026-12-19T06:50:00.000Z';
  const CONTENT_VER = 'v2-natural';

  // [num, englishParaphrases, chineseMeaning, vietnameseMeaning, antonyms, nuanceNote]
  const GROUPS_100 = [
    [1,  'important = crucial = vital = essential = significant', '重要的', 'quan trọng, thiết yếu', 'trivial, minor, insignificant', 'vital/crucial nhấn mạnh mức sống còn; significant còn mang nghĩa "đáng kể" trong số liệu Task 1'],
    [2,  'increase = rise = grow = expand = surge', '增加、上升', 'tăng lên, mở rộng, tăng vọt', 'decrease, decline, plummet', 'surge = tăng vọt đột biến; expand thường dùng cho quy mô, diện tích, thị trường'],
    [3,  'decrease = reduce = decline = drop = fall', '减少、下降', 'giảm xuống, cắt giảm, suy giảm', 'increase, rise, surge', 'Lưu ý: decline còn có nghĩa "xấu đi" (#80) và "từ chối" (#95) tùy ngữ cảnh!'],
    [4,  'change = alter = modify = transform = shift', '改变', 'thay đổi, điều chỉnh, biến đổi', 'remain, preserve, maintain', 'modify = sửa nhẹ cho phù hợp; transform = biến đổi hoàn toàn về bản chất'],
    [5,  'show = demonstrate = indicate = reveal = illustrate', '表明、展示', 'cho thấy, chứng minh, minh họa', 'conceal, hide, obscure', 'reveal = tiết lộ điều ẩn giấu; illustrate rất hay dùng để paraphrase "shows" ở Task 1'],
    [6,  'cause = lead to = result in = contribute to = trigger', '导致', 'gây ra, dẫn đến, kích hoạt', 'prevent, result from', 'contribute to = chỉ là 1 phần nguyên nhân (khéo hơn cause); trigger = kích hoạt đột ngột'],
    [7,  'reason = factor = source = stimulus', '原因、因素', 'nguyên nhân, yếu tố, tác nhân', 'outcome, consequence, result', 'stimulus = tác nhân kích thích tạo ra phản ứng hoặc tăng trưởng'],
    [8,  'solve = tackle = resolve = address = cope with', '解决', 'giải quyết, xử lý, đối phó', 'aggravate, worsen, ignore', 'Lưu ý: address (v) = giải quyết vấn đề, khác với danh từ "địa chỉ"!'],
    [9,  'damage = harm = impair = undermine = ruin', '损害', 'làm hại, suy yếu, hủy hoại', 'repair, restore, strengthen', 'impair thường đi với sức khỏe/giác quan; undermine = làm xói mòn ngầm (niềm tin, nền tảng)'],
    [10, 'provide = offer = supply = render = afford', '提供', 'cung cấp, mang lại, đáp ứng', 'deprive, withhold', 'Lưu ý: afford ngoài nghĩa "đủ tiền mua" còn mang nghĩa trang trọng là "mang lại/cung cấp"'],
    [11, 'develop = cultivate = foster = nurture', '培养、发展', 'phát triển, bồi dưỡng, nuôi dưỡng', 'neglect, stifle, hinder', 'cultivate/foster rất hay dùng cho kỹ năng, mối quan hệ, sự sáng tạo'],
    [12, 'advantage = benefit = merit = strength', '优势、好处', 'lợi thế, lợi ích, ưu điểm', 'disadvantage, drawback, flaw', 'merit trang trọng, cực hợp cho Writing Task 2 dạng Advantages & Disadvantages'],
    [13, 'disadvantage = drawback = downside = weakness', '弊端', 'bất lợi, hạn chế, điểm yếu', 'advantage, benefit, merit', 'drawback/downside rất tự nhiên trong cả Speaking lẫn Writing'],
    [14, 'protect = conserve = preserve = safeguard', '保护', 'bảo vệ, bảo tồn, gìn giữ', 'destroy, endanger, harm', 'conserve = bảo tồn tài nguyên thiên nhiên; preserve = giữ nguyên hiện trạng di sản/thực phẩm'],
    [15, 'require = need = demand = necessitate', '要求、需要', 'yêu cầu, đòi hỏi, cần thiết', 'waive, dispense with', 'necessitate (C1/C2) = làm cho điều gì trở nên tất yếu cần thiết'],
    [16, 'prevent = hinder = hamper = impede = restrict', '阻碍、防止', 'ngăn chặn, cản trở, hạn chế', 'facilitate, promote, aid', 'hinder/hamper/impede = cản trở quá trình phát triển (thường gặp trong Reading)'],
    [17, 'support = advocate = endorse = promote', '支持、提倡', 'ủng hộ, tán thành, thúc đẩy', 'oppose, criticize, reject', 'advocate = lên tiếng ủng hộ công khai; endorse = chứng thực/bảo chứng'],
    [18, 'occur = happen = take place', '发生', 'xảy ra, diễn ra', 'cease, stop', 'take place thường dùng cho sự kiện có kế hoạch; occur mang sắc thái học thuật'],
    [19, 'method = approach = means = way', '方法', 'phương pháp, cách tiếp cận, cách thức', '', 'Lưu ý: means luôn có "s" ở cả số ít lẫn số nhiều (a means of transport)'],
    [20, 'aim = goal = objective = purpose', '目标、目的', 'mục tiêu, mục đích', '', 'objective (n) = mục tiêu, khác với tính từ objective = "khách quan"!'],
    [21, 'enough = sufficient = adequate = ample', '充足的', 'đủ, đầy đủ, dồi dào', 'insufficient, scarce, inadequate', 'ample = dư dả, thoải mái (ample time / ample evidence)'],
    [22, 'common = widespread = prevalent', '普遍的', 'phổ biến, lan rộng, thịnh hành', 'rare, scarce, uncommon', 'prevalent hay dùng cho hiện tượng, dịch bệnh, thói quen phổ biến'],
    [23, 'different = diverse = various = distinct', '不同的、多样的', 'khác nhau, đa dạng, riêng biệt', 'similar, identical, uniform', 'distinct = khác biệt rõ rệt, dễ phân biệt'],
    [24, 'obvious = apparent = evident', '明显的', 'rõ ràng, hiển nhiên', 'obscure, ambiguous, hidden', 'apparent đôi khi còn mang nghĩa "có vẻ bề ngoài" (for no apparent reason)'],
    [25, 'modern = contemporary = current', '当代的', 'hiện đại, đương đại, hiện nay', 'ancient, traditional, outdated', 'contemporary = cùng thời / đương đại (contemporary art)'],
    [26, 'scarce = rare = limited', '稀缺、有限', 'khan hiếm, hiếm gặp, có hạn', 'abundant, plentiful, common', 'scarce thường dùng cho tài nguyên, thực phẩm, nước sạch'],
    [27, 'stable = steady = constant', '稳定的', 'ổn định, đều đặn, không đổi', 'unstable, volatile, fluctuating', 'steady = đều đặn (a steady rise); constant = không đổi suốt giai đoạn'],
    [28, 'flexible = adaptable = adjustable', '灵活的', 'linh hoạt, dễ thích nghi, điều chỉnh được', 'rigid, inflexible, fixed', 'adaptable dùng cho người/sinh vật thích nghi; adjustable dùng cho vật điều chỉnh được'],
    [29, 'effective = efficient = functional', '有效的', 'hiệu quả, năng suất, hoạt động tốt', 'ineffective, inefficient, useless', 'effective = đạt kết quả đúng; efficient = ít tốn thời gian/chi phí'],
    [30, 'complex = complicated = sophisticated', '复杂的', 'phức tạp, tinh vi', 'simple, straightforward, basic', 'sophisticated mang sắc thái tích cực (tinh vi, hiện đại, tinh tế)'],
    [31, 'simple = straightforward = basic', '简单的', 'đơn giản, dễ hiểu, cơ bản', 'complex, complicated', 'straightforward = rõ ràng, không rắc rối'],
    [32, 'similar = alike = comparable = resemble', '相似', 'tương tự, giống nhau, có thể so sánh', 'different, distinct, unlike', 'resemble là động từ (không dùng giới từ: A resembles B); alike chỉ đứng sau động từ'],
    [33, 'large = enormous = tremendous = substantial', '巨大的', 'to lớn, khổng lồ, đáng kể', 'tiny, minimal, negligible', 'substantial rất hay gặp trong IELTS để chỉ số lượng/chi phí lớn đáng kể'],
    [34, 'difficult = tough = challenging = demanding', '困难的', 'khó khăn, đầy thử thách, đòi hỏi cao', 'easy, effortless, simple', 'demanding = đòi hỏi nhiều công sức/kỹ năng (a demanding job)'],
    [35, 'ancient = primitive = old', '古老的', 'cổ đại, nguyên thủy, lâu đời', 'modern, contemporary, advanced', 'primitive = sơ khai, nguyên thủy (primitive tools / societies)'],
    [36, 'examine = investigate = probe = look into', '调查、研究', 'kiểm tra, điều tra, nghiên cứu sâu', 'ignore, overlook', 'probe = thăm dò/điều tra kỹ lưỡng; look into là phrasal verb hay gặp ở Listening'],
    [37, 'recognize = identify = perceive = acknowledge', '识别、承认', 'nhận ra, xác định, thừa nhận', 'ignore, deny, overlook', 'acknowledge = công nhận/thừa nhận sự thật hoặc công lao'],
    [38, 'include = comprise = consist of', '包含', 'bao gồm, gồm có', 'exclude, omit', 'Lưu ý: comprise KHÔNG đi với "of" ở thể chủ động (The course comprises 5 modules)'],
    [39, 'agree = concur = consent', '同意', 'đồng ý, nhất trí, chấp thuận', 'disagree, oppose, refuse', 'consent = cho phép/chấp thuận chính thức (written consent)'],
    [40, 'ignore = neglect = overlook', '忽略', 'phớt lờ, bỏ bê, bỏ sót', 'notice, attend to, recognize', 'ignore = cố tình phớt lờ; overlook = vô tình bỏ sót; neglect = bỏ bê không chăm sóc'],
    [41, 'encounter = confront = face = meet', '遭遇、面对', 'bắt gặp, đối mặt, chạm trán', 'avoid, evade, escape', 'encounter = tình cờ gặp khó khăn/tình huống; confront = trực diện đối đầu'],
    [42, 'accessible = easy to reach', '可获得、易接触', 'dễ tiếp cận, có thể đạt được', 'inaccessible, unreachable', 'Hay dùng cho giao thông, tài liệu học tập, hoặc thiết kế cho người khuyết tật'],
    [43, 'link = connect = associate', '关联', 'liên kết, kết nối, gắn liền', 'separate, disconnect, detach', 'be associated with = có mối liên hệ với (cực hay gặp trong Reading)'],
    [44, 'survive = continue to exist', '存活', 'sống sót, tiếp tục tồn tại', 'perish, die out, go extinct', 'Thường gặp trong các bài Reading về động vật, ngôn ngữ cổ hoặc truyền thống'],
    [45, 'curriculum = course = syllabus', '课程', 'chương trình học, khóa học, giáo trình', '', 'curriculum = toàn bộ chương trình của trường; syllabus = đề cương chi tiết 1 môn học'],
    [46, 'media = newspapers and television', '媒体', 'truyền thông, báo chí và truyền hình', '', 'Cụm paraphrase kinh điển trong IELTS Listening (đề ghi media, audio đọc newspapers & TV)'],
    [47, 'habitat = living place', '栖息地', 'môi trường sống, nơi cư trú', '', 'Thường dùng cho động thực vật (natural habitat = môi trường sống tự nhiên)'],
    [48, 'outcome = result = consequence = effect', '结果', 'kết quả, hệ quả, tác động', 'cause, reason, origin', 'consequence thường thiên về hệ quả tiêu cực hoặc nghiêm trọng'],
    [49, 'financial = economic', '经济的', 'thuộc về tài chính, kinh tế', '', 'financial = tiền bạc/tài chính cá nhân hoặc công ty; economic = nền kinh tế vĩ mô'],
    [50, 'purchase = buy', '购买', 'mua sắm, mua', 'sell', 'purchase trang trọng hơn buy, rất hay gặp trong Listening Part 1 & Reading'],
    [51, 'eliminate = get rid of = remove', '消除', 'loại bỏ, xóa bỏ', 'retain, preserve, introduce', 'eliminate = loại bỏ hoàn toàn triệt để'],
    [52, 'relieve = ease = alleviate', '减轻', 'làm dịu, giảm nhẹ', 'aggravate, intensify, worsen', 'alleviate = giảm nhẹ nỗi đau, áp lực, đói nghèo (alleviate poverty/stress)'],
    [53, 'numerous = countless = a host of', '大量', 'vô số, rất nhiều, hàng loạt', 'few, scarce, handful', 'a host of + danh từ số nhiều = rất nhiều (cụm rất đẹp cho Task 2)'],
    [54, 'severe = serious', '严重的', 'nghiêm trọng, khắc nghiệt', 'mild, minor, slight', 'severe còn dùng cho thời tiết khắc nghiệt (severe weather/drought)'],
    [55, 'relatively = comparatively', '相对地', 'tương đối', 'absolutely, completely', 'Hay dùng để tránh khẳng định tuyệt đối (relatively inexpensive/stable)'],
    [56, 'proposal = suggestion', '提议', 'đề xuất, gợi ý', 'rejection, refusal', 'proposal trang trọng hơn, thường là bản đề xuất dự án/chính sách'],
    [57, 'rely on = depend on', '依靠', 'dựa vào, phụ thuộc vào', 'be independent of', 'reliable (adj) = đáng tin cậy; self-reliant = tự lực'],
    [58, 'domestic = local = national', '国内的、本土', 'trong nước, nội địa, quốc gia', 'foreign, international, overseas', 'Lưu ý: domestic còn có nghĩa "trong gia đình/nội trợ" (domestic chores) hoặc "thuần hóa" (domestic animals)!'],
    [59, 'assess = evaluate = estimate', '评估', 'đánh giá, ước tính', 'ignore, guess blindly', 'estimate = ước lượng con số; evaluate/assess = đánh giá chất lượng/giá trị'],
    [60, 'fundamental = basic = rudimentary', '基础的', 'cốt lõi, cơ bản, sơ khai', 'advanced, complex, secondary', 'rudimentary = rất sơ khai, cơ bản ban đầu (rudimentary skills/tools)'],
    [61, 'remain = stay = continue', '保持', 'duy trì, giữ nguyên, tiếp tục', 'change, alter, cease', 'remain + adj/N (remained unchanged — cực hay dùng ở Task 1)'],
    [62, 'innovation = creation', '创新', 'đổi mới, sáng tạo', 'imitation, stagnation', 'innovation = cải tiến mới mang tính ứng dụng thực tế (technological innovation)'],
    [63, 'anticipate = expect', '预料', 'dự đoán, kỳ vọng', 'be surprised by, overlook', 'anticipate = lường trước để chuẩn bị sẵn'],
    [64, 'observe = monitor = watch', '观察', 'quan sát, giám sát, theo dõi', 'ignore, neglect', 'Lưu ý: observe còn có nghĩa "tuân thủ" (observe the law/rules)!'],
    [65, 'strategy = policy', '策略、政策', 'chiến lược, chính sách', '', 'strategy = kế hoạch hành động; policy = chính sách của chính phủ/tổ chức'],
    [66, 'achievement = accomplishment', '成就', 'thành tựu, thành tích', 'failure, defeat', 'sense of accomplishment = cảm giác tự hào khi hoàn thành mục tiêu'],
    [67, 'affect = influence = impact', '影响', 'ảnh hưởng, tác động', '', 'Lưu ý: affect là động từ, còn effect thường là danh từ (have an effect on)'],
    [68, 'simultaneous = at the same time', '同时', 'đồng thời, cùng một lúc', 'sequential, consecutive', 'simultaneously (adv) = cùng lúc đó'],
    [69, 'select = choose = pick', '选择', 'lựa chọn, chọn lọc', 'reject, discard', 'select mang sắc thái chọn lọc kỹ càng hơn pick'],
    [70, 'prompt = immediately', '立刻', 'nhanh chóng, ngay lập tức', 'delayed, slow, tardy', 'Lưu ý: prompt (v) = thúc đẩy/gợi nhắc; prompt (adj) = kịp thời, nhanh chóng'],
    [71, 'worldwide = global = international', '全球的', 'toàn cầu, quốc tế', 'local, domestic, regional', 'Dùng thay thế qua lại để tránh lặp từ trong bài về toàn cầu hóa/môi trường'],
    [72, 'comment = remark = statement', '评论', 'nhận xét, bình luận, phát biểu', 'silence', 'make a remark = đưa ra nhận xét'],
    [73, 'formal = official', '正式的', 'trang trọng, chính thức', 'informal, casual, unofficial', 'formal dùng cho ngôn ngữ/trang phục/nghi thức; official dùng cho văn bản/tuyên bố chính thức'],
    [74, 'split = separate = divide', '分开', 'tách ra, phân chia', 'unite, merge, combine', 'split into = tách thành nhiều phần'],
    [75, 'invent = devise = create', '发明、设计', 'phát minh, nghĩ ra, sáng tạo', 'copy, imitate, destroy', 'devise = nghĩ ra 1 kế hoạch, phương pháp hoặc thiết bị thông minh'],
    [76, 'talent = ability = skill = flair', '能力、天赋', 'tài năng, năng lực, kỹ năng, năng khiếu', 'inability, ineptitude', 'flair = năng khiếu bẩm sinh tinh tế (a flair for languages/design)'],
    [77, 'inherit = run in the family', '遗传', 'di truyền, thừa hưởng trong gia đình', 'acquire', 'Cụm cực hay gặp trong IELTS Listening/Reading về gen và gia đình'],
    [78, 'continue = persist', '持续', 'tiếp tục, kiên trì, kéo dài', 'stop, cease, give up', 'persist = tiếp tục bền bỉ dù gặp khó khăn (hoặc triệu chứng kéo dài)'],
    [79, 'accelerate = speed up', '加速', 'tăng tốc, đẩy nhanh', 'decelerate, slow down', 'accelerate growth / accelerate climate change'],
    [80, 'decline = deteriorate', '恶化', 'suy giảm, xấu đi, xuống cấp', 'improve, recover, flourish', 'Lưu ý: đây là nghĩa "xấu đi/xuống cấp" của decline — khác với #3 (giảm số liệu) và #95 (từ chối)!'],
    [81, 'abundant = plentiful', '丰富的', 'dồi dào, phong phú', 'scarce, rare, limited', 'abundant resources / plentiful supply'],
    [82, 'reasonable = rational = sensible', '合理的', 'hợp lý, có lý trí, sáng suốt', 'unreasonable, irrational, absurd', 'Lưu ý: sensible = hợp lý/khôn ngoan, dễ nhầm với sensitive = "nhạy cảm"!'],
    [83, 'energetic = dynamic = vigorous', '有活力的', 'tràn đầy năng lượng, năng động, mạnh mẽ', 'lethargic, sluggish, passive', 'vigorous exercise = tập thể dục cường độ mạnh; dynamic = năng động, đổi mới'],
    [84, 'boring = tedious', '枯燥的', 'nhàm chán, tẻ nhạt', 'exciting, engaging, fascinating', 'tedious = tẻ nhạt vì lặp đi lặp lại quá lâu (tedious administrative tasks)'],
    [85, 'respect = esteem', '尊重', 'tôn trọng, kính trọng', 'disdain, contempt, disrespect', 'hold someone in high esteem = hết mực kính trọng ai'],
    [86, 'worry = fret', '担忧', 'lo lắng, băn khoăn', 'relax, feel at ease', 'fret = bồn chồn lo lắng (thường về chuyện nhỏ hoặc kéo dài)'],
    [87, 'fame = reputation = prestige', '名声', 'danh tiếng, uy tín, thanh thế', 'obscurity, disgrace', 'prestige = uy tín đẳng cấp (a prestigious university)'],
    [88, 'build = establish = erect', '建立', 'xây dựng, thành lập, dựng nên', 'demolish, dismantle, abolish', 'erect = dựng công trình/tượng đài; establish = thành lập tổ chức/quy tắc'],
    [89, 'complain = grumble', '抱怨', 'phàn nàn, càu nhàu', 'praise, compliment, appreciate', 'grumble = càu nhàu lầm bầm không hài lòng'],
    [90, 'always = invariably', '总是', 'luôn luôn, bất biến', 'never, rarely, seldom', 'invariably (C1/C2) = hầu như luôn luôn không thay đổi'],
    [91, 'tranquil = quiet = serene', '安静的', 'yên bình, tĩnh lặng, thanh thản', 'noisy, chaotic, hectic', 'tranquil/serene mang sắc thái thơ mộng, bình yên (rất hay cho Speaking Part 2 tả nơi chốn)'],
    [92, 'luxurious = lavish', '奢华的', 'xa hoa, lộng lẫy, hào phóng', 'modest, frugal, plain', 'lavish = xa hoa hoặc hào phóng quá mức (a lavish banquet / lavish praise)'],
    [93, 'reward = compensate', '回报、补偿', 'đền đáp, thưởng, bồi thường', 'penalize, punish', 'compensate for = bù đắp cho tổn thất hoặc khuyết điểm'],
    [94, 'allocate = distribute', '分配', 'phân bổ, phân phối', 'hoard, withhold', 'allocate funds/resources = phân bổ ngân sách/nguồn lực (rất hay cho Task 2)'],
    [95, 'decline = reject', '拒绝', 'từ chối, khước từ', 'accept, approve, embrace', 'Lưu ý: decline = từ chối lịch sự (decline an invitation), khác với #3 (giảm) và #80 (xấu đi)!'],
    [96, 'prior to = before', '在…之前', 'trước khi', 'subsequent to, after', 'prior to + N/V-ing (trang trọng hơn before)'],
    [97, 'subsequently = after', '随后', 'sau đó, tiếp theo', 'previously, beforehand, prior to', 'subsequently là trạng từ (dùng nối câu/mệnh đề rất mượt trong Task 1 & 2)'],
    [98, 'furthermore = moreover = in addition', '此外', 'hơn nữa, ngoài ra', 'however, nevertheless', 'Dùng để bổ sung thêm luận điểm cùng chiều trong Writing Task 2'],
    [99, 'hence = thus = therefore', '因此', 'do đó, vì vậy, cho nên', '', 'hence/thus ngắn gọn, học thuật; có thể đứng sau dấu phẩy + V-ing (thus reducing...)'],
    [100, 'roughly = approximately', '大约', 'khoảng chừng, xấp xỉ', 'exactly, precisely', 'Cực kỳ hữu ích khi làm tròn số liệu trong IELTS Writing Task 1']
  ];

  const escH = s => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function buildTableHtml(slice) {
    return `<table>
      <thead><tr><th style="width:42px">#</th><th>🇬🇧 English Paraphrases</th><th>🇨🇳 中文</th><th>🇻🇳 Tiếng Việt</th></tr></thead>
      <tbody>
        ${slice.map(([n, en, zh, vi]) => `<tr><td><b>${n}</b></td><td><b>${escH(en)}</b></td><td>${escH(zh)}</td><td>${escH(vi)}</td></tr>`).join('')}
      </tbody>
    </table>`;
  }

  function buildBlogHtml() {
    return `
<div class="swm-art-hero">
  <div class="swm-art-badge">🔁 IELTS LISTENING &amp; READING • 🇬🇧 EN · 🇨🇳 中文 · 🇻🇳 VI</div>
  <h2>100 Nhóm Paraphrase “Đinh” Giúp Bắt Sóng Nhanh Mọi Đề IELTS Nghe &amp; Đọc ♡</h2>
  <p>Nếu bạn từng nghe rõ mồn một cả đoạn audio hay đọc đi đọc lại đoạn văn Reading mà vẫn… không tìm thấy từ khóa trong câu hỏi, thì bí mật 90% nằm ở <b>Paraphrase (từ đồng nghĩa thay thế)</b>. Người ra đề IELTS gần như không bao giờ lặp nguyên văn từ trong câu hỏi, mà sẽ “biến hóa” nó bằng một từ học thuật hơn.</p>
  <p style="margin-top:6px">Mình đã góp nhặt và hệ thống lại <b>100 nhóm đồng nghĩa tần suất cao nhất</b> (tham khảo từ chia sẻ cực hay trên RedNote: <i>我愿称最适用于雅思听阅的100组高频同义替 — 憶</i>), trình bày song song cả <b>Tiếng Anh – Tiếng Trung – Tiếng Việt</b> để mỗi lần mở ra ôn lại vừa tăng phản xạ IELTS, vừa tích lũy thêm vốn từ song ngữ một cách nhẹ nhàng nhất ✨</p>
</div>

<p><img src="./images/blog-100-paraphrases.svg" alt="100 Nhóm Đồng Nghĩa Paraphrase IELTS Anh Trung Việt" class="swm-art-img"></p>

<div class="swm-art-tip">
  <b>🌷 Cách học 100 nhóm này để nhớ lâu mà không bị ngợp:</b><br>
  Đừng cố nhồi cả 100 dòng trong một tối nhé! Mỗi ngày bạn chỉ cần đọc lướt <b>10–15 nhóm</b>, che cột từ học thuật bên phải để tự nhẩm xem từ cơ bản bên trái có thể biến hóa thành những từ nào. Đặc biệt chú ý những từ “đa nghĩa” như <i>decline</i> (vừa là giảm, vừa là xấu đi, vừa là từ chối) hay <i>address</i> (giải quyết vấn đề) — đây chính là những chiếc bẫy quen thuộc nhất trong phòng thi!
</div>

<h3>🌼 Phần 1: Nhóm 1–25 — Những động từ &amp; khái niệm gặp lại trong hầu hết mọi đề thi</h3>
${buildTableHtml(GROUPS_100.slice(0, 25))}

<h3>🌸 Phần 2: Nhóm 26–50 — Tính từ mô tả, học thuật &amp; chủ đề đời sống</h3>
${buildTableHtml(GROUPS_100.slice(25, 50))}

<h3>🌿 Phần 3: Nhóm 51–75 — Nhóm từ phân tích, đánh giá &amp; biến đổi</h3>
${buildTableHtml(GROUPS_100.slice(50, 75))}

<h3>💜 Phần 4: Nhóm 76–100 — Sắc thái, mức độ &amp; từ nối ghi điểm</h3>
${buildTableHtml(GROUPS_100.slice(75, 100))}

<div class="swm-art-sample">
  <b>🌸 Một lời nhắn nhỏ trước khi gấp sổ:</b><br>
  Học Paraphrase không phải để thuộc lòng máy móc, mà để tạo cảm giác “quen mắt – quen tai” khi gặp từ đồng nghĩa trong bài nghe và bài đọc. Chúc bạn mỗi ngày mở bài viết này ra đều thấy mình tiến thêm một bước nhỏ vững vàng hơn trên hành trình chinh phục IELTS nhé ♡
</div>
    `.trim();
  }

  function splitGroupParts(enStr) {
    const parts = String(enStr || '').split(/\s*=\s*/).map(s => s.trim()).filter(Boolean);
    return {
      baseWord: parts[0] || enStr,
      synonyms: parts.slice(1).join(' = ')
    };
  }

  const ZH_HSK_META = {
    1:['zhòngyào de','HSK 3'], 2:['zēngjiā / shàngshēng','HSK 4'], 3:['jiǎnshǎo / xiàjiàng','HSK 4'], 4:['gǎibiàn','HSK 4'], 5:['biǎomíng / zhǎnshì','HSK 5'],
    6:['dǎozhì','HSK 5'], 7:['yuányīn / yīnsù','HSK 4'], 8:['jiějué','HSK 3'], 9:['sǔnhài','HSK 5'], 10:['tígōng','HSK 4'],
    11:['péiyǎng / fāzhǎn','HSK 4'], 12:['yōushì / hǎochu','HSK 5'], 13:['bìduān','HSK 6'], 14:['bǎohù','HSK 4'], 15:['yāoqiú / xūyào','HSK 3'],
    16:['zǔ\'ài / fángzhǐ','HSK 5'], 17:['zhīchí / tíchàng','HSK 4'], 18:['fāshēng','HSK 4'], 19:['fāngfǎ','HSK 4'], 20:['mùbiāo / mùdì','HSK 5'],
    21:['chōngzú de','HSK 5'], 22:['pǔbiàn de','HSK 5'], 23:['bùtóng de / duōyàng de','HSK 4'], 24:['míngxiǎn de','HSK 5'], 25:['dāngdài de','HSK 5'],
    26:['xīquē / yǒuxiàn','HSK 5'], 27:['wěndìng de','HSK 5'], 28:['línghuó de','HSK 5'], 29:['yǒuxiào de','HSK 5'], 30:['fùzá de','HSK 4'],
    31:['jiǎndān de','HSK 3'], 32:['xiāngsì','HSK 5'], 33:['jùdà de','HSK 5'], 34:['kùnnan de','HSK 4'], 35:['gǔlǎo de','HSK 5'],
    36:['diàochá / yánjiū','HSK 4'], 37:['shíbié / chéngrèn','HSK 5'], 38:['bāohán','HSK 5'], 39:['tóngyì','HSK 3'], 40:['hūlüè','HSK 5'],
    41:['zāoyù / miànduì','HSK 5'], 42:['kě huòdé / yì jiēchù','HSK 5'], 43:['guānlián','HSK 6'], 44:['cúnhuó','HSK 6'], 45:['kèchéng','HSK 5'],
    46:['méitǐ','HSK 5'], 47:['qīxīdì','HSK 6'], 48:['jiéguǒ','HSK 4'], 49:['jīngjì de','HSK 4'], 50:['gòumǎi','HSK 5'],
    51:['xiāochú','HSK 5'], 52:['jiǎnqīng','HSK 5'], 53:['dàliàng','HSK 5'], 54:['yánzhòng de','HSK 4'], 55:['xiāngduì de','HSK 5'],
    56:['tíyì','HSK 6'], 57:['yīkào','HSK 5'], 58:['guónèi de / běntǔ','HSK 5'], 59:['pínggū','HSK 6'], 60:['jīchǔ de','HSK 4'],
    61:['bǎochí','HSK 4'], 62:['chuàngxīn','HSK 5'], 63:['yùliào','HSK 6'], 64:['guānchá','HSK 5'], 65:['cèlüè / zhèngcè','HSK 5'],
    66:['chéngjiù','HSK 5'], 67:['yǐngxiǎng','HSK 3'], 68:['tóngshí','HSK 4'], 69:['xuǎnzé','HSK 3'], 70:['lìkè','HSK 5'],
    71:['quánqiú de','HSK 5'], 72:['pínglùn','HSK 5'], 73:['zhèngshì de','HSK 4'], 74:['fēnkāi','HSK 4'], 75:['fāmíng / shèjì','HSK 5'],
    76:['nénglì / tiānfù','HSK 4'], 77:['yíchuán','HSK 6'], 78:['chíxù','HSK 5'], 79:['jiāsù','HSK 5'], 80:['èhuà','HSK 6'],
    81:['fēngfù de','HSK 4'], 82:['hélǐ de','HSK 5'], 83:['yǒu huólì de','HSK 5'], 84:['kūzào de','HSK 6'], 85:['zūnzhòng','HSK 4'],
    86:['dānyōu','HSK 6'], 87:['míngshēng','HSK 6'], 88:['jiànlì','HSK 5'], 89:['bàoyuàn','HSK 5'], 90:['zǒngshì','HSK 3'],
    91:['ānjìng de','HSK 3'], 92:['shēhuá de','HSK 6'], 93:['huíbào / bǔcháng','HSK 5'], 94:['fēnpèi','HSK 5'], 95:['jùjué','HSK 4'],
    96:['zài…zhīqián','HSK 3'], 97:['suíhòu','HSK 6'], 98:['cǐwài','HSK 5'], 99:['yīncǐ','HSK 4'], 100:['dàyuē','HSK 4']
  };

  function syncChineseFromParaphrase(rec) {
    if (typeof items === 'undefined' || !Array.isArray(items)) return false;
    const zh = String(rec && rec.meaningZh || '').trim();
    if (!zh || !/[\u4e00-\u9fff]/.test(zh)) return false;
    const base = String(rec.baseWord || rec.mainIdea || '').trim();
    const syns = String(rec.synonyms || rec.vocab || '').trim();
    const enFull = syns ? `${base} = ${syns}` : base;
    const vi = String(rec.meaningVi || '').trim();
    const num = Number(rec.paraNum) || 0;
    const meta = ZH_HSK_META[num] || ['', 'HSK 4'];
    const detId = num ? ('zh-para-' + String(num).padStart(3, '0')) : ('zh-para-' + String(rec.id || Date.now()));
    const normZh = zh.toLowerCase().replace(/\s+/g, '');
    const existing = items.find(x => x && x.lang === 'zh' && (x.id === detId || String(x.phrase || '').toLowerCase().replace(/\s+/g, '') === normZh));
    const nowIso = new Date().toISOString();
    if (existing) {
      let mod = false;
      if (!existing.pronunciation && meta[0]) { existing.pronunciation = meta[0]; mod = true; }
      if (!existing.level && meta[1]) { existing.level = meta[1]; mod = true; }
      if (!existing.definition && enFull) { existing.definition = '🇬🇧 ' + enFull; mod = true; }
      if (!existing.synonyms && syns) { existing.synonyms = syns; mod = true; }
      if (!existing.antonyms && rec.antonyms) { existing.antonyms = rec.antonyms; mod = true; }
      if (vi && !existing.meaning) { existing.meaning = vi; mod = true; }
      if (mod) {
        existing.updatedAt = nowIso;
        if (typeof persist === 'function') persist();
      }
      return mod;
    }
    items.push({
      id: detId,
      lang: 'zh',
      kind: 'Từ / cụm từ',
      phrase: zh,
      pronunciation: meta[0] || '',
      meaning: vi || enFull,
      definition: enFull ? ('🇬🇧 ' + enFull) : '',
      synonyms: syns,
      antonyms: rec.antonyms || '',
      level: meta[1] || 'HSK 4',
      topic: '🔁 IELTS · HSK Song ngữ',
      source: 'IELTS 100 Paraphrases (EN·中文·VI)',
      notes: [rec.nuance ? '⚠️ ' + rec.nuance : '', '#HSK #Paraphrase100'].filter(Boolean).join(' '),
      status: 'done',
      createdAt: rec.createdAt || PUBLISHED_AT,
      updatedAt: nowIso
    });
    return true;
  }

  function seedBlogAndParaphrases() {
    if (!window.SWM) return;

    // 1. Seed or softly refresh unmodified seeded Blog Post
    if (typeof SWM.getBlogs === 'function' && typeof SWM.saveBlogs === 'function') {
      const blogs = SWM.getBlogs();
      const blogId = 'blog-ielts-100-paraphrases-v1';
      const idx = blogs.findIndex(b => b && b.id === blogId);
      const freshHtml = buildBlogHtml();
      if (idx < 0) {
        blogs.unshift({
          id: blogId,
          title: '🔁 100 Nhóm Paraphrase IELTS Listening & Reading Tần Suất Cao (🇬🇧 EN · 🇨🇳 中文 · 🇻🇳 VI)',
          subtitle: 'Bí kíp bắt sóng từ đồng nghĩa trong phòng thi — Song ngữ Anh · Trung · Việt',
          category: 'IELTS Learning Notes',
          tags: ['Paraphrase', 'IELTS Listening', 'IELTS Reading', 'EN-ZH-VI', 'RedNote'],
          source: 'RedNote · 憶 (100组高频同义替)',
          sourceUrl: 'https://www.rednote.com/discovery/item/6b24ee96000000002501f177',
          status: 'published',
          favorite: true,
          createdAt: PUBLISHED_AT,
          updatedAt: PUBLISHED_AT,
          editCount: 0,
          seedContentVer: CONTENT_VER,
          editHistory: [{ at: PUBLISHED_AT, note: 'Đăng bài mới — 100 nhóm Paraphrase IELTS (Anh · Trung · Việt)' }],
          savedKbLinks: [],
          contentHtml: freshHtml
        });
        SWM.saveBlogs(blogs);
      } else if (!blogs[idx].editCount && blogs[idx].seedContentVer !== CONTENT_VER) {
        blogs[idx] = Object.assign({}, blogs[idx], {
          subtitle: 'Bí kíp bắt sóng từ đồng nghĩa trong phòng thi — Song ngữ Anh · Trung · Việt',
          seedContentVer: CONTENT_VER,
          contentHtml: freshHtml
        });
        SWM.saveBlogs(blogs);
      }
    }

    // 2. Seed or enrich structured fields on all 100 Paraphrase entries (baseWord, synonyms, antonyms, meaningZh, meaningVi, nuance)
    if (typeof SWM.getNotes === 'function' && typeof SWM.saveNotes === 'function') {
      const notes = SWM.getNotes();
      const mapById = new Map(notes.map((n, i) => [n && n.id, i]));
      const toAdd = [];
      let changed = false;

      for (const [num, en, zh, vi, ant, nuance] of GROUPS_100) {
        const id = 'para-ielts-' + String(num).padStart(3, '0');
        const { baseWord, synonyms } = splitGroupParts(en);
        const exIdx = mapById.get(id);
        if (exIdx === undefined) {
          toAdd.push({
            id,
            type: 'paraphrase',
            paraNum: num,
            baseWord,
            synonyms,
            antonyms: ant || '',
            meaningZh: zh,
            meaningVi: vi,
            nuance: nuance || '',
            title: `#${num} · ${en}`,
            mainIdea: baseWord,
            vocab: synonyms,
            explanation: nuance || `🇨🇳 ${zh} · 🇻🇳 ${vi}`,
            skill: 'IELTS Reading',
            topic: 'IELTS 100 Paraphrases',
            topics: ['IELTS 100 Paraphrases'],
            tags: ['Paraphrase', 'Listening', 'Reading', 'EN-ZH-VI'],
            source: 'RedNote · 100组高频同义替',
            sourceBlogId: 'blog-ielts-100-paraphrases-v1',
            favorite: false,
            learned: false,
            createdAt: PUBLISHED_AT,
            updatedAt: PUBLISHED_AT
          });
        } else {
          // Non-destructive enrichment of structured table fields on existing seeded rows
          const cur = notes[exIdx];
          let rowChanged = false;
          if (!cur.baseWord) { cur.baseWord = baseWord; rowChanged = true; }
          if (!cur.synonyms) { cur.synonyms = synonyms; cur.vocab = cur.vocab || synonyms; rowChanged = true; }
          if (!cur.antonyms && ant) { cur.antonyms = ant; rowChanged = true; }
          if (!cur.meaningZh) { cur.meaningZh = zh; rowChanged = true; }
          if (!cur.meaningVi) { cur.meaningVi = vi; rowChanged = true; }
          if (!cur.nuance && nuance) { cur.nuance = nuance; rowChanged = true; }
          if (!cur.paraNum) { cur.paraNum = num; rowChanged = true; }
          if (rowChanged) changed = true;
        }
      }
      if (toAdd.length || changed) {
        SWM.saveNotes([...toAdd, ...notes]);
      }
    }

    // 3. Sync all 100 bilingual EN · 中文 · VI entries into shared Chinese HSK store (items[] lang='zh')
    if (typeof items !== 'undefined' && Array.isArray(items)) {
      let zhAdded = false;
      for (const [num, en, zh, vi, ant, nuance] of GROUPS_100) {
        const { baseWord, synonyms } = splitGroupParts(en);
        const did = syncChineseFromParaphrase({
          paraNum: num,
          baseWord,
          synonyms,
          antonyms: ant,
          meaningZh: zh,
          meaningVi: vi,
          nuance,
          createdAt: PUBLISHED_AT
        });
        if (did) zhAdded = true;
      }
      if (zhAdded && typeof persist === 'function') {
        persist();
      }
    }
  }

  seedBlogAndParaphrases();
  window.SWM_PARAPHRASES_100 = { GROUPS_100, ZH_HSK_META, seedBlogAndParaphrases, syncChineseFromParaphrase };
})();
