import { copyFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';

const root = process.cwd();
const source = join(root, 'android', 'app', 'build', 'outputs', 'apk', 'debug', 'app-debug.apk');
const targetDir = join(root, 'release', 'android');
await mkdir(targetDir, { recursive: true });
await copyFile(source, join(targetDir, 'NORSK-SV-1.0.0-Android.apk'));
console.log('APK copiado para release/android/.');
