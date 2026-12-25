import { useEffect, useState } from 'react';
import { useI18n } from '../state/store';

/** Shown while the AI answers: the steps the app really takes to build a reading. */
export function Thinking() {
  const { t } = useI18n();
  const [step, setStep] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setStep((s) => Math.min(s + 1, t.ask.steps.length - 1)), 1400);
    return () => clearInterval(timer);
  }, [t]);
  return (
    <div className="bubble assistant typing">
      <span className="loader" aria-hidden />
      <span key={step} className="thinking-step">{t.ask.steps[step]}</span>
    </div>
  );
}
