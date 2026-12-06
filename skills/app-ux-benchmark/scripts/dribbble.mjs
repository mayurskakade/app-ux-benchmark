// usage: node dribbble.mjs <workdir> [perQuery=10]
// Reads <workdir>/queries.txt (one search per line), writes dribbble/shots.json and a grid
// screenshot per query, then downloads each shot to dribbble/img/<query-slug>-<n>.jpg.
// Dribbble blocks curl and headless browsers, so both steps go through headed Chrome.
import fs from 'fs';
import path from 'path';
import { openChrome } from './_pw.mjs';
const [work, perQuery = '10'] = process.argv.slice(2);
if (!work) { console.error('usage: node dribbble.mjs <workdir> [perQuery]'); process.exit(1); }
const out = path.join(work, 'dribbble'); fs.mkdirSync(path.join(out, 'img'), { recursive: true });
const queries = fs.readFileSync(path.join(work, 'queries.txt'), 'utf8').split('\n').map(s => s.trim()).filter(Boolean);
const shotsFile = path.join(out, 'shots.json');
const results = fs.existsSync(shotsFile) ? JSON.parse(fs.readFileSync(shotsFile)) : {};
const { ctx, page } = await openChrome(path.join(out, '.profile'));
for (const q of queries) {
  const slug = q.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  if (!results[q]?.length) {
    await page.goto(`https://dribbble.com/search/${slug}`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {});
    await page.waitForFunction(() => document.querySelectorAll('img[src*="/userupload/"]').length > 6, null, { timeout: 30000 }).catch(() => {});
    await page.waitForTimeout(1500);
    results[q] = await page.evaluate(n => {
      const seen = new Set(); const r = [];
      for (const i of document.querySelectorAll('img')) {
        const src = (i.currentSrc || i.src || '').split('?')[0];
        if (!src.includes('/userupload/') || seen.has(src)) continue;
        seen.add(src);
        const a = (i.closest('li') || i.parentElement?.parentElement)?.querySelector('a[href*="/shots/"]');
        r.push({ title: i.alt, img: src, href: a ? new URL(a.getAttribute('href'), location.origin).href : '' });
      }
      return r.slice(0, n);
    }, Number(perQuery));
    await page.screenshot({ path: path.join(out, `grid-${slug}.png`) });
    fs.writeFileSync(shotsFile, JSON.stringify(results, null, 2));
  }
  let got = 0;
  for (const [i, s] of results[q].entries()) {
    const f = path.join(out, 'img', `${slug}-${i + 1}.jpg`);
    if (fs.existsSync(f)) { got++; continue; }
    const res = await page.request.get(s.img + '?resize=1000x', { headers: { referer: 'https://dribbble.com/' } }).catch(() => null);
    if (res?.ok()) { fs.writeFileSync(f, await res.body()); got++; }
  }
  console.log(q, results[q].length, 'shots,', got, 'images');
}
await ctx.close();
