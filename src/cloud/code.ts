// Crockford base32 has no I, L, O or U, so a code survives being written down and typed back.
const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const group = (s: string) => s.match(/.{5}/g)!.join('-');

/** 100 random bits: the only key to a backup, never sent to the server. */
export function createRecoveryCode(): string {
  return group([...crypto.getRandomValues(new Uint8Array(20))].map((b) => ALPHABET[b % 32]).join(''));
}

export function normalizeCode(input: string): string | null {
  const s = input.toUpperCase().replace(/[\s-]/g, '').replace(/[IL]/g, '1').replace(/O/g, '0');
  return s.length === 20 && [...s].every((c) => ALPHABET.includes(c)) ? group(s) : null;
}
