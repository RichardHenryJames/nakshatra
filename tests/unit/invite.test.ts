import { describe, expect, it } from 'vitest';
import { inviteLink, inviteInHash, readInvite } from '../../src/platform/invite';

describe('match invite links', () => {
  const invite = { name: 'आशा शर्मा', moonLongitude: 133.33333333333334, manglik: 'mild', role: 'bride' } as const;

  it('carry only the first name, Moon position, Manglik result and side', () => {
    const link = inviteLink('https://example.in', invite);
    expect(link).toMatch(/^https:\/\/example\.in\/\?start#\/match\?invite=[\w-]+$/);
    expect(inviteInHash(new URL(link).hash)).toEqual({ ...invite, name: 'आशा' });
  });

  it('ignore anything malformed or out of range', () => {
    const code = (data: unknown) => Buffer.from(JSON.stringify(data)).toString('base64url');
    for (const bad of [null, 'x', code({ n: 'A', m: 360, k: 'none', r: 'bride' }), code({ n: '', m: 1, k: 'none', r: 'bride' }),
      code({ n: 'A', m: 1, k: 'maybe', r: 'bride' }), code({ n: 'A', m: 1, k: 'none', r: 'x' }), 'a'.repeat(601)]) {
      expect(readInvite(bad), String(bad)).toBeNull();
    }
  });
});
