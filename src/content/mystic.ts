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
    { name: 'द फ़ूल', keywords: 'नई शुरुआत · भरोसा · जिज्ञासा', meaning: 'ज़िंदगी का नया पन्ना खुल रहा है। खुले मन से कदम बढ़ाएँ, पर सँभलकर।', reflect: 'अगर हँसी उड़ने का डर न हो, तो आप क्या आज़माना चाहेंगे?' },
    { name: 'द मैजिशियन', keywords: 'हुनर · एकाग्रता · कर्म', meaning: 'आप जितना सोचते हैं, आपके पास उससे ज़्यादा साधन हैं। एक लक्ष्य पर ध्यान लगाएँ और जो हाथ में है, उसका पूरा इस्तेमाल करें।', reflect: 'आपकी कौन-सी खूबी अब तक काम में नहीं आई?' },
    { name: 'द हाई प्रीस्टेस', keywords: 'अंतर्ज्ञान · शांति · गहराई', meaning: 'हर सवाल का जवाब आज ही मिलना ज़रूरी नहीं। फ़ैसले से पहले अपने मन की आवाज़ सुनें।', reflect: 'जब शोर थम जाता है, तो आपका मन क्या कहता है?' },
    { name: 'द एम्प्रेस', keywords: 'देखभाल · सृजन · समृद्धि', meaning: 'जिसे प्यार से सींचें, वही फलता-फूलता है। कुछ बनाएँ, पकाएँ, पौधा लगाएँ या बस नरमी बरतें, शुरुआत खुद से करें।', reflect: 'इस हफ़्ते किसे आपकी ज़्यादा देखभाल चाहिए?' },
    { name: 'द एम्परर', keywords: 'व्यवस्था · नेतृत्व · मर्यादा', meaning: 'अभी अनुशासन काम आएगा। साफ़ योजना बनाएँ, ज़ुबान निभाएँ और सही सीमा तय करें।', reflect: 'किस मामले में एक सीधा-सा नियम ज़िंदगी आसान कर सकता है?' },
    { name: 'द हायरोफ़ेंट', keywords: 'परंपरा · सीख · मार्गदर्शन', meaning: 'किसी गुरु, बड़े-बुज़ुर्ग या आज़माई हुई परंपरा से सीख लें।', reflect: 'इस बारे में आप किसकी सलाह पर भरोसा करेंगे?' },
    { name: 'द लवर्स', keywords: 'जुड़ाव · चुनाव · सच्चाई', meaning: 'दिल से किया गया चुनाव अभी मायने रखता है। प्रेम हो या काम, अपने उसूलों के साथ सच्चे रहें।', reflect: 'क्या यह चुनाव उस इंसान से मेल खाता है जो आप बनना चाहते हैं?' },
    { name: 'द चैरियट', keywords: 'जोश · दिशा · संयम', meaning: 'लगाम आपके हाथ में हो तो रफ़्तार आपका साथ देगी। रास्ता तय करें और भावनाओं को काबू में रखें।', reflect: 'कौन-सी दो बातें आपको उलटी तरफ़ खींच रही हैं, और आप किसे चुनेंगे?' },
    { name: 'स्ट्रेंथ', keywords: 'धैर्य · साहस · कोमलता', meaning: 'शांत साहस ज़ोर-ज़बरदस्ती से बड़ा होता है। मुश्किल घड़ी का सामना धीरज और मीठी बोली से करें।', reflect: 'कहाँ आप सख़्त भी रह सकते हैं और नरम भी?' },
    { name: 'द हर्मिट', keywords: 'चिंतन · एकांत · अंतर्दृष्टि', meaning: 'थोड़ा भीड़ से दूर हो जाएँ। कुछ पल का सन्नाटा वह साफ़ नज़र देगा जिसकी आपको तलाश है।', reflect: 'आपने आख़िरी बार कब खुद के साथ अकेले समय बिताया था?' },
    { name: 'व्हील ऑफ़ फ़ॉर्च्यून', keywords: 'बदलाव · समय का चक्र · भाग्य', meaning: 'समय का पहिया घूम रहा है। लचीले रहें और मौका आए तो तैयार रहें।', reflect: 'कौन-सा सिलसिला आप तोड़ना या शुरू करना चाहेंगे?' },
    { name: 'जस्टिस', keywords: 'न्याय · सत्य · संतुलन', meaning: 'बातों को निष्पक्ष होकर तौलें। ईमानदारी से किया व्यवहार साफ़ नतीजा लाता है।', reflect: 'कोई निष्पक्ष आदमी इस मामले पर क्या कहेगा?' },
    { name: 'द हैंग्ड मैन', keywords: 'ठहराव · नया नज़रिया · त्याग', meaning: 'रुकना हारना नहीं है। कदम उठाने से पहले बात को दूसरे नज़रिए से देखें।', reflect: 'अगर कुछ देर ज़ोर लगाना छोड़ दें, तो क्या बदलेगा?' },
    { name: 'डेथ (परिवर्तन)', keywords: 'अंत · नई शुरुआत · मुक्ति', meaning: 'एक पुराना अध्याय बंद हो रहा है, ताकि नया खुल सके। यह कार्ड बदलाव का संकेत है, शारीरिक मृत्यु का कभी नहीं।', reflect: 'आप क्या पीछे छोड़ने के लिए तैयार हैं?' },
    { name: 'टेम्परेंस', keywords: 'संतुलन · आरोग्य · धैर्य', meaning: 'हर चीज़ सही मात्रा में ही अच्छी है। संयम और एक-सी चाल आपके काम आएगी।', reflect: 'आपकी दिनचर्या के किस हिस्से में संतुलन चाहिए?' },
    { name: 'द डेविल', keywords: 'आसक्ति · आदत · सजगता', meaning: 'पहचानें कि आपको क्या जकड़े हुए है: कोई आदत, मोबाइल या चिंता। इसे साफ़-साफ़ देखना ही बाहर निकलने का पहला कदम है।', reflect: 'आप किस चीज़ का अपने ऊपर असर कम करना चाहेंगे?' },
    { name: 'द टावर', keywords: 'अचानक बदलाव · सच का सामना · पुनर्निर्माण', meaning: 'कोई कमज़ोर कड़ी सामने आ सकती है। इससे मज़बूत नींव रखने की जगह बनती है।', reflect: 'आप किस सच से बचते आ रहे हैं?' },
    { name: 'द स्टार', keywords: 'आशा · आरोग्य · प्रेरणा', meaning: 'उम्मीद लौट रही है। थोड़ा आराम करें, खुद को तरोताज़ा करें और अगले अच्छे कदम पर भरोसा रखें।', reflect: 'आप मन ही मन किस बात की आस लगाए बैठे हैं?' },
    { name: 'द मून', keywords: 'सपने · उलझन · भावनाएँ', meaning: 'जो दिख रहा है, ज़रूरी नहीं कि वही सच हो। धीरे चलें और कुछ कहने से पहले बात परख लें।', reflect: 'यह डर सच है या सिर्फ़ परछाईं?' },
    { name: 'द सन', keywords: 'आनंद · स्पष्टता · सफलता', meaning: 'बहुत शुभ और उजला कार्ड। अपनी खुशी बाँटें और जो अच्छा चल रहा है, उसका आनंद लें।', reflect: 'आज आप किस बात का जश्न मना सकते हैं?' },
    { name: 'जजमेंट', keywords: 'जागृति · आत्ममंथन · पुकार', meaning: 'अब तक के सफ़र पर नज़र डालने का समय है। पुरानी गलतियों के लिए खुद को माफ़ करें और मन की पुकार सुनें।', reflect: 'आपने क्या सीखा है जिसे अब आज़माना चाहते हैं?' },
    { name: 'द वर्ल्ड', keywords: 'पूर्णता · उपलब्धि · फल', meaning: 'एक चक्र पूरा हो रहा है। अच्छे से समापन करें, मदद करने वालों को धन्यवाद दें और आगे की सोचें।', reflect: 'क्या पूरा करके आपको गर्व होता है?' },
  ],
  numbers: {
    1: { title: 'नेतृत्व (सूर्य)', text: 'आप स्वाभिमानी, मौलिक और आगे रहने वाले हैं। अपने दम पर कुछ नया शुरू करें तो सबसे अच्छा करते हैं।' },
    2: { title: 'सहयोग (चंद्र)', text: 'आप संवेदनशील, मिलनसार और समझदार हैं। साझेदारी में आपका सबसे अच्छा रूप निखरता है।' },
    3: { title: 'ज्ञान और रचनात्मकता (गुरु)', text: 'आप हँसमुख, मिलनसार और बात कहने में निपुण हैं। शब्द, कला और अच्छी संगत आपको ऊर्जा देते हैं।' },
    4: { title: 'निर्माण (राहु)', text: 'आप व्यावहारिक, वफ़ादार और मेहनती हैं। योजनाओं को ठोस नतीजों में बदलना आपको आता है।' },
    5: { title: 'बुद्धि और बदलाव (बुध)', text: 'आप जिज्ञासु, लचीले और आज़ादी पसंद हैं। नयापन आपको ज़िंदादिल रखता है।' },
    6: { title: 'प्रेम और ज़िम्मेदारी (शुक्र)', text: 'आप स्नेही, ज़िम्मेदार और न्यायप्रिय हैं। घर-परिवार और समाज आपके लिए बहुत मायने रखते हैं।' },
    7: { title: 'खोज और अध्यात्म (केतु)', text: 'आप विचारशील, गहराई से सोचने वाले और आध्यात्मिक हैं। हर बात का कारण जानना चाहते हैं।' },
    8: { title: 'मेहनत और सफलता (शनि)', text: 'आप महत्वाकांक्षी, सक्षम और रणनीति बनाने में माहिर हैं। धन और अधिकार अच्छे से सँभालते हैं।' },
    9: { title: 'सेवा और साहस (मंगल)', text: 'आप दयालु, आदर्शवादी और साहसी हैं। किसी बड़े मकसद के लिए काम करके आपको संतोष मिलता है।' },
    11: { title: 'दूरदर्शी (मास्टर अंक)', text: 'आपका अंतर्ज्ञान गहरा है और आप दूसरों को प्रेरित करते हैं। बड़े विचारों को रोज़ के अभ्यास से जोड़ें।' },
    22: { title: 'महानिर्माता (मास्टर अंक)', text: 'आप बड़े सपनों को हकीकत में बदल सकते हैं। एक-एक ईंट रखते चलें।' },
    33: { title: 'गुरु (मास्टर अंक)', text: 'आपमें दूसरों के लिए गहरी करुणा और ज्ञान है। अपना ध्यान रखना भी न भूलें।' },
  },
  years: [
    'नई शुरुआत का साल: बीज बोएँ और पहल करें।',
    'धैर्य और साझेदारी का साल: मिलकर चलें और दूसरों की सुनें।',
    'खुद को व्यक्त करने का साल: कुछ रचें, लोगों से जुड़ें और आनंद लें।',
    'नींव मज़बूत करने का साल: दिनचर्या और सेहत पर काम करें।',
    'बदलाव का साल: घूमें, सीखें और लचीले रहें।',
    'घर और ज़िम्मेदारी का साल: अपनों और अपने वादों का ध्यान रखें।',
    'आत्मचिंतन का साल: पढ़ें, आराम करें और अपने भीतर झाँकें।',
    'फल पाने का साल: करियर और धन में आगे बढ़ने का समय।',
    'समेटने का साल: पुराने को विदा करें, कुछ लौटाएँ और नई शुरुआत की तैयारी करें।',
  ],
};
