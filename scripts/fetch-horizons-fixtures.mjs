// Regenerates tests/fixtures/horizons.json from NASA JPL Horizons (apparent ecliptic-of-date longitudes).
import { writeFileSync } from 'node:fs';

const DATES = [
  '1950-06-15T06:00:00Z', '1975-02-28T23:45:00Z', '1987-11-03T18:30:00Z', '1999-08-11T11:00:00Z',
  '2000-01-01T12:00:00Z', '2012-12-21T00:00:00Z', '2024-04-08T18:18:00Z', '2026-12-23T12:00:00Z',
  '2040-03-01T00:00:00Z',
];
const BODIES = { sun: '10', moon: '301', mercury: '199', venus: '299', mars: '499', jupiter: '599', saturn: '699' };

const julianDay = (iso) => Date.parse(iso) / 86400000 + 2440587.5;

const fixtures = DATES.map((iso) => ({ date: iso, longitudes: {} }));
for (const [name, command] of Object.entries(BODIES)) {
  const params = new URLSearchParams({
    format: 'text', COMMAND: `'${command}'`, OBJ_DATA: 'NO', MAKE_EPHEM: 'YES', EPHEM_TYPE: 'OBSERVER',
    CENTER: "'500@399'", TLIST: DATES.map((d) => `'${julianDay(d)}'`).join(' '), QUANTITIES: "'31'",
  });
  const text = await (await fetch(`https://ssd.jpl.nasa.gov/api/horizons.api?${params}`)).text();
  const block = text.split('$$SOE')[1]?.split('$$EOE')[0];
  if (!block) throw new Error(`No ephemeris for ${name}: ${text.slice(0, 500)}`);
  const rows = block.trim().split('\n').map((line) => line.trim().split(/\s+/));
  if (rows.length !== DATES.length) throw new Error(`Expected ${DATES.length} rows for ${name}, got ${rows.length}`);
  rows.forEach((columns, i) => { fixtures[i].longitudes[name] = Number(columns[columns.length - 2]); });
}

writeFileSync(new URL('../tests/fixtures/horizons.json', import.meta.url), `${JSON.stringify(fixtures, null, 2)}\n`);
console.log(`Wrote ${fixtures.length} epochs.`);
