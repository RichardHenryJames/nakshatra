/** Tarot (Major Arcana) and numerology text. Loaded with those screens only. */

export interface TarotCard { name: string; keywords: string; meaning: string; reflect: string }
export interface NumberMeaning { title: string; text: string }

export interface Mystic {
  tarot: TarotCard[];
  numbers: Record<number, NumberMeaning>;
  years: string[];
}

export const mysticEn: Mystic = {
  tarot: [
    { name: 'The Fool', keywords: 'new start · trust · curiosity', meaning: 'A fresh chapter is open. Take the first step with an open mind, while watching where you place your feet.', reflect: 'What would you try if you were not afraid of looking new at it?' },
    { name: 'The Magician', keywords: 'skill · focus · action', meaning: 'You have more tools than you think. Put your attention on one goal and use what is already in your hands.', reflect: 'Which strength are you not using yet?' },
    { name: 'The High Priestess', keywords: 'intuition · quiet · depth', meaning: 'Not everything needs an answer today. Listen to what you already sense before you decide.', reflect: 'What does your gut say when the noise stops?' },
    { name: 'The Empress', keywords: 'care · creativity · abundance', meaning: 'Things grow when you nurture them. Make, cook, plant or simply be kind, starting with yourself.', reflect: 'What deserves more of your care this week?' },
    { name: 'The Emperor', keywords: 'order · leadership · boundaries', meaning: 'Structure helps now. Set a clear plan, keep your word and hold a fair boundary.', reflect: 'Where would a simple rule make life easier?' },
    { name: 'The Hierophant', keywords: 'tradition · learning · guidance', meaning: 'Seek wisdom from a teacher, elder or a practice that has stood the test of time.', reflect: 'Whose advice would you trust on this?' },
    { name: 'The Lovers', keywords: 'connection · choice · honesty', meaning: 'A choice made from the heart matters now. Be honest about what you value, in love or in work.', reflect: 'Does this choice match who you want to be?' },
    { name: 'The Chariot', keywords: 'drive · direction · control', meaning: 'Momentum is on your side if you steer. Pick a direction and keep your emotions in the passenger seat.', reflect: 'What is pulling you two ways, and which one wins?' },
    { name: 'Strength', keywords: 'patience · courage · gentleness', meaning: 'Calm courage beats force. Meet a difficult moment with patience and a soft voice.', reflect: 'Where can you be firm and gentle at the same time?' },
    { name: 'The Hermit', keywords: 'reflection · solitude · insight', meaning: 'Step back from the crowd for a while. A little quiet brings the clarity you are looking for.', reflect: 'When did you last give yourself time alone?' },
    { name: 'Wheel of Fortune', keywords: 'change · cycles · luck', meaning: 'Things are turning. Stay flexible and ready to use an opening when it comes.', reflect: 'What cycle are you ready to break or begin?' },
    { name: 'Justice', keywords: 'fairness · truth · balance', meaning: 'Look at the facts evenly. Honest dealings now bring a clean result.', reflect: 'What would a fair outsider say?' },
    { name: 'The Hanged Man', keywords: 'pause · new view · letting go', meaning: 'A pause is not a failure. See the problem from the other side before you act.', reflect: 'What changes if you stop pushing for a moment?' },
    { name: 'Death (Transformation)', keywords: 'ending · renewal · release', meaning: 'An old phase is closing so a new one can open. This card speaks of change, never of physical death.', reflect: 'What are you ready to leave behind?' },
    { name: 'Temperance', keywords: 'balance · healing · patience', meaning: 'Mix things in the right measure. Moderation and a steady pace serve you well.', reflect: 'Which part of your day needs more balance?' },
    { name: 'The Devil', keywords: 'attachment · habit · awareness', meaning: 'Notice what holds you: a habit, a screen, a worry. Seeing it clearly is the first way out.', reflect: 'What would you like to have less power over you?' },
    { name: 'The Tower', keywords: 'sudden change · truth · rebuild', meaning: 'Something shaky may show itself. It clears the ground for a sturdier foundation.', reflect: 'What truth have you been avoiding?' },
    { name: 'The Star', keywords: 'hope · healing · inspiration', meaning: 'Hope returns. Rest, refill and let yourself believe in a good next step.', reflect: 'What are you quietly hoping for?' },
    { name: 'The Moon', keywords: 'dreams · uncertainty · feelings', meaning: 'Not everything is as it looks. Move slowly and check the facts before reacting.', reflect: 'Is this fear a fact or a shadow?' },
    { name: 'The Sun', keywords: 'joy · clarity · success', meaning: 'A bright, open card. Share your warmth and enjoy what is going well.', reflect: 'What can you celebrate today?' },
    { name: 'Judgement', keywords: 'awakening · review · calling', meaning: 'Time to take stock. Forgive the past version of you and answer what calls you now.', reflect: 'What have you learnt that you want to use?' },
    { name: 'The World', keywords: 'completion · wholeness · reward', meaning: 'A circle is completing. Finish well, thank those who helped and look ahead.', reflect: 'What are you proud of finishing?' },
  ],
  numbers: {
    1: { title: 'The Leader', text: 'Independent, original and driven. You do best when you start things and stand on your own feet.' },
    2: { title: 'The Peacemaker', text: 'Sensitive, cooperative and tactful. Partnership brings out your best.' },
    3: { title: 'The Creator', text: 'Expressive, joyful and social. Words, art and company light you up.' },
    4: { title: 'The Builder', text: 'Practical, loyal and hard-working. You turn plans into solid results.' },
    5: { title: 'The Explorer', text: 'Curious, adaptable and free-spirited. Variety keeps you alive.' },
    6: { title: 'The Nurturer', text: 'Responsible, caring and fair. Home and community matter to you.' },
    7: { title: 'The Seeker', text: 'Thoughtful, analytical and spiritual. You want to know why.' },
    8: { title: 'The Achiever', text: 'Ambitious, capable and strategic. You handle money and authority well.' },
    9: { title: 'The Giver', text: 'Compassionate, idealistic and wise. Serving something bigger fulfils you.' },
    11: { title: 'The Visionary (master number)', text: 'Highly intuitive and inspiring. Ground your big ideas in daily practice.' },
    22: { title: 'The Master Builder (master number)', text: 'Able to turn large visions into real structures. Take it one stone at a time.' },
    33: { title: 'The Teacher (master number)', text: 'Deep care and wisdom for others. Remember to care for yourself too.' },
  },
  years: [
    'A year to begin: plant seeds and take initiative.',
    'A year for patience and partnership: cooperate and listen.',
    'A year to express yourself: create, connect and enjoy.',
    'A year to build: routines, health and solid foundations.',
    'A year of change: travel, learn and stay flexible.',
    'A year for home and responsibility: care for people and commitments.',
    'A year to reflect: study, rest and look inward.',
    'A year of results: career, money and stepping up.',
    'A year to complete: let go, give back and prepare for renewal.',
  ],
};

export const mysticHi: Mystic = {
  tarot: [
    { name: 'द फ़ूल', keywords: 'नई शुरुआत · भरोसा · जिज्ञासा', meaning: 'एक नया अध्याय खुला है। खुले मन से पहला कदम बढ़ाएँ, पर ज़मीन देखकर।', reflect: 'अगर नया दिखने का डर न हो तो आप क्या आज़माएँगे?' },
    { name: 'द मैजिशियन', keywords: 'हुनर · ध्यान · कर्म', meaning: 'आपके पास सोच से ज़्यादा साधन हैं। एक लक्ष्य पर ध्यान दें और जो हाथ में है उसका उपयोग करें।', reflect: 'आपकी कौन सी ताकत अभी इस्तेमाल नहीं हो रही?' },
    { name: 'द हाई प्रीस्टेस', keywords: 'अंतर्ज्ञान · शांति · गहराई', meaning: 'हर बात का जवाब आज ज़रूरी नहीं। निर्णय से पहले अपने मन की सुनें।', reflect: 'शोर थमने पर आपका मन क्या कहता है?' },
    { name: 'द एम्प्रेस', keywords: 'देखभाल · रचनात्मकता · समृद्धि', meaning: 'जिसे पोषण मिलता है वह बढ़ता है। कुछ रचें, पकाएँ, लगाएँ या बस दयालु रहें, ख़ुद से शुरू करके।', reflect: 'इस हफ़्ते किसे आपकी ज़्यादा देखभाल चाहिए?' },
    { name: 'द एम्परर', keywords: 'व्यवस्था · नेतृत्व · सीमाएँ', meaning: 'अभी अनुशासन काम आएगा। साफ़ योजना बनाएँ, वचन निभाएँ और उचित सीमा तय करें।', reflect: 'कहाँ एक सीधा नियम जीवन आसान कर सकता है?' },
    { name: 'द हायरोफ़ेंट', keywords: 'परंपरा · सीख · मार्गदर्शन', meaning: 'किसी गुरु, बड़े या परखी हुई परंपरा से सलाह लें।', reflect: 'इस विषय पर आप किसकी सलाह पर भरोसा करेंगे?' },
    { name: 'द लवर्स', keywords: 'जुड़ाव · चुनाव · सच्चाई', meaning: 'दिल से किया चुनाव अभी अहम है। प्रेम हो या काम, अपने मूल्यों के प्रति सच्चे रहें।', reflect: 'क्या यह चुनाव उस इंसान जैसा है जो आप बनना चाहते हैं?' },
    { name: 'द चैरियट', keywords: 'जोश · दिशा · नियंत्रण', meaning: 'दिशा आपके हाथ में हो तो गति साथ देगी। लक्ष्य चुनें और भावनाओं को काबू में रखें।', reflect: 'क्या आपको दो तरफ़ खींच रहा है, और कौन जीतेगा?' },
    { name: 'स्ट्रेंथ', keywords: 'धैर्य · साहस · कोमलता', meaning: 'शांत साहस बल से बड़ा है। कठिन घड़ी का सामना धैर्य और मीठी वाणी से करें।', reflect: 'कहाँ आप दृढ़ भी रह सकते हैं और कोमल भी?' },
    { name: 'द हर्मिट', keywords: 'चिंतन · एकांत · समझ', meaning: 'कुछ समय भीड़ से दूर रहें। थोड़ी शांति वह स्पष्टता देगी जिसकी तलाश है।', reflect: 'आपने आख़िरी बार ख़ुद को अकेले समय कब दिया?' },
    { name: 'व्हील ऑफ़ फ़ॉर्च्यून', keywords: 'बदलाव · चक्र · भाग्य', meaning: 'पहिया घूम रहा है। लचीले रहें और अवसर आने पर तैयार मिलें।', reflect: 'कौन सा चक्र आप तोड़ना या शुरू करना चाहते हैं?' },
    { name: 'जस्टिस', keywords: 'न्याय · सत्य · संतुलन', meaning: 'तथ्यों को निष्पक्ष होकर देखें। ईमानदार व्यवहार से साफ़ नतीजा मिलता है।', reflect: 'कोई निष्पक्ष व्यक्ति इस पर क्या कहेगा?' },
    { name: 'द हैंग्ड मैन', keywords: 'ठहराव · नया नज़रिया · छोड़ना', meaning: 'रुकना हार नहीं है। कदम उठाने से पहले समस्या को दूसरी तरफ़ से देखें।', reflect: 'अगर आप थोड़ी देर ज़ोर न लगाएँ तो क्या बदलेगा?' },
    { name: 'डेथ (परिवर्तन)', keywords: 'समापन · नवीनीकरण · मुक्ति', meaning: 'एक पुराना दौर ख़त्म हो रहा है ताकि नया शुरू हो सके। यह कार्ड बदलाव की बात करता है, कभी शारीरिक मृत्यु की नहीं।', reflect: 'आप क्या पीछे छोड़ने को तैयार हैं?' },
    { name: 'टेम्परेंस', keywords: 'संतुलन · उपचार · धैर्य', meaning: 'हर चीज़ सही मात्रा में मिलाएँ। संयम और स्थिर गति आपके काम आएगी।', reflect: 'आपके दिन के किस हिस्से में संतुलन चाहिए?' },
    { name: 'द डेविल', keywords: 'आसक्ति · आदत · जागरूकता', meaning: 'देखें कि आपको क्या बाँध रहा है: आदत, स्क्रीन या चिंता। साफ़ देखना ही पहला रास्ता है।', reflect: 'किसका असर आप अपने ऊपर कम करना चाहेंगे?' },
    { name: 'द टावर', keywords: 'अचानक बदलाव · सत्य · पुनर्निर्माण', meaning: 'कोई कमज़ोर कड़ी सामने आ सकती है। इससे मज़बूत नींव की जगह बनती है।', reflect: 'किस सच से आप बचते आ रहे हैं?' },
    { name: 'द स्टार', keywords: 'आशा · उपचार · प्रेरणा', meaning: 'उम्मीद लौट रही है। आराम करें, ऊर्जा भरें और अगले अच्छे कदम पर विश्वास रखें।', reflect: 'आप मन ही मन किसकी आशा कर रहे हैं?' },
    { name: 'द मून', keywords: 'सपने · अनिश्चितता · भावनाएँ', meaning: 'सब कुछ वैसा नहीं जैसा दिखता है। धीरे चलें और प्रतिक्रिया से पहले तथ्य जाँचें।', reflect: 'यह डर सच है या बस परछाईं?' },
    { name: 'द सन', keywords: 'आनंद · स्पष्टता · सफलता', meaning: 'उजला और शुभ कार्ड। अपनी गर्मजोशी बाँटें और जो अच्छा चल रहा है उसका आनंद लें।', reflect: 'आज आप किस बात का जश्न मना सकते हैं?' },
    { name: 'जजमेंट', keywords: 'जागरण · समीक्षा · पुकार', meaning: 'हिसाब लगाने का समय। पुराने ख़ुद को माफ़ करें और जो अब पुकार रहा है उसे सुनें।', reflect: 'आपने क्या सीखा जिसे अब अपनाना है?' },
    { name: 'द वर्ल्ड', keywords: 'पूर्णता · संपूर्णता · फल', meaning: 'एक चक्र पूरा हो रहा है। अच्छे से समापन करें, मदद करने वालों को धन्यवाद दें और आगे देखें।', reflect: 'क्या पूरा करके आपको गर्व है?' },
  ],
  numbers: {
    1: { title: 'नेता', text: 'स्वतंत्र, मौलिक और जोशीले। नई शुरुआत करने और अपने पैरों पर खड़े होने में आप सबसे अच्छे हैं।' },
    2: { title: 'शांतिदूत', text: 'संवेदनशील, सहयोगी और समझदार। साझेदारी में आपका सबसे अच्छा रूप दिखता है।' },
    3: { title: 'रचनाकार', text: 'अभिव्यक्ति-प्रिय, हँसमुख और मिलनसार। शब्द, कला और संगति आपको ऊर्जा देते हैं।' },
    4: { title: 'निर्माता', text: 'व्यावहारिक, वफ़ादार और मेहनती। आप योजनाओं को ठोस नतीजों में बदलते हैं।' },
    5: { title: 'खोजी', text: 'जिज्ञासु, लचीले और आज़ाद ख़याल। विविधता आपको जीवंत रखती है।' },
    6: { title: 'पालनहार', text: 'ज़िम्मेदार, स्नेही और न्यायप्रिय। घर और समाज आपके लिए महत्वपूर्ण हैं।' },
    7: { title: 'साधक', text: 'विचारशील, विश्लेषक और आध्यात्मिक। आप हर बात का कारण जानना चाहते हैं।' },
    8: { title: 'सिद्धिकर्ता', text: 'महत्वाकांक्षी, सक्षम और रणनीतिक। आप धन और अधिकार अच्छे से संभालते हैं।' },
    9: { title: 'दाता', text: 'करुणामय, आदर्शवादी और ज्ञानी। किसी बड़े उद्देश्य की सेवा से आपको संतोष मिलता है।' },
    11: { title: 'द्रष्टा (मास्टर अंक)', text: 'गहरा अंतर्ज्ञान और प्रेरणा देने की क्षमता। बड़े विचारों को रोज़ के अभ्यास से जोड़ें।' },
    22: { title: 'महानिर्माता (मास्टर अंक)', text: 'बड़े सपनों को साकार ढाँचों में बदलने की क्षमता। एक-एक ईंट रखते चलें।' },
    33: { title: 'गुरु (मास्टर अंक)', text: 'दूसरों के लिए गहरी करुणा और ज्ञान। अपना ध्यान रखना भी न भूलें।' },
  },
  years: [
    'शुरुआत का साल: बीज बोएँ और पहल करें।',
    'धैर्य और साझेदारी का साल: सहयोग करें और सुनें।',
    'अभिव्यक्ति का साल: रचें, जुड़ें और आनंद लें।',
    'निर्माण का साल: दिनचर्या, सेहत और मज़बूत नींव।',
    'बदलाव का साल: यात्रा करें, सीखें और लचीले रहें।',
    'घर और ज़िम्मेदारी का साल: अपनों और वादों का ध्यान रखें।',
    'चिंतन का साल: अध्ययन, विश्राम और आत्मनिरीक्षण।',
    'फल का साल: करियर, धन और आगे बढ़ने का समय।',
    'समापन का साल: पुराना छोड़ें, लौटाएँ और नई शुरुआत की तैयारी करें।',
  ],
};
