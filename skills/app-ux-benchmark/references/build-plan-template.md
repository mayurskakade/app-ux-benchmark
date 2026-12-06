# Build plan template

Write the plan once the user has reacted to the concept screens. It must stand alone: a
different session or agent should be able to build from it cold. Use the project's plan
location (plan mode / plans folder / its task tracker) and its CLAUDE.md rules.

Ask first (AskUserQuestion, one round), because the answers reshape the plan:
- Existing heavy editors/builders on mobile: keep as-is, keep but move deeper (monitor-first + "Advanced"/"Edit on web"), or remove?
- One big release or phased releases?
- In scope or later: dark mode, other languages (which), accessibility pass, tablet layout?

```markdown
# Plan: <one line>

## Context
Score and the 3–5 biggest gaps from REPORT.md (with its path). Concept screens path and
Stitch project id. The new IA (tab names). User decisions with date. Project rules that
shape the plan (quote the relevant CLAUDE.md lines: never run locally, data scoping, naming,
store/brand rules…).

## Backend gaps
| Need | Exists today (file path) | Change |
Each row found by searching the code first. Prefer extending existing models/endpoints.
All API changes additive so old app versions keep working.

## Foundations (reused everywhere)
Design tokens/theme extension, localisation scaffold, nav state, shared widgets (list them),
test fakes. New code never hard-codes colours or font sizes.

## Phases
Phase 0 foundations (no visible change), then one phase per change from REPORT.md section 4
in payoff order; polish/dark/language/tablet last. Each phase = one shippable release:
backend deploy first, then the app. Per phase: backend bullets, screen bullets.

## File ownership (for parallel agents)
Backend agent: routes/controllers/models/migrations/tests. One agent per feature folder.
Shared core (theme, widgets, l10n) has one owner; others request additions.
Name the merge-conflict hot spots (generated l10n files, routers) and how to resolve them.

## Verification (each phase)
Backend tests (real DB, org/tenant scoping, permissions, old response shape),
app analyze + widget tests in light/dark/large text, device walk-through against
the concept PNGs, then release steps.
```
