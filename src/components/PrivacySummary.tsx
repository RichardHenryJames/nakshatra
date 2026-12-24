import { useI18n } from '../state/store';

export function PrivacySummary() {
  const { t } = useI18n();
  return (
    <>
      <ul className="bullets">{t.about.privacy.map((p) => <li key={p}>{p}</li>)}</ul>
      <h3>{t.about.disclaimerTitle}</h3>
      <p>{t.about.disclaimer}</p>
    </>
  );
}
