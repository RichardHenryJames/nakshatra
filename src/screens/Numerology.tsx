import { ChevronDown } from 'lucide-react';
import { numerology } from '../astro/numerology';
import { zonedDate } from '../astro/time';
import { Art } from '../components/Art';
import { Page } from '../components/Page';
import { mysticEn, mysticHi } from '../content/mystic';
import { formatCalendarDate } from '../i18n/format';
import type { Profile } from '../state/model';
import { useCurrentPlace, useI18n } from '../state/store';
import { useNow } from '../state/useNow';

export function Numerology({ profile }: { profile: Profile }) {
  const { t, lang } = useI18n();
  const mystic = lang === 'hi' ? mysticHi : mysticEn;
  const place = useCurrentPlace(profile);
  const year = Number(zonedDate(useNow(), place.tz).slice(0, 4));
  const n = numerology(profile.name, profile.date, year);

  const number = (label: string, value: number) => (
    <section className="card number-card">
      <p className="eyebrow">{label}</p>
      <p className="numeral-big">{value}</p>
      <h2>{mystic.numbers[value].title}</h2>
      <p className="muted">{mystic.numbers[value].text}</p>
    </section>
  );

  return (
    <Page title={t.numerology.title} subtitle={t.numerology.subtitle}>
      <div className="grid">
        <section className="card numbers-head span-2">
          <Art name="tarot/numbers" className="" eager />
          <div>
            <h2>{profile.name}</h2>
            <p className="muted">{formatCalendarDate(profile.date, lang)}</p>
          </div>
        </section>
        {number(t.numerology.lifePath, n.lifePath)}
        {number(t.numerology.birthday, n.birthday)}
        {n.destiny !== null ? number(t.numerology.destiny, n.destiny) : (
          <section className="card number-card">
            <p className="eyebrow">{t.numerology.destiny}</p>
            <p className="muted">{t.numerology.latinOnly}</p>
          </section>
        )}
        <section className="card number-card">
          <p className="eyebrow">{t.numerology.personalYear(String(year))}</p>
          <p className="numeral-big">{n.personalYear}</p>
          <p>{mystic.years[n.personalYear - 1]}</p>
        </section>
        <details className="card why span-2">
          <summary><ChevronDown aria-hidden />{t.numerology.how}</summary>
          <p className="muted small">{t.numerology.howText}</p>
        </details>
      </div>
    </Page>
  );
}
