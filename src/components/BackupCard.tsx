import { CloudUpload, Copy, KeyRound, RefreshCw, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { BackupError, deleteBackup, fetchBackup, fingerprint, remoteVersion, uploadBackup } from '../cloud/backup';
import { createRecoveryCode } from '../cloud/code';
import { formatDate, formatTime } from '../i18n/format';
import { deviceTimeZone } from '../astro/time';
import { useI18n, useStore } from '../state/store';
import { ConfirmDialog, Dialog } from './Dialog';
import { RestoreDialog } from './RestoreDialog';
import { useToast } from './Toast';

export function BackupCard() {
  const { data, dispatch } = useStore();
  const { t, lang } = useI18n();
  const toast = useToast();
  const backup = data.settings.cloudBackup;
  const generation = data.generation ?? 0;
  const [newCode, setNewCode] = useState('');
  const [saved, setSaved] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const [confirmOff, setConfirmOff] = useState(false);
  const [restore, setRestore] = useState(false);
  const [busy, setBusy] = useState(false);

  const explain = (error: unknown) => {
    const reason = error instanceof BackupError ? error.reason : 'server';
    toast(reason === 'network' ? t.backup.errors.network : reason === 'tooLarge' ? t.backup.errors.tooLarge
      : reason === 'notFound' ? t.backup.errors.notFound : reason === 'incompatible' ? t.backup.errors.incompatible
        : t.backup.errors.server);
  };

  const run = async (task: () => Promise<void>) => {
    setBusy(true);
    try {
      await task();
    } catch (error) {
      if (error instanceof BackupError && error.reason === 'conflict' && backup) {
        dispatch({ type: 'backupConflict', code: backup.code, remote: error.remote });
      } else explain(error);
    } finally {
      setBusy(false);
    }
  };

  const store = (code: string, version: number, at: number) => {
    dispatch({ type: 'backupStored', code, version, at, hash: fingerprint(data), generation });
    toast(t.backup.done);
  };

  const start = () => run(async () => {
    const result = await uploadBackup(newCode, data, 0);
    store(newCode, result.version, result.at);
    setNewCode('');
  });
  const backupNow = () => run(async () => {
    const result = await uploadBackup(backup!.code, data, backup!.version);
    store(backup!.code, result.version, result.at);
  });
  const overwrite = () => run(async () => {
    const result = await uploadBackup(backup!.code, data, await remoteVersion(backup!.code));
    store(backup!.code, result.version, result.at);
  });
  const useCloudCopy = () => run(async () => {
    const found = await fetchBackup(backup!.code, lang);
    const cloudBackup = { code: backup!.code, version: found.version, syncedAt: found.at, hash: fingerprint(found.data) };
    dispatch({ type: 'restore', generation, data: { ...found.data, settings: { ...found.data.settings, cloudBackup, introSeen: true } } });
    toast(t.backup.restored);
  });
  const turnOff = () => run(async () => {
    await deleteBackup(backup!.code);
    dispatch({ type: 'settings', patch: { cloudBackup: undefined } });
    toast(t.backup.removed);
  });

  const copy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      toast(t.common.copied);
    } catch {
      toast(t.common.error);
    }
  };
  const when = backup && `${formatDate(backup.syncedAt, lang, deviceTimeZone())}, ${formatTime(backup.syncedAt, lang, deviceTimeZone())}`;

  return (
    <section className="card">
      <h2>{t.backup.title}</h2>
      <p className="muted">{t.backup.hint}</p>
      {backup?.conflict && (
        <div className="notice" role="alert">
          <p>{backup.conflict === 'deleted' ? t.backup.deletedElsewhere : t.backup.conflict}</p>
          <div className="actions start">
            {backup.conflict === 'deleted'
              ? <button type="button" className="btn btn-primary" disabled={busy} onClick={overwrite}>{t.backup.backAgain}</button>
              : (
                <>
                  <button type="button" className="btn btn-primary" disabled={busy} onClick={useCloudCopy}>{t.backup.useCloud}</button>
                  <button type="button" className="btn btn-ghost" disabled={busy} onClick={overwrite}>{t.backup.keepLocal}</button>
                </>
              )}
          </div>
        </div>
      )}
      {backup ? (
        <>
          <p className="small">
            {t.backup.lastSync(when!)}
            {!backup.conflict && fingerprint(data) !== backup.hash && <span className="muted"> · {t.backup.pending}</span>}
          </p>
          <div className="actions start">
            <button type="button" className="btn btn-ghost" disabled={busy || !!backup.conflict} onClick={backupNow}><RefreshCw aria-hidden />{t.backup.backupNow}</button>
            <button type="button" className="btn btn-ghost" onClick={() => setShowCode(true)}><KeyRound aria-hidden />{t.backup.showCode}</button>
            <button type="button" className="btn btn-ghost" disabled={busy} onClick={() => setConfirmOff(true)}><Trash2 aria-hidden />{t.backup.turnOff}</button>
          </div>
        </>
      ) : (
        <div className="actions start">
          <button type="button" className="btn btn-primary" onClick={() => { setSaved(false); setNewCode(createRecoveryCode()); }}>
            <CloudUpload aria-hidden />{t.backup.turnOn}
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => setRestore(true)}>{t.backup.restore}</button>
        </div>
      )}

      <Dialog open={!!newCode} onClose={() => setNewCode('')} title={t.backup.codeTitle}>
        <div className="stack-form">
          <code className="code-box" lang="en">{newCode}</code>
          <p className="muted">{t.backup.codeWarning}</p>
          <button type="button" className="btn btn-ghost" onClick={() => void copy(newCode)}><Copy aria-hidden />{t.backup.copy}</button>
          <label className="switch">
            <input type="checkbox" checked={saved} onChange={(e) => setSaved(e.target.checked)} />
            <span>{t.backup.saved}</span>
          </label>
          <button type="button" className="btn btn-primary" disabled={!saved || busy} onClick={start}>
            {busy && <span className="loader" aria-hidden />}{t.backup.start}
          </button>
        </div>
      </Dialog>
      <Dialog open={showCode} onClose={() => setShowCode(false)} title={t.backup.codeTitle}>
        {backup && (
          <div className="stack-form">
            <code className="code-box" lang="en">{backup.code}</code>
            <p className="muted">{t.backup.codeWarning}</p>
            <button type="button" className="btn btn-ghost" onClick={() => void copy(backup.code)}><Copy aria-hidden />{t.backup.copy}</button>
          </div>
        )}
      </Dialog>
      <ConfirmDialog open={confirmOff} title={t.backup.turnOff} message={t.backup.turnOffConfirm} confirmLabel={t.common.delete}
        onClose={() => setConfirmOff(false)} onConfirm={turnOff} />
      <RestoreDialog open={restore} onClose={() => setRestore(false)} />
    </section>
  );
}
