/* ===== StudywithMinYeol: Automatic Word Family Engine & UI (sm-v50) =====
 * - Integrated directly into englishPocketV3 (items[]) -> syncs automatically via public/master/items
 * - Zero separate duplicate vocabulary database; zero firestore.rules changes
 * - Curated high-accuracy academic/IELTS Word Families (never fabricates fake English words)
 * - Supports multi-POS words (e.g. control N/V, benefit N/V, record N/V)
 * - Protects manual user edits via userLocked=true & unlinked[]
 * - Idempotent legacy backfill (never duplicates items or overwrites meaning/pronunciation)
 */
(() => {
  const POS_META = {
    N:   { label: 'Noun (N)',      short: 'N',   cls: 'swm-pos-n' },
    V:   { label: 'Verb (V)',      short: 'V',   cls: 'swm-pos-v' },
    Adj: { label: 'Adjective (Adj)', short: 'Adj', cls: 'swm-pos-adj' },
    Adv: { label: 'Adverb (Adv)',  short: 'Adv', cls: 'swm-pos-adv' }
  };
  const POS_ORDER = { N: 1, V: 2, Adj: 3, Adv: 4 };

  // Compact curated dictionary:
  // root -> [ [word, pos, ipa, meaningVi, definitionEn, formation], ... ]
  // Strictly real English words only; multi-POS words have separate rows per POS.
  const RAW_FAMILIES = {
    success: [
      ['success', 'N', '/səkˈses/', 'sự thành công, thành tựu', 'the achievement of a desired aim or result', 'gốc từ'],
      ['succeed', 'V', '/səkˈsiːd/', 'thành công, đạt được mục tiêu', 'to achieve the desired aim or result', 'động từ gốc (-eed)'],
      ['successful', 'Adj', '/səkˈses.fəl/', 'thành công, thành đạt', 'accomplishing an aim or purpose', 'success + -ful'],
      ['unsuccessful', 'Adj', '/ˌʌn.səkˈses.fəl/', 'không thành công, thất bại', 'not achieving the desired aim', 'un- + successful'],
      ['successfully', 'Adv', '/səkˈses.fəl.i/', 'một cách thành công', 'in a way that accomplishes a desired aim', 'successful + -ly']
    ],
    system: [
      ['system', 'N', '/ˈsɪs.təm/', 'hệ thống, chế độ', 'a set of connected things or parts forming a complex whole', 'gốc từ'],
      ['systematize', 'V', '/ˈsɪs.tə.mə.taɪz/', 'hệ thống hóa', 'to arrange according to an organized system', 'system + -atize'],
      ['systematic', 'Adj', '/ˌsɪs.təˈmæt.ɪk/', 'có hệ thống, bài bản', 'done or acting according to a fixed plan or system', 'system + -atic'],
      ['systematically', 'Adv', '/ˌsɪs.təˈmæt.ɪ.kəl.i/', 'một cách có hệ thống', 'according to a fixed plan or system; methodically', 'systematic + -ally']
    ],
    control: [
      ['control', 'N', '/kənˈtroʊl/', 'sự kiểm soát, quyền điều khiển', 'the power to influence or direct behavior or events', 'gốc từ (N/V)'],
      ['control', 'V', '/kənˈtroʊl/', 'kiểm soát, điều khiển', 'to determine the behavior or supervise the running of', 'gốc từ (N/V)'],
      ['controller', 'N', '/kənˈtroʊ.lər/', 'người điều khiển, bộ điều khiển', 'a person or device that directs or regulates something', 'control + -er'],
      ['controllable', 'Adj', '/kənˈtroʊ.lə.bəl/', 'có thể kiểm soát được', 'capable of being controlled or managed', 'control + -able'],
      ['uncontrollable', 'Adj', '/ˌʌn.kənˈtroʊ.lə.bəl/', 'không thể kiểm soát', 'impossible to control or restrain', 'un- + controllable'],
      ['uncontrollably', 'Adv', '/ˌʌn.kənˈtroʊ.lə.bli/', 'một cách mất kiểm soát', 'in a way that cannot be controlled', 'uncontrollable + -ly']
    ],
    benefit: [
      ['benefit', 'N', '/ˈben.ɪ.fɪt/', 'lợi ích, phúc lợi', 'an advantage or profit gained from something', 'gốc từ (N/V)'],
      ['benefit', 'V', '/ˈben.ɪ.fɪt/', 'mang lại lợi ích, hưởng lợi', 'to receive or give an advantage', 'gốc từ (N/V)'],
      ['beneficiary', 'N', '/ˌben.əˈfɪʃ.ər.i/', 'người thụ hưởng', 'a person who derives advantage from something', 'benefit + -iary'],
      ['beneficial', 'Adj', '/ˌben.əˈfɪʃ.əl/', 'có ích, có lợi', 'resulting in good; favorable or advantageous', 'benefic + -ial'],
      ['beneficially', 'Adv', '/ˌben.əˈfɪʃ.əl.i/', 'một cách có lợi', 'in a favorable or advantageous way', 'beneficial + -ly']
    ],
    record: [
      ['record', 'N', '/ˈrek.ərd/', 'hồ sơ, kỷ lục, bản ghi âm', 'a written account or highest achievement', 'gốc từ (trọng âm 1)'],
      ['record', 'V', '/rɪˈkɔːrd/', 'ghi chép, thu âm, ghi hình', 'to set down in writing or store audio/video', 'gốc từ (trọng âm 2)'],
      ['recording', 'N', '/rɪˈkɔːr.dɪŋ/', 'bản thu âm, bản ghi hình', 'a stored audio or video performance', 'record + -ing'],
      ['recorded', 'Adj', '/rɪˈkɔːr.dɪd/', 'đã được ghi lại, đã thu âm', 'preserved in writing or on audio/video', 'record + -ed']
    ],
    create: [
      ['creation', 'N', '/kriˈeɪ.ʃən/', 'sự sáng tạo, tác phẩm', 'the action or process of bringing something into existence', 'create + -ion'],
      ['creativity', 'N', '/ˌkriː.eɪˈtɪv.ə.ti/', 'tính sáng tạo', 'the use of imagination or original ideas', 'creative + -ity'],
      ['creator', 'N', '/kriˈeɪ.tər/', 'người sáng tạo', 'a person who brings something into existence', 'create + -or'],
      ['create', 'V', '/kriˈeɪt/', 'tạo ra, sáng tạo', 'to bring something into existence', 'gốc từ'],
      ['creative', 'Adj', '/kriˈeɪ.tɪv/', 'sáng tạo, giàu ý tưởng', 'relating to or involving original ideas', 'create + -ive'],
      ['creatively', 'Adv', '/kriˈeɪ.tɪv.li/', 'một cách sáng tạo', 'in an imaginative or original way', 'creative + -ly']
    ],
    decide: [
      ['decision', 'N', '/dɪˈsɪʒ.ən/', 'quyết định', 'a conclusion or resolution reached after consideration', 'decide + -sion'],
      ['decide', 'V', '/dɪˈsaɪd/', 'quyết định', 'to come to a resolution in the mind', 'gốc từ'],
      ['decisive', 'Adj', '/dɪˈsaɪ.sɪv/', 'quyết đoán, mang tính quyết định', 'settling an issue; able to decide quickly and effectively', 'decis- + -ive'],
      ['indecisive', 'Adj', '/ˌɪn.dɪˈsaɪ.sɪv/', 'thiếu quyết đoán, do dự', 'not able to make decisions quickly and effectively', 'in- + decisive'],
      ['decisively', 'Adv', '/dɪˈsaɪ.sɪv.li/', 'một cách quyết đoán', 'in a manner that settles an issue convincingly', 'decisive + -ly']
    ],
    educate: [
      ['education', 'N', '/ˌedʒ.ʊˈkeɪ.ʃən/', 'giáo dục, sự đào tạo', 'the process of receiving or giving systematic instruction', 'educate + -ion'],
      ['educator', 'N', '/ˈedʒ.ʊ.keɪ.tər/', 'nhà giáo dục', 'a person who provides instruction or education', 'educate + -or'],
      ['educate', 'V', '/ˈedʒ.ʊ.keɪt/', 'giáo dục, đào tạo', 'to give intellectual, moral, and social instruction', 'gốc từ'],
      ['educational', 'Adj', '/ˌedʒ.ʊˈkeɪ.ʃən.əl/', 'thuộc về giáo dục', 'relating to the provision of education', 'education + -al'],
      ['educated', 'Adj', '/ˈedʒ.ʊ.keɪ.tɪd/', 'có học thức, được đào tạo', 'having been educated to a high standard', 'educate + -ed'],
      ['educationally', 'Adv', '/ˌedʒ.ʊˈkeɪ.ʃən.əl.i/', 'về mặt giáo dục', 'with respect to education', 'educational + -ly']
    ],
    communicate: [
      ['communication', 'N', '/kəˌmjuː.nɪˈkeɪ.ʃən/', 'sự giao tiếp, truyền thông', 'the imparting or exchanging of information', 'communicate + -ion'],
      ['communicator', 'N', '/kəˈmjuː.nɪ.keɪ.tər/', 'người giao tiếp', 'a person who is able to convey ideas effectively', 'communicate + -or'],
      ['communicate', 'V', '/kəˈmjuː.nɪ.keɪt/', 'giao tiếp, truyền đạt', 'to share or exchange information, news, or ideas', 'gốc từ'],
      ['communicative', 'Adj', '/kəˈmjuː.nɪ.kə.tɪv/', 'cởi mở, dễ giao tiếp', 'willing, eager, or able to talk or impart information', 'communicate + -ive']
    ],
    environment: [
      ['environment', 'N', '/ɪnˈvaɪ.rən.mənt/', 'môi trường', 'the surroundings or conditions in which a person or organism lives', 'gốc từ'],
      ['environmentalist', 'N', '/ɪnˌvaɪ.rənˈmen.təl.ɪst/', 'nhà bảo vệ môi trường', 'a person concerned with protecting the environment', 'environmental + -ist'],
      ['environmental', 'Adj', '/ɪnˌvaɪ.rənˈmen.təl/', 'thuộc về môi trường', 'relating to the natural world and human impact on it', 'environment + -al'],
      ['environmentally', 'Adv', '/ɪnˌvaɪ.rənˈmen.təl.i/', 'về mặt môi trường', 'in a way that relates to the natural environment', 'environmental + -ly']
    ],
    economy: [
      ['economy', 'N', '/ɪˈkɒn.ə.mi/', 'nền kinh tế, sự tiết kiệm', 'the wealth and resources of a country or region', 'gốc từ'],
      ['economics', 'N', '/ˌiː.kəˈnɒm.ɪks/', 'kinh tế học', 'the branch of knowledge concerned with production and wealth', 'econom- + -ics'],
      ['economist', 'N', '/ɪˈkɒn.ə.mɪst/', 'nhà kinh tế học', 'an expert in economics', 'econom- + -ist'],
      ['economize', 'V', '/ɪˈkɒn.ə.maɪz/', 'tiết kiệm, cắt giảm chi tiêu', 'to spend less; reduce one’s expenses', 'econom- + -ize'],
      ['economic', 'Adj', '/ˌiː.kəˈnɒm.ɪk/', 'thuộc về kinh tế', 'relating to economics or the economy', 'econom- + -ic'],
      ['economical', 'Adj', '/ˌiː.kəˈnɒm.ɪ.kəl/', 'tiết kiệm, kinh tế', 'giving good value or service in relation to resources used', 'economic + -al'],
      ['economically', 'Adv', '/ˌiː.kəˈnɒm.ɪ.kəl.i/', 'về mặt kinh tế; một cách tiết kiệm', 'in a way that relates to economics or saves resources', 'economical + -ly']
    ],
    produce: [
      ['product', 'N', '/ˈprɒd.ʌkt/', 'sản phẩm', 'an article or substance manufactured for sale', 'danh từ kết quả'],
      ['production', 'N', '/prəˈdʌk.ʃən/', 'sự sản xuất, sản lượng', 'the action of making or manufacturing from components', 'product + -ion'],
      ['productivity', 'N', '/ˌprɒd.ʌkˈtɪv.ə.ti/', 'năng suất', 'the effectiveness of productive effort', 'productive + -ity'],
      ['producer', 'N', '/prəˈdjuː.sər/', 'nhà sản xuất', 'a person or company that makes or supplies goods', 'produce + -er'],
      ['produce', 'V', '/prəˈdjuːs/', 'sản xuất, tạo ra', 'to make or manufacture from components or raw materials', 'gốc từ'],
      ['productive', 'Adj', '/prəˈdʌk.tɪv/', 'năng suất cao, hiệu quả', 'producing or able to produce large amounts of goods or results', 'product + -ive'],
      ['productively', 'Adv', '/prəˈdʌk.tɪv.li/', 'một cách năng suất, hiệu quả', 'in a way that produces useful results', 'productive + -ly']
    ],
    attract: [
      ['attraction', 'N', '/əˈtræk.ʃən/', 'điểm thu hút, sức hấp dẫn', 'the action or power of evoking interest or liking', 'attract + -ion'],
      ['attractiveness', 'N', '/əˈtræk.tɪv.nəs/', 'sự hấp dẫn, vẻ thu hút', 'the quality of being pleasing or appealing', 'attractive + -ness'],
      ['attract', 'V', '/əˈtrækt/', 'thu hút, lôi cuốn', 'to cause someone to have a liking for or interest in', 'gốc từ'],
      ['attractive', 'Adj', '/əˈtræk.tɪv/', 'hấp dẫn, thu hút', 'pleasing or appealing to the senses or mind', 'attract + -ive'],
      ['attractively', 'Adv', '/əˈtræk.tɪv.li/', 'một cách hấp dẫn', 'in a pleasing or appealing manner', 'attractive + -ly']
    ],
    persuade: [
      ['persuasion', 'N', '/pəˈsweɪ.ʒən/', 'sự thuyết phục', 'the action or fact of persuading someone', 'persuade + -sion'],
      ['persuade', 'V', '/pəˈsweɪd/', 'thuyết phục', 'to cause someone to do or believe something through reasoning', 'gốc từ'],
      ['persuasive', 'Adj', '/pəˈsweɪ.sɪv/', 'có sức thuyết phục', 'good at persuading someone to do or believe something', 'persuas- + -ive'],
      ['persuasively', 'Adv', '/pəˈsweɪ.sɪv.li/', 'một cách đầy thuyết phục', 'in a convincing and compelling manner', 'persuasive + -ly']
    ],
    inspire: [
      ['inspiration', 'N', '/ˌɪn.spɪˈreɪ.ʃən/', 'nguồn cảm hứng', 'the process of being mentally stimulated to do something creative', 'inspire + -ation'],
      ['inspire', 'V', '/ɪnˈspaɪər/', 'truyền cảm hứng', 'to fill someone with the urge or ability to do something', 'gốc từ'],
      ['inspiring', 'Adj', '/ɪnˈspaɪə.rɪŋ/', 'truyền cảm hứng, đầy khích lệ', 'having the effect of inspiring someone', 'inspire + -ing'],
      ['inspirational', 'Adj', '/ˌɪn.spɪˈreɪ.ʃən.əl/', 'mang tính truyền cảm hứng', 'providing or showing creative or spiritual inspiration', 'inspiration + -al']
    ],
    motivate: [
      ['motivation', 'N', '/ˌmoʊ.tɪˈveɪ.ʃən/', 'động lực, sự thúc đẩy', 'the general desire or willingness to do something', 'motivate + -ion'],
      ['motive', 'N', '/ˈmoʊ.tɪv/', 'động cơ, lý do', 'a reason for doing something', 'gốc từ'],
      ['motivate', 'V', '/ˈmoʊ.tɪ.veɪt/', 'tạo động lực, thúc đẩy', 'to provide someone with a motive for doing something', 'motive + -ate'],
      ['motivated', 'Adj', '/ˈmoʊ.tɪ.veɪ.tɪd/', 'có động lực, nhiệt huyết', 'enthusiastic and determined to succeed', 'motivate + -ed'],
      ['motivational', 'Adj', '/ˌmoʊ.tɪˈveɪ.ʃən.əl/', 'tạo động lực, truyền lửa', 'intended to encourage or motivate people', 'motivation + -al']
    ],
    develop: [
      ['development', 'N', '/dɪˈvel.əp.mənt/', 'sự phát triển', 'the process of developing or being developed', 'develop + -ment'],
      ['developer', 'N', '/dɪˈvel.ə.pər/', 'nhà phát triển', 'a person or company that develops products or land', 'develop + -er'],
      ['develop', 'V', '/dɪˈvel.əp/', 'phát triển, xây dựng', 'to grow or cause to grow and become more advanced', 'gốc từ'],
      ['developed', 'Adj', '/dɪˈvel.əpt/', 'đã phát triển (nước phát triển)', 'advanced or elaborated to a specified degree', 'develop + -ed'],
      ['developing', 'Adj', '/dɪˈvel.ə.pɪŋ/', 'đang phát triển', 'becoming more mature, advanced, or organized', 'develop + -ing'],
      ['developmental', 'Adj', '/dɪˌvel.əpˈmen.təl/', 'thuộc về sự phát triển', 'concerned with the development of someone or something', 'development + -al']
    ],
    organize: [
      ['organization', 'N', '/ˌɔːr.ɡə.naɪˈzeɪ.ʃən/', 'tổ chức, sự sắp xếp', 'an organized body of people with a particular purpose', 'organize + -ation'],
      ['organizer', 'N', '/ˈɔːr.ɡə.naɪ.zər/', 'người tổ chức', 'a person who arranges an event or activity', 'organize + -er'],
      ['organize', 'V', '/ˈɔːr.ɡə.naɪz/', 'tổ chức, sắp xếp', 'to arrange into a structured whole; coordinate', 'gốc từ'],
      ['organized', 'Adj', '/ˈɔːr.ɡə.naɪzd/', 'ngăn nắp, có tổ chức', 'arranged in a systematic way', 'organize + -ed'],
      ['organizational', 'Adj', '/ˌɔːr.ɡə.naɪˈzeɪ.ʃən.əl/', 'thuộc về tổ chức', 'relating to an organization or how it is structured', 'organization + -al']
    ],
    protect: [
      ['protection', 'N', '/prəˈtek.ʃən/', 'sự bảo vệ', 'the action of protecting or state of being protected', 'protect + -ion'],
      ['protector', 'N', '/prəˈtek.tər/', 'người bảo vệ, vật bảo vệ', 'a person or thing that protects someone or something', 'protect + -or'],
      ['protect', 'V', '/prəˈtekt/', 'bảo vệ, che chở', 'to keep safe from harm or injury', 'gốc từ'],
      ['protective', 'Adj', '/prəˈtek.tɪv/', 'mang tính bảo vệ, che chở', 'capable of or intended to protect someone or something', 'protect + -ive'],
      ['protectively', 'Adv', '/prəˈtek.tɪv.li/', 'một cách che chở, bảo vệ', 'in a way that shows a wish to protect', 'protective + -ly']
    ],
    pollute: [
      ['pollution', 'N', '/pəˈluː.ʃən/', 'sự ô nhiễm', 'the presence of harmful substances in the environment', 'pollute + -ion'],
      ['pollutant', 'N', '/pəˈluː.tənt/', 'chất gây ô nhiễm', 'a substance that pollutes something, especially water or air', 'pollute + -ant'],
      ['pollute', 'V', '/pəˈluːt/', 'gây ô nhiễm', 'to contaminate with harmful or poisonous substances', 'gốc từ'],
      ['polluted', 'Adj', '/pəˈluː.tɪd/', 'bị ô nhiễm', 'contaminated with harmful substances', 'pollute + -ed']
    ],
    recycle: [
      ['recycling', 'N', '/ˌriːˈsaɪ.klɪŋ/', 'việc tái chế', 'the action or process of converting waste into reusable material', 'recycle + -ing'],
      ['recycle', 'V', '/ˌriːˈsaɪ.kəl/', 'tái chế', 'to convert waste into reusable material', 're- + cycle'],
      ['recyclable', 'Adj', '/ˌriːˈsaɪ.klə.bəl/', 'có thể tái chế được', 'able to be recycled', 'recycle + -able'],
      ['recycled', 'Adj', '/ˌriːˈsaɪ.kəld/', 'đã qua tái chế', 'made from recycled materials', 'recycle + -ed']
    ],
    predict: [
      ['prediction', 'N', '/prɪˈdɪk.ʃən/', 'sự dự đoán, lời tiên đoán', 'a thing predicted; a forecast', 'predict + -ion'],
      ['predictability', 'N', '/prɪˌdɪk.təˈbɪl.ə.ti/', 'tính có thể dự đoán', 'the quality of being predictable', 'predictable + -ity'],
      ['predict', 'V', '/prɪˈdɪkt/', 'dự đoán, tiên đoán', 'to say or estimate that a specified thing will happen', 'gốc từ'],
      ['predictable', 'Adj', '/prɪˈdɪk.tə.bəl/', 'có thể đoán trước', 'able to be predicted', 'predict + -able'],
      ['unpredictable', 'Adj', '/ˌʌn.prɪˈdɪk.tə.bəl/', 'khó lường, không đoán trước được', 'not able to be predicted', 'un- + predictable'],
      ['predictably', 'Adv', '/prɪˈdɪk.tə.bli/', 'như dự đoán', 'as might be expected', 'predictable + -ly']
    ],
    adapt: [
      ['adaptation', 'N', '/ˌæd.æpˈteɪ.ʃən/', 'sự thích nghi; bản chuyển thể', 'the action or process of adapting or being adapted', 'adapt + -ation'],
      ['adaptability', 'N', '/əˌdæp.təˈbɪl.ə.ti/', 'khả năng thích nghi', 'the quality of being able to adjust to new conditions', 'adaptable + -ity'],
      ['adapt', 'V', '/əˈdæpt/', 'thích nghi, điều chỉnh', 'to become adjusted to new conditions', 'gốc từ'],
      ['adaptable', 'Adj', '/əˈdæp.tə.bəl/', 'dễ thích nghi, linh hoạt', 'able to adjust to new conditions', 'adapt + -able'],
      ['adaptive', 'Adj', '/əˈdæp.tɪv/', 'có tính thích ứng', 'characterized by or given to adaptation', 'adapt + -ive']
    ],
    compare: [
      ['comparison', 'N', '/kəmˈpær.ɪ.sən/', 'sự so sánh', 'a consideration or estimate of similarities or dissimilarities', 'compare + -ison'],
      ['compare', 'V', '/kəmˈpeər/', 'so sánh', 'to estimate, measure, or note the similarity or dissimilarity', 'gốc từ'],
      ['comparable', 'Adj', '/ˈkɒm.pər.ə.bəl/', 'có thể so sánh được, tương đương', 'able to be likened to another; similar', 'compare + -able'],
      ['comparative', 'Adj', '/kəmˈpær.ə.tɪv/', 'tương đối, so sánh', 'measured or judged by estimating the similarity or dissimilarity', 'compare + -ative'],
      ['comparatively', 'Adv', '/kəmˈpær.ə.tɪv.li/', 'một cách tương đối', 'to a moderate degree as compared to something else', 'comparative + -ly']
    ],
    connect: [
      ['connection', 'N', '/kəˈnek.ʃən/', 'sự kết nối, mối liên hệ', 'a relationship in which a person or thing is linked with another', 'connect + -ion'],
      ['connectivity', 'N', '/ˌkɒn.ekˈtɪv.ə.ti/', 'khả năng kết nối', 'the state or extent of being connected', 'connective + -ity'],
      ['connect', 'V', '/kəˈnekt/', 'kết nối, liên kết', 'to bring together or into contact so a link is established', 'gốc từ'],
      ['connected', 'Adj', '/kəˈnek.tɪd/', 'được kết nối, có liên quan', 'brought together or into contact', 'connect + -ed']
    ],
    explain: [
      ['explanation', 'N', '/ˌek.spləˈneɪ.ʃən/', 'lời giải thích', 'a statement or account that makes something clear', 'explain + -ation'],
      ['explain', 'V', '/ɪkˈspleɪn/', 'giải thích', 'to make an idea or situation clear by describing it in detail', 'gốc từ'],
      ['explanatory', 'Adj', '/ɪkˈsplæn.ə.tər.i/', 'có tính giải thích', 'serving to explain something', 'explan- + -atory']
    ],
    depend: [
      ['dependence', 'N', '/dɪˈpen.dəns/', 'sự phụ thuộc', 'the state of relying on or being controlled by someone or something', 'depend + -ence'],
      ['independence', 'N', '/ˌɪn.dɪˈpen.dəns/', 'sự độc lập, tự chủ', 'the fact or state of being independent', 'in- + dependence'],
      ['depend', 'V', '/dɪˈpend/', 'phụ thuộc, tùy thuộc', 'to be controlled or determined by', 'gốc từ'],
      ['dependent', 'Adj', '/dɪˈpen.dənt/', 'phụ thuộc vào', 'contingent on or determined by', 'depend + -ent'],
      ['independent', 'Adj', '/ˌɪn.dɪˈpen.dənt/', 'độc lập, tự lập', 'free from outside control; not depending on another', 'in- + dependent'],
      ['dependable', 'Adj', '/dɪˈpen.də.bəl/', 'đáng tin cậy', 'trustworthy and reliable', 'depend + -able'],
      ['independently', 'Adv', '/ˌɪn.dɪˈpen.dənt.li/', 'một cách độc lập', 'in a way that is free from outside control', 'independent + -ly']
    ],
    differ: [
      ['difference', 'N', '/ˈdɪf.ər.əns/', 'sự khác biệt', 'a point or way in which people or things are not the same', 'differ + -ence'],
      ['differ', 'V', '/ˈdɪf.ər/', 'khác biệt, không đồng ý', 'to be unlike or dissimilar', 'gốc từ'],
      ['differentiate', 'V', '/ˌdɪf.əˈren.ʃi.eɪt/', 'phân biệt', 'to recognize or ascertain what makes someone or something different', 'different + -iate'],
      ['different', 'Adj', '/ˈdɪf.ər.ənt/', 'khác nhau, khác biệt', 'not the same as another or each other', 'differ + -ent'],
      ['differently', 'Adv', '/ˈdɪf.ər.ənt.li/', 'một cách khác biệt', 'in a way that is not the same as another', 'different + -ly']
    ],
    efficient: [
      ['efficiency', 'N', '/ɪˈfɪʃ.ən.si/', 'hiệu suất, tính hiệu quả', 'the ratio of useful work performed to total energy expended', 'efficient + -cy'],
      ['inefficiency', 'N', '/ˌɪn.ɪˈfɪʃ.ən.si/', 'sự kém hiệu quả', 'the state of not achieving maximum productivity', 'in- + efficiency'],
      ['efficient', 'Adj', '/ɪˈfɪʃ.ənt/', 'hiệu quả, năng suất', 'achieving maximum productivity with minimum wasted effort', 'gốc từ'],
      ['inefficient', 'Adj', '/ˌɪn.ɪˈfɪʃ.ənt/', 'kém hiệu quả, lãng phí', 'not achieving maximum productivity', 'in- + efficient'],
      ['efficiently', 'Adv', '/ɪˈfɪʃ.ənt.li/', 'một cách hiệu quả', 'in a way that achieves maximum productivity with minimum waste', 'efficient + -ly']
    ],
    inform: [
      ['information', 'N', '/ˌɪn.fəˈmeɪ.ʃən/', 'thông tin', 'facts provided or learned about something or someone', 'inform + -ation'],
      ['inform', 'V', '/ɪnˈfɔːrm/', 'thông báo, cung cấp thông tin', 'to give someone facts or information', 'gốc từ'],
      ['informative', 'Adj', '/ɪnˈfɔːr.mə.tɪv/', 'giàu thông tin, bổ ích', 'providing useful or interesting information', 'inform + -ative'],
      ['informed', 'Adj', '/ɪnˈfɔːrmd/', 'am hiểu, có đầy đủ thông tin', 'having or showing knowledge of a particular subject', 'inform + -ed']
    ],
    innovate: [
      ['innovation', 'N', '/ˌɪn.əˈveɪ.ʃən/', 'sự đổi mới, sáng kiến', 'a new method, idea, or product', 'innovate + -ion'],
      ['innovator', 'N', '/ˈɪn.ə.veɪ.tər/', 'người đổi mới, nhà sáng tạo', 'a person who introduces new methods or ideas', 'innovate + -or'],
      ['innovate', 'V', '/ˈɪn.ə.veɪt/', 'đổi mới, cách tân', 'to make changes in something established by introducing new ideas', 'gốc từ'],
      ['innovative', 'Adj', '/ˈɪn.ə.və.tɪv/', 'mang tính đổi mới, sáng tạo', 'featuring new methods; advanced and original', 'innovate + -ive'],
      ['innovatively', 'Adv', '/ˈɪn.ə.və.tɪv.li/', 'một cách sáng tạo, đổi mới', 'in an original and creative way', 'innovative + -ly']
    ],
    memory: [
      ['memory', 'N', '/ˈmem.ər.i/', 'trí nhớ, ký ức', 'the faculty by which the mind stores and remembers information', 'gốc từ'],
      ['memorization', 'N', '/ˌmem.ə.raɪˈzeɪ.ʃən/', 'sự ghi nhớ, học thuộc lòng', 'the process of committing something to memory', 'memorize + -ation'],
      ['memorize', 'V', '/ˈmem.ə.raɪz/', 'ghi nhớ, học thuộc lòng', 'to commit to memory; learn by heart', 'memory + -ize'],
      ['memorable', 'Adj', '/ˈmem.ər.ə.bəl/', 'đáng nhớ, khó quên', 'worth remembering or easily remembered', 'memor- + -able'],
      ['memorably', 'Adv', '/ˈmem.ər.ə.bli/', 'một cách đáng nhớ', 'in a way that is worth remembering', 'memorable + -ly']
    ],
    perform: [
      ['performance', 'N', '/pəˈfɔːr.məns/', 'màn trình diễn; hiệu suất làm việc', 'an act of presenting a play or carrying out a task', 'perform + -ance'],
      ['performer', 'N', '/pəˈfɔːr.mər/', 'người biểu diễn', 'a person who entertains an audience', 'perform + -er'],
      ['perform', 'V', '/pəˈfɔːrm/', 'biểu diễn; thực hiện', 'to carry out, accomplish, or fulfill an action or task', 'gốc từ']
    ],
    prepare: [
      ['preparation', 'N', '/ˌprep.əˈreɪ.ʃən/', 'sự chuẩn bị', 'the action or process of making ready for use or consideration', 'prepare + -ation'],
      ['prepare', 'V', '/prɪˈpeər/', 'chuẩn bị', 'to make something ready for use or consideration', 'gốc từ'],
      ['prepared', 'Adj', '/prɪˈpeərd/', 'đã chuẩn bị sẵn sàng', 'made ready for use or able to deal with something', 'prepare + -ed'],
      ['preparatory', 'Adj', '/prɪˈpær.ə.tər.i/', 'mang tính chuẩn bị, dự bị', 'serving as or carrying out preparation for a task', 'prepar- + -atory']
    ],
    respect: [
      ['respect', 'N', '/rɪˈspekt/', 'sự tôn trọng, khía cạnh', 'a feeling of deep admiration for someone or something', 'gốc từ (N/V)'],
      ['respect', 'V', '/rɪˈspekt/', 'tôn trọng, kính trọng', 'to admire deeply as a result of abilities or achievements', 'gốc từ (N/V)'],
      ['respectful', 'Adj', '/rɪˈspekt.fəl/', 'lễ phép, đầy tôn trọng', 'feeling or showing deference and respect', 'respect + -ful'],
      ['respectable', 'Adj', '/rɪˈspek.tə.bəl/', 'đáng kính, đứng đắn', 'regarded by society to be good, proper, or correct', 'respect + -able'],
      ['respective', 'Adj', '/rɪˈspek.tɪv/', 'tương ứng, riêng từng người/vật', 'belonging or relating separately to each of two or more', 'respect + -ive'],
      ['respectfully', 'Adv', '/rɪˈspekt.fəl.i/', 'một cách tôn trọng, lễ phép', 'with deference and respect', 'respectful + -ly'],
      ['respectively', 'Adv', '/rɪˈspek.tɪv.li/', 'lần lượt, tương ứng là', 'separately or individually and in the order already mentioned', 'respective + -ly']
    ],
    similar: [
      ['similarity', 'N', '/ˌsɪm.ɪˈlær.ə.ti/', 'sự tương đồng, điểm giống nhau', 'the state or fact of being similar', 'similar + -ity'],
      ['similar', 'Adj', '/ˈsɪm.ɪ.lər/', 'tương tự, giống nhau', 'resembling without being identical', 'gốc từ'],
      ['similarly', 'Adv', '/ˈsɪm.ɪ.lə.li/', 'tương tự như vậy', 'in a similar way', 'similar + -ly']
    ],
    tradition: [
      ['tradition', 'N', '/trəˈdɪʃ.ən/', 'truyền thống', 'the transmission of customs or beliefs from generation to generation', 'gốc từ'],
      ['traditional', 'Adj', '/trəˈdɪʃ.ən.əl/', 'thuộc về truyền thống', 'existing in or as part of a tradition; long-established', 'tradition + -al'],
      ['traditionally', 'Adv', '/trəˈdɪʃ.ən.əl.i/', 'theo truyền thống', 'as part of a long-established custom', 'traditional + -ly']
    ],
    visual: [
      ['vision', 'N', '/ˈvɪʒ.ən/', 'tầm nhìn, thị lực', 'the faculty or state of being able to see; ability to plan the future', 'gốc từ'],
      ['visualization', 'N', '/ˌvɪʒ.u.ə.laɪˈzeɪ.ʃən/', 'sự hình dung, trực quan hóa', 'the representation of an object or data visually', 'visualize + -ation'],
      ['visualize', 'V', '/ˈvɪʒ.u.ə.laɪz/', 'hình dung, mường tượng', 'to form a mental image of; imagine', 'visual + -ize'],
      ['visual', 'Adj', '/ˈvɪʒ.u.əl/', 'thuộc về thị giác, trực quan', 'relating to seeing or sight', 'gốc từ'],
      ['visually', 'Adv', '/ˈvɪʒ.u.ə.li/', 'về mặt thị giác, trực quan', 'in a way that relates to seeing or sight', 'visual + -ly']
    ],
    act: [
      ['action', 'N', '/ˈæk.ʃən/', 'hành động, việc làm', 'the fact or process of doing something', 'act + -ion'],
      ['activity', 'N', '/ækˈtɪv.ə.ti/', 'hoạt động', 'a thing that a person or group does or has done', 'active + -ity'],
      ['actor', 'N', '/ˈæk.tər/', 'diễn viên', 'a person whose profession is acting', 'act + -or'],
      ['act', 'V', '/ækt/', 'hành động, diễn xuất', 'to take action; do something', 'gốc từ (V/N)'],
      ['activate', 'V', '/ˈæk.tɪ.veɪt/', 'kích hoạt', 'to make something active or operative', 'active + -ate'],
      ['active', 'Adj', '/ˈæk.tɪv/', 'năng động, tích cực', 'engaging or ready to engage in physically energetic pursuits', 'act + -ive'],
      ['actively', 'Adv', '/ˈæk.tɪv.li/', 'một cách tích cực, chủ động', 'in a deliberate and positive way', 'active + -ly']
    ],
    agree: [
      ['agreement', 'N', '/əˈɡriː.mənt/', 'sự đồng ý, thỏa thuận', 'harmony or accordance in opinion or feeling', 'agree + -ment'],
      ['disagreement', 'N', '/ˌdɪs.əˈɡriː.mənt/', 'sự bất đồng, tranh cãi', 'lack of consensus or approval', 'dis- + agreement'],
      ['agree', 'V', '/əˈɡriː/', 'đồng ý, tán thành', 'to have the same opinion about something', 'gốc từ'],
      ['disagree', 'V', '/ˌdɪs.əˈɡriː/', 'không đồng ý, bất đồng', 'to have or express a different opinion', 'dis- + agree'],
      ['agreeable', 'Adj', '/əˈɡriː.ə.bəl/', 'dễ chịu, sẵn sàng đồng ý', 'enjoyable and pleasurable; willing to agree', 'agree + -able']
    ],
    appear: [
      ['appearance', 'N', '/əˈpɪə.rəns/', 'ngoại hình, sự xuất hiện', 'the way that someone or something looks', 'appear + -ance'],
      ['disappearance', 'N', '/ˌdɪs.əˈpɪə.rəns/', 'sự biến mất', 'an instance or fact of someone or something ceasing to be visible', 'dis- + appearance'],
      ['appear', 'V', '/əˈpɪər/', 'xuất hiện, có vẻ như', 'to come into sight; become visible or noticeable', 'gốc từ'],
      ['disappear', 'V', '/ˌdɪs.əˈpɪər/', 'biến mất', 'to cease to be visible', 'dis- + appear'],
      ['apparent', 'Adj', '/əˈpær.ənt/', 'rõ ràng, hiển nhiên', 'clearly visible or understood; obvious', 'appear + -ent'],
      ['apparently', 'Adv', '/əˈpær.ənt.li/', 'hình như, rõ ràng là', 'as far as one knows or can see', 'apparent + -ly']
    ],
    appreciate: [
      ['appreciation', 'N', '/əˌpriː.ʃiˈeɪ.ʃən/', 'sự trân trọng, đánh giá cao', 'recognition and enjoyment of the good qualities of someone or something', 'appreciate + -ion'],
      ['appreciate', 'V', '/əˈpriː.ʃi.eɪt/', 'trân trọng, cảm kích', 'to recognize the full worth of', 'gốc từ'],
      ['appreciative', 'Adj', '/əˈpriː.ʃə.tɪv/', 'biết ơn, trân trọng', 'feeling or showing gratitude or pleasure', 'appreciate + -ive'],
      ['appreciatively', 'Adv', '/əˈpriː.ʃə.tɪv.li/', 'một cách trân trọng, biết ơn', 'in a way that shows gratitude or pleasure', 'appreciative + -ly']
    ],
    argue: [
      ['argument', 'N', '/ˈɑːr.ɡjə.mənt/', 'lập luận, cuộc tranh luận', 'a reason or set of reasons given to persuade others', 'argue + -ment'],
      ['argue', 'V', '/ˈɑːr.ɡjuː/', 'tranh luận, lập luận', 'to give reasons or cite evidence in support of an idea', 'gốc từ'],
      ['arguable', 'Adj', '/ˈɑːr.ɡju.ə.bəl/', 'có thể tranh cãi', 'able to be argued or asserted; open to disagreement', 'argue + -able'],
      ['arguably', 'Adv', '/ˈɑːr.ɡju.ə.bli/', 'có thể cho là (rất hợp lý)', 'it may be argued (used to qualify a strong statement)', 'arguable + -ly']
    ],
    attend: [
      ['attendance', 'N', '/əˈten.dəns/', 'sự tham dự, số người tham gia', 'the action or state of going regularly to or being present at a place', 'attend + -ance'],
      ['attention', 'N', '/əˈten.ʃən/', 'sự chú ý, quan tâm', 'notice taken of someone or something', 'attend + -tion'],
      ['attend', 'V', '/əˈtend/', 'tham dự, có mặt', 'to be present at an event, meeting, or function', 'gốc từ'],
      ['attentive', 'Adj', '/əˈten.tɪv/', 'chú tâm, ân cần', 'paying close attention to something', 'attent- + -ive'],
      ['attentively', 'Adv', '/əˈten.tɪv.li/', 'một cách chăm chú', 'while paying close attention', 'attentive + -ly']
    ],
    believe: [
      ['belief', 'N', '/bɪˈliːf/', 'niềm tin, tín ngưỡng', 'an acceptance that a statement is true or that something exists', 'danh từ tương ứng'],
      ['believe', 'V', '/bɪˈliːv/', 'tin tưởng, cho rằng', 'to accept that something is true', 'gốc từ'],
      ['believable', 'Adj', '/bɪˈliː.və.bəl/', 'đáng tin, có thể tin được', 'able to be believed; credible', 'believe + -able'],
      ['unbelievable', 'Adj', '/ˌʌn.bɪˈliː.və.bəl/', 'khó tin, tuyệt vời', 'unlikely to be true; extraordinary', 'un- + believable'],
      ['unbelievably', 'Adv', '/ˌʌn.bɪˈliː.və.bli/', 'một cách khó tin', 'to an extraordinary degree', 'unbelievable + -ly']
    ],
    care: [
      ['care', 'N', '/keər/', 'sự chăm sóc, cẩn thận', 'the provision of what is necessary for health and welfare', 'gốc từ (N/V)'],
      ['care', 'V', '/keər/', 'quan tâm, chăm sóc', 'to feel concern or interest; look after', 'gốc từ (N/V)'],
      ['careful', 'Adj', '/ˈkeə.fəl/', 'cẩn thận, thận trọng', 'making sure of avoiding potential danger or error', 'care + -ful'],
      ['careless', 'Adj', '/ˈkeə.ləs/', 'bất cẩn, cẩu thả', 'not giving sufficient attention or thought', 'care + -less'],
      ['carefully', 'Adv', '/ˈkeə.fəl.i/', 'một cách cẩn thận', 'in a way that deliberately avoids harm or errors', 'careful + -ly'],
      ['carelessly', 'Adv', '/ˈkeə.ləs.li/', 'một cách bất cẩn', 'in a casual or inattentive way', 'careless + -ly']
    ],
    choose: [
      ['choice', 'N', '/tʃɔɪs/', 'sự lựa chọn', 'an act of selecting or making a decision', 'danh từ tương ứng'],
      ['choose', 'V', '/tʃuːz/', 'chọn lựa', 'to pick out or select as being the best', 'gốc từ'],
      ['choosy', 'Adj', '/ˈtʃuː.zi/', 'kén chọn', 'fussy; difficult to please', 'choose + -y']
    ],
    collect: [
      ['collection', 'N', '/kəˈlek.ʃən/', 'bộ sưu tập, sự thu thập', 'a group of things or people gathered together', 'collect + -ion'],
      ['collector', 'N', '/kəˈlek.tər/', 'nhà sưu tập', 'a person who collects things of a specified type', 'collect + -or'],
      ['collect', 'V', '/kəˈlekt/', 'thu thập, sưu tầm', 'to bring or gather together things', 'gốc từ'],
      ['collective', 'Adj', '/kəˈlek.tɪv/', 'tập thể, chung', 'done by people acting as a group', 'collect + -ive'],
      ['collectively', 'Adv', '/kəˈlek.tɪv.li/', 'một cách tập thể, cùng nhau', 'as a group; as a whole', 'collective + -ly']
    ],
    comfort: [
      ['comfort', 'N', '/ˈkʌm.fət/', 'sự thoải mái, an ủi', 'a state of physical ease and freedom from pain', 'gốc từ (N/V)'],
      ['comfort', 'V', '/ˈkʌm.fət/', 'an ủi, làm dịu đi', 'to ease the grief or distress of', 'gốc từ (N/V)'],
      ['comfortable', 'Adj', '/ˈkʌm.fə.tə.bəl/', 'thoải mái, dễ chịu', 'providing physical ease and relaxation', 'comfort + -able'],
      ['uncomfortable', 'Adj', '/ʌnˈkʌm.fə.tə.bəl/', 'không thoải mái, khó chịu', 'causing or feeling slight pain or physical discomfort', 'un- + comfortable'],
      ['comfortably', 'Adv', '/ˈkʌm.fə.tə.bli/', 'một cách thoải mái', 'in a physically relaxed way', 'comfortable + -ly']
    ],
    compete: [
      ['competition', 'N', '/ˌkɒm.pəˈtɪʃ.ən/', 'cuộc thi, sự cạnh tranh', 'the activity or condition of competing', 'compete + -ition'],
      ['competitor', 'N', '/kəmˈpet.ɪ.tər/', 'đối thủ cạnh tranh', 'a person or organization that competes', 'compete + -itor'],
      ['compete', 'V', '/kəmˈpiːt/', 'cạnh tranh, thi đấu', 'to strive to gain or win something by defeating others', 'gốc từ'],
      ['competitive', 'Adj', '/kəmˈpet.ɪ.tɪv/', 'có tính cạnh tranh cao', 'relating to or characterized by competition', 'compete + -itive'],
      ['competitively', 'Adv', '/kəmˈpet.ɪ.tɪv.li/', 'một cách cạnh tranh', 'in a way that involves competition', 'competitive + -ly']
    ],
    complete: [
      ['completion', 'N', '/kəmˈpliː.ʃən/', 'sự hoàn thành', 'the action or process of finishing something', 'complete + -ion'],
      ['complete', 'V', '/kəmˈpliːt/', 'hoàn thành, làm xong', 'to finish making or doing', 'gốc từ (V/Adj)'],
      ['complete', 'Adj', '/kəmˈpliːt/', 'hoàn chỉnh, trọn vẹn', 'having all the necessary or appropriate parts', 'gốc từ (V/Adj)'],
      ['completely', 'Adv', '/kəmˈpliːt.li/', 'hoàn toàn', 'totally; utterly', 'complete + -ly']
    ],
    concentrate: [
      ['concentration', 'N', '/ˌkɒn.sənˈtreɪ.ʃən/', 'sự tập trung; nồng độ', 'the action or power of focusing one’s attention', 'concentrate + -ion'],
      ['concentrate', 'V', '/ˈkɒn.sən.treɪt/', 'tập trung', 'to focus one’s attention or mental effort on a particular object', 'gốc từ'],
      ['concentrated', 'Adj', '/ˈkɒn.sən.treɪ.tɪd/', 'tập trung cao độ; cô đặc', 'wholly directed to one thing; intense', 'concentrate + -ed']
    ],
    conclude: [
      ['conclusion', 'N', '/kənˈkluː.ʒən/', 'kết luận, phần kết', 'the end or finish of an event or process; a judgment reached', 'conclude + -sion'],
      ['conclude', 'V', '/kənˈkluːd/', 'kết luận, kết thúc', 'to arrive at a judgment or opinion by reasoning', 'gốc từ'],
      ['conclusive', 'Adj', '/kənˈkluː.sɪv/', 'mang tính quyết định, thuyết phục', 'serving to prove a case; decisive or convincing', 'conclus- + -ive'],
      ['conclusively', 'Adv', '/kənˈkluː.sɪv.li/', 'một cách chắc chắn, thuyết phục', 'in a decisive way that has the effect of proving a case', 'conclusive + -ly']
    ],
    confident: [
      ['confidence', 'N', '/ˈkɒn.fɪ.dəns/', 'sự tự tin, lòng tin', 'the feeling or belief that one can rely on someone or oneself', 'confident + -ce'],
      ['confident', 'Adj', '/ˈkɒn.fɪ.dənt/', 'tự tin', 'feeling or showing certainty about something', 'gốc từ'],
      ['confidently', 'Adv', '/ˈkɒn.fɪ.dənt.li/', 'một cách tự tin', 'in a self-assured manner', 'confident + -ly']
    ],
    confuse: [
      ['confusion', 'N', '/kənˈfjuː.ʒən/', 'sự nhầm lẫn, bối rối', 'lack of understanding; uncertainty', 'confuse + -ion'],
      ['confuse', 'V', '/kənˈfjuːz/', 'làm bối rối, nhầm lẫn', 'to cause someone to become bewildered or perplexed', 'gốc từ'],
      ['confusing', 'Adj', '/kənˈfjuː.zɪŋ/', 'gây bối rối, khó hiểu', 'bewildering or perplexing', 'confuse + -ing'],
      ['confused', 'Adj', '/kənˈfjuːzd/', 'cảm thấy bối rối, lúng túng', 'unable to think clearly; bewildered', 'confuse + -ed']
    ],
    consider: [
      ['consideration', 'N', '/kənˌsɪd.əˈreɪ.ʃən/', 'sự cân nhắc, chu đáo', 'careful thought, typically over a period of time', 'consider + -ation'],
      ['consider', 'V', '/kənˈsɪd.ər/', 'cân nhắc, xem xét', 'to think carefully about something before making a decision', 'gốc từ'],
      ['considerable', 'Adj', '/kənˈsɪd.ər.ə.bəl/', 'đáng kể, lớn lao', 'notably large in size, amount, or extent', 'consider + -able'],
      ['considerate', 'Adj', '/kənˈsɪd.ər.ət/', 'chu đáo, ân cần', 'careful not to cause inconvenience or hurt to others', 'consider + -ate'],
      ['considerably', 'Adv', '/kənˈsɪd.ər.ə.bli/', 'một cách đáng kể', 'by a notably large amount or to a notably large extent', 'considerable + -ly']
    ],
    consume: [
      ['consumption', 'N', '/kənˈsʌmp.ʃən/', 'sự tiêu thụ, tiêu dùng', 'the using up of a resource', 'consume + -ption'],
      ['consumer', 'N', '/kənˈsjuː.mər/', 'người tiêu dùng', 'a person who purchases goods and services for personal use', 'consume + -er'],
      ['consume', 'V', '/kənˈsjuːm/', 'tiêu thụ, ăn uống', 'to use up a resource; eat or drink', 'gốc từ']
    ],
    continue: [
      ['continuation', 'N', '/kənˌtɪn.juˈeɪ.ʃən/', 'sự tiếp tục', 'the action of carrying something on over a period of time', 'continue + -ation'],
      ['continuity', 'N', '/ˌkɒn.tɪˈnjuː.ə.ti/', 'tính liên tục', 'the unbroken and consistent existence of something', 'continu- + -ity'],
      ['continue', 'V', '/kənˈtɪn.juː/', 'tiếp tục', 'to persist in an activity or process', 'gốc từ'],
      ['continuous', 'Adj', '/kənˈtɪn.ju.əs/', 'liên tục không ngừng', 'forming an unbroken whole; without interruption', 'continu- + -ous'],
      ['continual', 'Adj', '/kənˈtɪn.ju.əl/', 'liên miên, lặp đi lặp lại', 'frequently recurring; always happening', 'continu- + -al'],
      ['continuously', 'Adv', '/kənˈtɪn.ju.əs.li/', 'một cách liên tục', 'without interruption or gaps', 'continuous + -ly']
    ],
    contribute: [
      ['contribution', 'N', '/ˌkɒn.trɪˈbjuː.ʃən/', 'sự đóng góp', 'a gift or payment or part played in bringing about a result', 'contribute + -ion'],
      ['contributor', 'N', '/kənˈtrɪb.jə.tər/', 'người đóng góp', 'a person who contributes something', 'contribute + -or'],
      ['contribute', 'V', '/kənˈtrɪb.juːt/', 'đóng góp, góp phần', 'to give in order to help achieve or provide something', 'gốc từ']
    ],
    cooperate: [
      ['cooperation', 'N', '/kəʊˌɒp.əˈreɪ.ʃən/', 'sự hợp tác', 'the process of working together to the same end', 'cooperate + -ion'],
      ['cooperate', 'V', '/kəʊˈɒp.ə.reɪt/', 'hợp tác', 'to work jointly toward the same end', 'gốc từ'],
      ['cooperative', 'Adj', '/kəʊˈɒp.ər.ə.tɪv/', 'có tinh thần hợp tác', 'involving mutual assistance in working toward a common goal', 'cooperate + -ive'],
      ['cooperatively', 'Adv', '/kəʊˈɒp.ər.ə.tɪv.li/', 'một cách hợp tác', 'in a way that involves working together', 'cooperative + -ly']
    ],
    criticize: [
      ['criticism', 'N', '/ˈkrɪt.ɪ.sɪ.zəm/', 'sự phê bình, chỉ trích', 'the expression of disapproval or analysis of merits and faults', 'critic + -ism'],
      ['critic', 'N', '/ˈkrɪt.ɪk/', 'nhà phê bình', 'a person who judges the merits of literary or artistic works', 'gốc từ'],
      ['criticize', 'V', '/ˈkrɪt.ɪ.saɪz/', 'phê bình, chỉ trích', 'to indicate the faults of someone or something in a disapproving way', 'critic + -ize'],
      ['critical', 'Adj', '/ˈkrɪt.ɪ.kəl/', 'mang tính phê phán; tối quan trọng', 'expressing adverse judgment; of decisive importance', 'critic + -al'],
      ['critically', 'Adv', '/ˈkrɪt.ɪ.kəl.i/', 'một cách nghiêm trọng; có tư duy phản biện', 'in a way that expresses disapproval or serious analysis', 'critical + -ly']
    ],
    culture: [
      ['culture', 'N', '/ˈkʌl.tʃər/', 'văn hóa', 'the arts, customs, and social institutions of a group', 'gốc từ'],
      ['cultural', 'Adj', '/ˈkʌl.tʃər.əl/', 'thuộc về văn hóa', 'relating to the ideas, customs, and social behavior of a society', 'culture + -al'],
      ['culturally', 'Adv', '/ˈkʌl.tʃər.əl.i/', 'về mặt văn hóa', 'in a way that relates to culture', 'cultural + -ly']
    ],
    curious: [
      ['curiosity', 'N', '/ˌkjʊə.riˈɒs.ə.ti/', 'sự tò mò, hiếu kỳ', 'a strong desire to know or learn something', 'curious + -ity'],
      ['curious', 'Adj', '/ˈkjʊə.ri.əs/', 'tò mò, ham tìm hiểu', 'eager to know or learn something', 'gốc từ'],
      ['curiously', 'Adv', '/ˈkjʊə.ri.əs.li/', 'một cách tò mò', 'in a way that shows eagerness to know or learn', 'curious + -ly']
    ],
    danger: [
      ['danger', 'N', '/ˈdeɪn.dʒər/', 'sự nguy hiểm, mối đe dọa', 'the possibility of suffering harm or injury', 'gốc từ'],
      ['endanger', 'V', '/ɪnˈdeɪn.dʒər/', 'gây nguy hiểm, đe dọa', 'to put someone or something at risk or in danger', 'en- + danger'],
      ['dangerous', 'Adj', '/ˈdeɪn.dʒər.əs/', 'nguy hiểm', 'able or likely to cause harm or injury', 'danger + -ous'],
      ['endangered', 'Adj', '/ɪnˈdeɪn.dʒərd/', 'có nguy cơ tuyệt chủng', 'seriously at risk of extinction', 'endanger + -ed'],
      ['dangerously', 'Adv', '/ˈdeɪn.dʒər.əs.li/', 'một cách nguy hiểm', 'in a way that is likely to cause harm or injury', 'dangerous + -ly']
    ],
    describe: [
      ['description', 'N', '/dɪˈskrɪp.ʃən/', 'sự mô tả', 'a spoken or written representation of a person, object, or event', 'describe + -tion'],
      ['describe', 'V', '/dɪˈskraɪb/', 'mô tả, miêu tả', 'to give an account in words of someone or something', 'gốc từ'],
      ['descriptive', 'Adj', '/dɪˈskrɪp.tɪv/', 'mang tính mô tả, sinh động', 'serving or seeking to describe', 'descript- + -ive']
    ],
    destroy: [
      ['destruction', 'N', '/dɪˈstrʌk.ʃən/', 'sự phá hủy, tàn phá', 'the action or process of causing so much damage that something no longer exists', 'destruct- + -ion'],
      ['destroy', 'V', '/dɪˈstrɔɪ/', 'phá hủy, tàn phá', 'to put an end to the existence of something by damaging it', 'gốc từ'],
      ['destructive', 'Adj', '/dɪˈstrʌk.tɪv/', 'có tính phá hoại, tàn phá', 'causing great and irreparable harm or damage', 'destruct- + -ive'],
      ['destructively', 'Adv', '/dɪˈstrʌk.tɪv.li/', 'một cách tàn phá', 'in a way that causes great harm or damage', 'destructive + -ly']
    ],
    determine: [
      ['determination', 'N', '/dɪˌtɜː.mɪˈneɪ.ʃən/', 'sự quyết tâm; sự xác định', 'firmness of purpose; resoluteness', 'determine + -ation'],
      ['determine', 'V', '/dɪˈtɜː.mɪn/', 'xác định, quyết định', 'to cause something to occur in a particular way; ascertain', 'gốc từ'],
      ['determined', 'Adj', '/dɪˈtɜː.mɪnd/', 'quyết tâm, kiên định', 'having made a firm decision and being resolved not to change it', 'determine + -ed']
    ],
    direct: [
      ['direction', 'N', '/daɪˈrek.ʃən/', 'phương hướng, sự chỉ đạo', 'a course along which someone or something moves', 'direct + -ion'],
      ['director', 'N', '/daɪˈrek.tər/', 'giám đốc, đạo diễn', 'a person who is in charge of an activity or organization', 'direct + -or'],
      ['direct', 'V', '/daɪˈrekt/', 'chỉ dẫn, đạo diễn, hướng tới', 'to control the operations of; aim something in a direction', 'gốc từ (V/Adj)'],
      ['direct', 'Adj', '/daɪˈrekt/', 'trực tiếp, thẳng thắn', 'extending or moving from one place to another without changing direction', 'gốc từ (V/Adj)'],
      ['directly', 'Adv', '/daɪˈrekt.li/', 'một cách trực tiếp', 'with nothing or no one in between', 'direct + -ly']
    ],
    discover: [
      ['discovery', 'N', '/dɪˈskʌv.ər.i/', 'sự khám phá, phát hiện', 'the action or process of discovering or being discovered', 'discover + -y'],
      ['discover', 'V', '/dɪˈskʌv.ər/', 'khám phá, phát hiện ra', 'to find something unexpectedly or in the course of a search', 'gốc từ']
    ],
    discuss: [
      ['discussion', 'N', '/dɪˈskʌʃ.ən/', 'cuộc thảo luận', 'the action or process of talking about something to reach a decision', 'discuss + -ion'],
      ['discuss', 'V', '/dɪˈskʌs/', 'thảo luận, bàn bạc', 'to talk about something with another person or group', 'gốc từ']
    ],
    effect: [
      ['effect', 'N', '/ɪˈfekt/', 'tác động, hiệu quả, ảnh hưởng', 'a change which is a result or consequence of an action', 'gốc từ'],
      ['effectiveness', 'N', '/ɪˈfek.tɪv.nəs/', 'tính hiệu quả', 'the degree to which something is successful in producing a desired result', 'effective + -ness'],
      ['effective', 'Adj', '/ɪˈfek.tɪv/', 'có hiệu quả', 'successful in producing a desired or intended result', 'effect + -ive'],
      ['ineffective', 'Adj', '/ˌɪn.ɪˈfek.tɪv/', 'không hiệu quả', 'not producing any significant or desired effect', 'in- + effective'],
      ['effectively', 'Adv', '/ɪˈfek.tɪv.li/', 'một cách hiệu quả', 'in such a manner as to achieve a desired result', 'effective + -ly']
    ],
    emotion: [
      ['emotion', 'N', '/ɪˈməʊ.ʃən/', 'cảm xúc', 'a strong feeling deriving from one’s circumstances or mood', 'gốc từ'],
      ['emotional', 'Adj', '/ɪˈməʊ.ʃən.əl/', 'thuộc về cảm xúc, xúc động', 'relating to a person’s emotions', 'emotion + -al'],
      ['emotionally', 'Adv', '/ɪˈməʊ.ʃən.əl.i/', 'về mặt cảm xúc', 'in a way that relates to a person’s emotions', 'emotional + -ly']
    ],
    employ: [
      ['employment', 'N', '/ɪmˈplɔɪ.mənt/', 'việc làm, sự tuyển dụng', 'the condition of having paid work', 'employ + -ment'],
      ['unemployment', 'N', '/ˌʌn.ɪmˈplɔɪ.mənt/', 'tình trạng thất nghiệp', 'the state of being unemployed', 'un- + employment'],
      ['employer', 'N', '/ɪmˈplɔɪ.ər/', 'nhà tuyển dụng, ông chủ', 'a person or organization that employs people', 'employ + -er'],
      ['employee', 'N', '/ɪmˈplɔɪ.iː/', 'nhân viên, người lao động', 'a person employed for wages or salary', 'employ + -ee'],
      ['employ', 'V', '/ɪmˈplɔɪ/', 'thuê, tuyển dụng; sử dụng', 'to give work to someone and pay them for it', 'gốc từ'],
      ['employed', 'Adj', '/ɪmˈplɔɪd/', 'có việc làm', 'having a paid job', 'employ + -ed'],
      ['unemployed', 'Adj', '/ˌʌn.ɪmˈplɔɪd/', 'thất nghiệp', 'without a paid job but available to work', 'un- + employed']
    ],
    encourage: [
      ['encouragement', 'N', '/ɪnˈkʌr.ɪdʒ.mənt/', 'sự khuyến khích, động viên', 'the action of giving someone support, confidence, or hope', 'encourage + -ment'],
      ['encourage', 'V', '/ɪnˈkʌr.ɪdʒ/', 'khuyến khích, động viên', 'to give support, confidence, or hope to someone', 'en- + courage'],
      ['encouraging', 'Adj', '/ɪnˈkʌr.ɪ.dʒɪŋ/', 'đáng khích lệ, lạc quan', 'giving someone support or confidence; promising', 'encourage + -ing'],
      ['encouragingly', 'Adv', '/ɪnˈkʌr.ɪ.dʒɪŋ.li/', 'một cách khích lệ', 'in a way that gives support or confidence', 'encouraging + -ly']
    ],
    energy: [
      ['energy', 'N', '/ˈen.ə.dʒi/', 'năng lượng, nghị lực', 'the strength and vitality required for sustained activity', 'gốc từ'],
      ['energize', 'V', '/ˈen.ə.dʒaɪz/', 'tiếp thêm năng lượng', 'to give vitality and enthusiasm to', 'energy + -ize'],
      ['energetic', 'Adj', '/ˌen.əˈdʒet.ɪk/', 'tràn đầy năng lượng, năng nổ', 'showing or involving great activity or vitality', 'energ- + -etic'],
      ['energetically', 'Adv', '/ˌen.əˈdʒet.ɪ.kəl.i/', 'một cách đầy năng lượng', 'with great energy and enthusiasm', 'energetic + -ally']
    ],
    enjoy: [
      ['enjoyment', 'N', '/ɪnˈdʒɔɪ.mənt/', 'niềm vui, sự thích thú', 'the state or process of taking pleasure in something', 'enjoy + -ment'],
      ['enjoy', 'V', '/ɪnˈdʒɔɪ/', 'tận hưởng, thích thú', 'to take delight or pleasure in an activity or occasion', 'en- + joy'],
      ['enjoyable', 'Adj', '/ɪnˈdʒɔɪ.ə.bəl/', 'thú vị, đáng tận hưởng', 'giving delight or pleasure', 'enjoy + -able'],
      ['enjoyably', 'Adv', '/ɪnˈdʒɔɪ.ə.bli/', 'một cách thú vị', 'in a pleasurable manner', 'enjoyable + -ly']
    ],
    equal: [
      ['equality', 'N', '/iˈkwɒl.ə.ti/', 'sự bình đẳng', 'the state of being equal in status, rights, and opportunities', 'equal + -ity'],
      ['inequality', 'N', '/ˌɪn.ɪˈkwɒl.ə.ti/', 'sự bất bình đẳng', 'difference in size, degree, or circumstances; lack of equality', 'in- + equality'],
      ['equalize', 'V', '/ˈiː.kwə.laɪz/', 'cân bằng, làm ngang bằng', 'to make the same in quantity, size, or degree', 'equal + -ize'],
      ['equal', 'Adj', '/ˈiː.kwəl/', 'bình đẳng, ngang bằng', 'being the same in quantity, size, degree, or value', 'gốc từ'],
      ['equally', 'Adv', '/ˈiː.kwə.li/', 'một cách bình đẳng, ngang nhau', 'in the same manner or to the same extent', 'equal + -ly']
    ],
    expect: [
      ['expectation', 'N', '/ˌek.spekˈteɪ.ʃən/', 'sự kỳ vọng, mong đợi', 'a strong belief that something will happen', 'expect + -ation'],
      ['expect', 'V', '/ɪkˈspekt/', 'kỳ vọng, mong đợi', 'to regard something as likely to happen', 'gốc từ'],
      ['expected', 'Adj', '/ɪkˈspek.tɪd/', 'được mong đợi, dự kiến', 'regarded as likely; anticipated', 'expect + -ed'],
      ['unexpected', 'Adj', '/ˌʌn.ɪkˈspek.tɪd/', 'bất ngờ, ngoài dự kiến', 'not expected or regarded as likely to happen', 'un- + expected'],
      ['unexpectedly', 'Adv', '/ˌʌn.ɪkˈspek.tɪd.li/', 'một cách bất ngờ', 'in a way that was not expected or regarded as likely', 'unexpected + -ly']
    ],
    experience: [
      ['experience', 'N', '/ɪkˈspɪə.ri.əns/', 'kinh nghiệm, trải nghiệm', 'practical contact with and observation of facts or events', 'gốc từ (N/V)'],
      ['experience', 'V', '/ɪkˈspɪə.ri.əns/', 'trải nghiệm, nếm trải', 'to encounter or undergo an event or occurrence', 'gốc từ (N/V)'],
      ['experienced', 'Adj', '/ɪkˈspɪə.ri.ənst/', 'giàu kinh nghiệm', 'having knowledge or skill in a particular field', 'experience + -ed'],
      ['inexperienced', 'Adj', '/ˌɪn.ɪkˈspɪə.ri.ənst/', 'thiếu kinh nghiệm', 'having little knowledge or experience of a particular thing', 'in- + experienced']
    ],
    explore: [
      ['exploration', 'N', '/ˌek.spləˈreɪ.ʃən/', 'sự khám phá, thám hiểm', 'the action of traveling in or through an unfamiliar area', 'explore + -ation'],
      ['explorer', 'N', '/ɪkˈsplɔː.rər/', 'nhà thám hiểm', 'a person who explores an unfamiliar area', 'explore + -er'],
      ['explore', 'V', '/ɪkˈsplɔːr/', 'khám phá, thám hiểm', 'to travel through an unfamiliar area to learn about it', 'gốc từ'],
      ['exploratory', 'Adj', '/ɪkˈsplɒr.ə.tər.i/', 'mang tính thăm dò, khám phá', 'relating to or involving exploration or investigation', 'explor- + -atory']
    ],
    express: [
      ['expression', 'N', '/ɪkˈspreʃ.ən/', 'sự diễn đạt, biểu cảm', 'the process of making known one’s thoughts or feelings', 'express + -ion'],
      ['express', 'V', '/ɪkˈspres/', 'bày tỏ, diễn đạt', 'to convey a thought or feeling in words or by gestures', 'gốc từ'],
      ['expressive', 'Adj', '/ɪkˈspres.ɪv/', 'giàu biểu cảm, diễn cảm', 'effectively conveying thought or feeling', 'express + -ive'],
      ['expressively', 'Adv', '/ɪkˈspres.ɪv.li/', 'một cách đầy biểu cảm', 'in a way that effectively conveys emotion or thought', 'expressive + -ly']
    ],
    fail: [
      ['failure', 'N', '/ˈfeɪ.ljər/', 'sự thất bại', 'lack of success', 'fail + -ure'],
      ['fail', 'V', '/feɪl/', 'thất bại, trượt kỳ thi', 'to be unsuccessful in achieving one’s goal', 'gốc từ']
    ],
    fame: [
      ['fame', 'N', '/feɪm/', 'danh tiếng, sự nổi tiếng', 'the state of being known or talked about by many people', 'gốc từ'],
      ['famous', 'Adj', '/ˈfeɪ.məs/', 'nổi tiếng', 'known about by many people', 'fame + -ous'],
      ['infamous', 'Adj', '/ˈɪn.fə.məs/', 'khét tiếng (theo nghĩa xấu)', 'well known for some bad quality or deed', 'in- + famous'],
      ['famously', 'Adv', '/ˈfeɪ.məs.li/', 'một cách nổi tiếng', 'in a way that is well known', 'famous + -ly']
    ],
    fortune: [
      ['fortune', 'N', '/ˈfɔː.tʃən/', 'vận may; gia tài lớn', 'chance or luck as an external force affecting human affairs', 'gốc từ'],
      ['fortunate', 'Adj', '/ˈfɔː.tʃən.ət/', 'may mắn', 'favored by or involving good luck; lucky', 'fortune + -ate'],
      ['unfortunate', 'Adj', '/ʌnˈfɔː.tʃən.ət/', 'không may, đáng tiếc', 'having or marked by bad fortune; unlucky', 'un- + fortunate'],
      ['fortunately', 'Adv', '/ˈfɔː.tʃən.ət.li/', 'may mắn thay', 'by good luck', 'fortunate + -ly'],
      ['unfortunately', 'Adv', '/ʌnˈfɔː.tʃən.ət.li/', 'thật không may', 'by bad luck; regrettably', 'unfortunate + -ly']
    ],
    free: [
      ['freedom', 'N', '/ˈfriː.dəm/', 'sự tự do', 'the power or right to act, speak, or think as one wants', 'free + -dom'],
      ['free', 'V', '/friː/', 'giải phóng, trả tự do', 'to release from captivity or confinement', 'gốc từ (V/Adj)'],
      ['free', 'Adj', '/friː/', 'tự do, miễn phí', 'not under the control of another; without cost', 'gốc từ (V/Adj)'],
      ['freely', 'Adv', '/ˈfriː.li/', 'một cách tự do, thoải mái', 'not under the control of another; openly', 'free + -ly']
    ],
    friend: [
      ['friend', 'N', '/frend/', 'người bạn', 'a person with whom one has a bond of mutual affection', 'gốc từ'],
      ['friendship', 'N', '/ˈfrend.ʃɪp/', 'tình bạn', 'the emotions or conduct of friends', 'friend + -ship'],
      ['befriend', 'V', '/bɪˈfrend/', 'kết bạn với', 'to act as a friend to someone', 'be- + friend'],
      ['friendly', 'Adj', '/ˈfrend.li/', 'thân thiện', 'kind and pleasant', 'friend + -ly'],
      ['unfriendly', 'Adj', '/ʌnˈfrend.li/', 'không thân thiện', 'not friendly', 'un- + friendly']
    ],
    govern: [
      ['government', 'N', '/ˈɡʌv.ən.mənt/', 'chính phủ, sự quản trị', 'the governing body of a nation, state, or community', 'govern + -ment'],
      ['governance', 'N', '/ˈɡʌv.ə.nəns/', 'sự quản trị, điều hành', 'the action or manner of governing', 'govern + -ance'],
      ['govern', 'V', '/ˈɡʌv.ən/', 'cai trị, quản lý, chi phối', 'to conduct the policy, actions, and affairs of a state', 'gốc từ'],
      ['governmental', 'Adj', '/ˌɡʌv.ənˈmen.təl/', 'thuộc về chính phủ', 'relating to or denoting the government of a country', 'government + -al']
    ],
    grow: [
      ['growth', 'N', '/ɡrəʊθ/', 'sự tăng trưởng, phát triển', 'the process of increasing in physical size or amount', 'grow + -th'],
      ['grow', 'V', '/ɡrəʊ/', 'phát triển, lớn lên, trồng trọt', 'to undergo natural development by increasing in size', 'gốc từ'],
      ['growing', 'Adj', '/ˈɡrəʊ.ɪŋ/', 'ngày càng tăng, đang phát triển', 'increasing in size, amount, or degree', 'grow + -ing']
    ],
    happy: [
      ['happiness', 'N', '/ˈhæp.i.nəs/', 'niềm hạnh phúc', 'the state of being happy', 'happy + -ness'],
      ['unhappiness', 'N', '/ʌnˈhæp.i.nəs/', 'sự không vui, bất hạnh', 'the state of not being happy', 'un- + happiness'],
      ['happy', 'Adj', '/ˈhæp.i/', 'vui vẻ, hạnh phúc', 'feeling or showing pleasure or contentment', 'gốc từ'],
      ['unhappy', 'Adj', '/ʌnˈhæp.i/', 'buồn bã, không hài lòng', 'not happy', 'un- + happy'],
      ['happily', 'Adv', '/ˈhæp.ɪ.li/', 'một cách hạnh phúc', 'in a happy way', 'happy + -ly']
    ],
    harm: [
      ['harm', 'N', '/hɑːrm/', 'sự tổn hại, tác hại', 'physical injury or material damage', 'gốc từ (N/V)'],
      ['harm', 'V', '/hɑːrm/', 'gây hại, làm tổn thương', 'to physically injure or have an adverse effect on', 'gốc từ (N/V)'],
      ['harmful', 'Adj', '/ˈhɑːrm.fəl/', 'có hại, gây hại', 'causing or likely to cause harm', 'harm + -ful'],
      ['harmless', 'Adj', '/ˈhɑːrm.ləs/', 'vô hại', 'not able or likely to cause harm', 'harm + -less'],
      ['harmfully', 'Adv', '/ˈhɑːrm.fəl.i/', 'một cách có hại', 'in a way that causes harm', 'harmful + -ly']
    ],
    health: [
      ['health', 'N', '/helθ/', 'sức khỏe', 'the state of being free from illness or injury', 'gốc từ'],
      ['healthy', 'Adj', '/ˈhel.θi/', 'khỏe mạnh, lành mạnh', 'in good health; conducive to good health', 'health + -y'],
      ['unhealthy', 'Adj', '/ʌnˈhel.θi/', 'không lành mạnh, ốm yếu', 'harmful to health; not having good health', 'un- + healthy'],
      ['healthily', 'Adv', '/ˈhel.θɪ.li/', 'một cách lành mạnh', 'in a healthy way', 'healthy + -ly']
    ],
    help: [
      ['help', 'N', '/help/', 'sự giúp đỡ', 'the action of helping someone to do something', 'gốc từ (N/V)'],
      ['help', 'V', '/help/', 'giúp đỡ', 'to make it easier for someone to do something', 'gốc từ (N/V)'],
      ['helpful', 'Adj', '/ˈhelp.fəl/', 'hữu ích, hay giúp đỡ', 'giving or ready to give help', 'help + -ful'],
      ['helpless', 'Adj', '/ˈhelp.ləs/', 'bất lực, không tự lo được', 'unable to defend oneself or to act without help', 'help + -less'],
      ['helpfully', 'Adv', '/ˈhelp.fəl.i/', 'một cách hữu ích', 'in a helpful manner', 'helpful + -ly']
    ],
    history: [
      ['history', 'N', '/ˈhɪs.tər.i/', 'lịch sử', 'the study of past events', 'gốc từ'],
      ['historian', 'N', '/hɪˈstɔː.ri.ən/', 'nhà sử học', 'an expert in or student of history', 'history + -ian'],
      ['historical', 'Adj', '/hɪˈstɒr.ɪ.kəl/', 'thuộc về lịch sử', 'of or concerning history or past events', 'history + -ical'],
      ['historic', 'Adj', '/hɪˈstɒr.ɪk/', 'mang tính lịch sử (bước ngoặt)', 'famous or important in history', 'history + -ic'],
      ['historically', 'Adv', '/hɪˈstɒr.ɪ.kəl.i/', 'về mặt lịch sử', 'with reference to past events', 'historical + -ly']
    ],
    hope: [
      ['hope', 'N', '/həʊp/', 'niềm hy vọng', 'a feeling of expectation and desire for a certain thing to happen', 'gốc từ (N/V)'],
      ['hope', 'V', '/həʊp/', 'hy vọng', 'to want something to happen or be the case', 'gốc từ (N/V)'],
      ['hopeful', 'Adj', '/ˈhəʊp.fəl/', 'đầy hy vọng, lạc quan', 'feeling or inspiring optimism about a future event', 'hope + -ful'],
      ['hopeless', 'Adj', '/ˈhəʊp.ləs/', 'vô vọng, tuyệt vọng', 'feeling or causing despair', 'hope + -less'],
      ['hopefully', 'Adv', '/ˈhəʊp.fəl.i/', 'hy vọng là; một cách đầy hy vọng', 'in a hopeful manner; it is to be hoped that', 'hopeful + -ly']
    ],
    imagine: [
      ['imagination', 'N', '/ɪˌmædʒ.ɪˈneɪ.ʃən/', 'trí tưởng tượng', 'the faculty or action of forming new ideas or images', 'imagine + -ation'],
      ['imagine', 'V', '/ɪˈmædʒ.ɪn/', 'tưởng tượng, hình dung', 'to form a mental image or concept of', 'gốc từ'],
      ['imaginative', 'Adj', '/ɪˈmædʒ.ɪ.nə.tɪv/', 'giàu trí tưởng tượng', 'having or showing creativity or inventiveness', 'imagine + -ative'],
      ['imaginary', 'Adj', '/ɪˈmædʒ.ɪ.nər.i/', 'ảo, không có thật (trong tưởng tượng)', 'existing only in the imagination', 'imagine + -ary'],
      ['imaginatively', 'Adv', '/ɪˈmædʒ.ɪ.nə.tɪv.li/', 'một cách giàu trí tưởng tượng', 'in a creative and original manner', 'imaginative + -ly']
    ],
    important: [
      ['importance', 'N', '/ɪmˈpɔː.təns/', 'tầm quan trọng', 'the state or fact of being of great significance or value', 'important + -ce'],
      ['important', 'Adj', '/ɪmˈpɔː.tənt/', 'quan trọng', 'of great significance or value', 'gốc từ'],
      ['importantly', 'Adv', '/ɪmˈpɔː.tənt.li/', 'quan trọng là', 'used to emphasize a significant point', 'important + -ly']
    ],
    impress: [
      ['impression', 'N', '/ɪmˈpreʃ.ən/', 'ấn tượng', 'an idea, feeling, or opinion about something or someone', 'impress + -ion'],
      ['impress', 'V', '/ɪmˈpres/', 'gây ấn tượng', 'to make someone feel admiration and respect', 'gốc từ'],
      ['impressive', 'Adj', '/ɪmˈpres.ɪv/', 'ấn tượng, đáng ngưỡng mộ', 'evoking admiration through size, quality, or skill', 'impress + -ive'],
      ['impressively', 'Adv', '/ɪmˈpres.ɪv.li/', 'một cách đầy ấn tượng', 'in a way that evokes admiration', 'impressive + -ly']
    ],
    improve: [
      ['improvement', 'N', '/ɪmˈpruːv.mənt/', 'sự cải thiện, tiến bộ', 'the action of improving or being improved', 'improve + -ment'],
      ['improve', 'V', '/ɪmˈpruːv/', 'cải thiện, nâng cao', 'to make or become better', 'gốc từ'],
      ['improved', 'Adj', '/ɪmˈpruːvd/', 'đã được cải thiện', 'made better than before', 'improve + -ed']
    ],
    include: [
      ['inclusion', 'N', '/ɪnˈkluː.ʒən/', 'sự bao gồm, hòa nhập', 'the action or state of including or of being included', 'include + -sion'],
      ['include', 'V', '/ɪnˈkluːd/', 'bao gồm, gồm có', 'to comprise or contain as part of a whole', 'gốc từ'],
      ['inclusive', 'Adj', '/ɪnˈkluː.sɪv/', 'bao gồm tất cả, toàn diện', 'including all the services or items normally expected', 'inclus- + -ive']
    ],
    increase: [
      ['increase', 'N', '/ˈɪŋ.kriːs/', 'sự gia tăng', 'a rise in the size, amount, or degree of something', 'gốc từ (N/V)'],
      ['increase', 'V', '/ɪnˈkriːs/', 'tăng lên, gia tăng', 'to become or make greater in size, amount, or intensity', 'gốc từ (N/V)'],
      ['increasing', 'Adj', '/ɪnˈkriː.sɪŋ/', 'ngày càng tăng', 'becoming greater or more numerous', 'increase + -ing'],
      ['increasingly', 'Adv', '/ɪnˈkriː.sɪŋ.li/', 'ngày càng nhiều hơn', 'to an increasing extent; more and more', 'increasing + -ly']
    ],
    industry: [
      ['industry', 'N', '/ˈɪn.də.stri/', 'ngành công nghiệp', 'economic activity concerned with the processing of raw materials', 'gốc từ'],
      ['industrialization', 'N', '/ɪnˌdʌs.tri.ə.laɪˈzeɪ.ʃən/', 'sự công nghiệp hóa', 'the development of industries in a country on a wide scale', 'industrialize + -ation'],
      ['industrialize', 'V', '/ɪnˈdʌs.tri.ə.laɪz/', 'công nghiệp hóa', 'to develop industries in a country or region', 'industrial + -ize'],
      ['industrial', 'Adj', '/ɪnˈdʌs.tri.əl/', 'thuộc về công nghiệp', 'relating to or characterized by industry', 'industry + -al'],
      ['industrious', 'Adj', '/ɪnˈdʌs.tri.əs/', 'siêng năng, cần cù', 'diligent and hard-working', 'industry + -ous']
    ],
    influence: [
      ['influence', 'N', '/ˈɪn.flu.əns/', 'sự ảnh hưởng, tầm ảnh hưởng', 'the capacity to have an effect on character or behavior', 'gốc từ (N/V)'],
      ['influence', 'V', '/ˈɪn.flu.əns/', 'ảnh hưởng, tác động đến', 'to have an influence on', 'gốc từ (N/V)'],
      ['influential', 'Adj', '/ˌɪn.fluˈen.ʃəl/', 'có tầm ảnh hưởng lớn', 'having great influence on someone or something', 'influence + -tial']
    ],
    intelligent: [
      ['intelligence', 'N', '/ɪnˈtel.ɪ.dʒəns/', 'trí thông minh, trí tuệ', 'the ability to acquire and apply knowledge and skills', 'intelligent + -ce'],
      ['intelligent', 'Adj', '/ɪnˈtel.ɪ.dʒənt/', 'thông minh', 'having or showing intelligence, especially of a high level', 'gốc từ'],
      ['intelligently', 'Adv', '/ɪnˈtel.ɪ.dʒənt.li/', 'một cách thông minh', 'in a clever or well-reasoned way', 'intelligent + -ly']
    ],
    interest: [
      ['interest', 'N', '/ˈɪn.trəst/', 'sở thích, sự quan tâm; lãi suất', 'the feeling of wanting to know or learn about something', 'gốc từ (N/V)'],
      ['interest', 'V', '/ˈɪn.trəst/', 'làm ai hứng thú, quan tâm', 'to excite the curiosity or attention of', 'gốc từ (N/V)'],
      ['interesting', 'Adj', '/ˈɪn.trə.stɪŋ/', 'thú vị, hấp dẫn', 'arousing curiosity or interest', 'interest + -ing'],
      ['interested', 'Adj', '/ˈɪn.trə.stɪd/', 'cảm thấy hứng thú, quan tâm', 'showing curiosity or concern about something', 'interest + -ed'],
      ['interestingly', 'Adv', '/ˈɪn.trə.stɪŋ.li/', 'điều thú vị là', 'in a way that arouses curiosity or interest', 'interesting + -ly']
    ],
    introduce: [
      ['introduction', 'N', '/ˌɪn.trəˈdʌk.ʃən/', 'phần mở đầu, sự giới thiệu', 'the action of introducing something', 'introduce + -tion'],
      ['introduce', 'V', '/ˌɪn.trəˈdjuːs/', 'giới thiệu, đưa vào áp dụng', 'to bring into use or operation for the first time', 'gốc từ'],
      ['introductory', 'Adj', '/ˌɪn.trəˈdʌk.tər.i/', 'mang tính mở đầu, nhập môn', 'serving as an introduction to a subject or topic', 'introduct- + -ory']
    ],
    invent: [
      ['invention', 'N', '/ɪnˈven.ʃən/', 'phát minh, sáng chế', 'the action of inventing something; a new device or process', 'invent + -ion'],
      ['inventor', 'N', '/ɪnˈven.tər/', 'nhà phát minh', 'a person who invented a particular process or device', 'invent + -or'],
      ['invent', 'V', '/ɪnˈvent/', 'phát minh, sáng chế', 'to create or design something that has not existed before', 'gốc từ'],
      ['inventive', 'Adj', '/ɪnˈven.tɪv/', 'giàu óc sáng tạo', 'having the ability to create or design new things', 'invent + -ive']
    ],
    invest: [
      ['investment', 'N', '/ɪnˈvest.mənt/', 'sự đầu tư, khoản đầu tư', 'the action or process of investing money for profit', 'invest + -ment'],
      ['investor', 'N', '/ɪnˈves.tər/', 'nhà đầu tư', 'a person or organization that puts money into financial schemes', 'invest + -or'],
      ['invest', 'V', '/ɪnˈvest/', 'đầu tư', 'to expend money with the expectation of achieving a profit', 'gốc từ']
    ],
    know: [
      ['knowledge', 'N', '/ˈnɒl.ɪdʒ/', 'kiến thức, sự hiểu biết', 'facts, information, and skills acquired through experience or education', 'know + -ledge'],
      ['know', 'V', '/nəʊ/', 'biết, hiểu biết', 'to be aware of through observation, inquiry, or information', 'gốc từ'],
      ['knowledgeable', 'Adj', '/ˈnɒl.ɪ.dʒə.bəl/', 'am hiểu, thông thạo', 'intelligent and well informed', 'knowledge + -able'],
      ['known', 'Adj', '/nəʊn/', 'được biết đến', 'recognized, familiar, or within the scope of knowledge', 'know + -n'],
      ['unknown', 'Adj', '/ʌnˈnəʊn/', 'chưa được biết đến, ẩn số', 'not known or familiar', 'un- + known']
    ],
    lead: [
      ['leader', 'N', '/ˈliː.dər/', 'nhà lãnh đạo, người dẫn đầu', 'the person who leads or commands a group or organization', 'lead + -er'],
      ['leadership', 'N', '/ˈliː.də.ʃɪp/', 'khả năng lãnh đạo', 'the action of leading a group of people or an organization', 'leader + -ship'],
      ['lead', 'V', '/liːd/', 'dẫn dắt, lãnh đạo, dẫn đến', 'to cause a person or group to go with one; be in charge', 'gốc từ'],
      ['leading', 'Adj', '/ˈliː.dɪŋ/', 'hàng đầu, dẫn đầu', 'most important; chief', 'lead + -ing']
    ],
    limit: [
      ['limit', 'N', '/ˈlɪm.ɪt/', 'giới hạn, ranh giới', 'a point or level beyond which something does not extend', 'gốc từ (N/V)'],
      ['limitation', 'N', '/ˌlɪm.ɪˈteɪ.ʃən/', 'sự hạn chế, điểm yếu', 'a limiting rule or circumstance; a restriction', 'limit + -ation'],
      ['limit', 'V', '/ˈlɪm.ɪt/', 'giới hạn, hạn chế', 'to set or serve as a limit to', 'gốc từ (N/V)'],
      ['limited', 'Adj', '/ˈlɪm.ɪ.tɪd/', 'có hạn, hạn chế', 'restricted in size, amount, or extent', 'limit + -ed'],
      ['unlimited', 'Adj', '/ʌnˈlɪm.ɪ.tɪd/', 'không giới hạn', 'not limited or restricted in terms of number, quantity, or extent', 'un- + limited']
    ],
    manage: [
      ['management', 'N', '/ˈmæn.ɪdʒ.mənt/', 'sự quản lý, ban quản trị', 'the process of dealing with or controlling things or people', 'manage + -ment'],
      ['manager', 'N', '/ˈmæn.ɪ.dʒər/', 'người quản lý', 'a person responsible for controlling an organization or staff', 'manage + -er'],
      ['manage', 'V', '/ˈmæn.ɪdʒ/', 'quản lý; xoay xở thành công', 'to be in charge of; succeed in doing something difficult', 'gốc từ'],
      ['manageable', 'Adj', '/ˈmæn.ɪ.dʒə.bəl/', 'có thể quản lý, xử lý được', 'able to be controlled or dealt with without difficulty', 'manage + -able']
    ],
    meaning: [
      ['meaning', 'N', '/ˈmiː.nɪŋ/', 'ý nghĩa', 'what is meant by a word, text, concept, or action', 'mean + -ing'],
      ['mean', 'V', '/miːn/', 'có nghĩa là, có ý định', 'to intend to convey or refer to', 'gốc từ'],
      ['meaningful', 'Adj', '/ˈmiː.nɪŋ.fəl/', 'có ý nghĩa, sâu sắc', 'having a serious, important, or useful quality or purpose', 'meaning + -ful'],
      ['meaningless', 'Adj', '/ˈmiː.nɪŋ.ləs/', 'vô nghĩa', 'having no meaning or significance', 'meaning + -less'],
      ['meaningfully', 'Adv', '/ˈmiː.nɪŋ.fəl.i/', 'một cách có ý nghĩa', 'in a serious, important, or useful way', 'meaningful + -ly']
    ],
    medicine: [
      ['medicine', 'N', '/ˈmed.ɪ.sən/', 'thuốc; ngành y học', 'the science or practice of diagnosing and treating disease', 'gốc từ'],
      ['medical', 'Adj', '/ˈmed.ɪ.kəl/', 'thuộc về y tế, y khoa', 'relating to the science of medicine or treatment of illness', 'medic- + -al'],
      ['medically', 'Adv', '/ˈmed.ɪ.kəl.i/', 'về mặt y học', 'in a way that relates to medicine', 'medical + -ly']
    ],
    modern: [
      ['modernization', 'N', '/ˌmɒd.ə.naɪˈzeɪ.ʃən/', 'sự hiện đại hóa', 'the process of adapting something to modern needs or habits', 'modernize + -ation'],
      ['modernize', 'V', '/ˈmɒd.ə.naɪz/', 'hiện đại hóa', 'to adapt something to modern needs or habits', 'modern + -ize'],
      ['modern', 'Adj', '/ˈmɒd.ən/', 'hiện đại', 'relating to the present or recent times', 'gốc từ']
    ],
    nation: [
      ['nation', 'N', '/ˈneɪ.ʃən/', 'quốc gia, dân tộc', 'a large body of people united by common descent or government', 'gốc từ'],
      ['nationality', 'N', '/ˌnæʃ.ənˈæl.ə.ti/', 'quốc tịch', 'the status of belonging to a particular nation', 'national + -ity'],
      ['national', 'Adj', '/ˈnæʃ.ən.əl/', 'thuộc về quốc gia', 'relating to a nation; common to a whole nation', 'nation + -al'],
      ['international', 'Adj', '/ˌɪn.təˈnæʃ.ən.əl/', 'quốc tế', 'existing, occurring, or carried on between nations', 'inter- + national'],
      ['nationally', 'Adv', '/ˈnæʃ.ən.əl.i/', 'trên phạm vi toàn quốc', 'throughout a whole nation', 'national + -ly'],
      ['internationally', 'Adv', '/ˌɪn.təˈnæʃ.ən.əl.i/', 'trên phạm vi quốc tế', 'across or involving multiple nations', 'international + -ly']
    ],
    nature: [
      ['nature', 'N', '/ˈneɪ.tʃər/', 'thiên nhiên; bản chất', 'the physical world collectively, including plants and animals', 'gốc từ'],
      ['natural', 'Adj', '/ˈnætʃ.ər.əl/', 'tự nhiên, bẩm sinh', 'existing in or caused by nature; not made by humankind', 'nature + -al'],
      ['unnatural', 'Adj', '/ʌnˈnætʃ.ər.əl/', 'không tự nhiên, gượng gạo', 'contrary to the ordinary course of nature', 'un- + natural'],
      ['naturally', 'Adv', '/ˈnætʃ.ər.əl.i/', 'một cách tự nhiên; dĩ nhiên', 'without special help or intervention; as might be expected', 'natural + -ly']
    ],
    necessary: [
      ['necessity', 'N', '/nəˈses.ə.ti/', 'sự cần thiết, nhu yếu phẩm', 'the fact of being required or indispensable', 'necess- + -ity'],
      ['necessitate', 'V', '/nəˈses.ɪ.teɪt/', 'đòi hỏi, làm cho cần thiết', 'to make something necessary as a result or consequence', 'necess- + -itate'],
      ['necessary', 'Adj', '/ˈnes.ə.sər.i/', 'cần thiết, thiết yếu', 'required to be done, achieved, or present; essential', 'gốc từ'],
      ['unnecessary', 'Adj', '/ʌnˈnes.ə.sər.i/', 'không cần thiết', 'not needed', 'un- + necessary'],
      ['necessarily', 'Adv', '/ˌnes.əˈser.əl.i/', 'nhất thiết, tất yếu', 'as a necessary result; inevitably', 'necessary + -ly']
    ],
    normal: [
      ['normality', 'N', '/nɔːˈmæl.ə.ti/', 'trạng thái bình thường', 'the condition of being normal', 'normal + -ity'],
      ['normalize', 'V', '/ˈnɔː.mə.laɪz/', 'bình thường hóa', 'to bring or return to a normal or standard condition', 'normal + -ize'],
      ['normal', 'Adj', '/ˈnɔː.məl/', 'bình thường, thông thường', 'conforming to a standard; usual, typical, or expected', 'gốc từ'],
      ['abnormal', 'Adj', '/æbˈnɔː.məl/', 'bất thường', 'deviating from what is normal or usual', 'ab- + normal'],
      ['normally', 'Adv', '/ˈnɔː.mə.li/', 'thông thường, như thường lệ', 'under normal or usual conditions; as a rule', 'normal + -ly']
    ],
    observe: [
      ['observation', 'N', '/ˌɒb.zəˈveɪ.ʃən/', 'sự quan sát, nhận xét', 'the action or process of closely observing or monitoring', 'observe + -ation'],
      ['observer', 'N', '/əbˈzɜː.vər/', 'người quan sát', 'a person who watches or notices something', 'observe + -er'],
      ['observe', 'V', '/əbˈzɜːv/', 'quan sát; tuân thủ (luật)', 'to notice or perceive something and register it as significant', 'gốc từ'],
      ['observant', 'Adj', '/əbˈzɜː.vənt/', 'tinh ý, hay quan sát', 'quick to notice things', 'observe + -ant']
    ],
    operate: [
      ['operation', 'N', '/ˌɒp.əˈreɪ.ʃən/', 'sự vận hành; ca phẫu thuật', 'the fact or condition of functioning or being active', 'operate + -ion'],
      ['operator', 'N', '/ˈɒp.ə.reɪ.tər/', 'người vận hành', 'a person who operates equipment or a machine', 'operate + -or'],
      ['operate', 'V', '/ˈɒp.ə.reɪt/', 'vận hành, hoạt động; phẫu thuật', 'to control the functioning of a machine or process', 'gốc từ'],
      ['operational', 'Adj', '/ˌɒp.əˈreɪ.ʃən.əl/', 'đang hoạt động, thuộc vận hành', 'in or ready for use', 'operation + -al']
    ],
    origin: [
      ['origin', 'N', '/ˈɒr.ɪ.dʒɪn/', 'nguồn gốc, xuất xứ', 'the point or place where something begins or arises', 'gốc từ'],
      ['originality', 'N', '/əˌrɪdʒ.əˈnæl.ə.ti/', 'tính độc đáo, nguyên bản', 'the ability to think independently and creatively', 'original + -ity'],
      ['originate', 'V', '/əˈrɪdʒ.ɪ.neɪt/', 'bắt nguồn từ, khởi xướng', 'to have a specified beginning', 'origin + -ate'],
      ['original', 'Adj', '/əˈrɪdʒ.ə.nəl/', 'nguyên bản, gốc; độc đáo', 'present or existing from the beginning; first or earliest', 'origin + -al'],
      ['originally', 'Adv', '/əˈrɪdʒ.ə.nəl.i/', 'ban đầu, vốn dĩ', 'from or in the beginning; at first', 'original + -ly']
    ],
    participate: [
      ['participation', 'N', '/pɑːˌtɪs.ɪˈpeɪ.ʃən/', 'sự tham gia', 'the action of taking part in something', 'participate + -ion'],
      ['participant', 'N', '/pɑːˈtɪs.ɪ.pənt/', 'người tham gia', 'a person who takes part in something', 'participate + -ant'],
      ['participate', 'V', '/pɑːˈtɪs.ɪ.peɪt/', 'tham gia vào', 'to take part in an action or endeavor', 'gốc từ']
    ],
    patient: [
      ['patience', 'N', '/ˈpeɪ.ʃəns/', 'sự kiên nhẫn', 'the capacity to accept or tolerate delay without getting angry', 'patient + -ce'],
      ['patient', 'N', '/ˈpeɪ.ʃənt/', 'bệnh nhân', 'a person receiving medical treatment', 'gốc từ (N/Adj)'],
      ['patient', 'Adj', '/ˈpeɪ.ʃənt/', 'kiên nhẫn', 'able to accept or tolerate delays or problems calmly', 'gốc từ (N/Adj)'],
      ['impatient', 'Adj', '/ɪmˈpeɪ.ʃənt/', 'thiếu kiên nhẫn, nóng vội', 'having or showing a tendency to be quickly irritated or provoked', 'im- + patient'],
      ['patiently', 'Adv', '/ˈpeɪ.ʃənt.li/', 'một cách kiên nhẫn', 'in a way that shows tolerance of delays or problems', 'patient + -ly']
    ],
    peace: [
      ['peace', 'N', '/piːs/', 'hòa bình, sự yên bình', 'freedom from disturbance; tranquility', 'gốc từ'],
      ['peaceful', 'Adj', '/ˈpiːs.fəl/', 'yên bình, hòa bình', 'free from disturbance; tranquil', 'peace + -ful'],
      ['peacefully', 'Adv', '/ˈpiːs.fəl.i/', 'một cách yên bình, ôn hòa', 'in a peaceful manner', 'peaceful + -ly']
    ],
    person: [
      ['person', 'N', '/ˈpɜː.sən/', 'con người, cá nhân', 'a human being regarded as an individual', 'gốc từ'],
      ['personality', 'N', '/ˌpɜː.sənˈæl.ə.ti/', 'tính cách, nhân cách', 'the combination of characteristics that form an individual’s character', 'personal + -ity'],
      ['personalize', 'V', '/ˈpɜː.sən.ə.laɪz/', 'cá nhân hóa', 'to design or produce to meet someone’s individual requirements', 'personal + -ize'],
      ['personal', 'Adj', '/ˈpɜː.sən.əl/', 'cá nhân, riêng tư', 'belonging to or affecting a particular person rather than anyone else', 'person + -al'],
      ['personally', 'Adv', '/ˈpɜː.sən.əl.i/', 'cá nhân tôi; đích thân', 'from one’s own viewpoint; in person', 'personal + -ly']
    ],
    popular: [
      ['popularity', 'N', '/ˌpɒp.jəˈlær.ə.ti/', 'sự phổ biến, được yêu thích', 'the state or condition of being liked or admired by many people', 'popular + -ity'],
      ['popularize', 'V', '/ˈpɒp.jə.lə.raɪz/', 'phổ biến hóa, làm cho đại chúng biết tới', 'to cause something to become generally liked or known', 'popular + -ize'],
      ['popular', 'Adj', '/ˈpɒp.jə.lər/', 'phổ biến, được ưa chuộng', 'liked, admired, or enjoyed by many people', 'gốc từ'],
      ['unpopular', 'Adj', '/ʌnˈpɒp.jə.lər/', 'không được ưa chuộng', 'not liked or popular', 'un- + popular'],
      ['popularly', 'Adv', '/ˈpɒp.jə.lə.li/', 'một cách phổ biến, rộng rãi', 'by the general public; widely', 'popular + -ly']
    ],
    possible: [
      ['possibility', 'N', '/ˌpɒs.əˈbɪl.ə.ti/', 'khả năng, cơ hội', 'a thing that may happen or be the case', 'possible + -ity'],
      ['possible', 'Adj', '/ˈpɒs.ə.bəl/', 'có thể, khả thi', 'able to be done; within the power or capacity of someone', 'gốc từ'],
      ['impossible', 'Adj', '/ɪmˈpɒs.ə.bəl/', 'bất khả thi, không thể', 'not able to occur, exist, or be done', 'im- + possible'],
      ['possibly', 'Adv', '/ˈpɒs.ə.bli/', 'có lẽ, có thể', 'perhaps (used to indicate doubt or hesitancy)', 'possible + -ly']
    ],
    power: [
      ['power', 'N', '/ˈpaʊər/', 'sức mạnh, quyền lực, điện năng', 'the ability to do something or act in a particular way', 'gốc từ (N/V)'],
      ['empower', 'V', '/ɪmˈpaʊər/', 'trao quyền, tiếp thêm sức mạnh', 'to give someone the authority or power to do something', 'em- + power'],
      ['powerful', 'Adj', '/ˈpaʊə.fəl/', 'mạnh mẽ, quyền lực', 'having great power or strength', 'power + -ful'],
      ['powerless', 'Adj', '/ˈpaʊə.ləs/', 'bất lực, không có quyền lực', 'without ability, influence, or power', 'power + -less'],
      ['powerfully', 'Adv', '/ˈpaʊə.fəl.i/', 'một cách mạnh mẽ', 'with great power or strength', 'powerful + -ly']
    ],
    practice: [
      ['practice', 'N', '/ˈpræk.tɪs/', 'sự thực hành, luyện tập, thông lệ', 'the actual application or use of an idea or method', 'gốc từ (N/V)'],
      ['practice', 'V', '/ˈpræk.tɪs/', 'luyện tập, thực hành', 'to perform an activity repeatedly to improve skill', 'gốc từ (N/V)'],
      ['practicality', 'N', '/ˌpræk.tɪˈkæl.ə.ti/', 'tính thực tiễn', 'the aspects of a situation that involve actual doing or experience', 'practical + -ity'],
      ['practical', 'Adj', '/ˈpræk.tɪ.kəl/', 'thực tế, thiết thực', 'concerned with actual doing or use rather than theory', 'practic- + -al'],
      ['impractical', 'Adj', '/ɪmˈpræk.tɪ.kəl/', 'thiếu thực tế, bất tiện', 'not adapted for use or action; not sensible or realistic', 'im- + practical'],
      ['practically', 'Adv', '/ˈpræk.tɪ.kəl.i/', 'hầu như; về mặt thực tế', 'virtually; almost; in a practical manner', 'practical + -ly']
    ],
    prefer: [
      ['preference', 'N', '/ˈpref.ər.əns/', 'sự ưu tiên, sở thích hơn', 'a greater liking for one alternative over another', 'prefer + -ence'],
      ['prefer', 'V', '/prɪˈfɜːr/', 'thích hơn, ưu tiên hơn', 'to like one thing or person better than another', 'gốc từ'],
      ['preferable', 'Adj', '/ˈpref.ər.ə.bəl/', 'đáng thích hơn, tốt hơn', 'more desirable or suitable', 'prefer + -able'],
      ['preferably', 'Adv', '/ˈpref.ər.ə.bli/', 'tốt nhất là, ưu tiên là', 'ideally; if possible', 'preferable + -ly']
    ],
    prevent: [
      ['prevention', 'N', '/prɪˈven.ʃən/', 'sự phòng ngừa, ngăn chặn', 'the action of stopping something from happening', 'prevent + -ion'],
      ['prevent', 'V', '/prɪˈvent/', 'ngăn ngừa, phòng tránh', 'to keep something from happening or arising', 'gốc từ'],
      ['preventive', 'Adj', '/prɪˈven.tɪv/', 'mang tính phòng ngừa', 'designed to keep something undesirable from occurring', 'prevent + -ive'],
      ['preventable', 'Adj', '/prɪˈven.tə.bəl/', 'có thể phòng tránh được', 'able to be prevented or avoided', 'prevent + -able']
    ],
    private: [
      ['privacy', 'N', '/ˈprɪv.ə.si/', 'sự riêng tư, quyền riêng tư', 'the state or condition of being free from being observed', 'private + -cy'],
      ['privatize', 'V', '/ˈpraɪ.və.taɪz/', 'tư nhân hóa', 'to transfer a business or industry from public to private ownership', 'private + -ize'],
      ['private', 'Adj', '/ˈpraɪ.vət/', 'riêng tư, tư nhân', 'belonging to or for the use of one particular person or group', 'gốc từ'],
      ['privately', 'Adv', '/ˈpraɪ.vət.li/', 'một cách riêng tư, kín đáo', 'in a private manner; not in public', 'private + -ly']
    ],
    profession: [
      ['profession', 'N', '/prəˈfeʃ.ən/', 'nghề nghiệp chuyên môn', 'a paid occupation requiring prolonged training', 'gốc từ'],
      ['professionalism', 'N', '/prəˈfeʃ.ən.ə.lɪ.zəm/', 'tính chuyên nghiệp', 'the competence or skill expected of a professional', 'professional + -ism'],
      ['professional', 'Adj', '/prəˈfeʃ.ən.əl/', 'chuyên nghiệp', 'relating to or connected with a profession; competent', 'profession + -al'],
      ['professionally', 'Adv', '/prəˈfeʃ.ən.əl.i/', 'một cách chuyên nghiệp', 'in a skillful and competent manner', 'professional + -ly']
    ],
    progress: [
      ['progress', 'N', '/ˈprəʊ.ɡres/', 'sự tiến bộ, tiến triển', 'forward or onward movement toward a destination or goal', 'gốc từ (N/V)'],
      ['progress', 'V', '/prəˈɡres/', 'tiến bộ, phát triển', 'to move forward or onward in space or time', 'gốc từ (N/V)'],
      ['progressive', 'Adj', '/prəˈɡres.ɪv/', 'tiến bộ, diễn ra dần dần', 'happening or developing gradually; favoring social reform', 'progress + -ive'],
      ['progressively', 'Adv', '/prəˈɡres.ɪv.li/', 'ngày càng, dần dần', 'steadily and gradually over time', 'progressive + -ly']
    ],
    promote: [
      ['promotion', 'N', '/prəˈməʊ.ʃən/', 'sự thăng chức; quảng bá, khuyến mãi', 'activity that supports or provides active encouragement; advancement in rank', 'promote + -ion'],
      ['promote', 'V', '/prəˈməʊt/', 'thúc đẩy, quảng bá; thăng chức', 'to further the progress of; raise to a higher position', 'gốc từ'],
      ['promotional', 'Adj', '/prəˈməʊ.ʃən.əl/', 'thuộc về quảng bá, khuyến mãi', 'relating to the publicizing of a product or organization', 'promotion + -al']
    ],
    prove: [
      ['proof', 'N', '/pruːf/', 'bằng chứng, chứng cứ', 'evidence or argument establishing a fact or the truth', 'danh từ tương ứng'],
      ['prove', 'V', '/pruːv/', 'chứng minh', 'to demonstrate the truth or existence of by evidence', 'gốc từ'],
      ['proven', 'Adj', '/ˈpruː.vən/', 'đã được chứng minh', 'demonstrated by evidence or argument to be true or effective', 'prove + -n']
    ],
    public: [
      ['public', 'N', '/ˈpʌb.lɪk/', 'công chúng, cộng đồng', 'ordinary people in general; the community', 'gốc từ (N/Adj)'],
      ['publicity', 'N', '/pʌbˈlɪs.ə.ti/', 'sự công khai, quảng bá truyền thông', 'notice or attention given to someone or something by the media', 'public + -ity'],
      ['publicize', 'V', '/ˈpʌb.lɪ.saɪz/', 'công khai, quảng bá rộng rãi', 'to make something widely known', 'public + -ize'],
      ['public', 'Adj', '/ˈpʌb.lɪk/', 'công cộng, công khai', 'of or concerning the people as a whole', 'gốc từ (N/Adj)'],
      ['publicly', 'Adv', '/ˈpʌb.lɪk.li/', 'một cách công khai', 'so as to be seen by other people; in public', 'public + -ly']
    ],
    qualify: [
      ['qualification', 'N', '/ˌkwɒl.ɪ.fɪˈkeɪ.ʃən/', 'bằng cấp, trình độ chuyên môn', 'a pass of an examination or an official completion of a course', 'qualify + -cation'],
      ['qualify', 'V', '/ˈkwɒl.ɪ.faɪ/', 'đủ điều kiện, đạt tiêu chuẩn', 'to be entitled to a particular benefit or privilege', 'gốc từ'],
      ['qualified', 'Adj', '/ˈkwɒl.ɪ.faɪd/', 'có đủ trình độ, bằng cấp', 'officially recognized as being trained to perform a job', 'qualify + -ed']
    ],
    real: [
      ['reality', 'N', '/riˈæl.ə.ti/', 'thực tế, hiện thực', 'the world or the state of things as they actually exist', 'real + -ity'],
      ['realization', 'N', '/ˌrɪə.laɪˈzeɪ.ʃən/', 'sự nhận ra; sự hiện thực hóa', 'an act of becoming fully aware of something as a fact', 'realize + -ation'],
      ['realize', 'V', '/ˈrɪə.laɪz/', 'nhận ra; hiện thực hóa', 'to become fully aware of something as a fact', 'real + -ize'],
      ['real', 'Adj', '/rɪəl/', 'thật, có thực', 'actually existing as a thing or occurring in fact', 'gốc từ'],
      ['realistic', 'Adj', '/ˌrɪəˈlɪs.tɪk/', 'thực tế, sát thực tế', 'having or showing a sensible and practical idea of what can be achieved', 'real + -istic'],
      ['really', 'Adv', '/ˈrɪə.li/', 'thực sự, rất', 'in actual fact, as opposed to what is said or imagined', 'real + -ly'],
      ['realistically', 'Adv', '/ˌrɪəˈlɪs.tɪ.kəl.i/', 'một cách thực tế', 'in a way that demonstrates a sensible and practical idea', 'realistic + -ally']
    ],
    reason: [
      ['reason', 'N', '/ˈriː.zən/', 'lý do, nguyên nhân, lý trí', 'a cause, explanation, or justification for an action or event', 'gốc từ (N/V)'],
      ['reason', 'V', '/ˈriː.zən/', 'suy luận, lập luận', 'to think, understand, and form judgments logically', 'gốc từ (N/V)'],
      ['reasonable', 'Adj', '/ˈriː.zən.ə.bəl/', 'hợp lý, phải chăng', 'having sound judgment; fair and sensible', 'reason + -able'],
      ['unreasonable', 'Adj', '/ʌnˈriː.zən.ə.bəl/', 'vô lý, quá đáng', 'not guided by or based on good sense', 'un- + reasonable'],
      ['reasonably', 'Adv', '/ˈriː.zən.ə.bli/', 'một cách hợp lý, khá', 'in a sensible way; to a moderate or fair degree', 'reasonable + -ly']
    ],
    recognize: [
      ['recognition', 'N', '/ˌrek.əɡˈnɪʃ.ən/', 'sự nhận ra, sự công nhận', 'identification of someone or something; appreciation of achievement', 'recognize + -ition'],
      ['recognize', 'V', '/ˈrek.əɡ.naɪz/', 'nhận ra, công nhận', 'to identify from having encountered before; acknowledge validity', 'gốc từ'],
      ['recognizable', 'Adj', '/ˈrek.əɡ.naɪ.zə.bəl/', 'dễ nhận ra', 'able to be recognized or identified from previous encounters', 'recognize + -able']
    ],
    recommend: [
      ['recommendation', 'N', '/ˌrek.ə.menˈdeɪ.ʃən/', 'lời khuyên, sự đề xuất', 'a suggestion or proposal as to the best course of action', 'recommend + -ation'],
      ['recommend', 'V', '/ˌrek.əˈmend/', 'đề xuất, khuyên dùng', 'to put forward with approval as being suitable for a purpose', 'gốc từ']
    ],
    recover: [
      ['recovery', 'N', '/rɪˈkʌv.ər.i/', 'sự hồi phục, phục hồi', 'a return to a normal state of health, mind, or strength', 'recover + -y'],
      ['recover', 'V', '/rɪˈkʌv.ər/', 'hồi phục, lấy lại', 'to return to a normal state of health, mind, or strength', 'gốc từ']
    ],
    reduce: [
      ['reduction', 'N', '/rɪˈdʌk.ʃən/', 'sự cắt giảm, thu nhỏ', 'the action or fact of making a specified thing smaller or less', 'reduce + -tion'],
      ['reduce', 'V', '/rɪˈdjuːs/', 'giảm bớt, cắt giảm', 'to make smaller or less in amount, degree, or size', 'gốc từ']
    ],
    regular: [
      ['regularity', 'N', '/ˌreɡ.jəˈlær.ə.ti/', 'tính đều đặn, thường xuyên', 'the state or quality of being regular', 'regular + -ity'],
      ['regulate', 'V', '/ˈreɡ.jə.leɪt/', 'điều tiết, quản lý bằng luật', 'to control or maintain the rate or speed of a process', 'regul- + -ate'],
      ['regulation', 'N', '/ˌreɡ.jəˈleɪ.ʃən/', 'quy định, điều lệ', 'a rule or directive made and maintained by an authority', 'regulate + -ion'],
      ['regular', 'Adj', '/ˈreɡ.jə.lər/', 'đều đặn, thường xuyên', 'arranged in or constituting a constant or definite pattern', 'gốc từ'],
      ['regularly', 'Adv', '/ˈreɡ.jə.lə.li/', 'một cách đều đặn, thường xuyên', 'with a constant or definite pattern, especially with uniform intervals', 'regular + -ly']
    ],
    relate: [
      ['relation', 'N', '/rɪˈleɪ.ʃən/', 'mối liên hệ, sự liên quan', 'the way in which two or more concepts or people are connected', 'relate + -ion'],
      ['relationship', 'N', '/rɪˈleɪ.ʃən.ʃɪp/', 'mối quan hệ', 'the way in which two or more people or groups regard and behave toward each other', 'relation + -ship'],
      ['relate', 'V', '/rɪˈleɪt/', 'liên hệ, đồng cảm', 'to make or show a connection between', 'gốc từ'],
      ['related', 'Adj', '/rɪˈleɪ.tɪd/', 'có liên quan', 'belonging to the same family, group, or type; connected', 'relate + -ed'],
      ['relative', 'Adj', '/ˈrel.ə.tɪv/', 'tương đối', 'considered in relation or in proportion to something else', 'relate + -ive'],
      ['relatively', 'Adv', '/ˈrel.ə.tɪv.li/', 'một cách tương đối, khá', 'in relation, comparison, or proportion to something else', 'relative + -ly']
    ],
    relax: [
      ['relaxation', 'N', '/ˌriː.lækˈseɪ.ʃən/', 'sự thư giãn, nghỉ ngơi', 'the state of being free from tension and anxiety', 'relax + -ation'],
      ['relax', 'V', '/rɪˈlæks/', 'thư giãn, thả lỏng', 'to make or become less tense or anxious', 'gốc từ'],
      ['relaxing', 'Adj', '/rɪˈlæk.sɪŋ/', 'mang lại cảm giác thư giãn', 'reducing tension or anxiety', 'relax + -ing'],
      ['relaxed', 'Adj', '/rɪˈlækst/', 'thoải mái, thư thái', 'free from tension and anxiety; at ease', 'relax + -ed']
    ],
    rely: [
      ['reliability', 'N', '/rɪˌlaɪ.əˈbɪl.ə.ti/', 'độ tin cậy', 'the quality of being trustworthy or performing consistently well', 'reliable + -ity'],
      ['reliance', 'N', '/rɪˈlaɪ.əns/', 'sự phụ thuộc, tin cậy', 'dependence on or trust in someone or something', 'rely + -ance'],
      ['rely', 'V', '/rɪˈlaɪ/', 'dựa vào, tin cậy vào', 'to depend on with full trust or confidence', 'gốc từ'],
      ['reliable', 'Adj', '/rɪˈlaɪ.ə.bəl/', 'đáng tin cậy', 'consistently good in quality or performance; able to be trusted', 'rely + -able'],
      ['unreliable', 'Adj', '/ˌʌn.rɪˈlaɪ.ə.bəl/', 'không đáng tin cậy', 'not able to be relied upon', 'un- + reliable'],
      ['reliably', 'Adv', '/rɪˈlaɪ.ə.bli/', 'một cách đáng tin cậy', 'in a consistently good or accurate way', 'reliable + -ly']
    ],
    repeat: [
      ['repetition', 'N', '/ˌrep.əˈtɪʃ.ən/', 'sự lặp lại', 'the action of repeating something that has already been said or written', 'repeat + -ition'],
      ['repeat', 'V', '/rɪˈpiːt/', 'lặp lại, nhắc lại', 'to say again something one has already said', 'gốc từ'],
      ['repetitive', 'Adj', '/rɪˈpet.ə.tɪv/', 'lặp đi lặp lại (nhàm chán)', 'containing or characterized by repetition', 'repeat + -itive'],
      ['repeatedly', 'Adv', '/rɪˈpiː.tɪd.li/', 'nhiều lần, lặp đi lặp lại', 'over and over again; constantly', 'repeated + -ly']
    ],
    require: [
      ['requirement', 'N', '/rɪˈkwaɪə.mənt/', 'yêu cầu, điều kiện bắt buộc', 'a thing that is needed or wanted; a compulsory condition', 'require + -ment'],
      ['require', 'V', '/rɪˈkwaɪər/', 'yêu cầu, đòi hỏi', 'to need for a particular purpose', 'gốc từ'],
      ['required', 'Adj', '/rɪˈkwaɪərd/', 'bắt buộc, cần thiết', 'officially compulsory, or otherwise considered essential', 'require + -ed']
    ],
    research: [
      ['research', 'N', '/rɪˈsɜːtʃ/', 'nghiên cứu', 'the systematic investigation into and study of materials and sources', 'gốc từ (N/V)'],
      ['research', 'V', '/rɪˈsɜːtʃ/', 'nghiên cứu, tìm hiểu sâu', 'to investigate systematically', 'gốc từ (N/V)'],
      ['researcher', 'N', '/rɪˈsɜː.tʃər/', 'nhà nghiên cứu', 'a person who carries out academic or scientific research', 'research + -er']
    ],
    respond: [
      ['response', 'N', '/rɪˈspɒns/', 'sự phản hồi, câu trả lời', 'a verbal or written answer; a reaction to something', 'danh từ tương ứng'],
      ['respond', 'V', '/rɪˈspɒnd/', 'phản hồi, đáp lại', 'to say something in reply; react quickly or positively', 'gốc từ'],
      ['responsive', 'Adj', '/rɪˈspɒn.sɪv/', 'phản hồi nhanh, nhạy bén', 'reacting quickly and positively', 'respons- + -ive']
    ],
    responsible: [
      ['responsibility', 'N', '/rɪˌspɒn.səˈbɪl.ə.ti/', 'trách nhiệm', 'the state or fact of having a duty to deal with something', 'responsible + -ity'],
      ['responsible', 'Adj', '/rɪˈspɒn.sə.bəl/', 'có trách nhiệm', 'having an obligation to do something, or having control over someone', 'gốc từ'],
      ['irresponsible', 'Adj', '/ˌɪr.ɪˈspɒn.sə.bəl/', 'vô trách nhiệm', 'not showing a proper sense of responsibility', 'ir- + responsible'],
      ['responsibly', 'Adv', '/rɪˈspɒn.sə.bli/', 'một cách có trách nhiệm', 'in a sensible or trustworthy manner', 'responsible + -ly']
    ],
    safe: [
      ['safety', 'N', '/ˈseɪf.ti/', 'sự an toàn', 'the condition of being protected from or unlikely to cause danger', 'safe + -ty'],
      ['safe', 'Adj', '/seɪf/', 'an toàn', 'protected from or not exposed to danger or risk', 'gốc từ'],
      ['unsafe', 'Adj', '/ʌnˈseɪf/', 'không an toàn', 'not safe; dangerous', 'un- + safe'],
      ['safely', 'Adv', '/ˈseɪf.li/', 'một cách an toàn', 'in a way that gives protection from danger or risk', 'safe + -ly']
    ],
    satisfy: [
      ['satisfaction', 'N', '/ˌsæt.ɪsˈfæk.ʃən/', 'sự hài lòng, thỏa mãn', 'fulfillment of one’s wishes, expectations, or needs', 'satisfy + -faction'],
      ['satisfy', 'V', '/ˈsæt.ɪs.faɪ/', 'làm hài lòng, đáp ứng', 'to meet the expectations, needs, or desires of', 'gốc từ'],
      ['satisfactory', 'Adj', '/ˌsæt.ɪsˈfæk.tər.i/', 'đạt yêu cầu, thỏa đáng', 'fulfilling expectations or needs; acceptable', 'satisfact- + -ory'],
      ['satisfied', 'Adj', '/ˈsæt.ɪs.faɪd/', 'cảm thấy hài lòng', 'contented; pleased', 'satisfy + -ed'],
      ['satisfying', 'Adj', '/ˈsæt.ɪs.faɪ.ɪŋ/', 'mang lại cảm giác hài lòng', 'giving fulfillment or the pleasure associated with this', 'satisfy + -ing']
    ],
    science: [
      ['science', 'N', '/ˈsaɪ.əns/', 'khoa học', 'the systematic study of the structure and behavior of the physical world', 'gốc từ'],
      ['scientist', 'N', '/ˈsaɪ.ən.tɪst/', 'nhà khoa học', 'a person who is studying or has expert knowledge of sciences', 'science + -ist'],
      ['scientific', 'Adj', '/ˌsaɪ.ənˈtɪf.ɪk/', 'thuộc về khoa học', 'based on or characterized by the methods and principles of science', 'scien- + -tific'],
      ['scientifically', 'Adv', '/ˌsaɪ.ənˈtɪf.ɪ.kəl.i/', 'một cách khoa học', 'by means of scientific methods and principles', 'scientific + -ally']
    ],
    secure: [
      ['security', 'N', '/sɪˈkjʊə.rə.ti/', 'an ninh, sự bảo mật, an toàn', 'the state of being free from danger or threat', 'secure + -ity'],
      ['insecurity', 'N', '/ˌɪn.sɪˈkjʊə.rə.ti/', 'sự bất an, thiếu an toàn', 'uncertainty or anxiety about oneself; lack of protection', 'in- + security'],
      ['secure', 'V', '/sɪˈkjʊər/', 'đảm bảo, bảo vệ, giành được', 'to fix or attach firmly; succeed in obtaining', 'gốc từ (V/Adj)'],
      ['secure', 'Adj', '/sɪˈkjʊər/', 'an toàn, bảo mật, vững chắc', 'fixed or fastened so as not to give way; certain to remain safe', 'gốc từ (V/Adj)'],
      ['securely', 'Adv', '/sɪˈkjʊə.li/', 'một cách an toàn, chắc chắn', 'in a firm or safe manner', 'secure + -ly']
    ],
    select: [
      ['selection', 'N', '/sɪˈlek.ʃən/', 'sự lựa chọn, bộ tuyển chọn', 'the action or fact of carefully choosing someone or something', 'select + -ion'],
      ['select', 'V', '/sɪˈlekt/', 'lựa chọn, tuyển chọn', 'to carefully choose as being the best or most suitable', 'gốc từ'],
      ['selective', 'Adj', '/sɪˈlek.tɪv/', 'có chọn lọc, kỹ tính', 'relating to or involving the selection of the most suitable', 'select + -ive'],
      ['selectively', 'Adv', '/sɪˈlek.tɪv.li/', 'một cách có chọn lọc', 'in a selective manner', 'selective + -ly']
    ],
    sense: [
      ['sense', 'N', '/sens/', 'giác quan; ý thức; ý nghĩa', 'a faculty by which the body perceives an external stimulus', 'gốc từ (N/V)'],
      ['sensitivity', 'N', '/ˌsen.səˈtɪv.ə.ti/', 'sự nhạy cảm, độ nhạy', 'the quality or condition of being sensitive', 'sensitive + -ity'],
      ['sense', 'V', '/sens/', 'cảm nhận được', 'to perceive by a sense or senses', 'gốc từ (N/V)'],
      ['sensitive', 'Adj', '/ˈsen.sə.tɪv/', 'nhạy cảm, tinh tế', 'quick to detect or respond to slight changes or feelings', 'sense + -itive'],
      ['sensible', 'Adj', '/ˈsen.sə.bəl/', 'hợp lý, khôn ngoan', 'done or chosen in accordance with wisdom or prudence', 'sense + -ible'],
      ['sensibly', 'Adv', '/ˈsen.sə.bli/', 'một cách khôn ngoan, hợp lý', 'in a sensible or practical manner', 'sensible + -ly']
    ],
    signify: [
      ['significance', 'N', '/sɪɡˈnɪf.ɪ.kəns/', 'tầm quan trọng, ý nghĩa lớn', 'the quality of being worthy of attention; importance', 'significant + -ce'],
      ['signify', 'V', '/ˈsɪɡ.nɪ.faɪ/', 'biểu thị, có nghĩa là', 'to be an indication of; mean', 'gốc từ'],
      ['significant', 'Adj', '/sɪɡˈnɪf.ɪ.kənt/', 'đáng kể, quan trọng', 'sufficiently great or important to be worthy of attention', 'signif- + -icant'],
      ['insignificant', 'Adj', '/ˌɪn.sɪɡˈnɪf.ɪ.kənt/', 'không đáng kể, nhỏ nhặt', 'too small or unimportant to be worth consideration', 'in- + significant'],
      ['significantly', 'Adv', '/sɪɡˈnɪf.ɪ.kənt.li/', 'một cách đáng kể', 'in a sufficiently great or important way', 'significant + -ly']
    ],
    simple: [
      ['simplicity', 'N', '/sɪmˈplɪs.ə.ti/', 'sự đơn giản', 'the quality or condition of being easy to understand or do', 'simple + -icity'],
      ['simplify', 'V', '/ˈsɪm.plɪ.faɪ/', 'đơn giản hóa', 'to make something simpler or easier to do or understand', 'simple + -ify'],
      ['simple', 'Adj', '/ˈsɪm.pəl/', 'đơn giản, dễ hiểu', 'easily understood or done; presenting no difficulty', 'gốc từ'],
      ['simply', 'Adv', '/ˈsɪm.pli/', 'đơn giản là, chỉ là', 'in a straightforward or plain manner; merely', 'simple + -ly']
    ],
    social: [
      ['society', 'N', '/səˈsaɪ.ə.ti/', 'xã hội', 'the aggregate of people living together in an ordered community', 'gốc từ'],
      ['socialize', 'V', '/ˈsəʊ.ʃə.laɪz/', 'giao lưu, hòa nhập xã hội', 'to participate in social activities; mix socially with others', 'social + -ize'],
      ['social', 'Adj', '/ˈsəʊ.ʃəl/', 'thuộc về xã hội', 'relating to society or its organization', 'gốc từ'],
      ['socially', 'Adv', '/ˈsəʊ.ʃəl.i/', 'về mặt xã hội', 'in a way that relates to society or social interaction', 'social + -ly']
    ],
    solve: [
      ['solution', 'N', '/səˈluː.ʃən/', 'giải pháp, lời giải', 'a means of solving a problem or dealing with a difficult situation', 'solve + -ution'],
      ['solve', 'V', '/sɒlv/', 'giải quyết, tìm ra lời giải', 'to find an answer to, explanation for, or means of effectively dealing with', 'gốc từ'],
      ['solvable', 'Adj', '/ˈsɒl.və.bəl/', 'có thể giải quyết được', 'capable of being solved', 'solve + -able']
    ],
    special: [
      ['specialist', 'N', '/ˈspeʃ.əl.ɪst/', 'chuyên gia', 'a person who concentrates primarily on a particular subject', 'special + -ist'],
      ['specialty', 'N', '/ˈspeʃ.əl.ti/', 'đặc sản, chuyên môn sâu', 'a pursuit, area of study, or skill to which someone has devoted much time', 'special + -ty'],
      ['specialize', 'V', '/ˈspeʃ.ə.laɪz/', 'chuyên môn hóa, chuyên về', 'to concentrate on and become expert in a particular subject', 'special + -ize'],
      ['special', 'Adj', '/ˈspeʃ.əl/', 'đặc biệt', 'better, greater, or otherwise different from what is usual', 'gốc từ'],
      ['especially', 'Adv', '/ɪˈspeʃ.əl.i/', 'đặc biệt là, nhất là', 'used to single out one person, thing, or situation over all others', 'e- + specially'],
      ['specially', 'Adv', '/ˈspeʃ.əl.i/', 'một cách đặc biệt, dành riêng cho', 'for a special purpose', 'special + -ly']
    ],
    strong: [
      ['strength', 'N', '/streŋθ/', 'sức mạnh, điểm mạnh', 'the quality or state of being physically or mentally strong', 'strong -> strength'],
      ['strengthen', 'V', '/ˈstreŋ.θən/', 'củng cố, làm mạnh thêm', 'to make or become stronger', 'strength + -en'],
      ['strong', 'Adj', '/strɒŋ/', 'mạnh mẽ, vững chắc', 'having the power to move heavy weights or withstand great force', 'gốc từ'],
      ['strongly', 'Adv', '/ˈstrɒŋ.li/', 'một cách mạnh mẽ, kiên quyết', 'with great power, strength, or conviction', 'strong + -ly']
    ],
    suggest: [
      ['suggestion', 'N', '/səˈdʒes.tʃən/', 'lời gợi ý, đề xuất', 'an idea or plan put forward for consideration', 'suggest + -ion'],
      ['suggest', 'V', '/səˈdʒest/', 'gợi ý, đề xuất', 'to put forward for consideration', 'gốc từ'],
      ['suggestive', 'Adj', '/səˈdʒes.tɪv/', 'mang tính gợi ý, gợi liên tưởng', 'tending to suggest an idea', 'suggest + -ive']
    ],
    support: [
      ['support', 'N', '/səˈpɔːt/', 'sự ủng hộ, hỗ trợ', 'material or emotional assistance', 'gốc từ (N/V)'],
      ['supporter', 'N', '/səˈpɔː.tər/', 'người ủng hộ, cổ động viên', 'a person who approves of and encourages someone or something', 'support + -er'],
      ['support', 'V', '/səˈpɔːt/', 'ủng hộ, hỗ trợ, nuôi dưỡng', 'to give assistance to, especially financially or emotionally', 'gốc từ (N/V)'],
      ['supportive', 'Adj', '/səˈpɔː.tɪv/', 'nhiệt tình ủng hộ, hỗ trợ', 'providing encouragement or emotional help', 'support + -ive']
    ],
    sustain: [
      ['sustainability', 'N', '/səˌsteɪ.nəˈbɪl.ə.ti/', 'tính bền vững', 'the ability to be maintained at a certain rate or level without depleting resources', 'sustainable + -ity'],
      ['sustain', 'V', '/səˈsteɪn/', 'duy trì, chống đỡ', 'to strengthen or support physically or mentally; maintain', 'gốc từ'],
      ['sustainable', 'Adj', '/səˈsteɪ.nə.bəl/', 'bền vững, thân thiện lâu dài', 'able to be maintained at a certain rate or level', 'sustain + -able'],
      ['unsustainable', 'Adj', '/ˌʌn.səˈsteɪ.nə.bəl/', 'không bền vững', 'not able to be maintained at the current rate or level', 'un- + sustainable'],
      ['sustainably', 'Adv', '/səˈsteɪ.nə.bli/', 'một cách bền vững', 'in a way that can be maintained without harming the environment', 'sustainable + -ly']
    ],
    technology: [
      ['technology', 'N', '/tekˈnɒl.ə.dʒi/', 'công nghệ', 'the application of scientific knowledge for practical purposes', 'gốc từ'],
      ['technological', 'Adj', '/ˌtek.nəˈlɒdʒ.ɪ.kəl/', 'thuộc về công nghệ', 'relating to or using technology', 'technology + -ical'],
      ['technologically', 'Adv', '/ˌtek.nəˈlɒdʒ.ɪ.kəl.i/', 'về mặt công nghệ', 'in a way that relates to technology', 'technological + -ly']
    ],
    think: [
      ['thought', 'N', '/θɔːt/', 'suy nghĩ, tư tưởng', 'an idea or opinion produced by thinking', 'danh từ tương ứng'],
      ['thinker', 'N', '/ˈθɪŋ.kər/', 'nhà tư tưởng', 'a person who thinks deeply and seriously', 'think + -er'],
      ['think', 'V', '/θɪŋk/', 'suy nghĩ, cho rằng', 'to have a particular opinion, belief, or idea', 'gốc từ'],
      ['thoughtful', 'Adj', '/ˈθɔːt.fəl/', 'chu đáo, sâu sắc, trầm tư', 'absorbed in or involving thought; showing consideration for others', 'thought + -ful'],
      ['thoughtfully', 'Adv', '/ˈθɔːt.fəl.i/', 'một cách chu đáo, sâu sắc', 'with consideration for the needs of other people', 'thoughtful + -ly']
    ],
    threat: [
      ['threat', 'N', '/θret/', 'mối đe dọa', 'a statement of an intention to inflict pain or damage; a menace', 'gốc từ'],
      ['threaten', 'V', '/ˈθret.ən/', 'đe dọa', 'to state one’s intention to take hostile action; endanger', 'threat + -en'],
      ['threatening', 'Adj', '/ˈθret.ən.ɪŋ/', 'mang tính đe dọa', 'having a hostile or deliberately frightening quality', 'threaten + -ing'],
      ['threatened', 'Adj', '/ˈθret.ənd/', 'bị đe dọa', 'at risk of harm or extinction', 'threaten + -ed']
    ],
    tour: [
      ['tour', 'N', '/tʊər/', 'chuyến du lịch, tham quan', 'a journey for pleasure in which several different places are visited', 'gốc từ (N/V)'],
      ['tourism', 'N', '/ˈtʊə.rɪ.zəm/', 'ngành du lịch', 'the commercial organization and operation of vacations and visits', 'tour + -ism'],
      ['tourist', 'N', '/ˈtʊə.rɪst/', 'khách du lịch', 'a person who is traveling or visiting a place for pleasure', 'tour + -ist'],
      ['tour', 'V', '/tʊər/', 'đi du lịch vòng quanh', 'to make a tour of an area', 'gốc từ (N/V)']
    ],
    transform: [
      ['transformation', 'N', '/ˌtræns.fəˈmeɪ.ʃən/', 'sự biến đổi, chuyển đổi toàn diện', 'a thorough or dramatic change in form or appearance', 'transform + -ation'],
      ['transform', 'V', '/trænsˈfɔːm/', 'biến đổi, chuyển hóa', 'to make a thorough or dramatic change in the form or character of', 'gốc từ'],
      ['transformative', 'Adj', '/trænsˈfɔː.mə.tɪv/', 'có sức biến đổi lớn', 'causing a marked change in someone or something', 'transform + -ative']
    ],
    transport: [
      ['transport', 'N', '/ˈtræn.spɔːt/', 'giao thông vận tải, phương tiện', 'a system or means of conveying people or goods from place to place', 'gốc từ (N/V)'],
      ['transportation', 'N', '/ˌtræn.spɔːˈteɪ.ʃən/', 'hệ thống giao thông vận tải', 'the action of transporting someone or something', 'transport + -ation'],
      ['transport', 'V', '/trænˈspɔːt/', 'vận chuyển, chuyên chở', 'to take or carry people or goods from one place to another', 'gốc từ (N/V)']
    ],
    treat: [
      ['treatment', 'N', '/ˈtriːt.mənt/', 'sự điều trị; cách đối xử', 'medical care given to a patient; the manner in which someone behaves toward another', 'treat + -ment'],
      ['treat', 'V', '/triːt/', 'đối xử; điều trị; chiêu đãi', 'to behave toward or deal with in a certain way; give medical care', 'gốc từ']
    ],
    understand: [
      ['understanding', 'N', '/ˌʌn.dəˈstæn.dɪŋ/', 'sự hiểu biết, thấu hiểu', 'the ability to understand something; comprehension', 'understand + -ing'],
      ['understand', 'V', '/ˌʌn.dəˈstænd/', 'hiểu, thấu hiểu', 'to perceive the intended meaning of words or a situation', 'gốc từ'],
      ['understandable', 'Adj', '/ˌʌn.dəˈstæn.də.bəl/', 'có thể hiểu được, thông cảm được', 'able to be understood; reasonable', 'understand + -able'],
      ['understandably', 'Adv', '/ˌʌn.dəˈstæn.də.bli/', 'dễ hiểu là', 'as is to be expected', 'understandable + -ly']
    ],
    urban: [
      ['urbanization', 'N', '/ˌɜː.bə.naɪˈzeɪ.ʃən/', 'sự đô thị hóa', 'the process of making an area more urban', 'urbanize + -ation'],
      ['urbanize', 'V', '/ˈɜː.bə.naɪz/', 'đô thị hóa', 'to make or become urban in character', 'urban + -ize'],
      ['urban', 'Adj', '/ˈɜː.bən/', 'thuộc về đô thị, thành thị', 'in, relating to, or characteristic of a town or city', 'gốc từ']
    ],
    use: [
      ['use', 'N', '/juːs/', 'công dụng, việc sử dụng', 'the action of using something or state of being used', 'gốc từ (N/V)'],
      ['usage', 'N', '/ˈjuː.sɪdʒ/', 'cách sử dụng, mức tiêu thụ', 'the action of using something or the fact of being used', 'use + -age'],
      ['user', 'N', '/ˈjuː.zər/', 'người dùng', 'a person who uses or operates something', 'use + -er'],
      ['use', 'V', '/juːz/', 'sử dụng, dùng', 'to take, hold, or deploy something as a means of accomplishing a purpose', 'gốc từ (N/V)'],
      ['useful', 'Adj', '/ˈjuːs.fəl/', 'hữu ích, có ích', 'able to be used for a practical purpose or in several ways', 'use + -ful'],
      ['useless', 'Adj', '/ˈjuːs.ləs/', 'vô ích, không có tác dụng', 'not fulfilling or not expected to achieve the intended purpose', 'use + -less'],
      ['usefully', 'Adv', '/ˈjuːs.fəl.i/', 'một cách hữu ích', 'in a way that serves a practical purpose', 'useful + -ly']
    ],
    value: [
      ['value', 'N', '/ˈvæl.juː/', 'giá trị', 'the regard that something is held to deserve; importance or worth', 'gốc từ (N/V)'],
      ['value', 'V', '/ˈvæl.juː/', 'coi trọng, định giá', 'to consider someone or something to be important or beneficial', 'gốc từ (N/V)'],
      ['valuable', 'Adj', '/ˈvæl.ju.ə.bəl/', 'quý giá, có giá trị lớn', 'worth a great deal of money; extremely useful or important', 'value + -able'],
      ['invaluable', 'Adj', '/ɪnˈvæl.ju.ə.bəl/', 'vô giá, cực kỳ quý báu', 'extremely useful; indispensable', 'in- + valuable']
    ],
    vary: [
      ['variety', 'N', '/vəˈraɪ.ə.ti/', 'sự đa dạng, nhiều loại', 'the quality or state of being different or diverse', 'vary + -iety'],
      ['variation', 'N', '/ˌveə.riˈeɪ.ʃən/', 'sự biến đổi, biến thể', 'a change or difference in condition, amount, or level', 'vary + -ation'],
      ['vary', 'V', '/ˈveə.ri/', 'thay đổi, khác nhau, đa dạng hóa', 'to differ in size, amount, degree, or nature', 'gốc từ'],
      ['various', 'Adj', '/ˈveə.ri.əs/', 'nhiều, đa dạng, khác nhau', 'different from one another; of different kinds or sorts', 'vary + -ous'],
      ['varied', 'Adj', '/ˈveə.rid/', 'phong phú, đa dạng', 'incorporating a number of different types or elements', 'vary + -ed'],
      ['variously', 'Adv', '/ˈveə.ri.əs.li/', 'theo nhiều cách khác nhau', 'in several or different ways', 'various + -ly']
    ],
    wealth: [
      ['wealth', 'N', '/welθ/', 'sự giàu có, của cải', 'an abundance of valuable possessions or money', 'gốc từ'],
      ['wealthy', 'Adj', '/ˈwel.θi/', 'giàu có', 'having a great deal of money, resources, or assets; rich', 'wealth + -y']
    ],
    wide: [
      ['width', 'N', '/wɪdθ/', 'chiều rộng, bề ngang', 'the measurement or extent of something from side to side', 'wide -> width'],
      ['widen', 'V', '/ˈwaɪ.dən/', 'mở rộng', 'to make or become wider', 'wide + -en'],
      ['wide', 'Adj', '/waɪd/', 'rộng lớn, rộng rãi', 'of great or more than average width', 'gốc từ'],
      ['widely', 'Adv', '/ˈwaɪd.li/', 'một cách rộng rãi', 'over a wide area or range; by many people', 'wide + -ly']
    ],
    wise: [
      ['wisdom', 'N', '/ˈwɪz.dəm/', 'sự khôn ngoan, trí tuệ', 'the quality of having experience, knowledge, and good judgment', 'wise + -dom'],
      ['wise', 'Adj', '/waɪz/', 'khôn ngoan, sáng suốt', 'having or showing experience, knowledge, and good judgment', 'gốc từ'],
      ['wisely', 'Adv', '/ˈwaɪz.li/', 'một cách khôn ngoan', 'in a way that shows experience, knowledge, and good judgment', 'wise + -ly']
    ],
    achieve: [
      ['achievement', 'N', '/əˈtʃiːv.mənt/', 'thành tựu, thành tích', 'a thing done successfully with effort, skill, or courage', 'achieve + -ment'],
      ['achieve', 'V', '/əˈtʃiːv/', 'đạt được, hoàn thành', 'to successfully bring about or reach a desired objective', 'gốc từ'],
      ['achievable', 'Adj', '/əˈtʃiː.və.bəl/', 'có thể đạt được, khả thi', 'able to be brought about or reached successfully', 'achieve + -able']
    ],
    analyze: [
      ['analysis', 'N', '/əˈnæl.ə.sɪs/', 'sự phân tích', 'detailed examination of the elements or structure of something', 'danh từ tương ứng'],
      ['analyst', 'N', '/ˈæn.ə.lɪst/', 'nhà phân tích', 'a person who conducts analysis', 'analy- + -st'],
      ['analyze', 'V', '/ˈæn.ə.laɪz/', 'phân tích', 'to examine methodically and in detail', 'gốc từ'],
      ['analytical', 'Adj', '/ˌæn.əˈlɪt.ɪ.kəl/', 'có tính phân tích', 'relating to or using analysis or logical reasoning', 'analy- + -tical'],
      ['analytically', 'Adv', '/ˌæn.əˈlɪt.ɪ.kəl.i/', 'một cách có phân tích', 'using analysis or logical reasoning', 'analytical + -ly']
    ],
    apply: [
      ['application', 'N', '/ˌæp.lɪˈkeɪ.ʃən/', 'đơn xin việc; ứng dụng; sự áp dụng', 'a formal request; the action of putting something into operation', 'apply + -cation'],
      ['applicant', 'N', '/ˈæp.lɪ.kənt/', 'ứng viên, người nộp đơn', 'a person who makes a formal application for something', 'apply + -cant'],
      ['apply', 'V', '/əˈplaɪ/', 'nộp đơn, ứng tuyển; áp dụng', 'to make a formal application; be applicable or relevant', 'gốc từ'],
      ['applicable', 'Adj', '/əˈplɪk.ə.bəl/', 'có thể áp dụng được', 'relevant or appropriate', 'apply + -cable']
    ],
    assess: [
      ['assessment', 'N', '/əˈses.mənt/', 'sự đánh giá, bài kiểm tra', 'the evaluation or estimation of the nature, quality, or ability', 'assess + -ment'],
      ['assess', 'V', '/əˈses/', 'đánh giá, thẩm định', 'to evaluate or estimate the nature, ability, or quality of', 'gốc từ']
    ],
    aware: [
      ['awareness', 'N', '/əˈweə.nəs/', 'nhận thức, sự ý thức', 'knowledge or perception of a situation or fact', 'aware + -ness'],
      ['aware', 'Adj', '/əˈweər/', 'nhận thức được, ý thức về', 'having knowledge or perception of a situation or fact', 'gốc từ'],
      ['unaware', 'Adj', '/ˌʌn.əˈweər/', 'không nhận thức được, không hay biết', 'having no knowledge of a situation or fact', 'un- + aware']
    ],
    behave: [
      ['behavior', 'N', '/bɪˈheɪ.vjər/', 'hành vi, cách cư xử', 'the way in which one acts or conducts oneself', 'behave + -ior'],
      ['behave', 'V', '/bɪˈheɪv/', 'cư xử, hành xử', 'to act or conduct oneself in a specified way', 'gốc từ'],
      ['behavioral', 'Adj', '/bɪˈheɪ.vjər.əl/', 'thuộc về hành vi', 'involving, relating to, or emphasizing behavior', 'behavior + -al']
    ],
    challenge: [
      ['challenge', 'N', '/ˈtʃæl.ɪndʒ/', 'thử thách, thách thức', 'a task or situation that tests someone’s abilities', 'gốc từ (N/V)'],
      ['challenge', 'V', '/ˈtʃæl.ɪndʒ/', 'thách thức, đặt nghi vấn', 'to invite to engage in a contest; dispute the truth or validity', 'gốc từ (N/V)'],
      ['challenging', 'Adj', '/ˈtʃæl.ɪn.dʒɪŋ/', 'đầy thử thách, khó khăn', 'testing one’s abilities; demanding', 'challenge + -ing']
    ],
    commit: [
      ['commitment', 'N', '/kəˈmɪt.mənt/', 'sự cam kết, tận tâm', 'the state or quality of being dedicated to a cause or activity', 'commit + -ment'],
      ['commit', 'V', '/kəˈmɪt/', 'cam kết; phạm phải (lỗi/tội)', 'to pledge or bind to a certain course or policy', 'gốc từ'],
      ['committed', 'Adj', '/kəˈmɪt.ɪd/', 'tận tâm, cam kết gắn bó', 'feeling dedication and loyalty to a cause or activity', 'commit + -ed']
    ],
    conserve: [
      ['conservation', 'N', '/ˌkɒn.səˈveɪ.ʃən/', 'sự bảo tồn (thiên nhiên/năng lượng)', 'preservation, protection, or restoration of the natural environment', 'conserve + -ation'],
      ['conserve', 'V', '/kənˈsɜːv/', 'bảo tồn, giữ gìn, tiết kiệm', 'to protect something from harm or destruction; use carefully', 'gốc từ'],
      ['conservative', 'Adj', '/kənˈsɜː.və.tɪv/', 'bảo thủ, dè dặt', 'averse to change or innovation and holding traditional values', 'conserve + -ative']
    ],
    consist: [
      ['consistency', 'N', '/kənˈsɪs.tən.si/', 'tính nhất quán, sự kiên trì', 'conformity in the application of something; steadfast adherence', 'consistent + -cy'],
      ['consist', 'V', '/kənˈsɪst/', 'bao gồm, cấu tạo từ (of)', 'to be composed or made up of', 'gốc từ'],
      ['consistent', 'Adj', '/kənˈsɪs.tənt/', 'nhất quán, kiên định, đều đặn', 'acting or done in the same way over time', 'consist + -ent'],
      ['consistently', 'Adv', '/kənˈsɪs.tənt.li/', 'một cách nhất quán, đều đặn', 'in every case or on every occasion; invariably', 'consistent + -ly']
    ],
    convenient: [
      ['convenience', 'N', '/kənˈviː.ni.əns/', 'sự tiện lợi, tiện nghi', 'the state of being able to proceed with something with little effort', 'convenient + -ce'],
      ['convenient', 'Adj', '/kənˈviː.ni.ənt/', 'tiện lợi, thuận tiện', 'fitting in well with a person’s needs, activities, and plans', 'gốc từ'],
      ['inconvenient', 'Adj', '/ˌɪn.kənˈviː.ni.ənt/', 'bất tiện', 'causing trouble, difficulties, or discomfort', 'in- + convenient'],
      ['conveniently', 'Adv', '/kənˈviː.ni.ənt.li/', 'một cách thuận tiện', 'in a way that fits in well with needs or plans', 'convenient + -ly']
    ],
    diverse: [
      ['diversity', 'N', '/daɪˈvɜː.sə.ti/', 'sự đa dạng', 'the state of being diverse; a range of different things', 'diverse + -ity'],
      ['diversify', 'V', '/daɪˈvɜː.sɪ.faɪ/', 'đa dạng hóa', 'to make or become more diverse or varied', 'diverse + -ify'],
      ['diverse', 'Adj', '/daɪˈvɜːs/', 'đa dạng, phong phú', 'showing a great deal of variety; very different', 'gốc từ']
    ],
    global: [
      ['globalization', 'N', '/ˌɡləʊ.bə.laɪˈzeɪ.ʃən/', 'sự toàn cầu hóa', 'the process by which businesses develop international influence', 'globalize + -ation'],
      ['globalize', 'V', '/ˈɡləʊ.bə.laɪz/', 'toàn cầu hóa', 'to develop or be developed so as to make possible international influence', 'global + -ize'],
      ['global', 'Adj', '/ˈɡləʊ.bəl/', 'toàn cầu', 'relating to the whole world; worldwide', 'globe + -al'],
      ['globally', 'Adv', '/ˈɡləʊ.bəl.i/', 'trên toàn cầu', 'in a way that relates to the whole world', 'global + -ly']
    ],
    impact: [
      ['impact', 'N', '/ˈɪm.pækt/', 'tác động, ảnh hưởng mạnh', 'a marked effect or influence', 'gốc từ (N/V)'],
      ['impact', 'V', '/ɪmˈpækt/', 'tác động mạnh đến', 'to have a strong effect on someone or something', 'gốc từ (N/V)'],
      ['impactful', 'Adj', '/ɪmˈpækt.fəl/', 'có sức tác động lớn', 'having a major impact or effect', 'impact + -ful']
    ],
    implement: [
      ['implementation', 'N', '/ˌɪm.plɪ.menˈteɪ.ʃən/', 'sự triển khai, thực thi', 'the process of putting a decision or plan into effect', 'implement + -ation'],
      ['implement', 'V', '/ˈɪm.plɪ.ment/', 'triển khai, thực thi', 'to put a decision, plan, or agreement into effect', 'gốc từ']
    ],
    interact: [
      ['interaction', 'N', '/ˌɪn.tərˈæk.ʃən/', 'sự tương tác', 'reciprocal action or influence', 'interact + -ion'],
      ['interact', 'V', '/ˌɪn.tərˈækt/', 'tương tác', 'to act in such a way as to have an effect on another', 'inter- + act'],
      ['interactive', 'Adj', '/ˌɪn.tərˈæk.tɪv/', 'có tính tương tác', 'allowing a two-way flow of information', 'interact + -ive'],
      ['interactively', 'Adv', '/ˌɪn.tərˈæk.tɪv.li/', 'một cách tương tác', 'in a way that involves two-way communication', 'interactive + -ly']
    ],
    maintain: [
      ['maintenance', 'N', '/ˈmeɪn.tən.əns/', 'sự duy trì, bảo trì', 'the process of maintaining or preserving someone or something', 'maintain + -ance'],
      ['maintain', 'V', '/meɪnˈteɪn/', 'duy trì, bảo dưỡng', 'to cause or enable a condition or state of affairs to continue', 'gốc từ']
    ],
    nutritious: [
      ['nutrition', 'N', '/njuːˈtrɪʃ.ən/', 'dinh dưỡng', 'the process of providing or obtaining food necessary for health', 'gốc từ'],
      ['nutrient', 'N', '/ˈnjuː.tri.ənt/', 'chất dinh dưỡng', 'a substance that provides nourishment essential for growth', 'nutri- + -ent'],
      ['nutritious', 'Adj', '/njuːˈtrɪʃ.əs/', 'bổ dưỡng, giàu dinh dưỡng', 'nourishing; efficient as food', 'nutrit- + -ious'],
      ['nutritional', 'Adj', '/njuːˈtrɪʃ.ən.əl/', 'thuộc về dinh dưỡng', 'relating to the process of providing or obtaining nourishment', 'nutrition + -al']
    ],
    stress: [
      ['stress', 'N', '/stres/', 'căng thẳng, áp lực; trọng âm', 'a state of mental or emotional strain or tension', 'gốc từ (N/V)'],
      ['stress', 'V', '/stres/', 'nhấn mạnh; gây căng thẳng', 'to give particular emphasis or importance to', 'gốc từ (N/V)'],
      ['stressful', 'Adj', '/ˈstres.fəl/', 'gây căng thẳng, áp lực', 'causing mental or emotional stress', 'stress + -ful'],
      ['stressed', 'Adj', '/strest/', 'bị căng thẳng, mệt mỏi', 'experiencing mental or emotional strain', 'stress + -ed']
    ],
    survive: [
      ['survival', 'N', '/səˈvaɪ.vəl/', 'sự sống sót, sinh tồn', 'the state or fact of continuing to live or exist', 'survive + -al'],
      ['survivor', 'N', '/səˈvaɪ.vər/', 'người sống sót', 'a person who survives, especially through a difficult event', 'survive + -or'],
      ['survive', 'V', '/səˈvaɪv/', 'sống sót, vượt qua', 'to continue to live or exist, especially in spite of danger', 'gốc từ']
    ],
    volunteer: [
      ['volunteer', 'N', '/ˌvɒl.ənˈtɪər/', 'tình nguyện viên', 'a person who freely offers to take part in an enterprise', 'gốc từ (N/V)'],
      ['volunteer', 'V', '/ˌvɒl.ənˈtɪər/', 'tình nguyện làm gì', 'to freely offer to do something', 'gốc từ (N/V)'],
      ['voluntary', 'Adj', '/ˈvɒl.ən.tər.i/', 'tự nguyện, tình nguyện', 'done, given, or acting of one’s own free will', 'volunt- + -ary'],
      ['voluntarily', 'Adv', '/ˈvɒl.ən.tər.əl.i/', 'một cách tự nguyện', 'of one’s own free will', 'voluntary + -ly']
    ],
    anxious: [
      ['anxiety', 'N', '/æŋˈzaɪ.ə.ti/', 'sự lo âu, lo lắng', 'a feeling of worry, nervousness, or unease', 'anxi- + -ety'],
      ['anxious', 'Adj', '/ˈæŋk.ʃəs/', 'lo lắng, bồn chồn', 'experiencing worry, unease, or nervousness', 'gốc từ'],
      ['anxiously', 'Adv', '/ˈæŋk.ʃəs.li/', 'một cách lo lắng', 'in a manner resulting from or revealing anxiety', 'anxious + -ly']
    ],
    disappoint: [
      ['disappointment', 'N', '/ˌdɪs.əˈpɔɪnt.mənt/', 'sự thất vọng', 'sadness or displeasure caused by non-fulfillment of hopes', 'disappoint + -ment'],
      ['disappoint', 'V', '/ˌdɪs.əˈpɔɪnt/', 'làm thất vọng', 'to fail to fulfill the hopes or expectations of', 'gốc từ'],
      ['disappointed', 'Adj', '/ˌdɪs.əˈpɔɪn.tɪd/', 'cảm thấy thất vọng', 'sad or displeased because someone or something failed to fulfill hopes', 'disappoint + -ed'],
      ['disappointing', 'Adj', '/ˌdɪs.əˈpɔɪn.tɪŋ/', 'gây thất vọng', 'failing to fulfill someone’s hopes or expectations', 'disappoint + -ing'],
      ['disappointingly', 'Adv', '/ˌdɪs.əˈpɔɪn.tɪŋ.li/', 'một cách đáng thất vọng', 'in a way that fails to fulfill hopes or expectations', 'disappointing + -ly']
    ],
    embarrass: [
      ['embarrassment', 'N', '/ɪmˈbær.əs.mənt/', 'sự xấu hổ, lúng túng', 'a feeling of self-consciousness, shame, or awkwardness', 'embarrass + -ment'],
      ['embarrass', 'V', '/ɪmˈbær.əs/', 'làm xấu hổ, ngại ngùng', 'to cause someone to feel awkward, self-conscious, or ashamed', 'gốc từ'],
      ['embarrassed', 'Adj', '/ɪmˈbær.əst/', 'cảm thấy xấu hổ, ngượng', 'feeling or showing embarrassment', 'embarrass + -ed'],
      ['embarrassing', 'Adj', '/ɪmˈbær.ə.sɪŋ/', 'gây xấu hổ, khó xử', 'causing embarrassment', 'embarrass + -ing']
    ],
    frustrate: [
      ['frustration', 'N', '/frʌsˈtreɪ.ʃən/', 'sự bực bội, nản lòng', 'the feeling of being upset or annoyed due to inability to achieve something', 'frustrate + -ion'],
      ['frustrate', 'V', '/frʌsˈtreɪt/', 'làm bực bội, làm nản lòng', 'to prevent a plan or attempted action from progressing or succeeding', 'gốc từ'],
      ['frustrated', 'Adj', '/frʌsˈtreɪ.tɪd/', 'cảm thấy bực bội, nản', 'feeling or expressing distress and annoyance', 'frustrate + -ed'],
      ['frustrating', 'Adj', '/frʌsˈtreɪ.tɪŋ/', 'gây bực bội, khó chịu', 'causing annoyance or upset because of an inability to change something', 'frustrate + -ing']
    ],
    relieve: [
      ['relief', 'N', '/rɪˈliːf/', 'sự nhẹ nhõm, giải tỏa', 'a feeling of reassurance and relaxation following release from anxiety', 'danh từ tương ứng'],
      ['relieve', 'V', '/rɪˈliːv/', 'làm dịu đi, giảm nhẹ', 'to cause pain, distress, or difficulty to become less severe', 'gốc từ'],
      ['relieved', 'Adj', '/rɪˈliːvd/', 'cảm thấy nhẹ nhõm', 'no longer feeling distressed or anxious; reassured', 'relieve + -ed']
    ],
    addict: [
      ['addiction', 'N', '/əˈdɪk.ʃən/', 'chứng nghiện, sự đam mê quá mức', 'the fact or condition of being addicted to a particular substance or activity', 'addict + -ion'],
      ['addict', 'N', '/ˈæd.ɪkt/', 'người nghiện', 'a person who is addicted to a particular substance or activity', 'gốc từ'],
      ['addicted', 'Adj', '/əˈdɪk.tɪd/', 'bị nghiện', 'physically and mentally dependent on a particular substance or activity', 'addict + -ed'],
      ['addictive', 'Adj', '/əˈdɪk.tɪv/', 'gây nghiện', 'causing or likely to cause someone to become addicted', 'addict + -ive']
    ],
    balance: [
      ['balance', 'N', '/ˈbæl.əns/', 'sự cân bằng', 'an even distribution of weight or elements', 'gốc từ (N/V)'],
      ['balance', 'V', '/ˈbæl.əns/', 'cân bằng, giữ thăng bằng', 'to keep or put in a steady position so it does not fall', 'gốc từ (N/V)'],
      ['balanced', 'Adj', '/ˈbæl.ənst/', 'cân bằng, hài hòa', 'keeping or showing a balance; arranged in good proportions', 'balance + -ed'],
      ['imbalanced', 'Adj', '/ɪmˈbæl.ənst/', 'mất cân bằng', 'lacking balance; out of proportion', 'im- + balanced']
    ],
    disaster: [
      ['disaster', 'N', '/dɪˈzɑː.stər/', 'thảm họa, tai họa', 'a sudden accident or natural catastrophe causing great damage', 'gốc từ'],
      ['disastrous', 'Adj', '/dɪˈzɑː.strəs/', 'thảm khốc, tai hại', 'causing great damage', 'disaster + -ous'],
      ['disastrously', 'Adv', '/dɪˈzɑː.strəs.li/', 'một cách thảm khốc', 'in a way that causes great damage', 'disastrous + -ly']
    ],
    obese: [
      ['obesity', 'N', '/əʊˈbiː.sə.ti/', 'bệnh béo phì', 'the state of being grossly fat or overweight', 'obese + -ity'],
      ['obese', 'Adj', '/əʊˈbiːs/', 'béo phì', 'grossly fat or overweight', 'gốc từ']
    ]
  };

  // Build normalized family map & reverse word -> root index
  const FAMILIES = {};
  const WORD_TO_ROOT = {};

  function normWord(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/[“”‘’]/g, "'")
      .replace(/[.!?…,:;]+$/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function normPos(p) {
    const k = String(p || '').trim().toLowerCase();
    if (k === 'n' || k.startsWith('noun')) return 'N';
    if (k === 'v' || k.startsWith('verb')) return 'V';
    if (k === 'adj' || k.startsWith('adj')) return 'Adj';
    if (k === 'adv' || k.startsWith('adv')) return 'Adv';
    return 'N';
  }

  Object.entries(RAW_FAMILIES).forEach(([root, rows]) => {
    const r = normWord(root);
    const entries = rows.map(([word, pos, ipa, meaning, definition, formation]) => ({
      word: String(word).trim(),
      pos: normPos(pos),
      ipa: String(ipa || '').trim(),
      meaning: String(meaning || '').trim(),
      definition: String(definition || '').trim(),
      formation: String(formation || '').trim()
    }));
    FAMILIES[r] = entries;
    WORD_TO_ROOT[r] = r;
    entries.forEach(e => {
      const k = normWord(e.word);
      if (k && !WORD_TO_ROOT[k]) WORD_TO_ROOT[k] = r;
    });
  });

  function escH(s) {
    return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function getItemsList() {
    return (typeof items !== 'undefined' && Array.isArray(items)) ? items : [];
  }

  function findVocabItem(word) {
    const k = normWord(word);
    if (!k) return null;
    return getItemsList().find(x => x && (!x.lang || x.lang === 'en') && normWord(x.phrase) === k) || null;
  }

  function parseWF(item) {
    if (!item || !item.wordFamily) return null;
    try {
      const obj = typeof item.wordFamily === 'string' ? JSON.parse(item.wordFamily) : item.wordFamily;
      if (obj && Array.isArray(obj.entries)) return obj;
    } catch (e) {}
    return null;
  }

  function sortEntries(entries) {
    return [...entries].sort((a, b) => {
      const pa = POS_ORDER[normPos(a.pos)] || 9;
      const pb = POS_ORDER[normPos(b.pos)] || 9;
      if (pa !== pb) return pa - pb;
      return String(a.word || '').localeCompare(String(b.word || ''));
    });
  }

  function dedupeEntries(entries) {
    const seen = new Set();
    const out = [];
    for (const e of entries) {
      if (!e || !String(e.word || '').trim()) continue;
      const pos = normPos(e.pos);
      const key = normWord(e.word) + '|' + pos;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({
        word: String(e.word).trim(),
        pos,
        ipa: String(e.ipa || '').trim(),
        meaning: String(e.meaning || '').trim(),
        definition: String(e.definition || '').trim(),
        formation: String(e.formation || '').trim()
      });
    }
    return sortEntries(out);
  }

  // Extract a clean single English word candidate from a phrase (skip sentences & multi-word idioms)
  function singleEnglishWord(item) {
    if (!item || (item.lang && item.lang !== 'en') || item.kind === 'Mẫu câu') return '';
    const k = normWord(item.phrase);
    if (!k || k.includes(' ')) return '';
    if (!/^[a-z][a-z-]{1,30}$/.test(k)) return '';
    return k;
  }

  // Find if any existing vocabulary item already has a family containing `word` (supports custom user families!)
  function findExistingFamilyInItems(word, rootHint) {
    const k = normWord(word);
    const list = getItemsList();
    // Prefer a userLocked sibling if present
    let fallback = null;
    for (const it of list) {
      if (!it || (it.lang && it.lang !== 'en')) continue;
      const wf = parseWF(it);
      if (!wf) continue;
      const matchRoot = rootHint && normWord(wf.root) === normWord(rootHint);
      const matchEntry = wf.entries.some(e => normWord(e.word) === k);
      if (matchRoot || matchEntry) {
        if (wf.userLocked) return wf;
        if (!fallback) fallback = wf;
      }
    }
    return fallback;
  }

  // Core detection: returns { root, entries, userLocked, unlinked } or null (NEVER fabricates fake words)
  function detectFamilyForItem(item) {
    const w = singleEnglishWord(item);
    if (!w) return null;

    const dictRoot = WORD_TO_ROOT[w] || '';
    const siblingWF = findExistingFamilyInItems(w, dictRoot);

    if (siblingWF && siblingWF.userLocked) {
      // Respect user-edited family group
      const unlinked = Array.isArray(siblingWF.unlinked) ? siblingWF.unlinked.map(normWord) : [];
      if (unlinked.includes(w)) return null;
      return {
        root: siblingWF.root || dictRoot || w,
        userLocked: true,
        entries: dedupeEntries(siblingWF.entries),
        unlinked: siblingWF.unlinked || [],
        updatedAt: siblingWF.updatedAt || new Date().toISOString()
      };
    }

    if (dictRoot && FAMILIES[dictRoot]) {
      const base = FAMILIES[dictRoot].map(e => ({ ...e }));
      // Merge any custom sibling entries if sibling had extra words
      const merged = siblingWF ? dedupeEntries([...base, ...siblingWF.entries]) : dedupeEntries(base);
      return {
        root: dictRoot,
        userLocked: false,
        entries: merged,
        unlinked: [],
        updatedAt: new Date().toISOString()
      };
    }

    if (siblingWF) {
      return {
        root: siblingWF.root || w,
        userLocked: !!siblingWF.userLocked,
        entries: dedupeEntries(siblingWF.entries),
        unlinked: siblingWF.unlinked || [],
        updatedAt: new Date().toISOString()
      };
    }

    return null;
  }

  // Attach or refresh Word Family on a single item without touching meaning/pronunciation or overwriting userLocked
  function attachToItem(item, { force = false } = {}) {
    if (!item || (item.lang && item.lang !== 'en')) return false;
    const existing = parseWF(item);
    if (existing && existing.userLocked && !force) return false;

    const detected = detectFamilyForItem(item);
    if (!detected) return false;

    const nextStr = JSON.stringify(detected);
    if (item.wordFamily === nextStr && item.wordFamilyRoot === detected.root) return false;

    item.wordFamilyRoot = detected.root;
    item.wordFamily = nextStr;
    item.updatedAt = new Date().toISOString();
    return true;
  }

  // Optional non-blocking DictionaryAPI enrichment ONLY for the word's own real POS(s) when not in curated dict
  async function tryOnlinePosOnly(item) {
    const w = singleEnglishWord(item);
    if (!w || WORD_TO_ROOT[w] || parseWF(item) || !navigator.onLine) return;
    try {
      const r = await fetch('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(w));
      if (!r.ok) return;
      const data = await r.json();
      const first = Array.isArray(data) ? data[0] : null;
      if (!first || !Array.isArray(first.meanings)) return;
      // Re-check userLocked before writing
      const fresh = getItemsList().find(x => x && x.id === item.id);
      if (!fresh) return;
      const cur = parseWF(fresh);
      if (cur && cur.userLocked) return;

      const ipa = first.phonetic || (first.phonetics || []).map(p => p.text).find(Boolean) || fresh.pronunciation || '';
      const entries = [];
      const seenPos = new Set();
      for (const m of first.meanings) {
        const rawPos = String(m.partOfSpeech || '').toLowerCase();
        if (!['noun', 'verb', 'adjective', 'adverb'].includes(rawPos)) continue;
        const pos = normPos(rawPos);
        if (seenPos.has(pos)) continue;
        seenPos.add(pos);
        const def0 = (m.definitions && m.definitions[0] && m.definitions[0].definition) ? m.definitions[0].definition : '';
        entries.push({
          word: fresh.phrase.trim(),
          pos,
          ipa,
          meaning: fresh.meaning || '',
          definition: def0,
          formation: 'từ gốc'
        });
      }
      if (!entries.length) return;
      const wfObj = {
        root: w,
        userLocked: false,
        entries: dedupeEntries(entries),
        unlinked: [],
        updatedAt: new Date().toISOString()
      };
      fresh.wordFamilyRoot = w;
      fresh.wordFamily = JSON.stringify(wfObj);
      fresh.updatedAt = new Date().toISOString();
      if (typeof persist === 'function') persist();
      if (typeof window.refreshDetail === 'function') window.refreshDetail();
    } catch (e) {
      // Silent fallback when offline or word not in DictionaryAPI
    }
  }

  // Called automatically whenever a new word is added via add()
  function onWordAdded(item) {
    if (!item || (item.lang && item.lang !== 'en')) return false;
    const changed = attachToItem(item, { force: false });
    if (changed) {
      if (typeof persist === 'function') persist();
      if (typeof render === 'function') render();
    } else if (!parseWF(item)) {
      tryOnlinePosOnly(item);
    }
    return changed;
  }

  // Idempotent legacy backfill across all existing English Vocabulary items
  let _backfilling = false;
  function backfillAll({ notify = false } = {}) {
    if (_backfilling) return 0;
    const list = getItemsList();
    if (!list.length) return 0;
    _backfilling = true;
    let updated = 0;
    let linkedCount = 0;
    try {
      for (let i = 0; i < list.length; i++) {
        const it = list[i];
        if (!it || (it.lang && it.lang !== 'en')) continue;
        const existing = parseWF(it);
        if (existing && existing.userLocked) {
          linkedCount++;
          continue;
        }
        if (attachToItem(it, { force: false })) {
          updated++;
        }
        if (it.wordFamilyRoot) linkedCount++;
      }
      if (updated > 0 && typeof persist === 'function') {
        persist();
      }
    } finally {
      _backfilling = false;
    }
    if (notify) {
      const msg = updated > 0
        ? `🧬 Đã liên kết Word Family cho ${updated} từ mới (tổng ${linkedCount} từ có Họ từ).`
        : `🧬 Kho từ vựng đã được cập nhật đầy đủ (${linkedCount} từ có Họ từ, không có trùng lặp).`;
      if (window.SWM && SWM.toast) SWM.toast(msg, 'ok');
    }
    return updated;
  }

  // Add a single missing Word Family member into items[] without creating duplicates
  function addFamilyMemberToVocab(sourceItemId, word, pos) {
    const list = getItemsList();
    const existing = findVocabItem(word);
    if (existing) {
      // Already exists -> link if needed and open it
      if (!existing.wordFamilyRoot) {
        attachToItem(existing, { force: false });
        if (typeof persist === 'function') persist();
      }
      if (window.SWM && SWM.toast) SWM.toast(`"${existing.phrase}" đã có trong Kho từ vựng — đã liên kết tự động.`, 'ok');
      if (typeof window.refreshDetail === 'function') window.refreshDetail();
      return existing;
    }

    const srcItem = list.find(x => x && x.id === sourceItemId) || null;
    const srcWF = srcItem ? parseWF(srcItem) : null;
    const root = (srcWF && srcWF.root) || WORD_TO_ROOT[normWord(word)] || normWord(word);
    const entry = (srcWF && srcWF.entries.find(e => normWord(e.word) === normWord(word) && normPos(e.pos) === normPos(pos)))
      || (srcWF && srcWF.entries.find(e => normWord(e.word) === normWord(word)))
      || (FAMILIES[root] && FAMILIES[root].find(e => normWord(e.word) === normWord(word)))
      || { word, pos: normPos(pos), ipa: '', meaning: '', definition: '', formation: '' };

    const now = new Date().toISOString();
    const id = (typeof makeId === 'function') ? makeId() : (Date.now() + '-' + Math.random().toString(36).slice(2));
    const wfObj = srcWF
      ? { ...srcWF, updatedAt: now }
      : (FAMILIES[root] ? { root, userLocked: false, entries: dedupeEntries(FAMILIES[root]), unlinked: [], updatedAt: now } : null);

    const newItem = {
      id,
      lang: 'en',
      kind: 'Từ / cụm từ',
      phrase: entry.word,
      meaning: entry.meaning || '',
      pronunciation: entry.ipa || '',
      definition: entry.definition ? `(${POS_META[normPos(entry.pos)]?.label || entry.pos}) ${entry.definition}` : '',
      source: 'Word Family',
      title: root ? `Word Family: ${root.toUpperCase()}` : '',
      chapter: '',
      context: '',
      url: '',
      notes: entry.formation ? `Cấu tạo từ: ${entry.formation}` : '',
      synonyms: '',
      antonyms: '',
      idioms: '',
      speaking: '',
      writing: '',
      example: '',
      topic: srcItem && srcItem.topic ? srcItem.topic : '',
      status: entry.meaning ? 'done' : 'pending',
      vtype: 'word',
      wordFamilyRoot: wfObj ? wfObj.root : root,
      wordFamily: wfObj ? JSON.stringify(wfObj) : '',
      createdAt: now,
      updatedAt: now
    };

    list.unshift(newItem);
    if (typeof persist === 'function') persist();
    if (typeof render === 'function') render();
    if (typeof window.refreshDetail === 'function') window.refreshDetail();
    if (window.SWM && SWM.toast) SWM.toast(`＋ Đã thêm "${newItem.phrase}" (${normPos(entry.pos)}) vào Kho từ vựng ♡`, 'ok');
    return newItem;
  }

  // Render Word Family card inside Vocabulary Detail Dialog (#dlg)
  function renderDetailSection(item) {
    if (!item || (item.lang && item.lang !== 'en') || item.kind === 'Mẫu câu') return '';

    let wf = parseWF(item);
    // Live fallback lookup for guest / freshly loaded items without mutating if not needed
    if (!wf) {
      const detected = detectFamilyForItem(item);
      if (detected) wf = detected;
    }

    const canManage = true;
    const isSingle = !!singleEnglishWord(item);

    if (!wf || !wf.entries || !wf.entries.length) {
      if (!isSingle) return '';
      return `<div class="sec swm-wf-sec" data-wf-item="${escH(item.id)}">
        <div class="swm-wf-head">
          <h4>🧬 Word Family (Họ từ)</h4>
          <button type="button" class="soft swm-xs-btn" data-wf-edit="${escH(item.id)}">＋ Tạo / Liên kết Họ từ</button>
        </div>
        <p class="small" style="margin:4px 0 0;color:var(--muted)">Từ này chưa có dạng biến đổi họ từ chuẩn trong từ điển (hệ thống không tự chế từ không tồn tại). Bạn có thể tự bổ sung nếu cần.</p>
      </div>`;
    }

    const entries = sortEntries(wf.entries);
    const inVocabCount = new Set(entries.map(e => normWord(e.word)).filter(w => !!findVocabItem(w))).size;
    const uniqueWordsCount = new Set(entries.map(e => normWord(e.word))).size;
    const lockBadge = wf.userLocked
      ? `<span class="swm-wf-lock" title="Đã chỉnh sửa thủ công — tự động quét sẽ không ghi đè">🔒 Đã tùy chỉnh</span>`
      : `<span class="swm-wf-auto">✨ Tự động</span>`;

    const rowsHtml = entries.map(e => {
      const pos = normPos(e.pos);
      const pm = POS_META[pos] || POS_META.N;
      const found = findVocabItem(e.word);
      const isCurrent = found && found.id === item.id;
      const liveIpa = (found && found.pronunciation) ? found.pronunciation : e.ipa;
      const liveMean = (found && found.meaning) ? found.meaning : e.meaning;

      const wordCell = found
        ? `<button type="button" class="swm-wf-word-lnk${isCurrent ? ' is-cur' : ''}" data-wf-open="${escH(found.id)}" title="${isCurrent ? 'Từ đang xem' : 'Mở chi tiết từ này trong Kho'}">${escH(e.word)}</button>`
        : `<span class="swm-wf-word-txt">${escH(e.word)}</span>`;

      const statusCell = isCurrent
        ? `<span class="swm-wf-st cur">📍 Đang xem</span>`
        : (found
            ? `<button type="button" class="swm-wf-st saved" data-wf-open="${escH(found.id)}">✅ Trong kho</button>`
            : `<button type="button" class="swm-wf-st add" data-wf-add="${escH(item.id)}" data-wf-word="${escH(e.word)}" data-wf-pos="${escH(pos)}">＋ Thêm vào Kho</button>`);

      return `<tr class="${isCurrent ? 'swm-wf-row-cur' : ''}">
        <td><span class="swm-pos-pill ${pm.cls}">${pm.short}</span></td>
        <td>
          <div class="swm-wf-word-line">
            ${wordCell}
            <button type="button" class="icon swm-wf-spk" data-say="${escH(e.word)}" data-lang="en" aria-label="Phát âm ${escH(e.word)}">🔊</button>
          </div>
          ${liveIpa ? `<div class="swm-wf-ipa">${escH(liveIpa)}</div>` : ''}
          ${e.formation ? `<div class="swm-wf-form">${escH(e.formation)}</div>` : ''}
        </td>
        <td>
          <div class="swm-wf-mean">${escH(liveMean || '—')}</div>
          ${e.definition ? `<div class="swm-wf-def">${escH(e.definition)}</div>` : ''}
        </td>
        <td class="swm-wf-act-td">${statusCell}</td>
      </tr>`;
    }).join('');

    return `<div class="sec swm-wf-sec" data-wf-item="${escH(item.id)}">
      <div class="swm-wf-head">
        <div>
          <h4>🧬 Word Family: <span class="swm-wf-root">${escH((wf.root || item.phrase).toUpperCase())}</span> ${lockBadge}</h4>
          <div class="small" style="color:var(--muted)">Đã lưu ${inVocabCount}/${uniqueWordsCount} từ trong Kho · Bấm vào từ đã lưu để mở nhanh, hoặc bấm "＋ Thêm vào Kho" để lưu thêm.</div>
        </div>
        ${canManage ? `<button type="button" class="soft swm-xs-btn" data-wf-edit="${escH(item.id)}">✏️ Sửa / Quản lý</button>` : ''}
      </div>
      <div class="swm-wf-table-wrap">
        <table class="swm-wf-table">
          <thead>
            <tr>
              <th>Loại từ</th>
              <th>Từ vựng &amp; IPA</th>
              <th>Nghĩa &amp; Giải thích</th>
              <th>Kho từ vựng</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
    </div>`;
  }

  // ===== Word Family Editor Modal (#swmWfEditDlg) =====
  let editDlg = null;
  let editState = null;

  function ensureEditDialog() {
    if (editDlg) return editDlg;
    editDlg = document.createElement('dialog');
    editDlg.id = 'swmWfEditDlg';
    editDlg.className = 'swm-wf-dlg';
    editDlg.setAttribute('aria-label', 'Quản lý Word Family');
    document.body.appendChild(editDlg);
    return editDlg;
  }

  function openEditor(itemId) {
    const item = getItemsList().find(x => x && x.id === itemId);
    if (!item) return;
    const cur = parseWF(item) || detectFamilyForItem(item) || {
      root: normWord(item.phrase),
      userLocked: false,
      entries: [{
        word: item.phrase.trim(),
        pos: 'N',
        ipa: item.pronunciation || '',
        meaning: item.meaning || '',
        definition: item.definition || '',
        formation: 'gốc từ'
      }],
      unlinked: []
    };

    editState = {
      itemId: item.id,
      root: cur.root || normWord(item.phrase),
      entries: cur.entries.map(e => ({ ...e })),
      unlinked: Array.isArray(cur.unlinked) ? [...cur.unlinked] : []
    };

    renderEditor();
    ensureEditDialog().showModal();
  }

  function renderEditor() {
    const d = ensureEditDialog();
    const rows = editState.entries.map((e, idx) => `
      <div class="swm-wf-ed-row" data-idx="${idx}">
        <select class="wf-ed-pos" aria-label="Loại từ">
          <option value="N" ${normPos(e.pos) === 'N' ? 'selected' : ''}>N</option>
          <option value="V" ${normPos(e.pos) === 'V' ? 'selected' : ''}>V</option>
          <option value="Adj" ${normPos(e.pos) === 'Adj' ? 'selected' : ''}>Adj</option>
          <option value="Adv" ${normPos(e.pos) === 'Adv' ? 'selected' : ''}>Adv</option>
        </select>
        <input class="wf-ed-word" placeholder="Từ tiếng Anh" value="${escH(e.word)}">
        <input class="wf-ed-ipa" placeholder="IPA (/.../)" value="${escH(e.ipa)}">
        <input class="wf-ed-mean" placeholder="Nghĩa tiếng Việt" value="${escH(e.meaning)}">
        <input class="wf-ed-form" placeholder="Cấu tạo (+ful, -ly...)" value="${escH(e.formation)}">
        <button type="button" class="icon wf-ed-rm" data-rm="${idx}" title="Gỡ khỏi Họ từ">✕</button>
      </div>
    `).join('');

    d.innerHTML = `
      <div class="swm-wf-ed-head">
        <h3>🧬 Chỉnh sửa Word Family</h3>
        <button type="button" class="icon" id="wfEdClose" aria-label="Đóng">✕</button>
      </div>
      <p class="small" style="margin:4px 0 10px;color:var(--muted)">Khi bạn lưu thủ công, Họ từ này sẽ được khóa bảo vệ (🔒) để quá trình quét tự động không ghi đè chỉnh sửa của bạn.</p>
      <div class="field" style="margin-bottom:10px">
        <label>Gốc từ (Root)</label>
        <input id="wfEdRoot" value="${escH(editState.root)}" placeholder="vd: success, system">
      </div>
      <div class="swm-wf-ed-list" id="wfEdList">${rows}</div>
      <div class="row" style="margin-top:10px;justify-content:space-between;flex-wrap:wrap;gap:8px">
        <div class="row" style="gap:6px">
          <button type="button" class="soft" id="wfEdAddRow">＋ Thêm dạng từ</button>
          <button type="button" class="secondary" id="wfEdReset">↺ Quét lại tự động</button>
        </div>
        <div class="row" style="gap:6px">
          <button type="button" class="secondary" id="wfEdCancel">Hủy</button>
          <button type="button" id="wfEdSave">💾 Lưu Họ từ</button>
        </div>
      </div>
    `;

    const syncDomToState = () => {
      const rootIn = d.querySelector('#wfEdRoot');
      if (rootIn) editState.root = normWord(rootIn.value) || editState.root;
      const domRows = [...d.querySelectorAll('.swm-wf-ed-row')];
      editState.entries = domRows.map((row, idx) => ({
        pos: normPos(row.querySelector('.wf-ed-pos').value),
        word: row.querySelector('.wf-ed-word').value.trim(),
        ipa: row.querySelector('.wf-ed-ipa').value.trim(),
        meaning: row.querySelector('.wf-ed-mean').value.trim(),
        definition: (editState.entries[idx] && editState.entries[idx].definition) || '',
        formation: row.querySelector('.wf-ed-form').value.trim()
      }));
    };

    d.querySelector('#wfEdClose').onclick = () => d.close();
    d.querySelector('#wfEdCancel').onclick = () => d.close();

    d.querySelector('#wfEdAddRow').onclick = () => {
      syncDomToState();
      editState.entries.push({ word: '', pos: 'N', ipa: '', meaning: '', definition: '', formation: '' });
      renderEditor();
      const inputs = d.querySelectorAll('.wf-ed-word');
      if (inputs.length) inputs[inputs.length - 1].focus();
    };

    d.querySelectorAll('.wf-ed-rm').forEach(btn => {
      btn.onclick = () => {
        syncDomToState();
        const idx = +btn.dataset.rm;
        const removed = editState.entries[idx];
        if (removed && removed.word) {
          const rw = normWord(removed.word);
          if (rw && !editState.unlinked.includes(rw)) editState.unlinked.push(rw);
        }
        editState.entries.splice(idx, 1);
        renderEditor();
      };
    });

    d.querySelector('#wfEdReset').onclick = () => {
      const item = getItemsList().find(x => x && x.id === editState.itemId);
      if (!item) return;
      const w = singleEnglishWord(item);
      const dictRoot = WORD_TO_ROOT[w];
      if (!dictRoot || !FAMILIES[dictRoot]) {
        if (window.SWM && SWM.toast) SWM.toast('Từ này không có sẵn trong từ điển họ từ mặc định.', 'err');
        return;
      }
      editState.root = dictRoot;
      editState.entries = FAMILIES[dictRoot].map(e => ({ ...e }));
      editState.unlinked = [];
      renderEditor();
      if (window.SWM && SWM.toast) SWM.toast('Đã nạp lại gợi ý từ điển gốc — bấm "Lưu Họ từ" để áp dụng.', 'ok');
    };

    d.querySelector('#wfEdSave').onclick = () => {
      syncDomToState();
      const item = getItemsList().find(x => x && x.id === editState.itemId);
      if (!item) return d.close();

      const cleaned = dedupeEntries(editState.entries.filter(e => e.word));
      const root = normWord(editState.root) || normWord(item.phrase);
      const now = new Date().toISOString();
      const wfObj = {
        root,
        userLocked: true,
        entries: cleaned,
        unlinked: editState.unlinked,
        updatedAt: now
      };
      const wfJson = JSON.stringify(wfObj);

      // Save to current item
      item.wordFamilyRoot = root;
      item.wordFamily = wfJson;
      item.updatedAt = now;

      // Propagate consistently to linked sibling items in items[]
      const memberSet = new Set(cleaned.map(e => normWord(e.word)));
      getItemsList().forEach(sib => {
        if (!sib || sib.id === item.id || (sib.lang && sib.lang !== 'en')) return;
        const sw = normWord(sib.phrase);
        if (memberSet.has(sw) && !editState.unlinked.includes(sw)) {
          sib.wordFamilyRoot = root;
          sib.wordFamily = wfJson;
          sib.updatedAt = now;
        }
      });

      if (typeof persist === 'function') persist();
      if (typeof render === 'function') render();
      if (typeof window.refreshDetail === 'function') window.refreshDetail();
      d.close();
      if (window.SWM && SWM.toast) SWM.toast('💾 Đã lưu Word Family (đã khóa bảo vệ chỉnh sửa thủ công 🔒).', 'ok');
    };
  }

  // Global delegated click handlers for Word Family actions inside #dlg
  document.addEventListener('click', e => {
    const openBtn = e.target.closest('[data-wf-open]');
    if (openBtn) {
      e.preventDefault();
      const id = openBtn.dataset.wfOpen;
      if (typeof window.openVocabDetail === 'function') {
        window.openVocabDetail(id);
      }
      return;
    }

    const addBtn = e.target.closest('[data-wf-add]');
    if (addBtn) {
      e.preventDefault();
      addFamilyMemberToVocab(addBtn.dataset.wfAdd, addBtn.dataset.wfWord, addBtn.dataset.wfPos);
      return;
    }

    const editBtn = e.target.closest('[data-wf-edit]');
    if (editBtn) {
      e.preventDefault();
      openEditor(editBtn.dataset.wfEdit);
      return;
    }

    const scanBtn = e.target.closest('#swmWfBackfillBtn');
    if (scanBtn) {
      e.preventDefault();
      backfillAll({ notify: true });
      if (typeof render === 'function') render();
    }
  });

  // Inject "🧬 Quét Word Family" button cleanly into Vocabulary Hub toolbar (idempotent)
  function injectBackfillButton() {
    const lib = document.getElementById('libraryView');
    if (!lib || document.getElementById('swmWfBackfillBtn')) return;
    const tb = lib.querySelector('.toolbar');
    if (!tb) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'swmWfBackfillBtn';
    btn.className = 'soft swm-xs-btn';
    btn.title = 'Tự động quét & liên kết Word Family cho kho từ vựng hiện có (không ghi đè chỉnh sửa thủ công)';
    btn.textContent = '🧬 Quét Word Family';
    tb.appendChild(btn);
  }

  // Boot: run idempotent backfill once, hook window.render for post-cloud hydration
  setTimeout(() => {
    backfillAll({ notify: false });
    injectBackfillButton();
  }, 120);

  const _origRender = window.render;
  if (typeof _origRender === 'function') {
    window.render = function () {
      _origRender();
      injectBackfillButton();
    };
  }

  window.SWM_WORD_FAMILY = {
    FAMILIES,
    WORD_TO_ROOT,
    detectFamilyForItem,
    attachToItem,
    onWordAdded,
    backfillAll,
    addFamilyMemberToVocab,
    renderDetailSection,
    openEditor,
    parseWF
  };
})();
