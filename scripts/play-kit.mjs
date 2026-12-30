// Copies everything Play Console asks you to upload into Downloads\Nakshatra Play Store.
// `npm run android:aab` runs it after building the bundle.
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const kit = join(homedir(), 'Downloads', 'Nakshatra Play Store');
const { version } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const bundle = join(root, 'release', `Nakshatra-${version}.aab`);
if (!existsSync(bundle)) {
  console.error(`No bundle for ${version} yet. Run: npm run android:aab`);
  process.exit(1);
}

mkdirSync(kit, { recursive: true });
// Only what this script made is cleared, so an older bundle can't be uploaded by mistake.
for (const name of readdirSync(kit)) if (/^Nakshatra-.*\.aab$/.test(name)) rmSync(join(kit, name));
rmSync(join(kit, 'screenshots'), { recursive: true, force: true });

copyFileSync(bundle, join(kit, `Nakshatra-${version}.aab`));
copyFileSync(join(root, 'store/graphics/play-icon-512.png'), join(kit, 'app-icon-512x512.png'));
copyFileSync(join(root, 'store/graphics/feature-graphic-1024x500.png'), join(kit, 'feature-graphic-1024x500.png'));
copyFileSync(join(root, 'store/graphics/feature-graphic-hi-1024x500.png'), join(kit, 'feature-graphic-hindi-1024x500.png'));

const LANGUAGES = { en: 'English', hi: 'Hindi' };
const DEVICES = { phone: 'phone', tablet7: '7-inch tablet', tablet10: '10-inch tablet' };
for (const file of readdirSync(join(root, 'store/screenshots'))) {
  const match = /^(phone|tablet7|tablet10)-(en|hi)-(.+)$/.exec(file);
  if (!match) continue;
  const [, device, lang, name] = match;
  const folder = join(kit, 'screenshots', LANGUAGES[lang], DEVICES[device]);
  mkdirSync(folder, { recursive: true });
  copyFileSync(join(root, 'store/screenshots', file), join(folder, name));
}

// Markdown marks would otherwise be pasted into the Console fields.
const plain = (text) => text.replace(/\*\*/g, '').replace(/^#+ /gm, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
  .replaceAll('listing.md', 'store-listing-text.txt');
const read = (name) => readFileSync(join(root, 'store', name), 'utf8');
// The listing starts with notes for this repository; the Console only needs the text from the first language on.
const listing = read('listing.md');
writeFileSync(join(kit, 'store-listing-text.txt'), plain(listing.slice(listing.indexOf('## English'))));
writeFileSync(join(kit, 'play-console-answers.txt'), plain(read('play-console.md')));
console.log(`Play upload files are in ${kit}`);
