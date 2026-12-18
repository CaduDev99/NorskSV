import { cp, mkdir, readdir, rm } from 'node:fs/promises';
import { dirname, extname, join, relative } from 'node:path';

const root = process.cwd();
const output = join(root, 'www');
const blocked = new Set(['.git', 'node_modules', 'android', 'release', 'out', 'dist', 'www', '.codex', '.agents']);
const allowed = new Set(['.html', '.js', '.css', '.json', '.png', '.jpg', '.jpeg', '.webp', '.svg', '.mp3', '.woff', '.woff2', '.ico']);

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });

async function copyTree(source) {
  for (const entry of await readdir(source, { withFileTypes: true })) {
    const from = join(source, entry.name);
    const rel = relative(root, from);
    if (entry.isDirectory()) {
      if (!blocked.has(entry.name)) await copyTree(from);
    } else if (!['package.json', 'package-lock.json', 'capacitor.config.json'].includes(entry.name) && allowed.has(extname(entry.name).toLowerCase())) {
      const to = join(output, rel);
      await mkdir(dirname(to), { recursive: true });
      await cp(from, to);
    }
  }
}

await copyTree(root);
const androidSound = join(root, 'android', 'app', 'src', 'main', 'res', 'raw', 'notification_sound.mp3');
try {
  await mkdir(dirname(androidSound), { recursive: true });
  await cp(join(root, 'assets', 'notification-sound.mp3'), androidSound);
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}
console.log('Arquivos web preparados em www/.');
