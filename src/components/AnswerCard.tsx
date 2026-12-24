import { ChevronDown, Copy, Flag, LifeBuoy, Share2 } from 'lucide-react';
import { answerToText, type Answer } from '../oracle/engine';
import { shareText } from '../platform/native';
import { useI18n } from '../state/store';
import { useToast } from './Toast';

interface Props {
  answer: Answer;
  cloud?: boolean;
  onReport?: () => void;
}

export function AnswerCard({ answer, cloud, onReport }: Props) {
  const { t } = useI18n();
  const toast = useToast();
  const text = answerToText(answer);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      toast(t.common.copied);
    } catch {
      toast(t.common.error);
    }
  };
  const share = async () => {
    const result = await shareText(t.appName, text);
    if (result === 'copied') toast(t.common.copied);
    else if (result === 'failed') toast(t.common.error);
  };

  return (
    <article className={`answer${answer.crisis ? ' answer-crisis' : ''}`} lang={answer.lang}>
      {answer.title && <h3>{answer.crisis && <LifeBuoy aria-hidden />}{answer.title}</h3>}
      {answer.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
      {answer.windows && (
        <ol className="windows">
          {answer.windows.map((w) => (
            <li key={w.range + w.label}>
              <strong>{w.range}</strong>
              <span>{w.label}</span>
              <small>{w.reason}</small>
            </li>
          ))}
        </ol>
      )}
      {answer.advice && (
        <section className="advice">
          <h4>{answer.crisis ? t.ask.helplines : t.ask.advice}</h4>
          <ul>{answer.advice.map((a) => <li key={a}>{a}</li>)}</ul>
        </section>
      )}
      {answer.why && answer.why.length > 0 && (
        <details className="why">
          <summary><ChevronDown aria-hidden />{t.ask.why}</summary>
          <ul>{answer.why.map((w) => <li key={w}>{w}</li>)}</ul>
        </details>
      )}
      {answer.note && <p className="note">{answer.note}</p>}
      {cloud && <p className="note">{t.ask.aiNotice}</p>}
      {!answer.crisis && (answer.title || cloud) && (
        <div className="answer-actions">
          <button type="button" className="icon-btn" onClick={copy} aria-label={t.common.copy}><Copy aria-hidden /></button>
          <button type="button" className="icon-btn" onClick={share} aria-label={t.common.share}><Share2 aria-hidden /></button>
        </div>
      )}
      {cloud && onReport && (
        <button type="button" className="link-btn report" onClick={onReport}><Flag aria-hidden />{t.ask.report}</button>
      )}
    </article>
  );
}
