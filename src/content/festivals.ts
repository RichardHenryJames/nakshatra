import type { CalendarEvent, FestivalId } from '../astro/festivals';
import { weekday } from '../astro/time';
import type { Lang } from '../oracle/engine';

/** [name, what it is] */
type Entry = [string, string];

interface FestivalText {
  months: string[];
  /** Ekadashi names per purnimanta month: [dark fortnight, bright fortnight]. */
  ekadashis: [string, string][];
  leapEkadashis: [string, string];
  /** Pradosh by weekday, Sunday first. */
  pradosh: string[];
  adhik: (month: string) => string;
  ekadashi: (name: string) => string;
  sankashti: string;
  angarki: string;
  purnima: (month: string) => string;
  amavasya: (month: string) => string;
  somvati: string;
  shaniAmavasya: string;
  vrats: Record<'ekadashi' | 'pradosh' | 'sankashti' | 'purnima' | 'amavasya', string>;
  festivals: Record<FestivalId, Entry>;
}

const en: FestivalText = {
  months: ['Chaitra', 'Vaishakha', 'Jyeshtha', 'Ashadha', 'Shravana', 'Bhadrapada', 'Ashwina', 'Kartika', 'Margashirsha', 'Pausha', 'Magha', 'Phalguna'],
  ekadashis: [
    ['Papamochani', 'Kamada'], ['Varuthini', 'Mohini'], ['Apara', 'Nirjala'], ['Yogini', 'Devshayani'],
    ['Kamika', 'Shravana Putrada'], ['Aja', 'Parivartini'], ['Indira', 'Papankusha'], ['Rama', 'Devutthana'],
    ['Utpanna', 'Mokshada'], ['Saphala', 'Pausha Putrada'], ['Shattila', 'Jaya'], ['Vijaya', 'Amalaki'],
  ],
  leapEkadashis: ['Parama', 'Padmini'],
  pradosh: ['Ravi Pradosh', 'Soma Pradosh', 'Bhauma Pradosh', 'Budha Pradosh', 'Guru Pradosh', 'Shukra Pradosh', 'Shani Pradosh'],
  adhik: (month) => `Adhik ${month}`,
  ekadashi: (name) => `${name} Ekadashi`,
  sankashti: 'Sankashti Chaturthi',
  angarki: 'Angarki Sankashti Chaturthi',
  purnima: (month) => `${month} Purnima`,
  amavasya: (month) => `${month} Amavasya`,
  somvati: 'Somvati Amavasya',
  shaniAmavasya: 'Shani Amavasya',
  vrats: {
    ekadashi: 'Fast for Lord Vishnu', pradosh: 'Fast for Lord Shiva, worship at dusk', sankashti: 'Fast for Ganesha until moonrise',
    purnima: 'Full-moon fast and charity', amavasya: 'New moon: offerings for ancestors',
  },
  festivals: {
    lohri: ['Lohri', 'Bonfire on the eve of Sankranti'],
    sankranti: ['Makar Sankranti & Pongal', 'The Sun enters Capricorn'],
    vasantPanchami: ['Vasant Panchami', 'Saraswati Puja'],
    shivaratri: ['Maha Shivaratri', 'The great night of Shiva'],
    holika: ['Holika Dahan', 'Bonfire on the eve of Holi'],
    holi: ['Holi', 'The festival of colours'],
    navratri: ['Chaitra Navratri begins', 'Ghatasthapana, Gudi Padwa, Ugadi'],
    baisakhi: ['Baisakhi', 'The Sun enters Aries'],
    ramNavami: ['Ram Navami', 'Birth of Lord Rama'],
    hanumanJayanti: ['Hanuman Jayanti', 'Birth of Lord Hanuman'],
    akshayaTritiya: ['Akshaya Tritiya', 'Auspicious for new beginnings and gold'],
    buddhaPurnima: ['Buddha Purnima', 'Birth of the Buddha'],
    vatSavitri: ['Vat Savitri Vrat', 'Wives fast for their husbands'],
    gangaDussehra: ['Ganga Dussehra', 'The descent of the Ganga'],
    rathYatra: ['Jagannath Rath Yatra', 'The chariot festival of Puri'],
    guruPurnima: ['Guru Purnima', 'Honouring teachers'],
    hariyaliTeej: ['Hariyali Teej', 'Monsoon Teej for Shiva and Parvati'],
    nagPanchami: ['Nag Panchami', 'Worship of serpents'],
    rakshaBandhan: ['Raksha Bandhan', 'Rakhi for brothers and sisters'],
    janmashtami: ['Krishna Janmashtami', 'Birth of Lord Krishna'],
    hartalikaTeej: ['Hartalika Teej', 'A fast for Gauri and Shankar'],
    ganeshChaturthi: ['Ganesh Chaturthi', 'Ganesha comes home'],
    anantChaturdashi: ['Anant Chaturdashi', 'Ganesh Visarjan'],
    sharadNavratri: ['Shardiya Navratri begins', 'Ghatasthapana'],
    durgaAshtami: ['Durga Ashtami', 'Kanya Puja'],
    mahaNavami: ['Maha Navami', 'The ninth night of the Goddess'],
    dussehra: ['Dussehra', 'Vijayadashami, victory of good'],
    sharadPurnima: ['Sharad Purnima', 'Kheer under the full moon'],
    karwaChauth: ['Karwa Chauth', 'A fast until the Moon is seen'],
    dhanteras: ['Dhanteras', 'Dhanvantari and Lakshmi puja, new purchases'],
    diwali: ['Diwali', 'Lakshmi Puja'],
    govardhanPuja: ['Govardhan Puja', 'Annakut'],
    bhaiDooj: ['Bhai Dooj', 'Sisters bless their brothers'],
    chhathPuja: ['Chhath Puja', 'Arghya to the setting Sun'],
    gurunanakJayanti: ['Guru Nanak Jayanti', 'Gurpurab, on Kartik Purnima'],
  },
};

const hi: FestivalText = {
  months: ['चैत्र', 'वैशाख', 'ज्येष्ठ', 'आषाढ़', 'श्रावण', 'भाद्रपद', 'आश्विन', 'कार्तिक', 'मार्गशीर्ष', 'पौष', 'माघ', 'फाल्गुन'],
  ekadashis: [
    ['पापमोचनी', 'कामदा'], ['वरूथिनी', 'मोहिनी'], ['अपरा', 'निर्जला'], ['योगिनी', 'देवशयनी'],
    ['कामिका', 'श्रावण पुत्रदा'], ['अजा', 'परिवर्तिनी'], ['इंदिरा', 'पापांकुशा'], ['रमा', 'देवउठनी'],
    ['उत्पन्ना', 'मोक्षदा'], ['सफला', 'पौष पुत्रदा'], ['षटतिला', 'जया'], ['विजया', 'आमलकी'],
  ],
  leapEkadashis: ['परमा', 'पद्मिनी'],
  pradosh: ['रवि प्रदोष', 'सोम प्रदोष', 'भौम प्रदोष', 'बुध प्रदोष', 'गुरु प्रदोष', 'शुक्र प्रदोष', 'शनि प्रदोष'],
  adhik: (month) => `अधिक ${month}`,
  ekadashi: (name) => `${name} एकादशी`,
  sankashti: 'संकष्टी चतुर्थी',
  angarki: 'अंगारकी चतुर्थी',
  purnima: (month) => `${month} पूर्णिमा`,
  amavasya: (month) => `${month} अमावस्या`,
  somvati: 'सोमवती अमावस्या',
  shaniAmavasya: 'शनि अमावस्या',
  vrats: {
    ekadashi: 'भगवान विष्णु का व्रत', pradosh: 'भगवान शिव का व्रत, शाम को पूजा', sankashti: 'चंद्रोदय तक गणेश जी का व्रत',
    purnima: 'पूर्णिमा का व्रत और दान', amavasya: 'पितरों का तर्पण और दान',
  },
  festivals: {
    lohri: ['लोहड़ी', 'संक्रांति से पहले की शाम का अलाव'],
    sankranti: ['मकर संक्रांति और पोंगल', 'सूर्य का मकर राशि में प्रवेश'],
    vasantPanchami: ['वसंत पंचमी', 'सरस्वती पूजा'],
    shivaratri: ['महाशिवरात्रि', 'भगवान शिव की महारात्रि'],
    holika: ['होलिका दहन', 'होली से पहले की शाम'],
    holi: ['होली', 'रंगों का त्योहार'],
    navratri: ['चैत्र नवरात्रि आरंभ', 'घटस्थापना, गुड़ी पड़वा, उगादि'],
    baisakhi: ['बैसाखी', 'सूर्य का मेष राशि में प्रवेश'],
    ramNavami: ['राम नवमी', 'श्रीराम का जन्मोत्सव'],
    hanumanJayanti: ['हनुमान जयंती', 'हनुमान जी का जन्मोत्सव'],
    akshayaTritiya: ['अक्षय तृतीया', 'नए काम और सोना ख़रीदने के लिए शुभ'],
    buddhaPurnima: ['बुद्ध पूर्णिमा', 'भगवान बुद्ध की जयंती'],
    vatSavitri: ['वट सावित्री व्रत', 'पति की लंबी उम्र के लिए सुहागिनों का व्रत'],
    gangaDussehra: ['गंगा दशहरा', 'गंगा अवतरण'],
    rathYatra: ['जगन्नाथ रथ यात्रा', 'पुरी का रथ महोत्सव'],
    guruPurnima: ['गुरु पूर्णिमा', 'गुरुओं के सम्मान का दिन'],
    hariyaliTeej: ['हरियाली तीज', 'सावन में शिव-पार्वती की पूजा'],
    nagPanchami: ['नाग पंचमी', 'नाग देवता की पूजा'],
    rakshaBandhan: ['रक्षाबंधन', 'भाई-बहन का राखी का त्योहार'],
    janmashtami: ['श्रीकृष्ण जन्माष्टमी', 'श्रीकृष्ण का जन्मोत्सव'],
    hartalikaTeej: ['हरतालिका तीज', 'गौरी-शंकर का व्रत'],
    ganeshChaturthi: ['गणेश चतुर्थी', 'घर-घर गणपति की स्थापना'],
    anantChaturdashi: ['अनंत चतुर्दशी', 'गणेश विसर्जन'],
    sharadNavratri: ['शारदीय नवरात्रि आरंभ', 'घटस्थापना'],
    durgaAshtami: ['दुर्गा अष्टमी', 'कन्या पूजन'],
    mahaNavami: ['महानवमी', 'देवी की नवीं रात्रि'],
    dussehra: ['दशहरा', 'विजयादशमी, बुराई पर अच्छाई की जीत'],
    sharadPurnima: ['शरद पूर्णिमा', 'चाँदनी में खीर रखने की रात'],
    karwaChauth: ['करवा चौथ', 'चाँद देखकर खुलने वाला व्रत'],
    dhanteras: ['धनतेरस', 'धन्वंतरि-लक्ष्मी पूजन और ख़रीदारी'],
    diwali: ['दीपावली', 'लक्ष्मी पूजन'],
    govardhanPuja: ['गोवर्धन पूजा', 'अन्नकूट'],
    bhaiDooj: ['भाई दूज', 'बहनें भाई को तिलक लगाती हैं'],
    chhathPuja: ['छठ पूजा', 'डूबते सूर्य को अर्घ्य'],
    gurunanakJayanti: ['गुरु नानक जयंती', 'कार्तिक पूर्णिमा पर गुरुपर्व'],
  },
};

const TEXT: Record<Lang, FestivalText> = { en, hi };

/** The name and one-line meaning of a calendar entry. */
export function describeEvent(event: CalendarEvent, lang: Lang): { name: string; about: string } {
  const text = TEXT[lang];
  const month = event.adhik ? text.adhik(text.months[event.month]) : text.months[event.month];
  const day = weekday(event.date);
  switch (event.id) {
    case 'ekadashi': {
      const pair = event.adhik ? text.leapEkadashis : text.ekadashis[event.month];
      return { name: text.ekadashi(pair[event.shukla ? 1 : 0]), about: text.vrats.ekadashi };
    }
    case 'pradosh': return { name: text.pradosh[day], about: text.vrats.pradosh };
    case 'sankashti': return { name: day === 2 ? text.angarki : text.sankashti, about: text.vrats.sankashti };
    case 'purnima': return { name: text.purnima(month), about: text.vrats.purnima };
    case 'amavasya': return {
      name: day === 1 ? text.somvati : day === 6 ? text.shaniAmavasya : text.amavasya(month),
      about: text.vrats.amavasya,
    };
    default: {
      const [name, about] = text.festivals[event.id];
      return { name, about };
    }
  }
}

export const isFestival = (event: CalendarEvent) => !['ekadashi', 'pradosh', 'sankashti', 'purnima', 'amavasya'].includes(event.id);
