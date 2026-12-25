/**
 * Ask before signing up: the question comes first, then only the birth details still missing, typed or
 * picked. Once complete, the profile is saved and the Ask screen answers.
 */
import { ArrowLeft, Send } from 'lucide-react';
import { useEffect, useEffectEvent, useRef, useState, type FormEvent } from 'react';
import type { Place, TimeAccuracy } from '../astro/chart';
import { AiNote } from '../components/AiNote';
import { placeLabel } from '../components/PlaceSearch';
import { searchPlaces } from '../data/places';
import { formatCalendarDate, formatClock } from '../i18n/format';
import { parseDetails, to24, type Asked, type Details, type Half } from '../oracle/details';
import { detectSafety, detectTopic, isOffTopic, isTimingQuestion } from '../oracle/intent';
import { oracleEn, oracleHi } from '../oracle/text';
import { useAddOwnProfile } from '../state/profiles';
import { useI18n } from '../state/store';
import { holdQuestion } from './pendingQuestion';

interface Gathered {
  question?: string;
  date?: string;
  time?: string;
  halfUnknown?: boolean;
  accuracy: TimeAccuracy;
  placeText?: string;
  place?: Place;
  name?: string;
}

type Step = 'question' | Asked | null;

// The question comes first, unless they opened with their birth details; then it is asked last.
const stepOf = (g: Gathered): Step => (!g.question && !g.date ? 'question' : !g.date ? 'date' : g.halfUnknown ? 'half'
  : !g.time && g.accuracy !== 'unknown' ? 'time' : !g.place ? 'place' : !g.name ? 'name' : !g.question ? 'question' : null);

/** Whether a first message asks something, rather than only giving birth details. */
function isQuestion(text: string, details: Details): boolean {
  const topic = detectTopic(text);
  return !details.date || (!!topic && topic !== 'greeting') || isTimingQuestion(text) || text.includes('?');
}

/** "Patna, Bihar" or "Patna Bihar": if the state does not match, drop words from the end. */
async function findPlaces(text: string): Promise<Place[]> {
  const words = text.split(/[,\s]+/).filter(Boolean);
  for (let count = words.length; count > 0; count--) {
    const found = await searchPlaces(count === words.length ? text : words.slice(0, count).join(' '), 5);
    if (found.length) return found;
  }
  return [];
}

const withHalf = (g: Gathered, half: Half): Gathered => {
  const [hour, minute] = g.time!.split(':');
  return { ...g, time: `${String(to24(Number(hour), half)).padStart(2, '0')}:${minute}`, halfUnknown: false };
};

function absorb(g: Gathered, details: Details, asked: Step): Gathered {
  // In the morning-or-evening step the answer is usually just "am" or "pm".
  if (asked === 'half' && details.time && !/\d/.test(details.time)) return withHalf(g, details.time as Half);
  const next = { ...g };
  if (details.date) next.date = details.date;
  if (details.timeUnknown) Object.assign(next, { accuracy: 'unknown', time: undefined, halfUnknown: false });
  else if (details.time) Object.assign(next, { time: details.time, halfUnknown: !!details.halfUnknown, accuracy: 'exact' });
  if (details.timeApprox && next.accuracy !== 'unknown') next.accuracy = 'approx';
  if (details.name) next.name = details.name;
  if (details.place) next.placeText = details.place;
  return next;
}

const localToday = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60_000).toISOString().slice(0, 10);

interface Line { id: number; from: 'me' | 'app'; text: string }

export function FirstChat({ question, onBack, onPrivacy }: { question?: string; onBack: () => void; onPrivacy: () => void }) {
  const { t, lang } = useI18n();
  const addProfile = useAddOwnProfile();
  const oracle = lang === 'hi' ? oracleHi : oracleEn;
  const [lines, setLines] = useState<Line[]>([]);
  const [gathered, setGathered] = useState<Gathered>({ accuracy: 'exact' });
  const [places, setPlaces] = useState<Place[]>([]);
  const [input, setInput] = useState('');
  const [picked, setPicked] = useState('');
  const list = useRef<HTMLDivElement>(null);
  const lineId = useRef(0);
  const started = useRef(false);
  const step = stepOf(gathered);
  const today = localToday();

  const say = (from: Line['from'], text: string) => {
    const id = ++lineId.current;
    setLines((all) => [...all, { id, from, text }]);
  };

  /** Asks for the next missing detail, or saves the profile when there is none. */
  const next = async (g: Gathered) => {
    setGathered(g);
    setPicked('');
    setPlaces([]);
    switch (stepOf(g)) {
      case 'question': return say('app', t.firstChat.askQuestion);
      case 'date': return say('app', t.firstChat.askDate);
      case 'time': return say('app', t.firstChat.askTime);
      case 'half': return say('app', t.firstChat.askHalf(g.time!.replace(/^0/, '')));
      case 'place': {
        const found = g.placeText ? await findPlaces(g.placeText).catch(() => []) : [];
        setPlaces(found);
        return say('app', found.length ? t.firstChat.pickPlace : g.placeText ? t.firstChat.noPlace : t.firstChat.askPlace);
      }
      case 'name': return say('app', t.firstChat.askName);
      case null: {
        holdQuestion(g.question!);
        window.location.hash = '#/ask';
        addProfile({
          name: g.name!, relation: 'self', date: g.date!, time: g.accuracy === 'unknown' ? '' : g.time!,
          timeAccuracy: g.accuracy, place: g.place!,
        });
      }
    }
  };

  const reply = async (text: string) => {
    const said = text.trim().slice(0, 500);
    if (!said) return;
    setInput('');
    say('me', said);
    // Someone in distress gets help at once, never a form.
    const safety = detectSafety(said);
    if (safety === 'crisis') return say('app', [oracle.crisis.title, ...oracle.crisis.paragraphs, ...oracle.crisis.helplines].join('\n'));
    if (safety === 'death') return say('app', oracle.death.paragraphs.join('\n'));
    if (isOffTopic(said)) return say('app', oracle.offTopic);
    const asked = step;
    // Asked last, after opening with birth details: a date in the question is not the birth date.
    if (asked === 'question' && gathered.date) return next({ ...gathered, question: said });
    const details = parseDetails(said, today, asked === 'question' || asked === null ? undefined : asked);
    let g = absorb(gathered, details, asked);
    if (asked === 'question') {
      if (isQuestion(said, details)) g = { ...g, question: said };
    } else if (asked === 'date' && !g.date) return say('app', t.firstChat.badDate);
    else if (asked === 'time' && !g.time && g.accuracy !== 'unknown') return say('app', t.firstChat.badTime);
    else if (asked === 'half' && g.halfUnknown) return say('app', t.firstChat.askHalf(g.time!.replace(/^0/, '')));
    await next(g);
  };

  const pick = (shown: string, patch: Partial<Gathered>) => {
    say('me', shown);
    void next({ ...gathered, ...patch });
  };

  const begin = useEffectEvent(() => {
    if (question) void reply(question);
    else say('app', t.firstChat.intro);
  });
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    begin();
  }, []);

  useEffect(() => {
    const box = list.current;
    if (box) box.scrollTop = box.scrollHeight;
  }, [lines.length, places.length]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void reply(input);
  };

  return (
    <main className="first-chat">
      <div className="chat-head">
        <button type="button" className="icon-btn" onClick={onBack} aria-label={t.firstChat.back}><ArrowLeft aria-hidden /></button>
        <div className="grow">
          <h1>{t.firstChat.title}</h1>
          <p className="muted small">{t.ask.subtitle}</p>
        </div>
      </div>

      <div ref={list} className="messages" role="log" aria-live="polite">
        <AiNote onPrivacy={onPrivacy} />
        {lines.map((line) => (
          <div key={line.id} className={`bubble ${line.from === 'me' ? 'user' : 'assistant plain'}`}>
            {line.from === 'me' && <span className="sr-only">{t.ask.you}: </span>}
            {line.text.split('\n').map((part, i) => <p key={i}>{part}</p>)}
          </div>
        ))}
        <div className="quick-replies">
          {step === 'question' && oracle.suggestions.start.map((s) => (
            <button key={s} type="button" className="chip" onClick={() => void reply(s)}>{s}</button>
          ))}
          {step === 'date' && (
            <>
              <input type="date" aria-label={t.form.dob} min="1900-01-01" max={today} value={picked} onChange={(e) => setPicked(e.target.value)} />
              <button type="button" className="btn btn-ghost" disabled={!picked}
                onClick={() => pick(formatCalendarDate(picked, lang), { date: picked })}>{t.firstChat.useDate}</button>
            </>
          )}
          {step === 'time' && (
            <>
              <input type="time" aria-label={t.form.tob} value={picked} onChange={(e) => setPicked(e.target.value)} />
              <button type="button" className="btn btn-ghost" disabled={!picked}
                onClick={() => pick(formatClock(picked, lang), { time: picked.slice(0, 5) })}>{t.firstChat.useTime}</button>
              <button type="button" className="chip" onClick={() => pick(t.firstChat.unknown, { accuracy: 'unknown' })}>{t.firstChat.unknown}</button>
            </>
          )}
          {step === 'half' && (
            <>
              <button type="button" className="chip" onClick={() => pick(t.firstChat.morning, withHalf(gathered, 'am'))}>{t.firstChat.morning}</button>
              <button type="button" className="chip" onClick={() => pick(t.firstChat.later, withHalf(gathered, 'pm'))}>{t.firstChat.later}</button>
            </>
          )}
          {step === 'place' && places.map((place) => (
            <button key={`${place.lat},${place.lon}`} type="button" className="chip" onClick={() => pick(placeLabel(place, lang), { place })}>
              {placeLabel(place, lang)}
            </button>
          ))}
          {step === 'name' && (
            <button type="button" className="chip" onClick={() => pick(t.firstChat.skip, { name: t.firstChat.defaultName })}>{t.firstChat.skip}</button>
          )}
        </div>
      </div>

      <div className="composer">
        <form onSubmit={submit}>
          <label className="sr-only" htmlFor="first-ask">{t.firstChat.placeholder}</label>
          <input id="first-ask" value={input} maxLength={500} placeholder={step === 'question' ? t.ask.placeholder : t.firstChat.placeholder}
            enterKeyHint="send" autoComplete="off" onChange={(e) => setInput(e.target.value)} />
          <button type="submit" className="btn btn-primary" disabled={!input.trim()} aria-label={t.ask.send}><Send aria-hidden /></button>
        </form>
      </div>
      <p className="consent center">
        {t.onboarding.consent}{' '}
        <button type="button" className="link-btn" onClick={onPrivacy}>{t.onboarding.privacyLink}</button>{t.onboarding.consentEnd}
      </p>
    </main>
  );
}
