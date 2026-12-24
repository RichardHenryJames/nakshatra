import { BellRing, X } from 'lucide-react';
import { isNative, requestReminderPermission } from '../platform/native';
import { pushAvailable } from '../platform/push';
import { useI18n, useStore } from '../state/store';
import { useToast } from './Toast';

/** Offers the daily note once, on the first screen, instead of leaving it buried in Settings. */
export function ReminderPrompt() {
  const { data, dispatch } = useStore();
  const { t } = useI18n();
  const toast = useToast();
  const { reminder, reminderPrompted } = data.settings;
  if (!isNative || reminder.enabled || reminderPrompted) return null;

  const turnOn = async () => {
    const allowed = await requestReminderPermission();
    dispatch({
      type: 'settings',
      patch: { reminderPrompted: true, ...(allowed && { reminder: { ...reminder, enabled: true }, announcements: pushAvailable }) },
    });
    toast(allowed ? t.today.reminderSet(reminder.time) : t.settings.reminderDenied);
  };

  return (
    <section className="card span-2 remind">
      <BellRing aria-hidden />
      <p className="grow">
        <strong>{t.today.remindTitle}</strong>
        <span className="muted">{t.today.remindText(reminder.time)}</span>
      </p>
      <button type="button" className="btn btn-primary" onClick={() => void turnOn()}>{t.today.remindOn}</button>
      <button type="button" className="icon-btn" aria-label={t.today.remindLater}
        onClick={() => dispatch({ type: 'settings', patch: { reminderPrompted: true } })}>
        <X aria-hidden />
      </button>
    </section>
  );
}
