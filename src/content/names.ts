export const namesEn = {
  signs: [
    'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius',
    'Pisces',
  ],
  rashis: [
    'Mesha', 'Vrishabha', 'Mithuna', 'Karka', 'Simha', 'Kanya', 'Tula', 'Vrishchika', 'Dhanu', 'Makara', 'Kumbha',
    'Meena',
  ],
  nakshatras: [
    'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha',
    'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula',
    'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada',
    'Uttara Bhadrapada', 'Revati',
  ],
  planets: {
    sun: 'Sun', moon: 'Moon', mars: 'Mars', mercury: 'Mercury', jupiter: 'Jupiter', venus: 'Venus', saturn: 'Saturn',
    rahu: 'Rahu', ketu: 'Ketu',
  },
  planetShort: {
    sun: 'Su', moon: 'Mo', mars: 'Ma', mercury: 'Me', jupiter: 'Ju', venus: 'Ve', saturn: 'Sa', rahu: 'Ra', ketu: 'Ke',
  },
  tithis: [
    'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami',
    'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Purnima', 'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi',
    'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dwadashi', 'Trayodashi',
    'Chaturdashi', 'Amavasya',
  ],
  paksha: { shukla: 'Shukla Paksha (waxing)', krishna: 'Krishna Paksha (waning)' },
  yogaNames: [
    'Vishkambha', 'Priti', 'Ayushman', 'Saubhagya', 'Shobhana', 'Atiganda', 'Sukarma', 'Dhriti', 'Shula', 'Ganda',
    'Vriddhi', 'Dhruva', 'Vyaghata', 'Harshana', 'Vajra', 'Siddhi', 'Vyatipata', 'Variyan', 'Parigha', 'Shiva',
    'Siddha', 'Sadhya', 'Shubha', 'Shukla', 'Brahma', 'Indra', 'Vaidhriti',
  ],
  karanas: {
    kimstughna: 'Kimstughna', bava: 'Bava', balava: 'Balava', kaulava: 'Kaulava', taitila: 'Taitila', garaja: 'Garaja',
    vanija: 'Vanija', vishti: 'Vishti (Bhadra)', shakuni: 'Shakuni', chatushpada: 'Chatushpada', naga: 'Naga',
  },
  weekdays: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  choghadiya: {
    udveg: 'Udveg', char: 'Char', labh: 'Labh', amrit: 'Amrit', kaal: 'Kaal', shubh: 'Shubh', rog: 'Rog',
  },
  gana: { deva: 'Deva', manushya: 'Manushya', rakshasa: 'Rakshasa' },
  nadi: { adi: 'Adi', madhya: 'Madhya', antya: 'Antya' },
  varna: { brahmin: 'Brahmin', kshatriya: 'Kshatriya', vaishya: 'Vaishya', shudra: 'Shudra' },
  vashya: { quadruped: 'Chatushpada', human: 'Manava', water: 'Jalachara', wild: 'Vanachara', insect: 'Keeta' },
  yoni: {
    horse: 'Horse', elephant: 'Elephant', sheep: 'Sheep', serpent: 'Serpent', dog: 'Dog', cat: 'Cat', rat: 'Rat',
    cow: 'Cow', buffalo: 'Buffalo', tiger: 'Tiger', deer: 'Deer', monkey: 'Monkey', mongoose: 'Mongoose', lion: 'Lion',
  },
  dignity: {
    exalted: 'Exalted', debilitated: 'Debilitated', own: 'Own sign', friend: 'Friendly sign', neutral: 'Neutral sign',
    enemy: 'Enemy sign',
  },
};

export type Names = typeof namesEn;

export const namesHi: Names = {
  signs: ['मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुंभ', 'मीन'],
  rashis: ['मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुंभ', 'मीन'],
  nakshatras: [
    'अश्विनी', 'भरणी', 'कृत्तिका', 'रोहिणी', 'मृगशिरा', 'आर्द्रा', 'पुनर्वसु', 'पुष्य', 'आश्लेषा', 'मघा',
    'पूर्वा फाल्गुनी', 'उत्तरा फाल्गुनी', 'हस्त', 'चित्रा', 'स्वाति', 'विशाखा', 'अनुराधा', 'ज्येष्ठा', 'मूल',
    'पूर्वाषाढ़ा', 'उत्तराषाढ़ा', 'श्रवण', 'धनिष्ठा', 'शतभिषा', 'पूर्वा भाद्रपद', 'उत्तरा भाद्रपद', 'रेवती',
  ],
  planets: {
    sun: 'सूर्य', moon: 'चंद्र', mars: 'मंगल', mercury: 'बुध', jupiter: 'गुरु', venus: 'शुक्र', saturn: 'शनि',
    rahu: 'राहु', ketu: 'केतु',
  },
  planetShort: {
    sun: 'सू', moon: 'चं', mars: 'मं', mercury: 'बु', jupiter: 'गु', venus: 'शु', saturn: 'श', rahu: 'रा', ketu: 'के',
  },
  tithis: [
    'प्रतिपदा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पंचमी', 'षष्ठी', 'सप्तमी', 'अष्टमी', 'नवमी', 'दशमी', 'एकादशी', 'द्वादशी',
    'त्रयोदशी', 'चतुर्दशी', 'पूर्णिमा', 'प्रतिपदा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पंचमी', 'षष्ठी', 'सप्तमी', 'अष्टमी',
    'नवमी', 'दशमी', 'एकादशी', 'द्वादशी', 'त्रयोदशी', 'चतुर्दशी', 'अमावस्या',
  ],
  paksha: { shukla: 'शुक्ल पक्ष', krishna: 'कृष्ण पक्ष' },
  yogaNames: [
    'विष्कम्भ', 'प्रीति', 'आयुष्मान', 'सौभाग्य', 'शोभन', 'अतिगण्ड', 'सुकर्मा', 'धृति', 'शूल', 'गण्ड', 'वृद्धि', 'ध्रुव',
    'व्याघात', 'हर्षण', 'वज्र', 'सिद्धि', 'व्यतीपात', 'वरीयान', 'परिघ', 'शिव', 'सिद्ध', 'साध्य', 'शुभ', 'शुक्ल', 'ब्रह्म',
    'इन्द्र', 'वैधृति',
  ],
  karanas: {
    kimstughna: 'किंस्तुघ्न', bava: 'बव', balava: 'बालव', kaulava: 'कौलव', taitila: 'तैतिल', garaja: 'गरज',
    vanija: 'वणिज', vishti: 'विष्टि (भद्रा)', shakuni: 'शकुनि', chatushpada: 'चतुष्पद', naga: 'नाग',
  },
  weekdays: ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'],
  choghadiya: { udveg: 'उद्वेग', char: 'चर', labh: 'लाभ', amrit: 'अमृत', kaal: 'काल', shubh: 'शुभ', rog: 'रोग' },
  gana: { deva: 'देव', manushya: 'मनुष्य', rakshasa: 'राक्षस' },
  nadi: { adi: 'आदि', madhya: 'मध्य', antya: 'अन्त्य' },
  varna: { brahmin: 'ब्राह्मण', kshatriya: 'क्षत्रिय', vaishya: 'वैश्य', shudra: 'शूद्र' },
  vashya: { quadruped: 'चतुष्पद', human: 'मानव', water: 'जलचर', wild: 'वनचर', insect: 'कीट' },
  yoni: {
    horse: 'अश्व', elephant: 'गज', sheep: 'मेष', serpent: 'सर्प', dog: 'श्वान', cat: 'मार्जार', rat: 'मूषक', cow: 'गौ',
    buffalo: 'महिष', tiger: 'व्याघ्र', deer: 'मृग', monkey: 'वानर', mongoose: 'नकुल', lion: 'सिंह',
  },
  dignity: {
    exalted: 'उच्च', debilitated: 'नीच', own: 'स्वराशि', friend: 'मित्र राशि', neutral: 'सम राशि', enemy: 'शत्रु राशि',
  },
};
