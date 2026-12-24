/** Text of the public pages. Built into static HTML, never into the app bundle. */
import type { PageLang, Slug } from './links';

export type Widget = 'panchang' | 'rahu' | 'rashifal' | 'names' | 'sadesati';
export type Block = 'yearly' | 'muhurat' | 'syllables' | 'kootas' | 'sadesatiTable';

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
      description: 'Make your free janam kundli in seconds: lagna chart, planets, Vimshottari dasha, yogas and doshas. No sign-up, no ads, calculated on your device.',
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
        { h: 'Your data stays yours', p: 'There is no sign-up. Birth details stay on your device; the optional backup is encrypted before it leaves your phone.' },
      ],
      faq: [
        ['Is it really free?', 'Yes. No ads, no subscription and no per-minute charges.'],
        ['I don’t know my birth time. Can I still use it?', 'Yes. Nakshatra then uses a Moon-based chart and tells you which readings need the birth time.'],
      ],
    },
    hi: {
      title: 'फ्री कुंडली – जन्म तारीख से जन्म कुंडली ऑनलाइन | नक्षत्र',
      description: 'कुछ ही सेकंड में अपनी जन्म कुंडली बनाएँ: लग्न कुंडली, ग्रह स्थिति, विंशोत्तरी दशा, योग और दोष। बिना साइन-अप, बिना विज्ञापन।',
      h1: 'जन्म तारीख से फ्री कुंडली (जन्म कुंडली)',
      lead: 'जन्म तारीख, समय और स्थान डालें और अपनी वैदिक जन्म कुंडली देखें — असली खगोलीय गणना से, आपके अपने डिवाइस पर।',
      cta: 'मेरी फ्री कुंडली बनाएँ',
      sections: [
        {
          h: 'कुंडली में क्या मिलेगा',
          list: [
            'उत्तर या दक्षिण भारतीय शैली में लग्न कुंडली',
            'चंद्र राशि, जन्म नक्षत्र, चरण और नामाक्षर',
            'वक्री और उच्च-नीच सहित नवग्रहों की स्थिति',
            'नवांश (D9) कुंडली',
            'तारीखों के साथ विंशोत्तरी महादशा और अंतर्दशा',
            'योग, मांगलिक, कालसर्प और साढ़े साती की जाँच',
          ],
        },
        {
          h: 'कुंडली कितनी सटीक है?',
          p: 'ग्रहों की स्थिति नासा के आँकड़ों से जाँचे गए उच्च-सटीकता वाले खगोल इंजन से निकलती है और अधिकांश भारतीय पंचांगों वाला लाहिरी (चित्रापक्ष) अयनांश लगता है। लग्न के लिए जन्म समय सबसे ज़रूरी है — कुछ मिनट का अंतर भी भाव बदल सकता है, इसलिए हो सके तो जन्म प्रमाणपत्र वाला समय डालें।',
        },
        { h: 'आपका डेटा आपका', p: 'कोई साइन-अप नहीं। जन्म विवरण आपके डिवाइस पर रहते हैं; वैकल्पिक बैकअप भी भेजने से पहले एन्क्रिप्ट होता है।' },
      ],
      faq: [
        ['क्या यह सच में मुफ़्त है?', 'हाँ। न विज्ञापन, न सब्सक्रिप्शन, न प्रति-मिनट शुल्क।'],
        ['जन्म समय पता नहीं है, तो?', 'फिर भी बना सकते हैं। नक्षत्र तब चंद्र कुंडली बनाता है और बताता है कि किन बातों के लिए जन्म समय चाहिए।'],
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
      title: 'कुंडली मिलान – 36 गुण मिलान जन्म तारीख से | नक्षत्र',
      description: 'विवाह के लिए फ्री कुंडली मिलान: 36 गुणों के आठों कूट, नाड़ी व भकूट दोष और उनके परिहार, और मांगलिक जाँच।',
      h1: 'विवाह के लिए कुंडली मिलान (36 गुण मिलान)',
      lead: 'दो जन्म कुंडलियाँ मिलाएँ और हर कूट का अंक कारण सहित देखें, सिर्फ़ एक संख्या नहीं।',
      cta: 'कुंडली मिलाएँ',
      sections: [
        { h: 'कितने गुण अच्छे माने जाते हैं?', p: 'परंपरा में 36 में से 18 या अधिक स्वीकार्य, 24 या अधिक बहुत अच्छा और 28 या अधिक उत्तम माना जाता है। कम अंक ध्यान से देखने का संकेत है, दो लोगों पर फ़ैसला नहीं।' },
        { h: 'दोष और परिहार', p: 'नाड़ी और भकूट दोष कई स्थितियों में कट या कम हो जाते हैं, जैसे एक ही राशि पर अलग नक्षत्र, या राशि-स्वामी मित्र हों। नक्षत्र बताता है कि कौन-सा नियम लागू है और दोनों की मांगलिक स्थिति भी जाँचता है।' },
        { h: 'अपने साथी को जोड़ें', p: 'अपना प्रोफ़ाइल चुनकर साथी को लिंक भेजें। वे अपना जन्म विवरण डालकर वही मिलान देख सकते हैं।' },
      ],
      faq: [
        ['क्या सिर्फ़ नाम से कुंडली मिलान हो सकता है?', 'नाम से मिलान पहले अक्षर से नक्षत्र का अनुमान लगाता है, जो जन्म विवरण न होने पर ही विकल्प है। तारीख, समय और स्थान से परिणाम कहीं अधिक भरोसेमंद होता है।'],
        ['क्या जन्म समय ज़रूरी है?', 'गुण मिलान मुख्यतः चंद्रमा पर आधारित है, इसलिए तारीख और स्थान से अच्छा अनुमान मिलता है। जिस दिन चंद्रमा नक्षत्र बदलता है, उस दिन समय मायने रखता है।'],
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
      title: 'आज का पंचांग – तिथि, नक्षत्र, राहु काल | नक्षत्र',
      description: 'आपके शहर का आज का पंचांग: तिथि, नक्षत्र, योग, करण, सूर्योदय-सूर्यास्त, राहु काल, अभिजीत मुहूर्त और चौघड़िया।',
      h1: 'आज का पंचांग',
      lead: 'आपके शहर के लिए आज की तिथि, नक्षत्र, राहु काल और चौघड़िया — लाइव गणना।',
      cta: 'पूरा पंचांग खोलें',
      sections: [
        {
          h: 'पंचांग के पाँच अंग',
          list: [
            'तिथि: चंद्रमा और सूर्य के बीच के कोण से चंद्र दिवस',
            'वार: सप्ताह का दिन',
            'नक्षत्र: जिस तारा-समूह में चंद्रमा है',
            'योग: सूर्य और चंद्रमा के अंशों के जोड़ से',
            'करण: तिथि का आधा भाग',
          ],
        },
        { h: 'शुभ और अशुभ समय', p: 'दोपहर का अभिजीत मुहूर्त शुभ माना जाता है (बुधवार को छोड़कर)। राहु काल, यमगंड और गुलिक काल में नए कार्य शुरू करने से बचा जाता है।' },
      ],
      faq: [
        ['दूसरे ऐप से पंचांग अलग क्यों दिखता है?', 'सूर्योदय शहर पर निर्भर है, और कुछ पंचांग अलग अयनांश या तिथि-समय अलग तरह से लेते हैं।'],
        ['समय किस समय-क्षेत्र में हैं?', 'चुने गए शहर के स्थानीय समय में।'],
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
      title: 'आज का राहु काल – अपने शहर का समय | नक्षत्र',
      description: 'दिल्ली, मुंबई, बेंगलुरु सहित आपके शहर का आज का राहु काल, यमगंड, गुलिक, अगले सात दिन और आज का चौघड़िया।',
      h1: 'आज का राहु काल',
      lead: 'परंपरा में राहु काल में नया काम शुरू नहीं करते। अपने शहर का आज का और पूरे सप्ताह का समय देखें।',
      cta: 'नक्षत्र खोलें',
      sections: [
        { h: 'राहु काल कैसे निकलता है', p: 'सूर्योदय से सूर्यास्त के समय को आठ बराबर भागों में बाँटा जाता है और हर दिन एक भाग राहु का होता है: रविवार 8वाँ, सोमवार 2रा, मंगलवार 7वाँ, बुधवार 5वाँ, गुरुवार 6ठा, शुक्रवार 4था और शनिवार 3रा। सूर्योदय शहर और मौसम के साथ बदलता है, इसलिए राहु काल भी।' },
      ],
      faq: [['राहु काल में क्या न करें?', 'नया काम, यात्रा या बड़ी ख़रीदारी शुरू न करें। पहले से चल रहा काम जारी रख सकते हैं।']],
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
      title: 'आज का राशिफल – सभी 12 राशियाँ | नक्षत्र',
      description: 'चंद्र राशि के अनुसार आज का राशिफल, मेष से मीन तक, चंद्रमा के वास्तविक गोचर से, शुभ रंग और अंक के साथ।',
      h1: 'आज का राशिफल',
      lead: 'आपकी चंद्र राशि के अनुसार दैनिक राशिफल — आज चंद्रमा वास्तव में जहाँ है, उसके आधार पर।',
      cta: 'मेरा निजी फल देखें',
      sections: [
        { h: 'चंद्र राशि से, सूर्य राशि से नहीं', p: 'वैदिक राशिफल जन्म के समय की चंद्र राशि से देखा जाता है, जो पश्चिमी सूर्य राशि से अक्सर अलग होती है। अपनी राशि पता नहीं? फ्री कुंडली बनाकर जानें।' },
      ],
      faq: [['राशिफल कैसे निकाला जाता है?', 'आपकी राशि से चंद्रमा के गोचर, वार के स्वामी और गुरु-शनि की स्थिति से। ऐप में निजी फल आपके जन्म नक्षत्र और कुंडली को भी जोड़ता है।']],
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
      title: 'राशिफल 2027 – वार्षिक राशिफल सभी 12 राशियाँ | नक्षत्र',
      description: 'चंद्र राशि के अनुसार 2027 का वार्षिक राशिफल: शनि, गुरु और राहु का गोचर तारीखों सहित, और किस पर साढ़े साती।',
      h1: 'राशिफल 2027: चंद्र राशि के अनुसार वार्षिक राशिफल',
      lead: 'शनि, गुरु और राहु धीरे चलते हैं और साल की दिशा तय करते हैं। देखें 2027 में ये हर राशि से कहाँ रहेंगे, तारीखों के साथ।',
      cta: 'मेरे 2027 के बारे में पूछें',
      sections: [
        { h: 'इसे कैसे पढ़ें', p: 'यह चंद्र राशि से गोचर के पारंपरिक फल हैं — एक सामान्य मार्गदर्शन। आपकी दशा और जन्म कुंडली तस्वीर बदलती है, इसलिए ऐप में अपने साल के बारे में पूछें।' },
      ],
      faq: [['क्या यह सूर्य राशि पर आधारित है?', 'नहीं। वैदिक राशिफल आपकी चंद्र (जन्म) राशि से देखा जाता है।']],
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
      title: 'शुभ मुहूर्त 2027 – विवाह, वाहन, संपत्ति, व्यापार | नक्षत्र',
      description: '2027 के विवाह, वाहन ख़रीद, संपत्ति और नए व्यापार के शुभ मुहूर्त, नई दिल्ली के लिए सख़्त पंचांग नियमों से।',
      h1: 'शुभ मुहूर्त 2027',
      lead: 'नई दिल्ली के लिए 2027 के दिन के शुभ समय: तिथि, नक्षत्र, योग, करण और वार — सब अनुकूल होने पर ही।',
      cta: 'मेरे शहर के मुहूर्त देखें',
      sections: [
        { h: 'तारीखें कैसे चुनी गईं', p: 'तारीख तभी ली गई है जब दिन का पूरा सुझाया समय (अभिजीत, या राहु काल से मुक्त शुभ चौघड़िया) अनुकूल नक्षत्र और वार में हो और रिक्ता तिथि, अमावस्या, व्यतीपात, वैधृति और भद्रा से मुक्त हो। विवाह की तारीखें चातुर्मास व अन्य वर्जित सूर्य-राशि काल और गुरु-शुक्र अस्त भी छोड़ती हैं।' },
        { h: 'बुक करने से पहले पुष्टि करें', p: 'कई पंचांग रात्रि के लग्न मुहूर्त भी गिनते हैं, इसलिए वहाँ विवाह की तारीखें अधिक होती हैं। कुछ भी बुक करने से पहले अपने पंडित जी से पुष्टि करें।' },
      ],
      faq: [['मध्य जुलाई से मध्य नवंबर तक विवाह मुहूर्त क्यों नहीं?', 'यह चातुर्मास और विवाह के लिए वर्जित सूर्य-राशि का समय है।']],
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
      title: 'नक्षत्र से बच्चे का नाम – जन्म नक्षत्र का नामाक्षर | नक्षत्र',
      description: 'जन्म तारीख, समय और स्थान से बच्चे के नाम का अक्षर जानें, सभी 27 नक्षत्रों के चारों चरण के अक्षरों की तालिका सहित।',
      h1: 'नक्षत्र के अनुसार नाम (नामाक्षर)',
      lead: 'परंपरा में बच्चे का नाम जन्म नक्षत्र और चरण के अक्षर से रखा जाता है। नीचे जानें।',
      cta: 'बच्चे की कुंडली बनाएँ',
      sections: [
        { h: 'अक्षर कैसे तय होता है', p: '27 नक्षत्रों में हर एक के 3°20′ के चार चरण होते हैं और हर चरण का अपना अक्षर। जन्म के समय चंद्रमा की स्थिति से चरण तय होता है।' },
      ],
      faq: [['क्या जन्म समय ज़रूरी है?', 'हाँ। चंद्रमा लगभग छह घंटे में एक चरण पार करता है, इसलिए सीमा के पास समय और स्थान से अक्षर तय होता है।']],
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
      title: 'शनि साढ़े साती कैलकुलेटर – आपकी राशि की तारीखें | नक्षत्र',
      description: 'जानें कि आपकी राशि पर शनि की साढ़े साती या ढैया है या नहीं, शनि की वास्तविक स्थिति से शुरू और समाप्ति तारीखों के साथ।',
      h1: 'शनि साढ़े साती जाँच',
      lead: 'साढ़े साती वह लगभग साढ़े सात साल है जब शनि आपकी चंद्र राशि से 12वीं, पहली और दूसरी राशि में रहता है। अपनी राशि जाँचें।',
      cta: 'मेरी कुंडली में देखें',
      sections: [
        { h: 'तीन चरण', list: ['पहला (चंद्र से 12वाँ): ख़र्च और आराम का ध्यान', 'मध्य (चंद्र राशि पर): स्वास्थ्य और धैर्य', 'अंतिम (चंद्र से दूसरा): धन और परिवार'] },
        { h: 'क्या साढ़े साती हमेशा बुरी होती है?', p: 'नहीं। इसे अनुशासन का फल देने वाला समय भी माना जाता है; असर आपकी कुंडली में शनि की शक्ति और चल रही दशा पर निर्भर है।' },
      ],
      faq: [['ढैया क्या है?', 'लगभग ढाई साल का समय जब शनि आपकी चंद्र राशि से चौथे या आठवें में होता है।']],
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
      title: 'मांगलिक दोष जाँच – फ्री मंगल दोष कैलकुलेटर | नक्षत्र',
      description: 'लग्न और चंद्रमा से मांगलिक (मंगल) दोष जाँचें, पारंपरिक परिहार देखें और विवाह मिलान में इसका अर्थ जानें।',
      h1: 'मांगलिक दोष (मंगल दोष) जाँच',
      lead: 'मांगलिक दोष आपकी कुंडली में मंगल की स्थिति देखता है। अपने जन्म विवरण से मुफ़्त जाँचें।',
      cta: 'मेरी मांगलिक स्थिति देखें',
      sections: [
        { h: 'कोई मांगलिक कब होता है?', p: 'जब मंगल लग्न या चंद्रमा से पहले, चौथे, सातवें, आठवें या बारहवें भाव में हो। नक्षत्र दोनों जाँचता है और दोनों में होने पर ही प्रबल कहता है।' },
        { h: 'पारंपरिक परिहार', list: ['मंगल स्वराशि (मेष या वृश्चिक) में', 'मंगल उच्च (मकर) में', 'मंगल पर गुरु की युति या दृष्टि'] },
        { h: 'विवाह में अर्थ', p: 'परंपरा में दो मांगलिक साथी एक-दूसरे को संतुलित करते हैं। यह कई बातों में से एक है: खुलकर बात करें और पूरी कुंडली देखें।' },
      ],
      faq: [['क्या 28 की उम्र के बाद मांगलिक दोष समाप्त हो जाता है?', 'कुछ परंपराएँ मानती हैं कि 28 पर मंगल परिपक्व होकर प्रभाव घटाता है, पर सब सहमत नहीं। ऊपर दिए कुंडली के परिहार अधिक मान्य हैं।']],
    },
  },
};

/** UI words shared by every public page. */
export const CHROME: Record<PageLang, Record<'open' | 'questions' | 'more' | 'other' | 'note' | 'privacy' | 'loading', string>> = {
  en: {
    open: 'Open app', questions: 'Questions', more: 'More free tools', other: 'हिन्दी',
    note: 'Astrology is for guidance and reflection, not medical, legal or financial advice. Free, no ads, no sign-up.',
    privacy: 'Privacy', loading: 'Calculating…',
  },
  hi: {
    open: 'ऐप खोलें', questions: 'सवाल-जवाब', more: 'और मुफ़्त सेवाएँ', other: 'English',
    note: 'ज्योतिष मार्गदर्शन और चिंतन के लिए है, चिकित्सा, कानूनी या वित्तीय सलाह नहीं। मुफ़्त, बिना विज्ञापन, बिना साइन-अप।',
    privacy: 'गोपनीयता', loading: 'गणना हो रही है…',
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
      'साढ़े साती का मध्य: गति धीमी रखें, तन-मन का ध्यान दें; लगातार मेहनत जीतती है।',
      'साढ़े साती का अंतिम चरण: धन और परिवार में धैर्य रखें; मधुर बोलें।',
      'बलवान शनि: मेहनत का फल, साहस और प्रगति।',
      'ढैया: घर, वाहन और माता पर ध्यान दें; जल्दबाज़ी न करें।',
      'पढ़ाई और संतान में अनुशासन ज़रूरी; निवेश सोचकर करें।',
      'बहुत अनुकूल: विरोधियों पर विजय, कर्ज़ चुकाना और स्वास्थ्य की अच्छी आदतें।',
      'साझेदारी की परीक्षा; प्रतिबद्धता और स्पष्ट समझौते मदद करते हैं।',
      'अष्टम शनि (ढैया): देरी और तनाव; वाहन सावधानी से चलाएँ, बड़े जोखिम न लें।',
      'भाग्य धीरे साथ देता है; श्रद्धा रखें, गुरुजनों का आदर करें। यात्रा बढ़ सकती है।',
      'काम में ज़िम्मेदारी और दबाव; अनुशासन से पहचान मिलती है।',
      'लंबी मेहनत का इनाम: आय और संपर्क बेहतर।',
      'साढ़े साती शुरू: ख़र्च और नींद का ध्यान; धन की योजना बनाएँ।',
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
      'स्वयं को निखारें, पर अहंकार से बचें; स्वास्थ्य और ख़र्च पर नज़र रखें।',
      'धन और परिवार में सुधार; बचत और नए सदस्य के लिए अच्छा।',
      'प्रगति मेहनत से; भाग्य से अधिक साहस और छोटी यात्राएँ काम आएँगी।',
      'घर और मन की शांति पर ध्यान; संपत्ति के निर्णय सावधानी से लें।',
      'पढ़ाई, संतान, प्रेम और रचनात्मक काम के लिए उज्ज्वल समय।',
      'कर्ज़, स्वास्थ्य और प्रतिस्पर्धा को धैर्य से सँभालें; ज़्यादा वादे न करें।',
      'विवाह, साझेदारी और सार्वजनिक जीवन के लिए शुभ।',
      'अचानक बदलाव: बचत सुरक्षित रखें, जोखिम भरे दाँव न लगाएँ।',
      'भाग्य, उच्च शिक्षा, यात्रा और बड़ों का आशीर्वाद।',
      'करियर में बदलाव: पद बनाए रखने के लिए अधिक मेहनत।',
      'लाभ, आय और इच्छापूर्ति: सबसे अच्छे गोचरों में से एक।',
      'ख़र्च बढ़ेंगे, अक्सर शुभ कामों पर; यात्रा और आध्यात्मिक उन्नति।',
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
      'बेचैनी और बड़ी महत्वाकांक्षा; ज़मीन से जुड़े रहें।',
      'धन का उतार-चढ़ाव; वाणी और खान-पान पर संयम।',
      'साहसी कदम सफल: नए हुनर और नए काम।',
      'घर में अस्थिरता; आवेश में संपत्ति का सौदा न करें।',
      'रचनात्मक पर सट्टे वाला समय; जुआ और शॉर्टकट से बचें।',
      'अनुकूल: प्रतिस्पर्धा में जीत और पुरानी समस्याओं का हल।',
      'रिश्तों में ईमानदारी ज़रूरी; अनुबंध दोबारा पढ़ें।',
      'अप्रत्याशित घटनाएँ: स्वास्थ्य और पासवर्ड सुरक्षित रखें।',
      'अनोखे विचार और यात्रा; बड़ा कदम सलाह लेकर उठाएँ।',
      'महत्वाकांक्षा प्रबल; लाभ बनाए रखने को नैतिक रहें।',
      'अच्छा लाभ और नए संपर्क।',
      'विदेशी संबंध और ख़र्च; नींद का ध्यान रखें।',
    ],
  },
};
