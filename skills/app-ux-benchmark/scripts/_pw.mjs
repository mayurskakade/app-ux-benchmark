import { createRequire } from 'module';
import path from 'path';
// Resolve playwright from $PLAYWRIGHT_FROM (a dir with node_modules), the cwd, or globally.
export function loadPlaywright() {
  for (const base of [process.env.PLAYWRIGHT_FROM, process.cwd()].filter(Boolean)) {
    try { return createRequire(path.join(path.resolve(base), 'noop.js'))('playwright'); } catch {}
  }
  try { return createRequire(import.meta.url)('playwright'); } catch {}
  console.error('playwright not found: set PLAYWRIGHT_FROM to a folder whose node_modules has it, or `npm i -g playwright`');
  process.exit(1);
}
// Headed real Chrome with a persistent profile: Dribbble and the App Store serve bots a different page.
export async function openChrome(profileDir) {
  const { chromium } = loadPlaywright();
  const ctx = await chromium.launchPersistentContext(profileDir, { channel: 'chrome', headless: false, viewport: { width: 1440, height: 1000 } });
  return { ctx, page: ctx.pages()[0] || await ctx.newPage() };
}
