import { cloudAvailable } from '../ai/cloud';
import { useI18n, useStore } from '../state/store';

/** Says what is sent, at the top of a chat that AI answers, before anything is asked. */
export function AiNote({ onPrivacy }: { onPrivacy: () => void }) {
  const { data } = useStore();
  const { t } = useI18n();
  if (!cloudAvailable || !data.settings.cloudAi) return null;
  return (
    <p className="ai-note">
      {t.ask.aiNote} <button type="button" className="link-btn" onClick={onPrivacy}>{t.about.privacyTitle}</button>
    </p>
  );
}
