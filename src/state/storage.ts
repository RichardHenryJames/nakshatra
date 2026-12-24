import { Capacitor } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';

const KEY = 'nakshatra.data';
const BACKUP_KEY = 'nakshatra.data.backup';

export async function loadRaw(): Promise<string | null> {
  if (Capacitor.isNativePlatform()) return (await Preferences.get({ key: KEY })).value;
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

async function write(key: string, value: string): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    await Preferences.set({ key, value });
    return;
  }
  try {
    localStorage.setItem(key, value);
  } catch (error) {
    console.warn('Could not save data', error);
  }
}

export const saveRaw = (value: string) => write(KEY, value);

/** Keeps a copy of stored data the app could not fully read, so an update never destroys it. */
export const backupRaw = (value: string) => write(BACKUP_KEY, value);

export async function clearBackup(): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    await Preferences.remove({ key: BACKUP_KEY });
    return;
  }
  try {
    localStorage.removeItem(BACKUP_KEY);
  } catch (error) {
    console.warn('Could not remove backup', error);
  }
}
