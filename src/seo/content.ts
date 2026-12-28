/** Text of the public pages. Built into static HTML, never into the app bundle. */
import type { PageLang, Slug } from './links';

export type Widget = 'panchang' | 'rahu' | 'rashifal' | 'names' | 'sadesati';
export type Block = 'yearly' | 'muhurat' | 'syllables' | 'kootas' | 'sadesatiTable' | 'calendar';

export interface Section { h: string; p?: string; list?: string[] }
export interface PageText {
  title: string;
  description: string;
  h1: string;
  lead: string;
  cta: string;
  sections: Section[];
  faq: [string, string][];
}
export interface PageContent {
  /** Where the call to action lands in the app. */
  route: string;
  widget?: Widget;
  /** Computed at build time and placed above the text. */
  block?: Block;
  en: PageText;
  hi: PageText;
}

export const CONTENT: Record<Slug, PageContent> = {
  'free-kundli': {
    route: 'kundli',
    en: {
      title: 'Free Kundli by Date of Birth – Janam Kundli Online | Nakshatra',
      description: 'Make your free janam kundli in seconds: lagna chart, planets, Vimshottari dasha, yogas and doshas. No sign-up, calculated on your device.',
      h1: 'Free Kundli (Janam Kundli) by date of birth',
      lead: 'Enter your birth date, time and place to see your Vedic birth chart, calculated from real astronomy on your own device.',
      cta: 'Make my free kundli',
      sections: [
        {
          h: 'What your kundli shows',
          list: [
            'Lagna (ascendant) chart in North or South Indian style',
            'Moon sign (rashi), birth nakshatra, pada and name letter',
            'All nine grahas, with retrograde and dignity',
            'Navamsa (D9) chart',
            'Vimshottari mahadasha and antardasha with dates',
            'Yogas, Manglik, Kaal Sarp and Sade Sati checks',
          ],
        },
        {
          h: 'How accurate is it?',
          p: 'Planet positions come from a high-precision astronomy engine checked against NASA data, with the Lahiri (Chitrapaksha) ayanamsa used by most Indian panchangs. The birth time matters most for the lagna: a few minutes can change houses, so use the time on your birth record if you can.',
        },
        { h: 'Your data stays yours', p: 'There is no sign-up, and your kundli is calculated on your device. AI answers use your birth details, never your name, and can be switched off; the optional backup is encrypted before it leaves your phone.' },
      ],
      faq: [
        ['Is it really free?', 'Yes. No subscription and no per-minute charges. The website has no ads; the Android app shows a few to stay free.'],
        ['I don’t know my birth time. Can I still use it?', 'Yes. Nakshatra then uses a Moon-based chart and tells you which readings need the birth time.'],
      ],
    },
    hi: {
      title: 'फ्री जन्म कुंडली – जन्म तारीख से कुंडली बनाएँ | नक्षत्र',
      description: 'कुछ ही सेकंड में अपनी जन्म कुंडली बनाएँ: लग्न कुंडली, ग्रहों की स्थिति, विंशोत्तरी महादशा, योग और दोष। बिल्कुल मुफ़्त और बिना रजिस्ट्रेशन।',
      h1: 'जन्म तारीख से मुफ़्त जन्म कुंडली',
      lead: 'अपनी जन्म तारीख, जन्म समय और जन्म स्थान भरिए और तुरंत वैदिक कुंडली देखिए। गणना असली खगोल विज्ञान से, आपके अपने फ़ोन या कंप्यूटर पर।',
      cta: 'अपनी कुंडली बनाएँ',
      sections: [
        {
          h: 'आपकी कुंडली में क्या-क्या मिलेगा',
          list: [
            'उत्तर या दक्षिण भारतीय शैली में लग्न कुंडली',
            'चंद्र राशि, जन्म नक्षत्र, चरण और नाम का पहला अक्षर',
            'नौ ग्रहों की स्थिति, वक्री और उच्च-नीच के साथ',
            'नवमांश (D9) कुंडली',
            'विंशोत्तरी महादशा और अंतर्दशा, तारीखों के साथ',
            'योग, मांगलिक दोष, कालसर्प दोष और साढ़ेसाती की जाँच',
          ],
        },
        {
          h: 'कुंडली कितनी सटीक है?',
          p: 'ग्रहों की गणना बेहद सटीक खगोलीय इंजन से होती है, जिसे NASA के आँकड़ों से जाँचा गया है। अयनांश वही लाहिरी (चित्रापक्ष) है जो ज़्यादातर भारतीय पंचांगों में चलता है। लग्न जन्म समय पर सबसे ज़्यादा निर्भर है; कुछ मिनट के फ़र्क से भी भाव बदल सकते हैं, इसलिए हो सके तो जन्म प्रमाण पत्र वाला समय ही डालें।',
        },
        { h: 'आपकी जानकारी आपके पास', p: 'कोई रजिस्ट्रेशन नहीं, और कुंडली आपके डिवाइस पर ही बनती है। AI से जवाब के लिए जन्म विवरण भेजा जाता है (नाम नहीं), इसे चाहें तो बंद कर सकते हैं। बैकअप लें तो वह भी भेजने से पहले लॉक (एन्क्रिप्ट) हो जाता है।' },
      ],
      faq: [
        ['क्या कुंडली सच में मुफ़्त है?', 'जी हाँ, पूरी तरह मुफ़्त। न सब्सक्रिप्शन, न प्रति मिनट कोई चार्ज। वेबसाइट पर कोई विज्ञापन नहीं; Android ऐप मुफ़्त रखने के लिए कुछ विज्ञापन दिखाता है।'],
        ['जन्म समय पता न हो तो?', 'तब भी कुंडली बन सकती है। ऐसे में नक्षत्र ऐप चंद्र कुंडली बनाता है और साफ़ बताता है कि किन बातों के लिए जन्म समय ज़रूरी है।'],
      ],
    },
  },

  'kundli-matching': {
    route: 'match',
    block: 'kootas',
    en: {
      title: 'Kundli Matching by Date of Birth – 36 Gun Milan Free | Nakshatra',
      description: 'Free kundli matching for marriage: all eight kootas out of 36 gunas, Nadi and Bhakoot dosha with traditional cancellations, and a Manglik check.',
      h1: 'Kundli matching for marriage (36 gun milan)',
      lead: 'Compare two birth charts and see the score koota by koota, with the reasons and not just a number.',
      cta: 'Match two kundlis',
      sections: [
        { h: 'What is a good score?', p: '18 or more out of 36 is traditionally acceptable, 24 or more is very good and 28 or more excellent. A low score is a reason to look closer, not a verdict on two people.' },
        { h: 'Doshas and cancellations', p: 'Nadi and Bhakoot dosha can be cancelled or softened, for example when both share a Moon sign with different nakshatras, or their sign lords are friends. Nakshatra shows which rule applies, and checks Manglik status for both.' },
        { h: 'Ask your partner to join', p: 'After choosing your own profile you can send your partner a link. They add their birth details and see the same match.' },
      ],
      faq: [
        ['Can kundlis be matched by name only?', 'Name matching guesses the nakshatra from the first syllable, which is only a stand-in when birth details are unknown. With date, time and place the result is far more reliable.'],
        ['Is the birth time required?', 'Gun milan depends mainly on the Moon, so date and place give a good estimate. The time matters when the Moon changed nakshatra that day.'],
      ],
    },
    hi: {
      title: 'कुंडली मिलान – जन्म तारीख से 36 गुण मिलान | नक्षत्र',
      description: 'शादी के लिए मुफ़्त कुंडली मिलान: अष्टकूट के 36 गुण, नाड़ी और भकूट दोष, उनका परिहार और मांगलिक दोष की जाँच।',
      h1: 'शादी के लिए कुंडली मिलान (36 गुण)',
      lead: 'लड़के और लड़की की कुंडली मिलाइए और हर कूट के गुण, वजह के साथ देखिए, सिर्फ़ कुल अंक नहीं।',
      cta: 'कुंडली मिलाएँ',
      sections: [
        { h: 'कितने गुण मिलने चाहिए?', p: 'परंपरा के अनुसार 36 में से कम से कम 18 गुण मिलने पर विवाह किया जा सकता है। 24 से ज़्यादा गुण बहुत अच्छे और 28 से ज़्यादा उत्तम माने जाते हैं। कम गुण मिलना कोई आख़िरी फ़ैसला नहीं, बस कुंडली को और ध्यान से देखने का इशारा है।' },
        { h: 'दोष और उनका परिहार', p: 'कई स्थितियों में नाड़ी और भकूट दोष कट जाते हैं या कमज़ोर पड़ जाते हैं, जैसे दोनों की राशि एक हो पर नक्षत्र अलग, या दोनों के राशि स्वामी आपस में मित्र हों। नक्षत्र ऐप बताता है कि कौन-सा नियम लागू हुआ और दोनों की मांगलिक स्थिति भी जाँचता है।' },
        { h: 'अपने होने वाले जीवनसाथी को जोड़ें', p: 'अपनी प्रोफ़ाइल चुनें और साथी को लिंक भेजें। वे अपना जन्म विवरण भरकर वही मिलान देख सकते हैं।' },
      ],
      faq: [
        ['क्या सिर्फ़ नाम से कुंडली मिलान हो सकता है?', 'नाम से मिलान में नाम के पहले अक्षर से नक्षत्र का अंदाज़ा लगाया जाता है। यह तभी ठीक है जब जन्म विवरण मालूम न हो। जन्म तारीख, समय और स्थान से किया गया मिलान कहीं ज़्यादा भरोसेमंद होता है।'],
        ['क्या जन्म समय ज़रूरी है?', 'गुण मिलान मुख्य रूप से चंद्रमा पर टिका है, इसलिए तारीख और स्थान से भी अच्छा अनुमान मिल जाता है। जिस दिन चंद्रमा नक्षत्र बदल रहा हो, उस दिन जन्म समय मायने रखता है।'],
      ],
    },
  },

  'panchang-today': {
    route: 'panchang',
    widget: 'panchang',
    en: {
      title: 'Aaj Ka Panchang – Today’s Tithi, Nakshatra, Rahu Kaal | Nakshatra',
      description: 'Today’s panchang for your city: tithi, nakshatra, yoga, karana, sunrise and sunset, Rahu Kaal, Abhijit muhurat and choghadiya.',
      h1: 'Today’s Panchang (Aaj Ka Panchang)',
      lead: 'Tithi, nakshatra, Rahu Kaal and choghadiya for your city, computed live for today.',
      cta: 'Open the full panchang',
      sections: [
        {
          h: 'The five limbs of the panchang',
          list: [
            'Tithi: the lunar day, from the angle between the Moon and the Sun',
            'Vara: the weekday',
            'Nakshatra: the star group the Moon is passing through',
            'Yoga: from the combined longitudes of the Sun and Moon',
            'Karana: half of a tithi',
          ],
        },
        { h: 'Auspicious and inauspicious times', p: 'Abhijit muhurat around midday is considered auspicious (except on Wednesdays). Rahu Kaal, Yamaganda and Gulika are avoided for new beginnings.' },
      ],
      faq: [
        ['Why does my panchang differ from another app?', 'Sunrise depends on the city, and some calendars use a different ayanamsa or note tithi changes differently.'],
        ['Which time zone are the times in?', 'The selected city’s local time.'],
      ],
    },
    hi: {
      title: 'आज का पंचांग – तिथि, नक्षत्र, शुभ मुहूर्त, राहुकाल | नक्षत्र',
      description: 'आपके शहर का आज का पंचांग: तिथि, वार, नक्षत्र, योग, करण, सूर्योदय-सूर्यास्त, राहुकाल, अभिजीत मुहूर्त और चौघड़िया।',
      h1: 'आज का पंचांग',
      lead: 'अपने शहर के लिए आज की तिथि, नक्षत्र, राहुकाल और चौघड़िया देखें, हर दिन की ताज़ा गणना के साथ।',
      cta: 'पूरा पंचांग खोलें',
      sections: [
        {
          h: 'पंचांग के पाँच अंग',
          list: [
            'तिथि: सूर्य और चंद्रमा के बीच के अंतर से बनने वाला चंद्र दिवस',
            'वार: सप्ताह का दिन',
            'नक्षत्र: वह तारा-समूह जिसमें आज चंद्रमा है',
            'योग: सूर्य और चंद्रमा के अंशों के जोड़ से',
            'करण: तिथि का आधा हिस्सा',
          ],
        },
        { h: 'शुभ और अशुभ समय', p: 'दोपहर का अभिजीत मुहूर्त शुभ माना जाता है (बुधवार को छोड़कर)। राहुकाल, यमगंड और गुलिक काल में नया काम शुरू करने से बचते हैं।' },
      ],
      faq: [
        ['दूसरे ऐप या पंचांग में समय अलग क्यों दिखता है?', 'सूर्योदय हर शहर में अलग होता है, और कुछ पंचांग अलग अयनांश या अलग गणना पद्धति अपनाते हैं।'],
        ['ये समय किस टाइम ज़ोन के हैं?', 'आपके चुने हुए शहर के स्थानीय समय के।'],
      ],
    },
  },

  'rahu-kaal-today': {
    route: 'panchang',
    widget: 'rahu',
    en: {
      title: 'Rahu Kaal Today – Timing for Your City | Nakshatra',
      description: 'Today’s Rahu Kaal for Delhi, Mumbai, Bengaluru and more, with Yamaganda, Gulika, the next seven days and today’s choghadiya.',
      h1: 'Rahu Kaal today',
      lead: 'Tradition avoids starting anything new during Rahu Kaal. Check today’s time for your city and the week ahead.',
      cta: 'Open Nakshatra',
      sections: [
        { h: 'How Rahu Kaal is calculated', p: 'Daylight from sunrise to sunset is split into eight equal parts, and Rahu rules one of them each day: Sunday the 8th, Monday the 2nd, Tuesday the 7th, Wednesday the 5th, Thursday the 6th, Friday the 4th and Saturday the 3rd. Sunrise differs by city and season, so Rahu Kaal does too.' },
      ],
      faq: [['What should be avoided in Rahu Kaal?', 'New work, journeys and important purchases. Work already under way can carry on.']],
    },
    hi: {
      title: 'आज का राहुकाल – अपने शहर का सही समय | नक्षत्र',
      description: 'दिल्ली, मुंबई, पटना, लखनऊ, जयपुर समेत अपने शहर का आज का राहुकाल, यमगंड, गुलिक काल, अगले सात दिन का राहुकाल और चौघड़िया।',
      h1: 'आज का राहुकाल',
      lead: 'मान्यता है कि राहुकाल में कोई नया या शुभ काम शुरू नहीं करना चाहिए। अपने शहर का आज का और पूरे हफ़्ते का राहुकाल देखें।',
      cta: 'नक्षत्र ऐप खोलें',
      sections: [
        { h: 'राहुकाल की गणना कैसे होती है?', p: 'सूर्योदय से सूर्यास्त तक के समय को आठ बराबर हिस्सों में बाँटा जाता है और हर दिन एक हिस्सा राहु का होता है: रविवार को आठवाँ, सोमवार को दूसरा, मंगलवार को सातवाँ, बुधवार को पाँचवाँ, गुरुवार को छठा, शुक्रवार को चौथा और शनिवार को तीसरा। सूर्योदय हर शहर और मौसम में बदलता है, इसलिए राहुकाल का समय भी बदलता है।' },
      ],
      faq: [['राहुकाल में क्या नहीं करना चाहिए?', 'नया काम, यात्रा की शुरुआत, बड़ी खरीदारी और मांगलिक कार्य। जो काम पहले से चल रहा है, उसे जारी रख सकते हैं।']],
    },
  },

  'rashifal-today': {
    route: '',
    widget: 'rashifal',
    en: {
      title: 'Aaj Ka Rashifal – Today’s Horoscope for All 12 Rashis | Nakshatra',
      description: 'Today’s rashifal by Moon sign, Mesha to Meena, from the Moon’s real transit, with lucky colour and number. Free, no sign-up.',
      h1: 'Today’s Rashifal (Aaj Ka Rashifal)',
      lead: 'A daily horoscope by your Moon sign (rashi), based on where the Moon actually is today.',
      cta: 'Get my personal reading',
      sections: [
        { h: 'Rashi, not Sun sign', p: 'Vedic horoscopes use your Moon sign (janma rashi), which often differs from the Western Sun sign. Not sure of yours? A free kundli shows it.' },
      ],
      faq: [['How is this calculated?', 'From the Moon’s transit counted from your rashi, the lord of the weekday, and Jupiter and Saturn. The personal reading in the app also uses your birth nakshatra and chart.']],
    },
    hi: {
      title: 'आज का राशिफल – मेष से मीन तक सभी 12 राशियाँ | नक्षत्र',
      description: 'चंद्र राशि के अनुसार आज का राशिफल: मेष से मीन तक, चंद्रमा के गोचर के आधार पर, शुभ रंग और शुभ अंक के साथ।',
      h1: 'आज का राशिफल',
      lead: 'अपनी चंद्र राशि का आज का राशिफल पढ़ें, आज चंद्रमा जहाँ गोचर कर रहा है उसी के आधार पर।',
      cta: 'मेरा निजी राशिफल देखें',
      sections: [
        { h: 'राशिफल चंद्र राशि से देखें', p: 'वैदिक ज्योतिष में राशिफल चंद्र राशि (जन्म के समय चंद्रमा जिस राशि में था) से देखा जाता है, जो अंग्रेज़ी वाली सन साइन से अक्सर अलग होती है। अपनी राशि नहीं पता? मुफ़्त कुंडली बनाकर जान लीजिए।' },
      ],
      faq: [['यह राशिफल कैसे बनता है?', 'आपकी राशि से चंद्रमा के गोचर, दिन के स्वामी ग्रह और गुरु-शनि की स्थिति के आधार पर। ऐप में आपका निजी राशिफल जन्म नक्षत्र और कुंडली को भी जोड़ता है।']],
    },
  },

  'rashifal-2027': {
    route: 'ask',
    block: 'yearly',
    en: {
      title: 'Rashifal 2027 – Yearly Horoscope for All 12 Rashis | Nakshatra',
      description: '2027 horoscope by Moon sign: Saturn, Jupiter and Rahu transits with dates for Mesha to Meena, including who is in Sade Sati.',
      h1: 'Rashifal 2027: yearly horoscope by Moon sign',
      lead: 'Saturn, Jupiter and Rahu move slowly and set the tone of a year. Here is where they travel in 2027 from every rashi, with real dates.',
      cta: 'Ask about my 2027',
      sections: [
        { h: 'How to read this', p: 'These are classical gochar (transit) results counted from the Moon sign, a general guide. Your dasha and birth chart change the picture, so ask in the app about your own year.' },
      ],
      faq: [['Is this based on my Sun sign?', 'No. Vedic rashifal uses your Moon sign (janma rashi).']],
    },
    hi: {
      title: 'राशिफल 2027 – सभी 12 राशियों का वार्षिक राशिफल | नक्षत्र',
      description: '2027 का वार्षिक राशिफल चंद्र राशि के अनुसार: शनि, गुरु और राहु का गोचर तारीखों के साथ, और किन राशियों पर साढ़ेसाती रहेगी।',
      h1: 'राशिफल 2027: सभी राशियों का वार्षिक भविष्यफल',
      lead: 'शनि, गुरु और राहु धीरे चलते हैं और पूरे साल का मिज़ाज तय करते हैं। देखिए 2027 में ये आपकी राशि से किस भाव में और कब तक रहेंगे।',
      cta: 'अपने 2027 के बारे में पूछें',
      sections: [
        { h: 'इसे कैसे पढ़ें?', p: 'ये चंद्र राशि के अनुसार ग्रहों के गोचर के पारंपरिक फल हैं, यानी एक सामान्य मार्गदर्शन। आपकी दशा और जन्म कुंडली के हिसाब से फल बदल सकते हैं, इसलिए अपने साल के बारे में ऐप में पूछें।' },
      ],
      faq: [['क्या यह सूर्य राशि के अनुसार है?', 'नहीं, वैदिक राशिफल आपकी चंद्र (जन्म) राशि से देखा जाता है।']],
    },
  },

  'hindu-calendar-2027': {
    route: 'calendar',
    block: 'calendar',
    en: {
      title: 'Hindu Calendar 2027 – Festivals, Ekadashi, Purnima & Vrat Dates | Nakshatra',
      description: 'Hindu festivals and fasts of 2027: Diwali, Holi, Navratri, every Ekadashi, Purnima, Amavasya, Pradosh and Sankashti with moonrise, for New Delhi.',
      h1: 'Hindu calendar 2027: festivals and vrats',
      lead: 'Every festival and monthly fast of 2027, worked out for New Delhi from sunrise, sunset and moonrise. The app shows the dates for your city.',
      cta: 'See dates for my city',
      sections: [
        { h: 'How the dates are fixed', p: 'A Hindu date is a tithi, which can begin at any hour, so each fast has its own rule: Ekadashi follows sunrise, Pradosh the evening, Sankashti moonrise and Diwali the evening of Amavasya. These are the common smarta (North Indian) rules.' },
        { h: 'Your city may differ', p: 'Sunrise and moonrise change from place to place, so abroad a fast can fall a day apart. Check your city in the app, and follow your family or temple where their tradition differs.' },
      ],
      faq: [
        ['When is Diwali in 2027?', 'Diwali (Lakshmi Puja) is on Friday, 29 October 2027, in the Amavasya evening.'],
        ['When is Holi in 2027?', 'Holika Dahan is on Sunday, 21 March 2027 and Holi on Monday, 22 March 2027.'],
        ['When is Karwa Chauth in 2027?', 'Karwa Chauth is on Monday, 18 October 2027; the Moon rises around 7:30 pm in New Delhi.'],
      ],
    },
    hi: {
      title: 'हिन्दू कैलेंडर 2027 – त्योहार, एकादशी, पूर्णिमा और व्रत की तारीखें | नक्षत्र',
      description: '2027 के व्रत-त्योहार: दीपावली, होली, नवरात्रि, सभी एकादशी, पूर्णिमा, अमावस्या, प्रदोष और संकष्टी चतुर्थी (चंद्रोदय के साथ), नई दिल्ली के अनुसार।',
      h1: 'हिन्दू कैलेंडर 2027: व्रत और त्योहार',
      lead: '2027 के सभी त्योहार और मासिक व्रत, नई दिल्ली के सूर्योदय, सूर्यास्त और चंद्रोदय के हिसाब से। अपने शहर की तारीखें ऐप में देखें।',
      cta: 'अपने शहर की तारीखें देखें',
      sections: [
        { h: 'तारीख कैसे तय होती है?', p: 'तिथि किसी भी समय शुरू हो सकती है, इसलिए हर व्रत का अपना नियम है: एकादशी सूर्योदय से, प्रदोष शाम से, संकष्टी चंद्रोदय से और दीपावली अमावस्या की शाम से तय होती है। ये तारीखें प्रचलित स्मार्त (उत्तर भारतीय) नियमों के अनुसार हैं।' },
        { h: 'आपके शहर में तारीख अलग हो सकती है', p: 'सूर्योदय और चंद्रोदय हर जगह अलग होते हैं, इसलिए विदेश में कोई व्रत एक दिन आगे-पीछे हो सकता है। ऐप में अपना शहर चुनें, और जहाँ आपके परिवार या मंदिर की परंपरा अलग हो, उसी का पालन करें।' },
      ],
      faq: [
        ['2027 में दीपावली कब है?', 'दीपावली (लक्ष्मी पूजन) शुक्रवार, 29 अक्टूबर 2027 को अमावस्या की शाम है।'],
        ['2027 में होली कब है?', 'होलिका दहन रविवार, 21 मार्च 2027 को और होली सोमवार, 22 मार्च 2027 को है।'],
        ['2027 में करवा चौथ कब है?', 'करवा चौथ सोमवार, 18 अक्टूबर 2027 को है; नई दिल्ली में चाँद शाम करीब 7:30 बजे निकलेगा।'],
      ],
    },
  },

  'shubh-muhurat-2027': {
    route: 'muhurat',
    block: 'muhurat',
    en: {
      title: 'Shubh Muhurat 2027 – Vivah, Vehicle, Property, Business | Nakshatra',
      description: '2027 auspicious dates for marriage (vivah), vehicle purchase, property and new business, computed for New Delhi with strict panchang rules.',
      h1: 'Shubh Muhurat 2027',
      lead: 'Auspicious daytime windows for 2027, computed for New Delhi: tithi, nakshatra, yoga, karana and weekday all have to pass.',
      cta: 'Find muhurats for my city',
      sections: [
        { h: 'How these dates are chosen', p: 'A date is listed only when the whole daytime window (Abhijit, or a good choghadiya clear of Rahu Kaal) has a favoured nakshatra and weekday and avoids rikta tithis, Amavasya, Vyatipata, Vaidhriti and Bhadra. Marriage dates also skip Chaturmas and other Sun-sign periods, and times when Jupiter or Venus is combust.' },
        { h: 'Confirm before you book', p: 'Many panchangs also count night-time lagna muhurats, so they list more marriage dates than this strict daytime list. Please confirm with your family priest before booking anything.' },
      ],
      faq: [['Why are there no marriage dates from mid-July to mid-November?', 'That is Chaturmas and the Sun-sign periods traditionally avoided for weddings.']],
    },
    hi: {
      title: 'शुभ मुहूर्त 2027 – विवाह, वाहन, प्रॉपर्टी और व्यापार | नक्षत्र',
      description: '2027 के विवाह मुहूर्त, वाहन खरीदने, प्रॉपर्टी खरीदने और नया कारोबार शुरू करने के शुभ मुहूर्त, नई दिल्ली के अनुसार और पंचांग के कड़े नियमों से।',
      h1: 'शुभ मुहूर्त 2027',
      lead: '2027 में दिन के शुभ मुहूर्त (नई दिल्ली के लिए): तारीख तभी, जब तिथि, नक्षत्र, योग, करण और वार सब अनुकूल हों।',
      cta: 'अपने शहर के मुहूर्त देखें',
      sections: [
        { h: 'ये तारीखें कैसे चुनी गईं?', p: 'कोई तारीख तभी शामिल की गई है जब दिन के सुझाए गए पूरे समय (अभिजीत, या राहुकाल से बाहर का शुभ चौघड़िया) में अनुकूल नक्षत्र और वार हो, और रिक्ता तिथि, अमावस्या, व्यतीपात, वैधृति या भद्रा न हो। विवाह की तारीखों में चातुर्मास, खरमास और गुरु-शुक्र अस्त का समय भी छोड़ दिया गया है।' },
        { h: 'बुकिंग से पहले पंडित जी से पूछें', p: 'कई पंचांग रात के लग्न मुहूर्त भी गिनते हैं, इसलिए वहाँ विवाह की तारीखें ज़्यादा दिखती हैं। हॉल या कुछ भी बुक करने से पहले अपने पंडित जी से पुष्टि ज़रूर करें।' },
      ],
      faq: [['जुलाई के बीच से नवंबर के बीच तक विवाह मुहूर्त क्यों नहीं हैं?', 'यह चातुर्मास का समय है, जब परंपरा में शादियाँ नहीं होतीं।']],
    },
  },

  'nakshatra-baby-names': {
    route: 'kundli',
    widget: 'names',
    block: 'syllables',
    en: {
      title: 'Baby Names by Nakshatra – Name Letter by Birth Star | Nakshatra',
      description: 'Find your baby’s name letter from date, time and place of birth, with all 27 nakshatras and their four pada syllables.',
      h1: 'Baby names by nakshatra (namakshar)',
      lead: 'Tradition begins a child’s name with the syllable of their birth nakshatra and pada. Find it below.',
      cta: 'Make the baby’s kundli',
      sections: [
        { h: 'How the letter is chosen', p: 'Each of the 27 nakshatras has four padas (quarters) of 3°20′, and each pada has its own syllable. The Moon’s position at birth decides the pada.' },
      ],
      faq: [['Does the birth time matter?', 'Yes. The Moon crosses a pada in about six hours, so time and place decide the letter near a boundary.']],
    },
    hi: {
      title: 'नक्षत्र के अनुसार बच्चों के नाम – नाम का पहला अक्षर | नक्षत्र',
      description: 'जन्म तारीख, समय और स्थान से जानें कि बच्चे का नाम किस अक्षर से रखें। सभी 27 नक्षत्रों के चारों चरणों के नामाक्षर की पूरी सूची।',
      h1: 'नक्षत्र के अनुसार नाम (नामाक्षर)',
      lead: 'परंपरा है कि बच्चे का नाम उसके जन्म नक्षत्र और चरण वाले अक्षर से रखा जाए। वह अक्षर यहाँ जानिए।',
      cta: 'बच्चे की कुंडली बनाएँ',
      sections: [
        { h: 'नाम का अक्षर कैसे तय होता है?', p: '27 नक्षत्रों में से हर एक के 3°20′ के चार चरण होते हैं और हर चरण का अपना अक्षर। जन्म के समय चंद्रमा जिस चरण में होता है, नाम उसी के अक्षर से रखा जाता है।' },
      ],
      faq: [['क्या जन्म समय ज़रूरी है?', 'हाँ। चंद्रमा लगभग छह घंटे में एक चरण पार कर लेता है, इसलिए सीमा के आसपास जन्म समय और स्थान से ही सही अक्षर तय होता है।']],
    },
  },

  'sade-sati': {
    route: 'kundli?tab=insights',
    widget: 'sadesati',
    block: 'sadesatiTable',
    en: {
      title: 'Shani Sade Sati Calculator – Dates for Your Rashi | Nakshatra',
      description: 'Check whether your rashi is in Shani Sade Sati or Dhaiya, with start and end dates from Saturn’s real position.',
      h1: 'Shani Sade Sati check',
      lead: 'Sade Sati is the roughly seven and a half years Saturn spends in the 12th, 1st and 2nd signs from your Moon. Check your rashi.',
      cta: 'See it in my kundli',
      sections: [
        { h: 'The three phases', list: ['Rising (12th from the Moon): expenses and rest need care', 'Peak (over the Moon): health and patience', 'Setting (2nd from the Moon): money and family'] },
        { h: 'Is Sade Sati always bad?', p: 'No. It is often described as a time that rewards discipline; how it goes depends on Saturn’s strength in your chart and your running dasha.' },
      ],
      faq: [['What is Dhaiya?', 'A period of about two and a half years when Saturn is 4th or 8th from your Moon.']],
    },
    hi: {
      title: 'शनि साढ़ेसाती कैलकुलेटर – अपनी राशि की तारीखें जानें | नक्षत्र',
      description: 'जानिए आपकी राशि पर शनि की साढ़ेसाती या ढैय्या चल रही है या नहीं, शुरू और खत्म होने की तारीखों के साथ।',
      h1: 'शनि की साढ़ेसाती जाँचें',
      lead: 'जब शनि आपकी चंद्र राशि से बारहवें, पहले और दूसरे भाव में गोचर करते हैं, तो लगभग साढ़े सात साल का यह समय साढ़ेसाती कहलाता है। अपनी राशि चुनकर देखें।',
      cta: 'अपनी कुंडली में देखें',
      sections: [
        { h: 'साढ़ेसाती के तीन चरण', list: ['पहला चरण (चंद्र से बारहवें): खर्च बढ़ सकते हैं, नींद और आराम का ध्यान रखें', 'दूसरा चरण (चंद्र राशि पर): सेहत का ख़याल रखें और धैर्य बनाए रखें', 'तीसरा चरण (चंद्र से दूसरे): धन और परिवार के मामलों में संयम रखें'] },
        { h: 'क्या साढ़ेसाती हमेशा बुरी होती है?', p: 'नहीं। शनि कर्मफल दाता हैं; यह समय अनुशासन और मेहनत का फल भी देता है। असर इस पर निर्भर करता है कि कुंडली में शनि कितने बलवान हैं और कौन-सी दशा चल रही है।' },
      ],
      faq: [['ढैय्या क्या होती है?', 'जब शनि आपकी चंद्र राशि से चौथे या आठवें भाव में होते हैं, तो लगभग ढाई साल का वह समय ढैय्या कहलाता है।']],
    },
  },

  'manglik-dosha': {
    route: 'kundli?tab=insights',
    en: {
      title: 'Manglik Dosha Check – Free Mangal Dosh Calculator | Nakshatra',
      description: 'Check Manglik (Mangal) dosha from your lagna and Moon, see traditional cancellations and what it means for marriage matching.',
      h1: 'Manglik dosha (Mangal dosh) check',
      lead: 'Manglik dosha looks at where Mars sits in your chart. Check it free from your birth details.',
      cta: 'Check my Manglik status',
      sections: [
        { h: 'When is someone Manglik?', p: 'When Mars is in the 1st, 4th, 7th, 8th or 12th house from the lagna or the Moon. Nakshatra checks both and calls it strong only when both agree.' },
        { h: 'Traditional cancellations', list: ['Mars in its own sign (Mesha or Vrishchika)', 'Mars exalted (Makara)', 'Jupiter joining or aspecting Mars'] },
        { h: 'What it means for marriage', p: 'Tradition holds that two Manglik partners balance each other. It is one factor among many: talk openly and consider the whole chart.' },
      ],
      faq: [['Does Manglik dosha cancel after age 28?', 'Some traditions say Mars matures at 28 and its effect softens, but not all accept it. The chart cancellations above are more widely used.']],
    },
    hi: {
      title: 'मांगलिक दोष चेक करें – मंगल दोष कैलकुलेटर | नक्षत्र',
      description: 'लग्न और चंद्रमा से मांगलिक दोष जाँचें, दोष कब कटता है (परिहार) देखें और विवाह मिलान में इसका मतलब जानें।',
      h1: 'मांगलिक दोष (मंगल दोष) जाँच',
      lead: 'मांगलिक दोष कुंडली में मंगल की स्थिति से देखा जाता है। अपने जन्म विवरण से मुफ़्त में जाँचें।',
      cta: 'अपना मांगलिक दोष जाँचें',
      sections: [
        { h: 'कोई मांगलिक कब होता है?', p: 'जब मंगल लग्न या चंद्रमा से पहले, चौथे, सातवें, आठवें या बारहवें भाव में बैठा हो। नक्षत्र ऐप दोनों से देखता है और दोनों से दोष होने पर ही उसे प्रबल मानता है।' },
        { h: 'मांगलिक दोष कब कटता है? (परिहार)', list: ['मंगल अपनी राशि (मेष या वृश्चिक) में हो', 'मंगल उच्च राशि (मकर) में हो', 'मंगल पर गुरु की युति या दृष्टि हो'] },
        { h: 'विवाह पर क्या असर पड़ता है?', p: 'परंपरा मानती है कि दोनों साथी मांगलिक हों तो दोष आपस में संतुलित हो जाता है। याद रखें, यह कई बातों में से सिर्फ़ एक है; खुलकर बात करें और पूरी कुंडली देखें।' },
      ],
      faq: [['क्या 28 साल की उम्र के बाद मांगलिक दोष खत्म हो जाता है?', 'कुछ मान्यताओं के अनुसार 28 साल के बाद मंगल परिपक्व हो जाते हैं और दोष का असर कम हो जाता है, पर सभी ज्योतिषी इससे सहमत नहीं। ऊपर बताए गए कुंडली के परिहार ज़्यादा मान्य हैं।']],
    },
  },
};

/** UI words shared by every public page. */
export const CHROME: Record<PageLang, Record<'open' | 'questions' | 'more' | 'other' | 'note' | 'privacy' | 'loading', string>> = {
  en: {
    open: 'Open app', questions: 'Questions', more: 'More free tools', other: 'हिन्दी',
    note: 'Astrology is for guidance and reflection, not medical, legal or financial advice. Free, no sign-up.',
    privacy: 'Privacy', loading: 'Calculating…',
  },
  hi: {
    open: 'ऐप खोलें', questions: 'अक्सर पूछे जाने वाले सवाल', more: 'और मुफ़्त सेवाएँ', other: 'English',
    note: 'ज्योतिष सिर्फ़ मार्गदर्शन के लिए है; इसे डॉक्टरी, कानूनी या पैसों से जुड़ी सलाह न समझें। मुफ़्त, बिना रजिस्ट्रेशन।',
    privacy: 'प्राइवेसी', loading: 'गणना हो रही है…',
  },
};

/** Classical transit (gochar) results by house from the Moon sign, for the yearly pages. */
export const TRANSIT_TEXT: Record<'saturn' | 'jupiter' | 'rahu', Record<PageLang, string[]>> = {
  saturn: {
    en: [
      'Sade Sati at its peak: slow down, look after body and mind; steady work wins.',
      'Sade Sati setting: money and family need patience; speak gently.',
      'A strong Saturn: effort pays off, courage and progress.',
      'Dhaiya: home, vehicles and mother need attention; avoid hasty moves.',
      'Study and children need discipline; think before investing.',
      'Very favourable: overcome rivals, clear debts and build health routines.',
      'Partnerships are tested; commitment and clear agreements help.',
      'Dhaiya (Ashtama Shani): delays and stress; drive carefully and avoid big risks.',
      'Luck moves slowly; keep faith and respect teachers. Travel may rise.',
      'Duty and pressure at work; discipline brings recognition.',
      'Rewards after long effort: income and networks improve.',
      'Sade Sati begins: expenses and sleep need care; plan your money.',
    ],
    hi: [
      'साढ़ेसाती का दूसरा चरण: जल्दबाज़ी न करें, तन और मन का ख़याल रखें। लगातार मेहनत ही काम आएगी।',
      'साढ़ेसाती का आख़िरी चरण: धन और परिवार के मामलों में धैर्य रखें, वाणी में मिठास रखें।',
      'शनि शुभ स्थान पर: मेहनत रंग लाएगी, साहस बढ़ेगा और तरक्की के रास्ते खुलेंगे।',
      'शनि की ढैय्या: घर, वाहन और माता की सेहत पर ध्यान दें। जल्दबाज़ी में कोई कदम न उठाएँ।',
      'पढ़ाई और संतान के मामलों में अनुशासन ज़रूरी है। निवेश सोच-समझकर करें।',
      'बहुत अनुकूल समय: विरोधियों पर जीत, कर्ज़ से छुटकारा और सेहत में सुधार के योग।',
      'साझेदारी और वैवाहिक जीवन की परीक्षा: वादे निभाएँ और हर बात साफ़ रखें।',
      'अष्टम शनि (ढैय्या): कामों में देरी और तनाव हो सकता है। वाहन सावधानी से चलाएँ और बड़े जोखिम से बचें।',
      'भाग्य का साथ धीरे मिलेगा। आस्था रखें, गुरु और बड़ों का आदर करें। यात्रा के योग हैं।',
      'कार्यक्षेत्र में ज़िम्मेदारी और दबाव बढ़ेगा, पर अनुशासन से मान-सम्मान मिलेगा।',
      'लंबी मेहनत का फल मिलेगा: आय बढ़ेगी और नए संपर्क बनेंगे।',
      'साढ़ेसाती की शुरुआत: खर्च और नींद का ध्यान रखें, पैसों की योजना बनाकर चलें।',
    ],
  },
  jupiter: {
    en: [
      'Grow yourself, but keep ego in check and watch health and spending.',
      'Money and family improve; good for saving and for welcoming someone new.',
      'Progress takes effort; short trips and courage matter more than luck.',
      'Home and peace of mind need care; be careful with property decisions.',
      'A bright time for studies, children, love and creative work.',
      'Handle debts, health and competition steadily; don’t over-commit.',
      'Marriage, partnerships and public life are favoured.',
      'Sudden changes: protect savings and avoid risky bets.',
      'Fortune, higher learning, travel and elders’ blessings.',
      'Career shifts: work harder to hold your position.',
      'Gains, income and wishes fulfilled: one of the best transits.',
      'Expenses rise, often for good causes; travel and spiritual growth.',
    ],
    hi: [
      'खुद को निखारने का समय, पर अहंकार से बचें। सेहत और खर्च पर नज़र रखें।',
      'धन लाभ और पारिवारिक सुख के योग; बचत और परिवार में नए सदस्य के लिए शुभ।',
      'तरक्की मेहनत से मिलेगी; भाग्य से ज़्यादा साहस और छोटी यात्राएँ काम आएँगी।',
      'घर और मन की शांति पर ध्यान दें; संपत्ति से जुड़े फ़ैसले सोच-समझकर लें।',
      'पढ़ाई, संतान, प्रेम और रचनात्मक कामों के लिए बहुत अच्छा समय।',
      'कर्ज़, सेहत और मुकाबले को धैर्य से सँभालें; क्षमता से ज़्यादा वादे न करें।',
      'विवाह, साझेदारी और सामाजिक जीवन के लिए शुभ समय।',
      'अचानक बदलाव संभव हैं; बचत सँभालकर रखें और जोखिम वाले सौदों से बचें।',
      'भाग्य का पूरा साथ: उच्च शिक्षा, तीर्थ यात्रा और बड़ों का आशीर्वाद।',
      'करियर में बदलाव के संकेत; पद-प्रतिष्ठा बनाए रखने के लिए ज़्यादा मेहनत करनी होगी।',
      'आय में बढ़ोतरी और मनोकामना पूरी होने के योग; गुरु का सबसे शुभ गोचर।',
      'खर्च बढ़ेंगे, पर अक्सर शुभ कामों पर; यात्रा और आध्यात्मिक रुचि बढ़ेगी।',
    ],
  },
  rahu: {
    en: [
      'Restlessness and big ambitions; stay grounded.',
      'Uneven money flow; watch your words and food.',
      'Bold moves work: new skills and ventures.',
      'Unsettled at home; avoid impulsive property deals.',
      'Creative but speculative; no gambling or shortcuts.',
      'Favourable: beat competition and solve old problems.',
      'Relationships need honesty; read contracts twice.',
      'Unexpected events: guard health and passwords, avoid shortcuts.',
      'Unusual ideas and travel; take advice before leaping.',
      'Ambition surges; stay ethical to keep your gains.',
      'Strong gains and new networks.',
      'Foreign links and spending; protect your sleep.',
    ],
    hi: [
      'मन बेचैन रहेगा और महत्वाकांक्षा तेज़ होगी; ज़मीन से जुड़े रहें।',
      'धन में उतार-चढ़ाव; वाणी और खान-पान पर संयम रखें।',
      'साहस भरे कदम सफल होंगे; नया हुनर सीखने और नया काम शुरू करने का समय।',
      'घर में अशांति हो सकती है; जोश में आकर प्रॉपर्टी का सौदा न करें।',
      'रचनात्मकता बढ़ेगी, पर सट्टे-जुए और शॉर्टकट से दूर रहें।',
      'अनुकूल समय: विरोधियों पर जीत और पुरानी परेशानियों का हल।',
      'रिश्तों में ईमानदारी रखें; कोई भी एग्रीमेंट दो बार पढ़कर साइन करें।',
      'अचानक घटनाएँ संभव हैं; सेहत का ध्यान रखें, पासवर्ड और पैसे सुरक्षित रखें।',
      'नए विचार और लंबी यात्रा के योग; बड़ा कदम किसी अनुभवी की सलाह से उठाएँ।',
      'करियर में आगे बढ़ने की धुन; तरक्की टिकी रहे, इसके लिए ईमानदारी न छोड़ें।',
      'अच्छा आर्थिक लाभ और नए लोगों से जुड़ाव।',
      'विदेश से जुड़े काम और खर्च बढ़ेंगे; नींद पूरी लें।',
    ],
  },
};
