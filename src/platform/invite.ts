/**
 * "Check our match" links. They carry only a first name, the Moon's position and the Manglik result, in the
 * part of the address after # that browsers never send to a server.
 */
import type { Manglik } from '../astro/yogas';

export interface Invite {
  name: string;
  moonLongitude: number;
  manglik: Manglik['level'];
  /** Which side of the match the sender is on. */
  role: 'bride' | 'groom';
}

const LEVELS: Manglik['level'][] = ['unknown', 'none', 'mild', 'strong'];

export function inviteLink(origin: string, { name, moonLongitude, manglik, role }: Invite): string {
  const bytes = new TextEncoder().encode(JSON.stringify({ n: name.split(' ')[0].slice(0, 40), m: moonLongitude, k: manglik, r: role }));
  const code = btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `${origin}/?start#/match?invite=${code}`;
}

export function readInvite(code: string | null): Invite | null {
  if (!code || code.length > 600) return null;
  try {
    const bytes = Uint8Array.from(atob(code.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
    const { n, m, k, r } = JSON.parse(new TextDecoder().decode(bytes)) as Record<string, unknown>;
    if (typeof n !== 'string' || !n.trim() || typeof m !== 'number' || !(m >= 0 && m < 360)
      || !LEVELS.includes(k as Manglik['level']) || (r !== 'bride' && r !== 'groom')) return null;
    return { name: n.trim().slice(0, 40), moonLongitude: m, manglik: k as Manglik['level'], role: r };
  } catch {
    return null;
  }
}

export const inviteInHash = (hash: string) => readInvite(new URLSearchParams(hash.split('?')[1]).get('invite'));
