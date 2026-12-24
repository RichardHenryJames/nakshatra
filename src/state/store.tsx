import { createContext, useContext, useEffect, useMemo, useReducer, useRef, type Dispatch, type ReactNode } from 'react';
import { computeKundli, type Kundli, type Place } from '../astro/chart';
import { contentEn } from '../content/en';
import { contentHi } from '../content/hi';
import { namesEn, namesHi } from '../content/names';
import { uiEn } from '../i18n/en';
import { uiHi } from '../i18n/hi';
import { MAX_MESSAGES, defaultData, type AppData, type ChatMessage, type Profile, type Settings } from './model';
import { saveRaw } from './storage';

export type Action =
  | { type: 'addProfile'; profile: Profile; activate?: boolean }
  | { type: 'updateProfile'; profile: Profile }
  | { type: 'deleteProfile'; id: string }
  | { type: 'setActive'; id: string }
  | { type: 'settings'; patch: Partial<Settings> }
  | { type: 'addMessage'; profileId: string; message: ChatMessage }
  | { type: 'clearChat'; profileId: string }
  /** An automatic upload finished; ignored unless backup still uses that code. */
  | { type: 'backupSynced'; code: string; version: number; at: number; hash: string }
  /** A backup action the user started finished; ignored if data was deleted meanwhile. */
  | { type: 'backupStored'; code: string; version: number; at: number; hash: string; generation: number }
  | { type: 'backupConflict'; code: string; remote: number }
  | { type: 'restore'; data: AppData; generation: number }
  | { type: 'reset' };

export function reducer(data: AppData, action: Action): AppData {
  switch (action.type) {
    case 'addProfile': {
      const activate = action.activate || !data.activeProfileId;
      return {
        ...data,
        profiles: [...data.profiles, action.profile],
        activeProfileId: activate ? action.profile.id : data.activeProfileId,
      };
    }
    case 'updateProfile':
      return { ...data, profiles: data.profiles.map((p) => (p.id === action.profile.id ? action.profile : p)) };
    case 'deleteProfile': {
      const profiles = data.profiles.filter((p) => p.id !== action.id);
      const chats = { ...data.chats };
      delete chats[action.id];
      const activeProfileId = data.activeProfileId === action.id ? profiles[0]?.id ?? null : data.activeProfileId;
      return { ...data, profiles, chats, activeProfileId, generation: (data.generation ?? 0) + 1 };
    }
    case 'setActive':
      return { ...data, activeProfileId: action.id };
    case 'settings':
      return { ...data, settings: { ...data.settings, ...action.patch } };
    case 'addMessage': {
      if (!data.profiles.some((p) => p.id === action.profileId)) return data;
      const existing = data.chats[action.profileId] ?? [];
      // The question may have been cleared while a reply was still on its way.
      if (action.message.replyTo && !existing.some((m) => m.id === action.message.replyTo)) return data;
      const chat = [...existing, action.message].slice(-MAX_MESSAGES);
      return { ...data, chats: { ...data.chats, [action.profileId]: chat } };
    }
    case 'clearChat': {
      const chats = { ...data.chats };
      delete chats[action.profileId];
      return { ...data, chats };
    }
    case 'backupSynced': {
      const backup = data.settings.cloudBackup;
      // Backup may have been turned off or replaced while the upload was in flight.
      if (backup?.code !== action.code) return data;
      const cloudBackup = { code: action.code, version: action.version, syncedAt: action.at, hash: action.hash };
      return { ...data, settings: { ...data.settings, cloudBackup } };
    }
    case 'backupStored': {
      if (action.generation !== (data.generation ?? 0)) return data;
      const cloudBackup = { code: action.code, version: action.version, syncedAt: action.at, hash: action.hash };
      return { ...data, settings: { ...data.settings, cloudBackup } };
    }
    case 'backupConflict': {
      const backup = data.settings.cloudBackup;
      if (backup?.code !== action.code) return data;
      const conflict = action.remote === 0 ? 'deleted' as const : 'newer' as const;
      return { ...data, settings: { ...data.settings, cloudBackup: { ...backup, conflict } } };
    }
    case 'restore':
      if (action.generation !== (data.generation ?? 0)) return data;
      return { ...action.data, generation: data.generation };
    case 'reset':
      return { ...defaultData(data.settings.lang), generation: (data.generation ?? 0) + 1 };
  }
}

interface Store {
  data: AppData;
  dispatch: Dispatch<Action>;
}

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ initial, children }: { initial: AppData; children: ReactNode }) {
  const [data, dispatch] = useReducer(reducer, initial);
  const latest = useRef(data);

  useEffect(() => {
    latest.current = data;
    const timer = setTimeout(() => void saveRaw(JSON.stringify(data)), 200);
    return () => clearTimeout(timer);
  }, [data]);

  useEffect(() => {
    const flush = () => void saveRaw(JSON.stringify(latest.current));
    const onHide = () => document.visibilityState === 'hidden' && flush();
    window.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', onHide);
    return () => {
      window.removeEventListener('pagehide', flush);
      document.removeEventListener('visibilitychange', onHide);
    };
  }, []);

  const value = useMemo(() => ({ data, dispatch }), [data]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const store = useContext(StoreContext);
  if (!store) throw new Error('useStore must be used inside StoreProvider');
  return store;
}

export function useI18n() {
  const { lang } = useStore().data.settings;
  return lang === 'hi'
    ? { lang, t: uiHi, names: namesHi, content: contentHi }
    : { lang, t: uiEn, names: namesEn, content: contentEn };
}

export function useActiveProfile(): Profile | null {
  const { data } = useStore();
  return data.profiles.find((p) => p.id === data.activeProfileId) ?? data.profiles[0] ?? null;
}

const kundliCache = new WeakMap<Profile, Kundli>();

export function kundliOf(profile: Profile): Kundli {
  let kundli = kundliCache.get(profile);
  if (!kundli) {
    kundli = computeKundli(profile);
    kundliCache.set(profile, kundli);
  }
  return kundli;
}

/**
 * The user's chosen current city, else their own birth place. Family members' birth places never move "today".
 */
export function currentPlaceOf(data: AppData, profile: Profile): Place {
  const own = data.profiles.find((p) => p.relation === 'self') ?? data.profiles[0] ?? profile;
  return data.settings.currentPlace ?? own.place;
}

export function useCurrentPlace(profile: Profile): Place {
  return currentPlaceOf(useStore().data, profile);
}
