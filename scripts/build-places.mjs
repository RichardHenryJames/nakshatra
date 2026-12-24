// Builds public/data/places.json from GeoNames (https://www.geonames.org, CC BY 4.0).
import { writeFileSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';

const BASE = 'https://download.geonames.org/export/dump/';

async function download(file) {
  const response = await fetch(BASE + file);
  if (!response.ok) throw new Error(`${file}: HTTP ${response.status}`);
  return Buffer.from(await response.arrayBuffer());
}

/** Reads one entry from a zip archive using its central directory. */
function unzip(zip, entryName) {
  const eocd = zip.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  let offset = zip.readUInt32LE(eocd + 16);
  const count = zip.readUInt16LE(eocd + 10);
  for (let i = 0; i < count; i++) {
    const method = zip.readUInt16LE(offset + 10);
    const size = zip.readUInt32LE(offset + 20);
    const nameLength = zip.readUInt16LE(offset + 28);
    const extraLength = zip.readUInt16LE(offset + 30);
    const commentLength = zip.readUInt16LE(offset + 32);
    const local = zip.readUInt32LE(offset + 42);
    const name = zip.toString('utf8', offset + 46, offset + 46 + nameLength);
    if (name === entryName) {
      const start = local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28);
      const data = zip.subarray(start, start + size);
      return (method === 0 ? data : inflateRawSync(data)).toString('utf8');
    }
    offset += 46 + nameLength + extraLength + commentLength;
  }
  throw new Error(`${entryName} not found in archive`);
}

const ALIASES = {
  Mumbai: 'Bombay', Bengaluru: 'Bangalore', Kolkata: 'Calcutta', Chennai: 'Madras', Pune: 'Poona',
  Vadodara: 'Baroda', Prayagraj: 'Allahabad', Gurugram: 'Gurgaon', Mysuru: 'Mysore', Mangaluru: 'Mangalore',
  Thiruvananthapuram: 'Trivandrum', Kochi: 'Cochin', Varanasi: 'Benares,Banaras,Kashi', Puducherry: 'Pondicherry',
  Visakhapatnam: 'Vizag', Tiruchirappalli: 'Trichy', Shimla: 'Simla', Kanpur: 'Cawnpore', Jabalpur: 'Jubbulpore',
  Belagavi: 'Belgaum', Kozhikode: 'Calicut', Hubballi: 'Hubli', Ayodhya: 'Faizabad',
};

// GeoNames still tags some pre-rename Hindi names as current.
const HINDI_OVERRIDES = {
  Mumbai: 'मुंबई', Prayagraj: 'प्रयागराज', Bengaluru: 'बेंगलुरु', Chennai: 'चेन्नई', Mysuru: 'मैसूरु',
  Mangaluru: 'मंगलुरु', Vadodara: 'वडोदरा', Pune: 'पुणे', Kochi: 'कोच्चि', Visakhapatnam: 'विशाखापत्तनम',
  Thiruvananthapuram: 'तिरुवनंतपुरम', Puducherry: 'पुदुच्चेरी', Belagavi: 'बेलगावी',
};

const [cities15000, cities1000, admin1Text, countryText, indiaNames] = await Promise.all([
  download('cities15000.zip').then((z) => unzip(z, 'cities15000.txt')),
  download('cities1000.zip').then((z) => unzip(z, 'cities1000.txt')),
  download('admin1CodesASCII.txt').then(String),
  download('countryInfo.txt').then(String),
  download('alternatenames/IN.zip').then((z) => unzip(z, 'IN.txt')),
]);

// Preferred current Hindi names, keyed by geonameid.
const hindiNames = new Map();
for (const line of indiaNames.split('\n')) {
  const [, id, language, name, preferred, , colloquial, historic] = line.split('\t');
  if (language !== 'hi' || colloquial === '1' || historic?.trim() === '1') continue;
  const best = hindiNames.get(id);
  if (!best || (preferred === '1' && !best.preferred)) hindiNames.set(id, { name, preferred: preferred === '1' });
}

const admin1 = new Map(admin1Text.split('\n').filter(Boolean).map((line) => {
  const [code, name] = line.split('\t');
  return [code, name];
}));
const countries = Object.fromEntries(countryText.split('\n').filter((l) => l && !l.startsWith('#')).map((line) => {
  const columns = line.split('\t');
  return [columns[0], columns[4]];
}));

const rows = new Map();
const add = (text, filter) => {
  for (const line of text.split('\n')) {
    if (!line) continue;
    const c = line.split('\t');
    if (filter(c) && c[7] !== 'PPLX') rows.set(c[0], c);
  }
};
add(cities15000, () => true);
add(cities1000, (c) => c[8] === 'IN');

const regions = [''];
const zones = [];
const indexOf = (list, value) => {
  let i = list.indexOf(value);
  if (i === -1) i = list.push(value) - 1;
  return i;
};

const sorted = [...rows.values()].sort((a, b) => Number(b[14]) - Number(a[14]));
const cities = sorted.map((c) => {
  const [id, name, ascii] = c;
  const country = c[8];
  const region = admin1.get(`${country}.${c[10]}`) ?? '';
  const display = country === 'IN' ? ascii : name;
  const row = [
    display, indexOf(regions, region), country, Number(Number(c[4]).toFixed(3)), Number(Number(c[5]).toFixed(3)),
    indexOf(zones, c[17]),
  ];
  if (country === 'IN') {
    const hindi = HINDI_OVERRIDES[display] ?? hindiNames.get(id)?.name ?? '';
    const alias = ALIASES[display] ?? '';
    if (hindi || alias) row.push(hindi);
    if (alias) row.push(alias);
  }
  return row;
});

const output = JSON.stringify({ countries, regions, zones, cities });
writeFileSync(new URL('../public/data/places.json', import.meta.url), output);
console.log(`Wrote ${cities.length} places (${(output.length / 1024).toFixed(0)} KB).`);
