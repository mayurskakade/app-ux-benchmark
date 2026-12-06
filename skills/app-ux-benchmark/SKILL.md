---
name: app-ux-benchmark
description: Benchmark an app's UX against shipped competitors and turn it into a redesign. Inventories the app's features from code, collects App Store screenshots of 15-30 competitor apps and Dribbble shots through a real Chrome browser, builds contact sheets, scores the app per area against the benchmark, writes REPORT.md with a payoff-ordered change list, makes concept screens in Google Stitch, and writes a phased build plan. Use whenever the user wants a UX audit, UX research, competitor or design benchmark, "how does our app compare", inspiration from App Store or Dribbble, a navigation/IA rethink, a redesign of a mobile or web app, or concept screens before a rebuild, even if they don't say "benchmark".
---

# App UX benchmark → concepts → build plan

Six stages, each producing files the next one reads. Stop after stage 4 and stage 5 to show
the user what you found; their reactions decide the concepts and the plan.

All work goes in one research folder outside the repo (default
`~/Downloads/<product>-<platform>-ux-research/`), so images never land in git.
Scripts are in this skill's `scripts/` folder; run them with absolute paths.

Requirements: Node with `playwright` (set `PLAYWRIGHT_FROM` to a project folder that has it in
`node_modules`), Google Chrome, ImageMagick 7 (`magick`, `montage`), and for stage 5 a Stitch
API key (`STITCH_API_KEY` or a `stitch` MCP server entry). Check these up front and tell the
user what is missing before starting long runs.

## 1. Feature inventory (from code)

Read the project's CLAUDE.md first: if it forbids running the app locally, the inventory is
code-only, say so in the report. Spawn parallel Explore agents, one per top-level feature
folder (or per tab/route group), each returning: screens, what each shows, actions on it,
and which navigation entries are menus of links rather than real screens. Merge into a
Tab | Destinations table with screen count and LOC. Note the structural problems now
(menu tabs, no "today" screen, desktop-scale editors on a phone): they are usually the
biggest findings.

## 2. Pick the benchmark set

Choose 15–30 shipped apps in 4–6 categories: direct competitors; the adjacent category users
also pay for; the best-in-class app for each major secondary module; 1–2 design benchmarks
known for polish. Show the list to the user briefly (they often know a local competitor you
missed), then write in the research folder:

- `apps.txt`: `slug appStoreId` per line. Get ids with
  `scripts/find_app_ids.sh <country> "App One" "App Two"`; check the seller name matches.
- `apps-by-category.txt`: `slug NN-category`.
- `groups.txt`: `sheetname slug slug slug` (3 apps per contact sheet, same category).
- `queries.txt`: 15–25 Dribbble searches, one per feature area ("crm mobile app", "team inbox app").

## 3. Collect and make contact sheets

```bash
PLAYWRIGHT_FROM=<repo> node scripts/stores.mjs <work> <country> 8    # App Store → stores/
PLAYWRIGHT_FROM=<repo> node scripts/dribbble.mjs <work> 10           # Dribbble → dribbble/img/
bash scripts/sheets.sh <work>                                        # → sheets/*.jpg
bash scripts/organize.sh <work>                                      # → inspiration/ for the user
```
Both collectors open a visible Chrome window (Dribbble blocks curl and headless browsers);
run them in the background, together, and tell the user a browser will appear. They resume
where they left off if re-run. Expect roughly 6–8 shots per app; re-check apps that saved 0
(wrong id or a country-restricted app).

## 4. Analyse and score → REPORT.md

Read every contact sheet as an image (one Read per sheet). For each category write the
patterns as bold claims with the apps that show them. Treat shipped apps as evidence and
Dribbble only as trend confirmation. Then score the app per area with weights summing to
100 and write the payoff-ordered change list. Follow `references/report-template.md` for
the structure, weights and the scoring scale.

Show the user the score table and the top changes, with the paths to `REPORT.md` and
`inspiration/`. Wait for their reaction before stage 5.

## 5. Concept screens (Stitch)

Make 5–8 screens that show the new navigation and the top changes, with realistic local data.
Follow `references/stitch-concepts.md`: write `stitch/ds.md` from the product's real brand,
one detailed prompt per screen, generate with `scripts/stitch.py gen`, download with
`fetch`, review every PNG yourself, regenerate the weak ones, and make an `all-screens.jpg`
overview. Show the user the overview and ask what to change. If no Stitch key is available,
say so and offer HTML mockups instead.

## 6. Build plan

Ask the scoping questions in `references/build-plan-template.md` (one AskUserQuestion round),
then write the plan in the project's plan location with that template: context, backend
gaps found by searching the code, shared foundations, phases in payoff order, file ownership
for parallel agents, verification per phase. Check it against the project's CLAUDE.md rules.

## Notes

- `references/lessons.md` holds what worked and what did not on the first run; skim it before stage 2.
- Keep competitor screenshots in the research folder for the team's reference only; don't
  copy their assets, names or trademark colours into concepts or the product.
- Save a memory pointer to the research folder, the Stitch project id and the plan path,
  so a later session can pick up the redesign.
