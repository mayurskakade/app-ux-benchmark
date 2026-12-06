# Concept screens with Google Stitch

Goal: 5–8 screens that show the proposed IA and the top changes from REPORT.md section 4,
with realistic data, so the user can react to pictures instead of a list.

## 1. Design system doc (`stitch/ds.md`)
Write it from the product's real brand (read the app's theme/colour files and the web CSS first),
not from the inspiration images. Sections, ~40 lines:
- **Product and user** in two sentences (who uses the app, for what, where).
- **Feel**: 3–5 adjectives and what to avoid (gradients, glassmorphism, 3D, stock art…).
- **Color**: canvas, surface, ink, muted, hairline, primary, primary tint, accent (only for
  "needs attention"), danger (only for failures). Hex values. "Never colour alone: pair with icon or word."
- **Shape and type**: radii, borders vs shadows, body/secondary/min font sizes.
- **Patterns**: the nav (tab names), list rows, status pills, sheets, FAB rule.
- **Data**: realistic local names, currency, phone format, time format for the market.
- Brand/legal constraints (e.g. never another company's logo or trademark colour).

## 2. Project and design system
```
python3 -I scripts/stitch.py call create_project '{"title":"<Product> mobile concepts"}'
```
Take the project id from the result. Generate the first screen WITHOUT a designSystem
(Stitch derives one from the prompt), then reuse its id for every later screen so they
match: the id appears in the result under `designSystem` (`assets/<id>`), or via
`call list_design_systems '{"projectId":"<id>"}'`. Paste the hex colours from ds.md into
every prompt anyway; Stitch drifts otherwise.

## 3. Prompts (`stitch/prompts/NN-<screen>.txt`)
One file per screen. A good prompt is a full spec, ~15–25 lines:
- Line 1: device + which tab + product in one sentence, and the full bottom nav with the selected tab.
- App bar contents left → right.
- Each region top → bottom with exact copy, counts and states (selected chip, unread badge, amber timer).
- 6–8 realistic rows with names, previews, times, labels.
- One "interaction frozen mid-way" when it sells a change (row mid-swipe showing actions, sheet half open).
- Closing line restating canvas/surface/primary hex.
Write each prompt to demonstrate a specific item of REPORT.md section 4, and say which one in your summary.

## 4. Generate, fetch, review
```
python3 -I scripts/stitch.py gen <projectId> stitch/prompts stitch/out assets/<dsId> MOBILE
python3 -I scripts/stitch.py fetch stitch/out stitch/final
montage stitch/final/*.png -tile 4x -geometry 360x780+6+6 -background '#eee' stitch/final/all-screens.jpg
```
Generation takes 1–4 minutes per screen; run `gen` in the background. Read every PNG
yourself before showing the user. Typical fixes: wrong tab selected, invented features,
English placeholder text, off-palette colours, cramped rows. Fix by editing the prompt and
regenerating (rename to `NN-name-v2.txt`), or with `call edit_screens` for small changes.
Keep only the chosen versions in `final/`.

## Gotchas
- If the Stitch MCP server was added in this session its tools will not load until restart; `stitch.py` calls the same endpoint directly.
- Downloads return JSON with base64 in `dataString`; `fetch` decodes it.
- Never print or paste the API key. If the user pasted one into chat, suggest rotating it.
