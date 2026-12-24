// Creates the Google Play upload key once. It never overwrites an existing key.
import { execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const keystore = join(root, 'keystore', 'upload.jks');
const properties = join(root, 'keystore.properties');

if (existsSync(keystore) || existsSync(properties)) {
  console.log('An upload key already exists; nothing was changed.');
  process.exit(0);
}

const javaHome = process.env.JAVA_HOME;
const keytool = javaHome ? join(javaHome, 'bin', process.platform === 'win32' ? 'keytool.exe' : 'keytool') : 'keytool';
const password = randomBytes(24).toString('base64url');
mkdirSync(dirname(keystore), { recursive: true });
execFileSync(keytool, [
  '-genkeypair', '-keystore', keystore, '-storetype', 'PKCS12', '-alias', 'upload', '-keyalg', 'RSA', '-keysize', '4096',
  '-validity', '10000', '-storepass:env', 'NAK_PASS', '-keypass:env', 'NAK_PASS', '-dname', 'CN=Nakshatra Upload, O=Nakshatra, C=IN',
], { env: { ...process.env, NAK_PASS: password }, stdio: ['ignore', 'ignore', 'inherit'] });
writeFileSync(properties, `storeFile=keystore/upload.jks\nstorePassword=${password}\nkeyAlias=upload\nkeyPassword=${password}\n`, { mode: 0o600 });
console.log('Created keystore/upload.jks and keystore.properties. Back both up somewhere safe and never commit them.');
