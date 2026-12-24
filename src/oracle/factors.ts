import type { Content } from '../content/en';
import type { Names } from '../content/names';
import type { DayForecast, Factor } from '../astro/transits';

/** The star reading for a day, bridged with "Still —" or "Bright spot —" when it pulls against the Moon reading. */
export function taraNote(day: DayForecast, content: Content): string {
  const impact = (kind: Factor['kind']) => day.factors.find((f) => f.kind === kind)!.impact;
  const moon = impact('moonHouse');
  const tara = impact('tara');
  const text = content.tara[day.tara].text;
  if (moon * tara >= 0) return text;
  return `${tara < 0 ? content.connectors.caution : content.connectors.bright} — ${text[0].toLowerCase()}${text.slice(1)}`;
}

/** Human-readable explanation of one factor behind a daily reading. */
export function describeFactor(factor: Factor, names: Names, content: Content, lang: 'en' | 'hi', day: number): string {
  const ord = (house: number) => content.ordinals[house - 1];
  if (lang === 'hi') {
    const mood = factor.impact > 0 ? 'अनुकूल' : factor.impact < 0 ? 'सावधानी' : 'सामान्य';
    switch (factor.kind) {
      case 'moonHouse': return `चंद्र आपकी जन्म राशि से ${ord(factor.house)} भाव में: ${mood}`;
      case 'tara': return `तारा बल: ${content.tara[factor.tara].name} तारा, ${mood}`;
      case 'dayLord': return `${names.weekdays[day]} के स्वामी ${names.planets[factor.planet]} आपके चंद्र राशि स्वामी के लिए ${factor.impact > 0 ? 'मित्र' : factor.impact < 0 ? 'शत्रु' : 'सम'}`;
      case 'gochar': return `${names.planets[factor.planet]} चंद्र से ${ord(factor.house)} भाव में गोचर: ${mood}`;
    }
  }
  const mood = factor.impact > 0 ? 'supportive' : factor.impact < 0 ? 'sensitive' : 'neutral';
  switch (factor.kind) {
    case 'moonHouse': return `Moon is ${ord(factor.house)} from your birth Moon: ${mood}`;
    case 'tara': return `Tara bala: ${content.tara[factor.tara].name}, ${mood}`;
    case 'dayLord': return `${names.weekdays[day]}'s ruler ${names.planets[factor.planet]} is ${factor.impact > 0 ? 'friendly' : factor.impact < 0 ? 'unfriendly' : 'neutral'} to your Moon sign lord`;
    case 'gochar': return `${names.planets[factor.planet]} is transiting ${ord(factor.house)} from your Moon: ${mood}`;
  }
}
