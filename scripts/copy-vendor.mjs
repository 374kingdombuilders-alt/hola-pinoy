// Copies the browser (IIFE) builds of Capacitor + plugins into www/vendor so the
// app runs without a bundler. Runs automatically after `npm install`.
import { copyFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'www', 'vendor');
mkdirSync(out, { recursive: true });

const files = {
  'capacitor.js': '@capacitor/core/dist/capacitor.js',
  'text-to-speech.js': '@capacitor-community/text-to-speech/dist/plugin.js',
  'haptics.js': '@capacitor/haptics/dist/plugin.js'
};
for (const [name, src] of Object.entries(files)) {
  copyFileSync(join(root, 'node_modules', src), join(out, name));
  console.log('vendor:', name);
}
