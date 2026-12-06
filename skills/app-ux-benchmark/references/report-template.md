# REPORT.md template and scoring rubric

Write `REPORT.md` at the top of the research folder. Keep it about 150 lines: it is read by
the user and later by whoever builds the plan, so every claim names the app or file it came from.

```markdown
# <Product> <platform> app — UX benchmark (<YYYY-MM-DD>)

Method: feature inventory from `<code path>` (code reading only / app run on device),
then <N> App Store screenshots from <M> shipped apps and <K> Dribbble shots across <Q>
queries. Contact sheets in `sheets/`, raw images in `stores/` and `dribbble/img/`.

Weighting: shipped apps count as evidence of what works with paying customers.
Dribbble is concept work, used only to confirm a trend.

## 1. What we have (feature inventory)
<screens count, LOC, tab/nav structure> then a table: Tab | Destinations
(note which tabs are real screens and which are menus of links)

## 2. What the benchmark shows
### <Category 1: direct competitors> (apps…)
- **<Pattern in bold as a claim>.** evidence: app — what it does; app — what it does.
### <Category 2 …>
### Dribbble trends (concept work)

## 3. Our app measured against the benchmark
| Area | Weight | Score | Where we stand |
(weights sum to 100; score 0–10; "where we stand" names what is at par AND what is missing)
**Weighted score: X.X / 10.** one paragraph: what is at par, where the points are lost.

## 4. What to change, in order of payoff
1. **<Change>.** why (which competitors, which gap) then concrete bullets.
...
```

## Choosing areas and weights

Weight by how much of a typical user's day happens there, not by how many screens exist.
Starting point for a business/productivity app (adjust and say why in one line):

| Area | Typical weight |
|---|---|
| The core loop (the screen people open the app for, e.g. inbox + thread, feed + post, list + detail) | 30–35 split over its 2 screens |
| Navigation & IA (tabs, search, create button) | 15 |
| Home / Today ("what needs me now") | 10 |
| Secondary record pages (contacts, orders, projects) | 8 |
| Each major secondary module | 3–8 |
| Settings / team / billing / developer | 3 |
| Visual polish (dark mode, loading states, gestures) | 3 |
| Accessibility & language | 3 |

## Scoring scale (per area, 0–10)
- **9–10** ahead of every shipped competitor in the set.
- **7–8** at par with the best direct competitor; small gaps.
- **5–6** works, but a pattern most competitors share is missing.
- **3–4** present but structured wrong for the platform (e.g. a desktop builder on a phone, a menu of links instead of a screen).
- **0–2** missing where competitors have it.

Score against what shipped apps do, not against an ideal. If an earlier code-only estimate
exists, say why the benchmarked score differs.

## Priority list rules
Order by payoff = (gap size × area weight) ÷ build cost. Prefer extending what exists
(name the existing model/endpoint/screen to reuse) over new systems. Every item should be
traceable to a pattern in section 2.
