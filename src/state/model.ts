import type { BirthDetails, Place } from '../astro/chart';
import { isRashi } from '../astro/daily';
import { normalizeCode } from '../cloud/code';
import type { Answer, Lang } from '../oracle/engine';

export type Relation = 'self' | 'family' | 'partner' | 'friend';

export interface Profile extends BirthDetails {
  id: string;
  name: string;
  relation: Relation;
}

export interface CloudBackup {
  /** Recovery code; kept on the device only and never exported or sent. */
  code: string;
  version: number;
  syncedAt: number;
  /** Fingerprint of the data last uploaded, so only real changes are sent. */
  hash: string;
  /** Another device saved a newer copy, or deleted it; wait for the user to choose. */
  conflict?: 'newer' | 'deleted';
}

export interface OccasionReminder {
  key: string;
  at: number;
  title: string;
  body: string;
}

export const MAX_OCCASION_REMINDERS = 24;

export interface Settings {
  lang: Lang;
  theme: 'system' | 'light' | 'dark';
  chartStyle: 'north' | 'south';
  currentPlace?: Place;
  /** A Moon sign chosen without creating a birth profile. */
  savedRashi?: number;
  reminder: { enabled: boolean; time: string };
  occasions?: OccasionReminder[];
  /** The daily note was offered on the Today screen. */
  reminderPrompted?: boolean;
  /** Festival and update alerts by push (Android builds with Firebase). */
  announcements?: boolean;
  cloudAi: boolean;
  /** The person turned AI answers on or off in Settings; until then they are on. */
  aiChoice?: boolean;
  cloudBackup?: CloudBackup;
  /** "auto" (or unset) follows the device's animation setting. */
  motion?: 'auto' | 'on' | 'off';
  /** The cinematic opening plays in full the first time, then as chosen. */
  opening: 'full' | 'short' | 'off';
  /** Picked in Settings, so it plays even when the device asks for reduced motion. */
  openingChosen?: boolean;
  introSeen?: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  at: number;
  text?: string;
  answer?: Answer;
  source?: 'builtin' | 'cloud';
  cloudFailed?: boolean;
  /** The free AI answers were used up for the day. */
  cloudLimit?: boolean;
  /** For replies: the question answered, so a late reply to a deleted chat is dropped. */
  replyTo?: string;
}

export interface AppData {
  version: 1;
  settings: Settings;
  profiles: Profile[];
  activeProfileId: string | null;
  chats: Record<string, ChatMessage[]>;
  /** Bumped by deletions, so a backup reply that started earlier cannot bring deleted data back. */
  generation?: number;
}

export const MAX_MESSAGES = 100;

export function defaultData(lang: Lang): AppData {
  return {
    version: 1,
    settings: { lang, theme: 'dark', chartStyle: 'north', reminder: { enabled: false, time: '07:30' }, cloudAi: true, opening: 'short' },
    profiles: [],
    activeProfileId: null,
    chats: {},
  };
}

const validZones = new Map<string, boolean>();

export function isValidTimeZone(tz: string): boolean {
  // Creating a formatter is slow on phones, so each zone is checked once.
  let valid = validZones.get(tz);
  if (valid === undefined) {
    try {
      new Intl.DateTimeFormat('en', { timeZone: tz });
      valid = true;
    } catch {
      valid = false;
    }
    validZones.set(tz, valid);
  }
  return valid;
}

export function isValidPlace(place: unknown): place is Place {
  const p = place as Place | undefined;
  return !!p && typeof p.name === 'string' && Number.isFinite(p.lat) && Number.isFinite(p.lon)
    && typeof p.tz === 'string' && isValidTimeZone(p.tz);
}

function isValidProfile(value: unknown): value is Profile {
  const p = value as Profile | undefined;
  return !!p && typeof p.id === 'string' && typeof p.name === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(p.date)
    && /^(\d{2}:\d{2})?$/.test(p.time ?? '') && ['exact', 'approx', 'unknown'].includes(p.timeAccuracy)
    && isValidPlace(p.place);
}

function isValidMessage(value: unknown): value is ChatMessage {
  const m = value as ChatMessage | undefined;
  if (!m || typeof m.id !== 'string') return false;
  if (m.role === 'user') return typeof m.text === 'string';
  return m.role === 'assistant' && !!m.answer && Array.isArray(m.answer.paragraphs) && Array.isArray(m.answer.suggestions);
}

/** True when reading the stored value would discard profiles, so it should be backed up first. */
export function losesData(raw: string | null, parsed: AppData): boolean {
  if (!raw) return false;
  try {
    const data = JSON.parse(raw) as Partial<AppData>;
    return data.version !== 1 || (data.profiles?.length ?? 0) !== parsed.profiles.length;
  } catch {
    return true;
  }
}

/** Reads stored JSON defensively so a corrupt or old value can never crash the app. */
export function parseData(raw: string | null, lang: Lang): AppData {
  const fallback = defaultData(lang);
  if (!raw) return fallback;
  try {
    const data = JSON.parse(raw) as Partial<AppData>;
    if (data.version !== 1) return fallback;
    const profiles = (data.profiles ?? []).filter(isValidProfile);
    const settings = { ...fallback.settings, ...data.settings };
    // Earlier versions saved "off" as their default; only a choice made in Settings keeps AI off.
    if (!settings.aiChoice) settings.cloudAi = true;
    if (settings.currentPlace && !isValidPlace(settings.currentPlace)) delete settings.currentPlace;
    if (!isRashi(settings.savedRashi)) delete settings.savedRashi;
    if (settings.occasions !== undefined) {
      settings.occasions = Array.isArray(settings.occasions) ? settings.occasions.filter(
        (item) => item && typeof item.key === 'string' && item.key.length <= 160
          && Number.isFinite(item.at) && typeof item.title === 'string' && typeof item.body === 'string',
      ).slice(0, MAX_OCCASION_REMINDERS) : [];
    }
    const backup = settings.cloudBackup;
    if (backup && !(typeof backup.code === 'string' && normalizeCode(backup.code) === backup.code && Number.isInteger(backup.version))) {
      delete settings.cloudBackup;
    }
    const activeProfileId = profiles.some((p) => p.id === data.activeProfileId)
      ? data.activeProfileId!
      : profiles[0]?.id ?? null;
    const chats = Object.fromEntries(Object.entries(data.chats ?? {})
      .map(([id, messages]) => [id, Array.isArray(messages) ? messages.filter(isValidMessage) : []]));
    return { version: 1, settings, profiles, activeProfileId, chats, generation: Number(data.generation) || 0 };
  } catch {
    return fallback;
  }
}
