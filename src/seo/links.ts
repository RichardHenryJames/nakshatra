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
