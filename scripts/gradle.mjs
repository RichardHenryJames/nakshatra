// Runs the Android Gradle wrapper on any OS and copies release artifacts to release/.
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const tasks = process.argv.slice(2);
const releasing = tasks.some((t) => /Release$/.test(t));

if (releasing && !existsSync(join(root, 'keystore.properties'))) {
  console.error('No upload key yet. Run: node scripts/create-upload-key.mjs');
  process.exit(1);
}

// cmd.exe is needed to run the .bat wrapper; passing args separately avoids shell-string concatenation.
const [command, args] = process.platform === 'win32'
  ? [process.env.ComSpec ?? 'cmd.exe', ['/d', '/c', 'gradlew.bat', ...tasks]]
  : ['./gradlew', tasks];
const result = spawnSync(command, args, { cwd: join(root, 'android'), stdio: 'inherit' });
if (result.status !== 0) process.exit(result.status ?? 1);

const { version } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const outputs = join(root, 'android/app/build/outputs');
const artifacts = [
  ['bundleRelease', 'bundle/release/app-release.aab', `Nakshatra-${version}.aab`],
  ['assembleRelease', 'apk/release/app-release.apk', `Nakshatra-${version}.apk`],
];
for (const [task, source, name] of artifacts) {
  if (!tasks.includes(task)) continue;
  mkdirSync(join(root, 'release'), { recursive: true });
  copyFileSync(join(outputs, source), join(root, 'release', name));
  console.log(`release/${name}`);
}
