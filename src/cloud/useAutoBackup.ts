import { useEffect, useMemo, useRef, useState } from 'react';
import { useStore } from '../state/store';
import { BackupError, backupAvailable, fingerprint, uploadBackup } from './backup';

const QUIET_MS = 4000;
const MAX_RETRY_MS = 15 * 60_000;

/** Uploads changes a few seconds after they stop, while backup is on, and retries failures. */
export function useAutoBackup() {
  const { data, dispatch } = useStore();
  const backup = data.settings.cloudBackup;
  const hash = useMemo(() => (backup ? fingerprint(data) : ''), [data, backup]);
  const busy = useRef(false);
  const failures = useRef(0);
  const latest = useRef(data);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    latest.current = data;
  }, [data]);

  // Try again as soon as the device is back online or the app comes back to the front.
  useEffect(() => {
    const retry = () => document.visibilityState === 'visible' && setAttempt((n) => n + 1);
    window.addEventListener('online', retry);
    document.addEventListener('visibilitychange', retry);
    return () => {
      window.removeEventListener('online', retry);
      document.removeEventListener('visibilitychange', retry);
    };
  }, []);

  useEffect(() => {
    // Never replace a good cloud copy with an empty one.
    if (!backupAvailable || !backup || backup.conflict || hash === backup.hash || !data.profiles.length) return;
    let retryTimer: number | undefined;
    const timer = setTimeout(async () => {
      if (busy.current) return;
      busy.current = true;
      const snapshot = latest.current;
      try {
        const saved = await uploadBackup(backup.code, snapshot, backup.version);
        failures.current = 0;
        dispatch({ type: 'backupSynced', code: backup.code, hash: fingerprint(snapshot), ...saved });
      } catch (error) {
        if (error instanceof BackupError && error.reason === 'conflict') {
          dispatch({ type: 'backupConflict', code: backup.code, remote: error.remote });
        } else {
          // Offline or server trouble: back off from 30 seconds up to 15 minutes.
          const wait = Math.min(30_000 * 2 ** failures.current++, MAX_RETRY_MS);
          retryTimer = window.setTimeout(() => setAttempt((n) => n + 1), wait);
        }
      } finally {
        busy.current = false;
      }
    }, QUIET_MS);
    return () => {
      clearTimeout(timer);
      clearTimeout(retryTimer);
    };
  }, [backup, hash, data.profiles.length, attempt, dispatch]);
}
