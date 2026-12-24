import { useState, type FormEvent } from 'react';
import { BackupError, fetchBackup, fingerprint, type Saved } from '../cloud/backup';
import { normalizeCode } from '../cloud/code';
import { formatDate } from '../i18n/format';
import { deviceTimeZone } from '../astro/time';
import type { AppData } from '../state/model';
import { useI18n, useStore } from '../state/store';
import { Dialog } from './Dialog';
import { useToast } from './Toast';

type Found = Saved & { code: string; data: AppData };

function RestoreForm({ onDone }: { onDone: () => void }) {
  const { data, dispatch } = useStore();
  const { t, lang } = useI18n();
  const toast = useToast();
  const [input, setInput] = useState('');
  const [found, setFound] = useState<Found | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const find = async (event: FormEvent) => {
    event.preventDefault();
    const code = normalizeCode(input);
    if (!code) return setError(t.backup.errors.code);
    setBusy(true);
    setError('');
    try {
      setFound({ code, ...(await fetchBackup(code, lang)) });
    } catch (e) {
      const reason = e instanceof BackupError ? e.reason : 'server';
      setError(reason === 'notFound' ? t.backup.errors.notFound : reason === 'network' ? t.backup.errors.network
        : reason === 'incompatible' ? t.backup.errors.incompatible : t.backup.errors.server);
    } finally {
      setBusy(false);
    }
  };

  const apply = () => {
    if (!found) return;
    const cloudBackup = { code: found.code, version: found.version, syncedAt: found.at, hash: fingerprint(found.data) };
    window.location.hash = '#/';
    const restored = { ...found.data, settings: { ...found.data.settings, cloudBackup, introSeen: true } };
    dispatch({ type: 'restore', data: restored, generation: data.generation ?? 0 });
    toast(t.backup.restored);
    onDone();
  };

  if (found) {
    return (
      <div className="stack-form">
        <p>{t.backup.found(found.data.profiles.length, formatDate(found.at, lang, deviceTimeZone()))}</p>
        <p className="notice">{t.backup.replaceWarning}</p>
        <div className="actions">
          <button type="button" className="btn btn-ghost" onClick={onDone}>{t.common.cancel}</button>
          <button type="button" className="btn btn-primary" onClick={apply} disabled={!found.data.profiles.length}>{t.backup.replace}</button>
        </div>
      </div>
    );
  }
  return (
    <form className="stack-form" onSubmit={find}>
      <div className="field">
        <label htmlFor="recovery-code">{t.backup.enterCode}</label>
        <input id="recovery-code" type="text" value={input} autoComplete="off" autoCapitalize="characters" spellCheck={false}
          placeholder="XXXXX-XXXXX-XXXXX-XXXXX" aria-invalid={!!error} aria-describedby={error ? 'restore-error' : undefined}
          onChange={(e) => setInput(e.target.value)} />
        {error && <p id="restore-error" className="field-error" role="alert">{error}</p>}
      </div>
      <div className="actions">
        <button type="submit" className="btn btn-primary" disabled={busy || !input.trim()}>
          {busy && <span className="loader" aria-hidden />}{t.backup.find}
        </button>
      </div>
    </form>
  );
}

export function RestoreDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useI18n();
  return (
    <Dialog open={open} onClose={onClose} title={t.backup.restore}>
      <RestoreForm onDone={onClose} />
    </Dialog>
  );
}
