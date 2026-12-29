import { Bell, BellOff } from 'lucide-react';
import { useState } from 'react';
import { deviceTimeZone } from '../astro/time';
import { formatDate } from '../i18n/format';
import { isNative, requestReminderPermission } from '../platform/native';
import { upcomingOccasions } from '../platform/occasions';
import { MAX_OCCASION_REMINDERS, type OccasionReminder } from '../state/model';
import { useI18n, useStore } from '../state/store';
import { useToast } from './Toast';

export function OccasionButton({ item, now, removeOnly }: { item: OccasionReminder; now: number; removeOnly?: boolean }) {
  const { t } = useI18n();
  const { data, dispatch } = useStore();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const saved = data.settings.occasions?.some(({ key }) => key === item.key) ?? false;
  if (!isNative || (!removeOnly && item.at <= now)) return null;

  const toggle = async () => {
    setBusy(true);
    try {
      if (!saved && !(await requestReminderPermission())) {
        toast(t.daily.alertBlocked);
        return;
      }
      const active = upcomingOccasions(data.settings.occasions, Date.now()).filter(({ key }) => key !== item.key);
      if (!saved && active.length >= MAX_OCCASION_REMINDERS) {
        toast(t.daily.alertFull);
        return;
      }
      if (!saved && item.at <= Date.now()) {
        toast(t.daily.alertError);
        return;
      }
      dispatch({ type: 'settings', patch: { occasions: saved ? active : [...active, item] } });
    } catch (error) {
      console.warn('Could not set an occasion reminder', error);
      toast(t.daily.alertError);
    } finally {
      setBusy(false);
    }
  };
  return (
    <button type="button" className="icon-btn occasion-button" disabled={busy}
      data-set={saved} aria-label={saved ? t.daily.removeAlertFor(item.title) : t.daily.alertFor(item.title)}
      title={saved ? t.daily.removeReminder : t.daily.remind} onClick={() => void toggle()}>
      {saved ? <BellOff aria-hidden /> : <Bell aria-hidden />}
    </button>
  );
}

export function OccasionList({ items, now }: { items: OccasionReminder[]; now: number }) {
  const { t, lang } = useI18n();
  if (!items.length) return <p>{t.daily.noAlerts}</p>;
  const zone = deviceTimeZone();
  return (
    <ul className="observances">
      {items.map((item) => (
        <li key={item.key}>
          <div className="grow">
            <strong>{item.title}</strong>
            <small>{formatDate(item.at, lang, zone)} · {item.body}</small>
          </div>
          <OccasionButton item={item} now={now} removeOnly />
        </li>
      ))}
    </ul>
  );
}
