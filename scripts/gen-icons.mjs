import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import pngToIco from 'png-to-ico';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = path.join(root, 'public');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <rect width="32" height="32" rx="6" fill="#f3f0e7"/>
  <rect x="8" y="8" width="7" height="7" fill="#ff4d00"/>
  <rect x="17" y="8" width="7" height="7" fill="#11100e"/>
  <rect x="8" y="17" width="7" height="7" fill="#9f9789"/>
  <rect x="17" y="17" width="7" height="7" fill="#9f9789"/>
</svg>
`;

const render = (size, { flatten = false } = {}) => {
  let image = sharp(Buffer.from(svg), { density: 384 }).resize(size, size);
  if (flatten) {
    image = image.flatten({ background: '#f3f0e7' }).ensureAlpha();
  }
  return image.png().toBuffer();
};

const manifest = {
  name: '免费 API 中文索引',
  short_name: '免费 API',
  start_url: '/',
  display: 'standalone',
  background_color: '#f3f0e7',
  theme_color: '#ff4d00',
  icons: [
    { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
  ],
};

await mkdir(publicDir, { recursive: true });
await writeFile(path.join(publicDir, 'favicon.svg'), svg);

const [png16, png32, png48] = await Promise.all([16, 32, 48].map((size) => render(size)));
const [png180, png192, png512] = await Promise.all(
  [180, 192, 512].map((size) => render(size, { flatten: true })),
);

await writeFile(path.join(publicDir, 'favicon.ico'), await pngToIco([png16, png32, png48]));
await writeFile(path.join(publicDir, 'apple-touch-icon-180.png'), png180);
await writeFile(path.join(publicDir, 'icon-192.png'), png192);
await writeFile(path.join(publicDir, 'icon-512.png'), png512);
await writeFile(path.join(publicDir, 'site.webmanifest'), `${JSON.stringify(manifest, null, 2)}\n`);

console.log('icons generated');
