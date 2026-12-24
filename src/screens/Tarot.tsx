import { useState } from 'react';
import { dailyCard, drawCards, ROMAN } from '../astro/tarot';
import { zonedDate } from '../astro/time';
import { Art } from '../components/Art';
import { Page } from '../components/Page';
import { mysticEn, mysticHi } from '../content/mystic';
import type { Profile } from '../state/model';
import { useCurrentPlace, useI18n } from '../state/store';
import { useNow } from '../state/useNow';

function FlipCard({ card, name, revealed, onReveal }: { card: number; name: string; revealed: boolean; onReveal?: () => void }) {
  const { t } = useI18n();
  return (
    <button type="button" className={`flip${revealed ? ' revealed' : ''}`} onClick={onReveal} disabled={revealed || !onReveal}
      aria-label={revealed ? t.tarot.card(name) : `${t.tarot.faceDown}. ${t.tarot.reveal}`}>
      <span className="flip-inner" aria-hidden>
        <span className="face back"><Art name="tarot/back" className="" eager /></span>
        <span className="face front">
          <span className="numeral">{ROMAN[card]}</span>
          <Art name={`tarot/${card}`} className="" />
          <strong>{name}</strong>
        </span>
      </span>
    </button>
  );
}

export function Tarot({ profile }: { profile: Profile }) {
  const { t, lang } = useI18n();
  const mystic = lang === 'hi' ? mysticHi : mysticEn;
  const place = useCurrentPlace(profile);
  const today = zonedDate(useNow(), place.tz);
  const daily = dailyCard(profile.id, today);
  const [revealedOn, setRevealedOn] = useState('');
  const [spread, setSpread] = useState<{ cards: number[]; round: number; open: boolean } | null>(null);
  const card = mystic.tarot[daily];
  const revealed = revealedOn === today;

  const draw = () => {
    const next = { cards: drawCards(3), round: (spread?.round ?? 0) + 1, open: false };
    setSpread(next);
    // Lay the cards face down for a beat before turning them over.
    requestAnimationFrame(() => requestAnimationFrame(() => setSpread({ ...next, open: true })));
  };

  return (
    <Page title={t.tarot.title} subtitle={t.tarot.subtitle}>
      <div className="grid">
        <section className="card tarot-stage span-2">
          <h2>{t.tarot.daily}</h2>
          <FlipCard card={daily} name={card.name} revealed={revealed} onReveal={() => setRevealedOn(today)} />
          {!revealed && <p className="flip-hint">{t.tarot.reveal}</p>}
          {revealed && (
            <div className="tarot-reading" aria-live="polite">
              <p className="keywords">{card.keywords}</p>
              <p>{card.meaning}</p>
              <p className="reflect"><strong>{t.tarot.reflect}:</strong> {card.reflect}</p>
            </div>
          )}
        </section>

        <section className="card tarot-stage span-2">
          <h2>{t.tarot.spread}</h2>
          <p className="muted small">{t.tarot.spreadHint}</p>
          {spread && (
            <ul className="spread" key={spread.round}>
              {spread.cards.map((n, i) => (
                <li key={n}>
                  <FlipCard card={n} name={mystic.tarot[n].name} revealed={spread.open} />
                  <span className="eyebrow">{t.tarot.positions[i]}</span>
                </li>
              ))}
            </ul>
          )}
          {spread?.open && (
            <ul className="spread-text tarot-reading" aria-live="polite">
              {spread.cards.map((n, i) => (
                <li key={n}><strong>{t.tarot.positions[i]} · {mystic.tarot[n].name}:</strong> {mystic.tarot[n].meaning}</li>
              ))}
            </ul>
          )}
          <button type="button" className="btn btn-primary" onClick={draw}>{spread ? t.tarot.again : t.tarot.draw}</button>
          <p className="muted small">{t.tarot.disclaimer}</p>
        </section>
      </div>
    </Page>
  );
}
