/* ===== StudywithMinYeol: Non-Destructive Vocabulary Completeness Enrichment (sm-v37) =====
 * Fills ONLY missing meaning, IPA pronunciation, POS, and example sentences for incomplete
 * vocabulary entries (and marks them status='done'). NEVER overwrites user-entered fields!
 */
(() => {
  // Format: key (lowercased trimmed phrase) -> [meaningVi, ipa, pos, example]
  const DICT = {
    'aback': ['sững sờ, bất ngờ (thường dùng: be taken aback)', '/əˈbæk/', 'adv', 'I was completely taken aback by her sudden announcement.'],
    'addicted': ['nghiện, say mê khó bỏ', '/əˈdɪk.tɪd/', 'adj', 'Many teenagers are addicted to scrolling on social media.'],
    'advance': ['sự tiến bộ; ứng trước; trước (in advance)', '/ədˈvɑːns/', 'n / v', 'Please book your tickets in advance to avoid queues.'],
    'agree': ['đồng ý, tán thành', '/əˈɡriː/', 'v', 'I completely agree with your point about work-life balance.'],
    'air': ['không khí; bầu không khí', '/eər/', 'n', 'We went outside to get some fresh air.'],
    'all': ['tất cả, toàn bộ', '/ɔːl/', 'det / pron', 'All students must submit their essays before Friday.'],
    'apply': ['ứng tuyển, nộp đơn; áp dụng', '/əˈplaɪ/', 'v', 'She decided to apply for a scholarship abroad.'],
    'arm': ['cánh tay; trang bị vũ khí', '/ɑːrm/', 'n / v', 'He carried a stack of books under his arm.'],
    'artificial': ['nhân tạo, không tự nhiên', '/ˌɑːr.tɪˈfɪʃ.əl/', 'adj', 'Artificial intelligence is transforming modern workplaces.'],
    'attraction': ['điểm thu hút, sự hấp dẫn', '/əˈtræk.ʃən/', 'n', 'The old quarter is the city’s top tourist attraction.'],
    'balance': ['sự cân bằng; số dư tài khoản', '/ˈbæl.əns/', 'n / v', 'Maintaining a healthy work-life balance takes discipline.'],
    'balanced': ['cân bằng, hài hòa', '/ˈbæl.ənst/', 'adj', 'A balanced diet includes plenty of vegetables and protein.'],
    'ball': ['quả bóng; buổi khiêu vũ', '/bɔːl/', 'n', 'The kids spent the afternoon kicking a ball in the park.'],
    'bank': ['ngân hàng; bờ sông', '/bæŋk/', 'n', 'We walked along the river bank at sunset.'],
    'beat': ['đánh bại; nhịp điệu; kiệt sức', '/biːt/', 'v / n', 'Our team managed to beat last year’s champions.'],
    'beaten': ['bị đánh bại; quen thuộc (off the beaten track)', '/ˈbiː.tən/', 'adj', 'We prefer exploring cafés off the beaten track.'],
    'beforehand': ['trước đó, sẵn từ trước', '/bɪˈfɔːr.hænd/', 'adv', 'It helps to prepare your main ideas beforehand.'],
    'being': ['sự tồn tại; sinh vật; con người (human being)', '/ˈbiː.ɪŋ/', 'n', 'Every human being deserves respect and equal opportunity.'],
    'bite': ['cắn; miếng ăn nhỏ', '/baɪt/', 'v / n', 'Let’s grab a quick bite before the movie starts.'],
    'blue': ['màu xanh dương; buồn bã (feel blue)', '/bluː/', 'adj', 'She felt a bit blue after moving to a new city.'],
    'book': ['quyển sách; đặt chỗ trước', '/bʊk/', 'n / v', 'I booked a window seat for the morning flight.'],
    'breach': ['sự vi phạm, phá vỡ (luật, bảo mật)', '/briːtʃ/', 'n / v', 'The company faced a serious data breach last year.'],
    'break': ['làm vỡ; giờ nghỉ giải lao', '/breɪk/', 'v / n', 'Let’s take a ten-minute break and stretch.'],
    'breasts': ['ngực, bầu ngực', '/brests/', 'n', 'Breast cancer screening helps detect issues early.'],
    'bring': ['mang lại, đem đến', '/brɪŋ/', 'v', 'Public transport improvements bring major environmental benefits.'],
    'bullet': ['viên đạn; gạch đầu dòng (bullet point)', '/ˈbʊl.ɪt/', 'n', 'Summarize your key arguments using clear bullet points.'],
    'burn': ['đốt cháy, bỏng; tiêu hao năng lượng', '/bɜːrn/', 'v / n', 'Jogging for thirty minutes helps burn extra calories.'],
    'bush': ['bụi cây; nói vòng vo (beat around the bush)', '/bʊʃ/', 'n', 'Stop beating around the bush and tell me directly.'],
    'buying': ['việc mua sắm (impulse buying: mua bốc đồng)', '/ˈbaɪ.ɪŋ/', 'n', 'Online flash sales often encourage impulse buying.'],
    'cake': ['bánh ngọt; việc dễ ợt (a piece of cake)', '/keɪk/', 'n', 'After weeks of practice, the test was a piece of cake.'],
    'carbon': ['cacbon (carbon footprint: dấu chân cacbon)', '/ˈkɑːr.bən/', 'n', 'Cycling to work reduces your carbon footprint.'],
    'career': ['sự nghiệp, nghề nghiệp', '/kəˈrɪər/', 'n', 'She built a rewarding career in urban planning.'],
    'catch': ['bắt lấy; kịp hiểu; bắt kịp', '/kætʃ/', 'v', 'I need to catch up on my reading this weekend.'],
    'charge': ['tính phí; phụ trách; sạc pin', '/tʃɑːrdʒ/', 'v / n', 'Many national museums do not charge an entrance fee.'],
    'close': ['gần gũi; đóng lại', '/kloʊs/', 'adj / v', 'She keeps in close touch with her university friends.'],
    'come': ['đến, tới; xảy ra', '/kʌm/', 'v', 'New ideas often come when you least expect them.'],
    'consistency': ['sự kiên trì, tính nhất quán', '/kənˈsɪs.tən.si/', 'n', 'Consistency is the key to mastering any foreign language.'],
    'cooked': ['đã nấu chín; (lóng) tiêu đời / kiệt sức', '/kʊkt/', 'adj', 'Home-cooked meals are usually healthier than fast food.'],
    'cost': ['chi phí, giá cả; tốn kém', '/kɒst/', 'n / v', 'The rising cost of living affects young families most.'],
    'court': ['tòa án; sân thể thao (tennis/bóng rổ)', '/kɔːrt/', 'n', 'The case was settled out of court.'],
    'cutting': ['cắt giảm; tiên tiến nhất (cutting-edge)', '/ˈkʌt.ɪŋ/', 'adj / n', 'The lab uses cutting-edge technology for medical research.'],
    'data': ['dữ liệu, số liệu', '/ˈdeɪ.tə/', 'n', 'The chart presents data collected over a ten-year period.'],
    'date': ['ngày tháng; cuộc hẹn; cập nhật (up to date)', '/deɪt/', 'n / v', 'Keep your study notes up to date before the exam.'],
    'deadline': ['hạn chót, thời hạn cuối', '/ˈded.laɪn/', 'n', 'We worked overtime to meet the project deadline.'],
    'diet': ['chế độ ăn uống; ăn kiêng', '/ˈdaɪ.ət/', 'n', 'A plant-rich diet supports long-term heart health.'],
    'disagree': ['không đồng ý, bất đồng quan điểm', '/ˌdɪs.əˈɡriː/', 'v', 'It is okay to disagree politely during a debate.'],
    'disaster': ['thảm họa, tai họa', '/dɪˈzɑːs.tər/', 'n', 'Early warning systems reduce the impact of natural disasters.'],
    'disdain': ['sự khinh thường, coi thường', '/dɪsˈdeɪn/', 'n / v', 'He looked at the messy room with obvious disdain.'],
    'distance': ['khoảng cách; sự xa cách', '/ˈdɪs.təns/', 'n', 'Distance learning allows students to study from anywhere.'],
    'drop': ['giảm xuống; làm rơi; giọt nước', '/drɒp/', 'v / n', 'Visitor numbers dropped sharply between 2001 and 2005.'],
    'dumps': ['bãi rác; tâm trạng chán nản (down in the dumps)', '/dʌmps/', 'n', 'She felt down in the dumps after failing the mock test.'],
    'dungeon': ['ngục tối, hầm ngục (thường gặp trong truyện/game)', '/ˈdʌn.dʒən/', 'n', 'The heroes explored a hidden dungeon beneath the castle.'],
    'edge': ['mép, cạnh; lợi thế (have an edge)', '/edʒ/', 'n', 'Strong English skills give graduates a competitive edge.'],
    'endangered': ['có nguy cơ tuyệt chủng', '/ɪnˈdeɪn.dʒərd/', 'adj', 'Strict laws are needed to protect endangered species.'],
    'ends': ['đầu cuối; trang trải cuộc sống (make ends meet)', '/endz/', 'n', 'Many students work part-time to make ends meet.'],
    'energy': ['năng lượng, sức lực', '/ˈen.ər.dʒi/', 'n', 'Governments are investing heavily in renewable energy.'],
    'experience': ['kinh nghiệm; trải nghiệm', '/ɪkˈspɪə.ri.əns/', 'n / v', 'Living abroad was a life-changing experience for me.'],
    'eye': ['đôi mắt; để ý, trông chừng (keep an eye on)', '/aɪ/', 'n', 'Could you keep an eye on my bag for a minute?'],
    'fall': ['rơi, ngã; giảm xuống; mùa thu', '/fɔːl/', 'v / n', 'Prices fell moderately in the final quarter of the year.'],
    'feel': ['cảm thấy, cảm nhận', '/fiːl/', 'v', 'I feel much more confident about IELTS Writing now.'],
    'fees': ['học phí, lệ phí', '/fiːz/', 'n', 'Rising tuition fees place a heavy burden on families.'],
    'food': ['thức ăn, thực phẩm', '/fuːd/', 'n', 'Reducing food waste is essential for sustainability.'],
    'footprint': ['dấu chân; mức độ tác động môi trường', '/ˈfʊt.prɪnt/', 'n', 'Using public transit lowers your personal carbon footprint.'],
    'friendly': ['thân thiện; thân thiện với môi trường (eco-friendly)', '/ˈfrend.li/', 'adj', 'Consumers increasingly prefer eco-friendly packaging.'],
    'gap': ['khoảng trống, khoảng cách (generation gap)', '/ɡæp/', 'n', 'Open communication helps bridge the generation gap.'],
    'generation': ['thế hệ; sự tạo ra (điện, năng lượng)', '/ˌdʒen.əˈreɪ.ʃən/', 'n', 'The younger generation relies heavily on digital tools.'],
    'get': ['nhận được, đạt được; trở nên', '/ɡet/', 'v', 'It takes time to get used to academic writing.'],
    'global': ['toàn cầu, mang tính thế giới', '/ˈɡloʊ.bəl/', 'adj', 'Global warming requires coordinated international action.'],
    'go': ['đi; diễn ra; trở nên', '/ɡoʊ/', 'v', 'Everything went smoothly during the presentation.'],
    'grab': ['chộp lấy, tranh thủ lấy nhanh', '/ɡræb/', 'v', 'Let’s grab a coffee after class.'],
    'granted': ['coi là điều hiển nhiên (take for granted)', '/ˈɡrɑːn.tɪd/', 'adj', 'We should never take clean water for granted.'],
    'ground': ['mặt đất; nền tảng, lý do (common ground)', '/ɡraʊnd/', 'n', 'Both sides tried to find common ground on the issue.'],
    'hand': ['bàn tay; giúp một tay (give a hand)', '/hænd/', 'n / v', 'On the one hand, free museums promote cultural access.'],
    'hands': ['đôi tay; quyền kiểm soát (in good hands)', '/hændz/', 'n', 'Do not worry—the project is in good hands.'],
    'have': ['có; trải qua', '/hæv/', 'v', 'Students have access to hundreds of practice passages.'],
    'head': ['cái đầu; người đứng đầu; tiến về phía', '/hed/', 'n / v', 'Let’s head home before it starts pouring.'],
    'health': ['sức khỏe', '/helθ/', 'n', 'Regular exercise benefits both physical and mental health.'],
    'heavy': ['nặng nề; dày đặc, lớn (heavy rain/traffic)', '/ˈhev.i/', 'adj', 'Heavy traffic delayed our arrival by half an hour.'],
    'hit': ['đánh, chạm tới (hit a low / hit the nail on the head)', '/hɪt/', 'v', 'Sales hit a low of 1.8% in 2010.'],
    'home': ['nhà, tổ ấm; nội địa', '/hoʊm/', 'n / adv', 'Working from home saves hours of daily commuting.'],
    'honest': ['trung thực, thành thật', '/ˈɒn.ɪst/', 'adj', 'To be honest, Task 1 is easier once you know the templates.'],
    'hour': ['giờ đồng hồ; giờ cao điểm (rush hour)', '/aʊər/', 'n', 'Avoid driving downtown during rush hour.'],
    'i wanted to share some recipes that were bridges to other cultures.': ['Tôi muốn chia sẻ vài công thức nấu ăn như những nhịp cầu kết nối tới các nền văn hóa khác.', '', 'sentence', ''],
    'ice': ['băng, đá lạnh; phá vỡ sự ngại ngùng (break the ice)', '/aɪs/', 'n', 'A short warm-up game helped break the ice in class.'],
    'impulse': ['sự bốc đồng, xung động nhất thời', '/ˈɪm.pʌls/', 'n', 'Try to resist the impulse to check your phone while studying.'],
    'intelligence': ['trí thông minh, trí tuệ', '/ɪnˈtel.ɪ.dʒəns/', 'n', 'Emotional intelligence is just as important as IQ.'],
    'intensely': ['một cách mãnh liệt, sâu sắc, tập trung cao độ', '/ɪnˈtens.li/', 'adv', 'She practiced intensely for two months before the IELTS exam.'],
    'jet': ['máy bay phản lực; mệt mỏi lệch múi giờ (jet lag)', '/dʒet/', 'n', 'It took me three days to recover from jet lag.'],
    'journalist': ['nhà báo, phóng viên', '/ˈdʒɜːr.nə.lɪst/', 'n', 'The journalist interviewed local residents about green living.'],
    'junk': ['đồ bỏ đi; đồ ăn vặt thiếu dinh dưỡng (junk food)', '/dʒʌŋk/', 'n', 'Eating too much junk food can lead to obesity.'],
    'keep': ['giữ, duy trì, tiếp tục', '/kiːp/', 'v', 'Keep reviewing your flashcards every day to build a streak.'],
    'knit': ['đan len; gắn bó khăng khít (close-knit)', '/nɪt/', 'v / adj', 'They grew up in a close-knit neighborhood.'],
    'lag': ['sự chậm trễ, độ trễ (jet lag)', '/læɡ/', 'n / v', 'Poor internet connections can cause video lag.'],
    'last': ['cuối cùng; kéo dài', '/lɑːst/', 'adj / v', 'The IELTS Writing test lasts exactly 60 minutes.'],
    'learning': ['việc học tập, tri thức', '/ˈlɜːr.nɪŋ/', 'n', 'Lifelong learning keeps your mind sharp and adaptable.'],
    'leg': ['chân; chặng đường; trêu chọc (pull someone’s leg)', '/leɡ/', 'n', 'Are you serious, or are you just pulling my leg?'],
    'life': ['cuộc sống, đời sống', '/laɪf/', 'n', 'Green spaces significantly improve urban quality of life.'],
    'lifestyle': ['lối sống, phong cách sống', '/ˈlaɪf.staɪl/', 'n', 'A sedentary lifestyle increases the risk of chronic illness.'],
    'living': ['sự sinh sống; mức sống (cost of living)', '/ˈlɪv.ɪŋ/', 'n / adj', 'Sustainable living starts with small daily habits.'],
    'long': ['dài, lâu; mong mỏi', '/lɒŋ/', 'adj / adv', 'In the long run, consistent practice beats cramming.'],
    'look': ['nhìn; tìm kiếm; trông có vẻ', '/lʊk/', 'v / n', 'I look forward to seeing my band score improve.'],
    'make': ['làm, tạo ra; khiến cho', '/meɪk/', 'v', 'Making small progress every day adds up quickly.'],
    'management': ['sự quản lý, điều hành', '/ˈmæn.ɪdʒ.mənt/', 'n', 'Good time management is crucial during IELTS Reading.'],
    'media': ['truyền thông, báo chí (social media)', '/ˈmiː.di.ə/', 'n', 'Social media connects people across the globe instantly.'],
    'meet': ['gặp gỡ; đáp ứng (meet requirements / meet a deadline)', '/miːt/', 'v', 'Her essay met all four IELTS assessment criteria.'],
    'mental': ['thuộc về tinh thần, tâm lý', '/ˈmen.təl/', 'adj', 'Taking regular breaks protects your mental health.'],
    'minute': ['phút; khoảnh khắc; chi tiết nhỏ', '/ˈmɪn.ɪt/', 'n', 'Spend the last five minutes proofreading your essay.'],
    'mitigate climate change': ['giảm nhẹ / hạn chế tác động của biến đổi khí hậu', '/ˈmɪt.ɪ.ɡeɪt ˈklaɪ.mət tʃeɪndʒ/', 'collocation', 'Investing in solar power helps mitigate climate change.'],
    'model': ['mô hình; hình mẫu (role model)', '/ˈmɒd.əl/', 'n', 'Teachers often serve as inspiring role models for students.'],
    'moment': ['khoảnh khắc, chốc lát (spur of the moment)', '/ˈmoʊ.mənt/', 'n', 'We booked the trip on the spur of the moment.'],
    'moon': ['mặt trăng; rất hiếm khi (once in a blue moon)', '/muːn/', 'n', 'I only eat fast food once in a blue moon.'],
    'mouth': ['miệng; ngon chảy nước miếng (mouth-watering)', '/maʊθ/', 'n', 'The bakery was filled with mouth-watering aromas.'],
    'nail': ['móng tay; cái đinh; làm xuất sắc (nail it)', '/neɪl/', 'n / v', 'She practiced every day and nailed her Speaking test.'],
    'natural': ['tự nhiên, thuộc về thiên nhiên', '/ˈnætʃ.ər.əl/', 'adj', 'We must conserve natural resources for future generations.'],
    'nerves': ['dây thần kinh; sự lo lắng; làm phiền (get on one’s nerves)', '/nɜːrvz/', 'n', 'Constant background noise really gets on my nerves.'],
    'once': ['một lần; ngay khi', '/wʌns/', 'adv / conj', 'Once you learn the PEEL structure, Task 2 becomes clearer.'],
    'once upon a time': ['ngày xửa ngày xưa', '/wʌns əˈpɒn ə taɪm/', 'phrase', 'Once upon a time, there was a quiet village by the sea.'],
    'opinion': ['ý kiến, quan điểm', '/əˈpɪn.jən/', 'n', 'In my opinion, public education should be well funded.'],
    'other': ['khác (on the other hand: mặt khác)', '/ˈʌð.ər/', 'adj / pron', 'On the other hand, free entry may lead to overcrowding.'],
    'overtime': ['làm thêm giờ, tăng ca', '/ˈoʊ.vər.taɪm/', 'n / adv', 'Working excessive overtime can lead to burnout.'],
    'path': ['con đường, lối đi; lộ trình', '/pɑːθ/', 'n', 'Choosing a clear career path takes self-reflection.'],
    'peer': ['bạn đồng trang lứa, người ngang hàng (peer pressure)', '/pɪər/', 'n', 'Teenagers often face strong peer pressure at school.'],
    'pick': ['chọn; nhặt lên; học lỏm nhanh (pick up)', '/pɪk/', 'v', 'You can pick up natural phrases by reading stories.'],
    'piece': ['mảnh, miếng; tác phẩm', '/piːs/', 'n', 'That article is a brilliant piece of journalism.'],
    'point': ['điểm, luận điểm; chỉ ra', '/pɔɪnt/', 'n / v', 'One major plus point is equal access for all citizens.'],
    'pollution': ['sự ô nhiễm', '/pəˈluː.ʃən/', 'n', 'Electric buses help cut urban air pollution.'],
    'pouring': ['đổ mưa như trút nước; rót ra', '/ˈpɔːr.ɪŋ/', 'v / adj', 'It was pouring rain when we left the library.'],
    'pressure': ['áp lực, sức ép', '/ˈpreʃ.ər/', 'n', 'Entrepreneurs often work under immense financial pressure.'],
    'rain': ['cơn mưa; trời mưa', '/reɪn/', 'n / v', 'We stayed indoors because of the heavy rain.'],
    'rely': ['dựa vào, phụ thuộc vào (rely on)', '/rɪˈlaɪ/', 'v', 'Many countries still rely heavily on fossil fuels.'],
    'renewable': ['có thể tái tạo (năng lượng)', '/rɪˈnjuː.ə.bəl/', 'adj', 'Wind and solar are key sources of renewable energy.'],
    'requirements': ['các yêu cầu, điều kiện cần thiết', '/rɪˈkwaɪə.mənts/', 'n', 'Make sure your essay meets the 250-word requirement.'],
    'right': ['đúng; bên phải; quyền lợi', '/raɪt/', 'adj / n', 'Access to clean water is a basic human right.'],
    'role': ['vai trò (play a crucial role)', '/roʊl/', 'n', 'Museums play a vital role in preserving national heritage.'],
    'run': ['chạy; vận hành, điều hành (run a business)', '/rʌn/', 'v', 'More young people want to run their own business.'],
    'running': ['việc chạy; sự vận hành liên tiếp', '/ˈrʌn.ɪŋ/', 'n / adj', 'Running a small café requires dedication and planning.'],
    'rush': ['vội vã; giờ cao điểm (rush hour)', '/rʌʃ/', 'v / n', 'Do not rush through the proofreading stage.'],
    'same': ['giống nhau, cùng một (on the same wavelength)', '/seɪm/', 'adj', 'We were on the same wavelength from our very first meeting.'],
    'save': ['tiết kiệm; cứu; lưu lại', '/seɪv/', 'v', 'Always save new collocations right when you encounter them.'],
    'screen': ['màn hình; sàng lọc (screen time)', '/skriːn/', 'n / v', 'Limiting screen time before bed improves sleep quality.'],
    'sedentary': ['ít vận động, ngồi nhiều', '/ˈsed.ən.tər.i/', 'adj', 'Office jobs often encourage a sedentary lifestyle.'],
    'see': ['nhìn thấy; chứng kiến (2015 saw a rise)', '/siː/', 'v', 'The year 2015 saw a significant rise in visitor numbers.'],
    'sensations': ['cảm giác, xúc giác; sự gây chấn động', '/senˈseɪ.ʃənz/', 'n', 'The warm tea brought a comforting sensation on a cold day.'],
    'set': ['đặt, thiết lập; bộ (set up a business)', '/set/', 'v / n', 'She set clear weekly goals for her IELTS preparation.'],
    'social': ['thuộc về xã hội, giao tiếp xã hội', '/ˈsoʊ.ʃəl/', 'adj', 'Volunteering strengthens social cohesion in communities.'],
    'sore': ['đau nhức, rát (sore throat / feel sore)', '/sɔːr/', 'adj', 'My legs felt sore after the long hike.'],
    'species': ['loài (sinh vật)', '/ˈspiː.ʃiːz/', 'n', 'Habitat loss threatens thousands of wildlife species.'],
    'splash': ['bắn tung tóe; vẩy nước; gây chú ý', '/splæʃ/', 'v / n', 'The children laughed as they splashed in the shallow water.'],
    'spur': ['thúc đẩy, kích thích; nhất thời (spur of the moment)', '/spɜːr/', 'v / n', 'Lower interest rates can spur economic growth.'],
    'still': ['vẫn còn; đứng yên, tĩnh lặng', '/stɪl/', 'adv / adj', 'Despite rapid growth, rural areas still need better roads.'],
    'stumble': ['vấp ngã; tình cờ bắt gặp (stumble across/upon)', '/ˈstʌm.bəl/', 'v', 'I stumbled across a great English podcast last night.'],
    'sudden': ['đột ngột, bất ngờ (all of a sudden)', '/ˈsʌd.ən/', 'adj', 'All of a sudden, the sky darkened and it started to pour.'],
    'sweet': ['ngọt ngào; thích đồ ngọt (have a sweet tooth)', '/swiːt/', 'adj', 'I have a sweet tooth, especially for pastel macarons.'],
    'take': ['lấy, mang; mất (thời gian); đảm nhận', '/teɪk/', 'v', 'It takes patience and daily practice to reach Band 7.5.'],
    'taken': ['đã lấy; bất ngờ (be taken aback)', '/ˈteɪ.kən/', 'adj', 'Everyone was taken aback by the unexpected result.'],
    'time': ['thời gian; lần; kịp lúc', '/taɪm/', 'n', 'Allocate about five minutes to plan your essay.'],
    'tooth': ['cái răng (have a sweet tooth)', '/tuːθ/', 'n', 'Brush your teeth thoroughly before going to bed.'],
    'touch': ['chạm vào; liên lạc (keep in touch)', '/tʌtʃ/', 'v / n', 'We still keep in touch even after graduating.'],
    'tourist': ['khách du lịch', '/ˈtʊə.rɪst/', 'n', 'Free museums attract both locals and international tourists.'],
    'track': ['đường mòn; theo dõi (keep track of)', '/træk/', 'n / v', 'Keep track of your reading mistakes to improve faster.'],
    'tuition': ['học phí; sự giảng dạy', '/tjuːˈɪʃ.ən/', 'n', 'Scholarships help low-income students cover tuition fees.'],
    'turn': ['xoay, rẽ; biến thành; lượt', '/tɜːrn/', 'v / n', 'Small daily habits can turn into remarkable progress.'],
    'under': ['ở dưới; trong tình trạng (under the weather / under pressure)', '/ˈʌn.dər/', 'prep', 'She stayed home because she was feeling under the weather.'],
    'upon': ['ở trên; ngay khi (once upon a time)', '/əˈpɒn/', 'prep', 'Upon arriving at the island, visitors receive a map.'],
    'user': ['người dùng, người sử dụng', '/ˈjuː.zər/', 'n', 'The app is designed to be user-friendly on mobile.'],
    'viral': ['lan truyền nhanh chóng trên mạng (go viral)', '/ˈvaɪə.rəl/', 'adj', 'Her study vlog went viral within a few hours.'],
    'warming': ['sự nóng lên (global warming)', '/ˈwɔːr.mɪŋ/', 'n', 'Cutting carbon emissions is vital to slow global warming.'],
    'watering': ['tưới nước; chảy nước miếng (mouth-watering)', '/ˈwɔː.tər.ɪŋ/', 'adj / n', 'The street market sells mouth-watering local dishes.'],
    'wavelength': ['bước sóng; sự đồng điệu, hợp ý (on the same wavelength)', '/ˈweɪv.leŋθ/', 'n', 'It is wonderful working with teammates on the same wavelength.'],
    'weather': ['thời tiết; không khỏe (under the weather)', '/ˈweð.ər/', 'n', 'Take some rest if you feel slightly under the weather.'],
    'well': ['tốt, khỏe; cái giếng', '/wel/', 'adv / adj', 'She articulated her opinion clearly and well.'],
    'work': ['công việc; làm việc; có hiệu quả', '/wɜːrk/', 'n / v', 'Consistent daily study routines really work.']
  };

  function normKey(s) {
    return String(s || '').toLowerCase().replace(/[“”‘’]/g, "'").replace(/\s+/g, ' ').trim();
  }

  let running = false;
  function enrichMissingVocab() {
    if (running || typeof items === 'undefined' || !Array.isArray(items) || !items.length) return 0;
    running = true;
    let updated = 0;
    const now = new Date().toISOString();
    try {
      for (let i = 0; i < items.length; i++) {
        const x = items[i];
        if (!x || !x.phrase) continue;
        const entry = DICT[normKey(x.phrase)];
        if (!entry) continue;
        const [meanVi, ipa, pos, ex] = entry;
        let touched = false;
        if (!String(x.meaning || '').trim() && meanVi) {
          x.meaning = meanVi;
          touched = true;
        }
        if (!String(x.pronunciation || '').trim() && ipa) {
          x.pronunciation = ipa;
          touched = true;
        }
        if (!String(x.pos || '').trim() && pos) {
          x.pos = pos;
          touched = true;
        }
        if (!String(x.example || '').trim() && ex) {
          x.example = ex;
          touched = true;
        }
        if (x.status !== 'done' && String(x.meaning || '').trim()) {
          x.status = 'done';
          touched = true;
        }
        if (touched) {
          x.updatedAt = now;
          updated++;
        }
      }
      if (updated > 0 && typeof persist === 'function') {
        persist();
      }
    } finally {
      running = false;
    }
    return updated;
  }

  // Run immediately on boot, and re-check after Cloud hydration triggers render()
  enrichMissingVocab();
  const origRender = window.render;
  if (typeof origRender === 'function') {
    window.render = function () {
      enrichMissingVocab();
      origRender();
    };
  }
  window.SWM_VOCAB_ENRICH = { enrichMissingVocab, DICT };
})();
