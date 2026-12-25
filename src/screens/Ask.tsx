import { Cloud, Send, Trash2 } from 'lucide-react';
import { useEffect, useEffectEvent, useRef, useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { reportAnswer, useCloudReady } from '../ai/cloud';
import { AiNote } from '../components/AiNote';
import { AnswerCard } from '../components/AnswerCard';
import { Art } from '../components/Art';
import { ConfirmDialog, Dialog } from '../components/Dialog';
import { PrivacySummary } from '../components/PrivacySummary';
import { Thinking } from '../components/Thinking';
import { useToast } from '../components/Toast';
import { answerToText } from '../oracle/engine';
import { oracleEn, oracleHi } from '../oracle/text';
import type { Profile } from '../state/model';
import { useCurrentPlace, useI18n, useStore } from '../state/store';
import { takeQuestion } from './pendingQuestion';
import { sendQuestion } from './sendQuestion';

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
  const [privacy, setPrivacy] = useState(false);
  const messageList = useRef<HTMLDivElement>(null);
  const handledLocation = useRef('');
  const messages = data.chats[profile.id] ?? [];
  // Answers already in the chat when it opens do not animate in again.
  const [earlier] = useState(() => new Set(messages.map((m) => m.id)));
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
  }, [messages.length, busy]);

  const ask = (question: string) => {
    const text = question.trim().slice(0, 500);
    if (!text || busy) return;
    setInput('');
    void sendQuestion({
      question: text, profile, place, lang, history: messages, useCloud: data.settings.cloudAi, dispatch, onWaiting: setBusy,
    });
  };

  // A question tapped on another screen, or asked before there was a profile; ask it once.
  const askFromNavigation = useEffectEvent((question: string) => ask(question));
  useEffect(() => {
    const question = (location.state as { question?: string } | null)?.question ?? takeQuestion();
    if (!question || handledLocation.current === location.key) return;
    handledLocation.current = location.key;
    navigate(location.pathname, { replace: true, state: null });
    askFromNavigation(question);
  }, [location, navigate]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    ask(input);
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
        <AiNote onPrivacy={() => setPrivacy(true)} />
        {messages.length === 0 && (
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
                <AnswerCard answer={message.answer!} cloud={message.source === 'cloud'} onReport={() => void report(i)}
                  reader={profile.name.split(' ')[0]} fresh={!earlier.has(message.id)} />
              </div>
            )
        ))}
        {busy && <Thinking />}
      </div>

      <div className="composer">
        {/* Hidden while typing to leave room above the keyboard. */}
        {suggestions.length > 0 && !input && (
          // Keyed so a new set of suggestions starts scrolled to the beginning.
          <div key={suggestions.join()} className="chips chips-scroll">
            {suggestions.map((s) => <button key={s} type="button" className="chip" disabled={busy} onClick={() => ask(s)}>{s}</button>)}
          </div>
        )}
        <form onSubmit={submit}>
          <label className="sr-only" htmlFor="ask-input">{t.ask.placeholder}</label>
          <input id="ask-input" value={input} maxLength={500} placeholder={t.ask.placeholder} enterKeyHint="send" autoComplete="off"
            onChange={(e) => setInput(e.target.value)} />
          <button type="submit" className="btn btn-primary" disabled={!input.trim() || busy} aria-label={t.ask.send}><Send aria-hidden /></button>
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
