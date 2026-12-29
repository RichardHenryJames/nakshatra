import { Download, Play, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { forgetInstallId, cloudAvailable } from '../ai/cloud';
import { backupAvailable, backupContent, deleteBackup } from '../cloud/backup';
import { BackupCard } from '../components/BackupCard';
import { Dialog } from '../components/Dialog';
import { OccasionList } from '../components/OccasionButton';
import { Page } from '../components/Page';
import { PlaceSearch } from '../components/PlaceSearch';
import { Segmented } from '../components/Segmented';
import { useToast } from '../components/Toast';
import { REPLAY_EVENT } from '../intro/opening';
import { adPrivacyRequired, showAdPrivacyChoices } from '../platform/ads';
import { deviceReducesMotion, holdsStill } from '../platform/motion';
import { isNative, notificationsAllowed, requestReminderPermission, shareText } from '../platform/native';
import { upcomingOccasions } from '../platform/occasions';
import { disablePush, pushAvailable } from '../platform/push';
import type { Settings as SettingsData } from '../state/model';
import { clearBackup } from '../state/storage';
import { currentPlaceOf, useActiveProfile, useI18n, useStore } from '../state/store';
import { useNow } from '../state/useNow';

export function Settings() {
  const { data, dispatch } = useStore();
  const { t } = useI18n();
  const toast = useToast();
  const active = useActiveProfile();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteCloud, setDeleteCloud] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const { settings } = data;
  const update = (patch: Partial<SettingsData>) => dispatch({ type: 'settings', patch });
  const [blocked, setBlocked] = useState(false);
  const [adChoices, setAdChoices] = useState(false);
  const now = useNow();
  const occasions = upcomingOccasions(settings.occasions, now);
  const notifying = settings.reminder.enabled || !!settings.announcements || occasions.length > 0;

  useEffect(() => {
    void adPrivacyRequired().then(setAdChoices);
  }, []);
  // Android lets people switch notifications off outside the app; say so instead of failing silently.
  useEffect(() => {
    const check = () => void notificationsAllowed().then((allowed) => setBlocked(!allowed)).catch(() => {});
    check();
    document.addEventListener('visibilitychange', check);
    return () => document.removeEventListener('visibilitychange', check);
  }, [notifying]);

  const toggleReminder = async (enabled: boolean) => {
    if (enabled && !(await requestReminderPermission())) {
      toast(t.settings.reminderDenied);
      return;
    }
    update({ reminder: { ...settings.reminder, enabled }, reminderPrompted: true });
  };

  const toggleAnnouncements = async (announcements: boolean) => {
    if (announcements && !(await requestReminderPermission())) {
      toast(t.settings.reminderDenied);
      return;
    }
    update({ announcements });
    if (!announcements) await disablePush().catch(() => {});
  };

  const exportData = async () => {
    // The recovery code is a key, not data: it stays out of exports.
    const json = JSON.stringify(backupContent(data), null, 2);
    if (isNative) {
      await shareText('Nakshatra data', json);
      return;
    }
    const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'nakshatra-data.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  const deleteAll = async () => {
    if (settings.cloudBackup && deleteCloud) {
      setDeleting(true);
      try {
        await deleteBackup(settings.cloudBackup.code);
      } catch {
        toast(t.backup.deleteFailed);
        return;
      } finally {
        setDeleting(false);
      }
    }
    setConfirmDelete(false);
    if (settings.announcements) void disablePush().catch(() => {});
    dispatch({ type: 'reset' });
    forgetInstallId();
    void clearBackup();
    if (isNative) void import('../platform/shareCard').then((m) => m.clearSharedCards()).catch(() => {});
  };

  return (
    <Page title={t.settings.title}>
      <div className="grid">
        <section className="card form">
          <Segmented label={t.settings.language} value={settings.lang} onChange={(lang) => update({ lang })}
            options={[{ value: 'en', label: 'English' }, { value: 'hi', label: 'हिन्दी' }]} />
          <Segmented label={t.settings.theme} value={settings.theme} onChange={(theme) => update({ theme })}
            options={(['system', 'light', 'dark'] as const).map((value) => ({ value, label: t.settings.themes[value] }))} />
          <Segmented label={t.settings.chartStyle} value={settings.chartStyle} onChange={(chartStyle) => update({ chartStyle })}
            options={[{ value: 'north', label: t.kundli.north }, { value: 'south', label: t.kundli.south }]} />
        </section>

        <section className="card form">
          <Segmented label={t.settings.motion} value={settings.motion ?? 'auto'} onChange={(motion) => update({ motion })}
            options={(['auto', 'on', 'off'] as const).map((value) => ({ value, label: t.settings.motionModes[value] }))} />
          {(settings.motion ?? 'auto') === 'auto' && deviceReducesMotion() && <p className="field-hint">{t.settings.motionHint}</p>}
        </section>

        <section className="card form">
          <Segmented label={t.intro.setting} value={isNative && !settings.openingChosen ? 'off' : settings.opening}
            onChange={(opening) => update({ opening, openingChosen: true })}
            options={(['full', 'short', 'off'] as const).map((value) => ({ value, label: t.intro.modes[value] }))} />
          <p className="field-hint">
            {isNative ? t.daily.openingHint
              : holdsStill(settings.motion) && !settings.openingChosen && settings.opening !== 'full' ? t.intro.reducedHint : t.intro.hint}
          </p>
          <button type="button" className="btn btn-ghost" onClick={() => window.dispatchEvent(new Event(REPLAY_EVENT))}>
            <Play aria-hidden />{t.intro.replay}
          </button>
        </section>

        <section className="card form">
          <PlaceSearch key={settings.currentPlace?.name ?? 'birth'} label={t.settings.currentPlace}
            value={active ? currentPlaceOf(data, active) : undefined}
            onChange={(place) => place && update({ currentPlace: place })} />
          <p className="field-hint">{t.settings.currentPlaceHint}</p>
          {settings.currentPlace && (
            <button type="button" className="link-btn" onClick={() => update({ currentPlace: undefined })}>{t.settings.useBirthPlace}</button>
          )}
        </section>

        {isNative && (
          <section className="card form">
            {blocked && notifying && <p className="notice" role="alert">{t.settings.reminderBlocked}</p>}
            <label className="switch">
              <input type="checkbox" checked={settings.reminder.enabled} onChange={(e) => void toggleReminder(e.target.checked)} />
              <span>{t.settings.reminder}<small>{t.settings.reminderHint}</small></span>
            </label>
            {settings.reminder.enabled && (
              <div className="field">
                <label htmlFor="reminder-time">{t.settings.reminderTime}</label>
                <input id="reminder-time" type="time" value={settings.reminder.time}
                  onChange={(e) => e.target.value && update({ reminder: { ...settings.reminder, time: e.target.value } })} />
              </div>
            )}
            {pushAvailable && (
              <label className="switch">
                <input type="checkbox" checked={!!settings.announcements}
                  onChange={(e) => void toggleAnnouncements(e.target.checked)} />
                <span>{t.settings.announcements}<small>{t.settings.announcementsHint}</small></span>
              </label>
            )}
            {occasions.length > 0 && (
              <>
                <h2>{t.daily.alerts}</h2>
                <OccasionList items={occasions} now={now} />
              </>
            )}
          </section>
        )}

        {adChoices && (
          <section className="card form">
            <button type="button" className="btn btn-ghost" onClick={() => void showAdPrivacyChoices().catch(() => {})}>
              {t.settings.adChoices}
            </button>
            <p className="field-hint">{t.settings.adChoicesHint}</p>
          </section>
        )}

        {cloudAvailable && (
          <section className="card form">
            <label className="switch">
              <input type="checkbox" checked={settings.cloudAi} onChange={(e) => update({ cloudAi: e.target.checked, aiChoice: true })} />
              <span>{t.settings.cloudAi}<small>{t.settings.cloudAiHint}</small></span>
            </label>
          </section>
        )}

        {backupAvailable && <BackupCard />}

        <section className="card">
          <h2>{t.settings.data}</h2>
          <div className="actions start">
            <button type="button" className="btn btn-ghost" onClick={() => void exportData()}><Download aria-hidden />{t.settings.exportData}</button>
            <button type="button" className="btn btn-danger" onClick={() => { setDeleteCloud(true); setConfirmDelete(true); }}>
              <Trash2 aria-hidden />{t.settings.deleteAll}
            </button>
          </div>
        </section>
      </div>

      <Dialog open={confirmDelete} onClose={() => setConfirmDelete(false)} title={t.settings.deleteAllTitle}>
        <p>{t.settings.deleteAllConfirm}</p>
        {settings.cloudBackup && (
          <label className="switch">
            <input type="checkbox" checked={deleteCloud} onChange={(e) => setDeleteCloud(e.target.checked)} />
            <span>{t.backup.deleteCloudToo}</span>
          </label>
        )}
        <div className="actions">
          <button type="button" className="btn btn-ghost" onClick={() => setConfirmDelete(false)}>{t.common.cancel}</button>
          <button type="button" className="btn btn-danger" disabled={deleting} onClick={() => void deleteAll()}>{t.settings.deleteAll}</button>
        </div>
      </Dialog>
    </Page>
  );
}
