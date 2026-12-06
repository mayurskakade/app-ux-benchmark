# app-ux-benchmark

A Claude Code skill that benchmarks your app's UX against shipped competitors and turns
the findings into a redesign: a scored report, concept screens and a phased build plan.

## What it does

1. **Feature inventory.** Parallel agents read your code and map every screen, action and
   navigation entry, including tabs that are only menus of links.
2. **Benchmark set.** You and Claude pick 15–30 shipped competitor apps across 4–6
   categories. `find_app_ids.sh` looks up their App Store ids.
3. **Collect.**
   - App Store screenshots and Dribbble shots are gathered in a real Chrome window.
   - They are then tiled into contact sheets, so Claude reads about 400 images as about 20 sheets.
4. **Score and report.** Each area of your app is scored 0–10 against what the shipped apps do.
   Areas are weighted by how much of a user's day happens there. The result is a `REPORT.md`
   with a list of changes in payoff order, each backed by named competitors.
5. **Concept screens.** 5–8 screens are made in [Google Stitch](https://stitch.withgoogle.com)
   from a design-system doc written from your real brand, with detailed per-screen prompts.
6. **Build plan.** After a short round of scoping questions, you get phases in payoff order,
   the backend gaps found in your code, file ownership for parallel agents, and verification
   steps for each phase.

Claude stops after the report and after the concepts to get your reaction, which shapes the
next stage.

## Install

```
/plugin marketplace add mayurskakade/app-ux-benchmark
/plugin install app-ux-benchmark@app-ux-benchmark
```

Or copy `skills/app-ux-benchmark/` into `~/.claude/skills/`.

Then ask something like *"benchmark our mobile app's UX against competitors"* or
*"how does our inbox compare to other team-chat apps? I want a redesign"*.

## Requirements

- Node with [Playwright](https://playwright.dev). Set `PLAYWRIGHT_FROM` to a folder whose
  `node_modules` contains `playwright`, or install it globally.
- Google Chrome. The collectors run it headed, because Dribbble blocks headless browsers.
- ImageMagick 7 (`magick`, `montage`).
- For the concept screens: a Stitch API key, either in `STITCH_API_KEY` or as a `stitch`
  MCP server in your Claude Code config. The script never prints the key. Without a key, the
  skill offers HTML mockups instead.

## Scripts

| Script | Purpose |
|---|---|
| `find_app_ids.sh <country> "App" …` | App Store ids via Apple's public search API |
| `stores.mjs <work> [country] [perApp]` | App Store screenshots → `stores/`; resumable |
| `dribbble.mjs <work> [perQuery]` | Dribbble search results and images → `dribbble/`; resumable |
| `sheets.sh <work>` | Contact sheets → `sheets/` |
| `organize.sh <work>` | A browsable `inspiration/` folder sorted by category and query |
| `stitch.py tools\|call\|gen\|fetch` | Calls Stitch over JSON-RPC: generate screens, then download their PNG and HTML |

## Use responsibly

The screenshots collected are copyrighted by their owners. Keep them in your own research
folder for internal reference only. Don't redistribute them, and don't copy competitors'
assets, names or brand colours into your product. Check that your use of the App Store and
Dribbble fits their terms of service. The collectors run slowly, one page at a time, at
human pace.

## License

MIT
