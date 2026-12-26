/** The public pages for search engines. Shared by the landing page and the page generator. */
export type PageLang = 'en' | 'hi';

export const SEO_PAGES = [
  { slug: 'free-kundli', featured: true, label: { en: 'Free Kundli', hi: 'फ्री कुंडली' } },
  { slug: 'kundli-matching', featured: true, label: { en: 'Matching', hi: 'कुंडली मिलान' } },
  { slug: 'panchang-today', featured: true, label: { en: 'Panchang', hi: 'पंचांग' } },
  { slug: 'rashifal-today', featured: true, label: { en: 'Rashifal', hi: 'राशिफल' } },
  { slug: 'shubh-muhurat-2027', featured: true, label: { en: 'Muhurat 2027', hi: 'मुहूर्त 2027' } },
  { slug: 'hindu-calendar-2027', featured: true, label: { en: 'Calendar 2027', hi: 'कैलेंडर 2027' } },
  { slug: 'rashifal-2027', featured: false, label: { en: 'Horoscope 2027', hi: 'राशिफल 2027' } },
  { slug: 'rahu-kaal-today', featured: false, label: { en: 'Rahu Kaal', hi: 'राहुकाल' } },
  { slug: 'nakshatra-baby-names', featured: false, label: { en: 'Baby names by nakshatra', hi: 'नक्षत्र से नाम' } },
  { slug: 'sade-sati', featured: false, label: { en: 'Sade Sati', hi: 'साढ़ेसाती' } },
  { slug: 'manglik-dosha', featured: false, label: { en: 'Manglik Dosha', hi: 'मांगलिक दोष' } },
] as const;

export type Slug = (typeof SEO_PAGES)[number]['slug'];

export const pagePath = (slug: Slug, lang: PageLang) => `${lang === 'hi' ? 'hi/' : ''}${slug}/`;

/** The Android app on Google Play; the referrer lets Play Console count the installs that come from the website. */
export const playUrl = (lang: PageLang) =>
  `https://play.google.com/store/apps/details?id=app.nakshatra.jyotish&referrer=utm_source%3Dwebsite${lang === 'hi' ? '&hl=hi' : ''}`;

/** Google's official badges. Their built-in margins differ, so these sizes make the artwork itself the same size. */
export const PLAY_BADGE: Record<PageLang, { file: string; alt: string; width: number; height: number }> = {
  en: { file: 'badges/google-play-en.png', alt: 'Get it on Google Play', width: 161, height: 62 },
  hi: { file: 'badges/google-play-hi.png', alt: 'इसे Google Play पर पाएं', width: 141, height: 55 },
};

export const PLAY_TRADEMARK: Record<PageLang, string> = {
  en: 'Google Play and the Google Play logo are trademarks of Google LLC.',
  hi: 'Google Play और Google Play लोगो, Google LLC के ट्रेडमार्क हैं।',
};
