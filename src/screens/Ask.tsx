import { Cloud, Send, Trash2 } from 'lucide-react';
import { useEffect, useEffectEvent, useRef, useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { cloudAvailable, cloudReady, reportAnswer, useCloudReady } from '../ai/cloud';
import { AnswerCard } from '../components/AnswerCard';
import { Art } from '../components/Art';
import { ConfirmDialog, Dialog } from '../components/Dialog';
import { PrivacySummary } from '../components/PrivacySummary';
import { useToast } from '../components/Toast';
import { answerToText } from '../oracle/engine';
import { detectSafety } from '../oracle/intent';
import { oracleEn, oracleHi } from '../oracle/text';
import type { Profile } from '../state/model';
import { useCurrentPlace, useI18n, useStore } from '../state/store';
import { takeQuestion } from './pendingQuestion';
import { localAnswer, sendQuestion } from './sendQuestion';

export function Ask({ profile }: { profile: Profile }) {
  const { data, dispatch } = useStore();
  const { t, lang } = useI18n();
  const place = useCurrentPlace(profile);
  const toast = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  // The first question waits here until AI answers are accepted or declined.
  const [held, setHeld] = useState<string | null>(null);
  const [privacy, setPrivacy] = useState(false);
  const messageList = useRef<HTMLDivElement>(null);
  const handledLocation = useRef('');
  const messages = data.chats[profile.id] ?? [];
  const cloudIsReady = useCloudReady();
  const cloudOn = cloudIsReady && data.settings.cloudAi;
  const lastAnswer = [...messages].reverse().find((m) => m.answer)?.answer;
  const suggestions = lastAnswer?.suggestions ?? (lang === 'hi' ? oracleHi : oracleEn).suggestions.start;

  // Bring the latest question to the top so its answer reads from the beginning.
  useEffect(() => {
    const list = messageList.current;
    const questions = list?.querySelectorAll<HTMLElement>('.bubble.user');
    const latest = questions?.[questions.length - 1];
    if (list && latest) list.scrollTop = latest.offsetTop - list.offsetTop - 8;
  }, [messages.length, busy, held]);

  const send = (question: string, useCloud: boolean) => void sendQuestion({
    question, profile, place, lang, history: messages, useCloud, dispatch, onWaiting: setBusy,
  });

  const ask = async (question: string) => {
    const text = question.trim().slice(0, 500);
    if (!text || busy) return;
    // Crisis, death, off-topic and age-limit replies come from the app at once, even while the AI offer is open.
    const { guarded } = localAnswer({ question: text, profile, place, lang, history: messages });
    if (held && !guarded) return;
    setInput('');
    setHeld(null);
    const { cloudAi, aiChoice } = data.settings;
    // Offered once, before the first question it could answer.
    if (!guarded && cloudAvailable && !cloudAi && !aiChoice && (await cloudReady())) setHeld(text);
    else send(text, cloudAvailable && cloudAi);
  };

  const choose = (on: boolean) => {
    dispatch({ type: 'settings', patch: { cloudAi: on, aiChoice: true } });
    const question = held!;
    setHeld(null);
    send(question, on);
  };

  // A question tapped on another screen, or asked before there was a profile; ask it once.
  const askFromNavigation = useEffectEvent((question: string) => void ask(question));
  useEffect(() => {
    const question = (location.state as { question?: string } | null)?.question ?? takeQuestion();
    if (!question || handledLocation.current === location.key) return;
    handledLocation.current = location.key;
    navigate(location.pathname, { replace: true, state: null });
    askFromNavigation(question);
  }, [location, navigate]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void ask(input);
  };

  const report = async (index: number) => {
    const answer = messages[index].answer!;
    try {
      await reportAnswer(messages[index - 1]?.text ?? '', answerToText(answer));
      toast(t.ask.reported);
    } catch {
      toast(t.ask.reportFailed);
    }
  };

  return (
    <div className="chat">
      <div className="chat-head">
        <div>
          <h1>{t.ask.title}</h1>
          <p className="muted small">{t.ask.subtitle} · <span className="badge">{cloudOn ? <><Cloud aria-hidden />{t.ask.cloud}</> : t.ask.builtIn}</span></p>
        </div>
        {messages.length > 0 && (
          <button type="button" className="icon-btn" onClick={() => setConfirmClear(true)} aria-label={t.ask.clear}><Trash2 aria-hidden /></button>
        )}
      </div>

      <div ref={messageList} className="messages" role="log" aria-live="polite">
        {messages.length === 0 && !held && (
          <div className="chat-empty">
            <Art name="planets/jupiter" className="" eager />
            <h2>{t.ask.empty(profile.name.split(' ')[0])}</h2>
            <p className="muted">{t.ask.emptyHint}</p>
          </div>
        )}
        {messages.map((message, i) => (
          message.role === 'user'
            ? <div key={message.id} className="bubble user"><span className="sr-only">{t.ask.you}: </span>{message.text}</div>
            : (
              <div key={message.id} className="bubble assistant">
                {message.cloudFailed && <p className="notice">{message.cloudLimit ? t.ask.limitReached : t.ask.cloudError}</p>}
                <AnswerCard answer={message.answer!} cloud={message.source === 'cloud'} onReport={() => void report(i)} />
              </div>
            )
        ))}
        {held && (
          <>
            <div className="bubble user"><span className="sr-only">{t.ask.you}: </span>{held}</div>
            <div className="bubble assistant ai-offer">
              <h3>{t.ask.consent.title}</h3>
              <p>{t.ask.consent.text}</p>
              <div className="actions start">
                <button type="button" className="btn btn-primary" onClick={() => choose(true)}>{t.ask.consent.yes}</button>
                <button type="button" className="btn btn-ghost" onClick={() => choose(false)}>{t.ask.consent.no}</button>
              </div>
              <button type="button" className="link-btn" onClick={() => setPrivacy(true)}>{t.onboarding.privacyLink}</button>
            </div>
          </>
        )}
        {busy && <div className="bubble assistant typing"><span className="loader" aria-hidden />{t.ask.thinking}</div>}
      </div>

      <div className="composer">
        {/* Hidden while typing to leave room above the keyboard. */}
        {suggestions.length > 0 && !input && !held && (
          // Keyed so a new set of suggestions starts scrolled to the beginning.
          <div key={suggestions.join()} className="chips chips-scroll">
            {suggestions.map((s) => <button key={s} type="button" className="chip" disabled={busy} onClick={() => void ask(s)}>{s}</button>)}
          </div>
        )}
        <form onSubmit={submit}>
          <label className="sr-only" htmlFor="ask-input">{t.ask.placeholder}</label>
          <input id="ask-input" value={input} maxLength={500} placeholder={t.ask.placeholder} enterKeyHint="send" autoComplete="off"
            onChange={(e) => setInput(e.target.value)} />
          {/* A distress message must get through even while the AI offer waits. */}
          <button type="submit" className="btn btn-primary" disabled={!input.trim() || busy || (!!held && !detectSafety(input))}
            aria-label={t.ask.send}><Send aria-hidden /></button>
        </form>
      </div>

      <ConfirmDialog open={confirmClear} title={t.ask.clear} message={t.ask.clearConfirm} confirmLabel={t.common.delete}
        onClose={() => setConfirmClear(false)} onConfirm={() => dispatch({ type: 'clearChat', profileId: profile.id })} />
      <Dialog open={privacy} onClose={() => setPrivacy(false)} title={t.about.privacyTitle}>
        <PrivacySummary />
      </Dialog>
    </div>
  );
}
