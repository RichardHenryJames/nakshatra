export const MAJOR_ARCANA = 22;

export const ROMAN = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV',
  'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];

/** The same card all day for a person, a different one tomorrow. */
export function dailyCard(profileId: string, date: string): number {
  let hash = 0x811c9dc5;
  for (const c of `${profileId}:${date}`) hash = Math.imul(hash ^ c.charCodeAt(0), 0x01000193);
  hash ^= hash >>> 15;
  return (hash >>> 0) % MAJOR_ARCANA;
}

/** Cards drawn without replacement from a fair shuffle. */
export function drawCards(count: number): number[] {
  const deck = Array.from({ length: MAJOR_ARCANA }, (_, i) => i);
  const random = crypto.getRandomValues(new Uint32Array(count));
  return Array.from({ length: count }, (_, i) => deck.splice(random[i] % deck.length, 1)[0]);
}
