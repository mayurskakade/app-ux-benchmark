// usage: node stores.mjs <workdir> [country=in] [perApp=8]
// Reads <workdir>/apps.txt ("slug appStoreId" per line, # comments ok) and saves the App Store
// screenshots to <workdir>/stores/<slug>-<n>.jpg, plus stores/index.json. Skips apps already saved.
import fs from 'fs';
import path from 'path';
import { openChrome } from './_pw.mjs';
const [work, country = 'in', perApp = '8'] = process.argv.slice(2);
if (!work) { console.error('usage: node stores.mjs <workdir> [country] [perApp]'); process.exit(1); }
const dir = path.join(work, 'stores'); fs.mkdirSync(dir, { recursive: true });
const apps = fs.readFileSync(path.join(work, 'apps.txt'), 'utf8').split('\n')
  .map(l => l.replace(/#.*/, '').trim()).filter(Boolean).map(l => l.split(/\s+/));
const indexFile = path.join(dir, 'index.json');
const index = fs.existsSync(indexFile) ? JSON.parse(fs.readFileSync(indexFile)) : {};
const { ctx, page } = await openChrome(path.join(dir, '.profile'));
for (const [slug, id] of apps) {
  if (index[slug]?.saved?.length) continue;
  await page.goto(`https://apps.apple.com/${country}/app/id${id}`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(3500);
  const urls = await page.evaluate(() => {
    const all = new Set();
    for (const el of document.querySelectorAll('source[srcset], img[srcset], img[src]')) {
      const s = el.getAttribute('srcset') || el.getAttribute('src') || '';
      for (const part of s.split(',')) {
        const u = part.trim().split(' ')[0];
        if (u.includes('mzstatic') && !/AppIcon|Placeholder|icon/i.test(u)) all.add(u);
      }
    }
    return [...all];
  });
  // One entry per screenshot: mzstatic serves each image at many sizes under one folder.
  const shots = [...new Set(urls.map(u => u.replace(/\/[^/]+$/, '')))].slice(0, Number(perApp));
  const saved = [];
  for (const [i, k] of shots.entries()) {
    const res = await page.request.get(k + '/600x0w.jpg').catch(() => null);
    if (!res?.ok()) continue;
    const buf = await res.body();
    if (buf.length < 15000) continue; // badges and logos
    const f = path.join(dir, `${slug}-${i + 1}.jpg`); fs.writeFileSync(f, buf); saved.push(f);
  }
  index[slug] = { id, title: await page.title(), saved };
  fs.writeFileSync(indexFile, JSON.stringify(index, null, 2));
  console.log(slug, saved.length, (await page.title()).slice(0, 60));
}
await ctx.close();
