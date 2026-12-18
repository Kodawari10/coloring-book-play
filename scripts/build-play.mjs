#!/usr/bin/env node
/* Build the playable-only tree for https://github.com/Kodawari10/coloring-book-play
   Does not push. Copy dist/ into a clone of that public repo yourself.
   The play repo hosts the game. It does not include tests or screenshots. */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'dist');

const KEEP = [
  'index.html',
  'css/book.css',
  'js/pages.js',
  'js/audio.js',
  'js/daily.js',
  'js/app.js',
  'manifest.webmanifest',
  'sw.js',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'fonts/fredoka-latin.woff2',
  'fonts/fredoka-latin-ext.woff2',
  'fonts/nunito-latin.woff2',
  'fonts/nunito-latin-ext.woff2',
  'fonts/OFL-Fredoka.txt',
  'fonts/OFL-Nunito.txt',
];

fs.rmSync(out, { recursive: true, force: true });
for (const rel of KEEP) {
  const dest = path.join(out, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(path.join(root, rel), dest);
}
fs.writeFileSync(path.join(out, '.nojekyll'), '');
fs.writeFileSync(path.join(out, 'README.md'), `## [▶️ Play Coloring Book](https://kodawari10.github.io/coloring-book-play/)

This repo only hosts the playable build. Works on mobile and laptop, and offline once loaded.
`);
console.log('dist ready:', KEEP.length, 'files + README + .nojekyll');
