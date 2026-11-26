import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const ROOT = process.cwd();
const IMG_DIR = path.join(ROOT, 'public', 'img');
fs.mkdirSync(IMG_DIR, { recursive: true });

const ASSETS = [
  { url: 'https://drricardodornasneurologista.com/_assets/media/bc83588410304e5b24fd3d3fcee15624.png', out: 'logo-color', width: 440, png: true },
  { url: 'https://drricardodornasneurologista.com/_assets/media/3f6e8f3cbc78d3ace4f177222b1d4370.png', out: 'logo-white', width: 400, png: false },
  { url: 'https://drricardodornasneurologista.com/_assets/media/59189c7b76b7e367481cfdf13cfb0f51.png', out: 'dr-ricardo-hero', width: 490, png: false },
  { url: 'https://drricardodornasneurologista.com/_assets/media/6d3adcb4429f2eacb8091728c25133f9.png', out: 'dr-ricardo-jaleco', width: 506, png: false },
  { url: 'https://drricardodornasneurologista.com/_assets/media/2905cb9bbb63e0c1371164321abb6095.jpg', out: 'dr-ricardo-consultorio', width: 698, png: false }
];

async function downloadBuffer(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(20_000) });
  if (!res.ok) throw new Error(`HTTP ${res.status} downloading ${url}`);
  return Buffer.from(await res.arrayBuffer());
}

async function run() {
  for (const item of ASSETS) {
    const buf = await downloadBuffer(item.url);
    const webpPath = path.join(IMG_DIR, `${item.out}.webp`);
    await sharp(buf).resize({ width: item.width, withoutEnlargement: true }).webp({ quality: 88 }).toFile(webpPath);
    if (item.png) {
      await sharp(buf).resize({ width: item.width, withoutEnlargement: true }).png().toFile(path.join(IMG_DIR, `${item.out}.png`));
    }
    console.log('Saved:', item.out);
  }

  const favBuf = await downloadBuffer('https://drricardodornasneurologista.com/_assets/images/9a096081d6299d9bbd5e5f812cbc888c.png');
  for (const [name, size] of [['favicon.png', 64], ['apple-touch-icon.png', 180], ['icon-192.png', 192], ['icon-512.png', 512]]) {
    await sharp(favBuf).resize(size, size, { fit: 'contain', background: { r: 21, g: 74, b: 99, alpha: 0 } }).png().toFile(path.join(ROOT, 'public', name));
  }

  const heroMeta = await sharp(path.join(IMG_DIR, 'dr-ricardo-hero.webp')).resize({ height: 540 }).png().toBuffer();
  const logoWhite = await sharp(path.join(IMG_DIR, 'logo-white.webp')).resize({ width: 140 }).png().toBuffer();
  const bgSvg = Buffer.from(`
    <svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#154A63"/>
          <stop offset="58%" stop-color="#263A58"/>
          <stop offset="100%" stop-color="#304254"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="630" fill="url(#g)"/>
      <rect x="64" y="64" width="1072" height="502" rx="28" fill="none" stroke="#BFB297" stroke-opacity="0.35" stroke-width="2"/>
      <text x="110" y="255" font-family="sans-serif" font-size="22" font-weight="700" fill="#BFB297" letter-spacing="3">CRM-MG 75540  ·  RQE 50399</text>
      <text x="110" y="330" font-family="sans-serif" font-size="56" font-weight="700" fill="#FFFFFF">Dr. Ricardo Dornas</text>
      <text x="110" y="392" font-family="sans-serif" font-size="34" font-weight="500" fill="#EAE4D7">Neurologista · Belo Horizonte e Curvelo</text>
      <text x="110" y="458" font-family="sans-serif" font-size="24" fill="#FFFFFF" fill-opacity="0.86">Enxaqueca, Parkinson, Memória e Telemedicina</text>
    </svg>`);

  await sharp(bgSvg)
    .composite([
      { input: logoWhite, left: 108, top: 88 },
      { input: heroMeta, left: 730, top: 68 }
    ])
    .webp({ quality: 90 })
    .toFile(path.join(IMG_DIR, 'og-ricardo-dornas-1200x630.webp'));
  console.log('Generated favicons and OG 1200x630 image.');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
