const MASTERS = [11, 22, 33];

export function reduceNumber(n: number, keepMasters = true): number {
  while (n > 9 && !(keepMasters && MASTERS.includes(n))) {
    n = [...String(n)].reduce((sum, digit) => sum + Number(digit), 0);
  }
  return n;
}

// Latin letters that do not split into a base letter and an accent.
const SPECIAL: Record<string, string> = { ø: 'o', ł: 'l', đ: 'd', ð: 'd', þ: 'th', æ: 'ae', œ: 'oe', ß: 'ss', ħ: 'h', ı: 'i' };

/** Pythagorean letter values (A=1 … I=9, J=1 …). Only meaningful for names spelt in Latin letters. */
export function nameNumber(name: string): number | null {
  const plain = name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
    .replace(/[øłđðþæœßħı]/g, (c) => SPECIAL[c]);
  if (/(?![a-z])\p{L}/u.test(plain)) return null;
  const letters = plain.replace(/[^a-z]/g, '');
  if (!letters) return null;
  return reduceNumber([...letters].reduce((sum, c) => sum + ((c.charCodeAt(0) - 97) % 9) + 1, 0));
}

export function numerology(name: string, date: string, year: number) {
  const [y, m, d] = date.split('-').map(Number);
  return {
    lifePath: reduceNumber(reduceNumber(m) + reduceNumber(d) + reduceNumber(y)),
    birthday: reduceNumber(d),
    destiny: nameNumber(name),
    personalYear: reduceNumber(reduceNumber(m) + reduceNumber(d) + reduceNumber(year), false),
  };
}
