# Decisions

Architecture decision record, 3 December 2026. Change this file first, then the code.

`docs/design-brief.md` wins on any conflict. It is not in the repo yet.

| #   | Topic             | Decision                                                                                                                                                                                                                           |
| --- | ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Output            | Static: `output: 'static'`, no adapter, no server islands. Contact is a mailto link.                                                                                                                                               |
| 2   | Client JavaScript | None by default and no framework islands. The only scripts are the theme toggle (`src/components/ThemeToggle.astro`) and a tiny inline head script that sets `data-theme` before first paint (`src/components/ThemeScript.astro`). |
| 3   | Content           | Case-study prose in `src/content/projects/*.md`; records in `src/data/*.yaml` via `file()`; config in `src/content.config.ts`. Markdown, not MDX, until a case study needs a component.                                            |
| 4   | Schema            | Screenshot `alt` is required. Live, video and code links are optional. Skills use `reference()` to projects.                                                                                                                       |
| 5   | Styling           | Hand-written CSS only. `src/styles/tokens.css` mirrors the Figma "2. Theme" roles and is the only place for raw colours, fonts and sizes. Component styles are scoped. No Tailwind, React or UI kit.                               |
| 6   | Deploy            | Cloudflare static assets; GitHub Pages as fallback. Buy the domain from a registrar separate from the host. Set `site` in `astro.config.mjs` once the domain exists.                                                               |
| 7   | Agent files       | `CLAUDE.md` is committed. `AGENTS.md`, `.claude/` and `.mcp.json` stay local and git-ignored.                                                                                                                                      |

## Admission rule for new JavaScript

All three must hold: HTML or CSS cannot do it, the page works fully without it, and the design names it.

## Implementation notes

- A broken `reference()` does not fail the build (tested on Astro 7.4.13). Resolve references with `getEntries()` and throw if one is missing.
- `reference()` on a skill must be optional: the design lists skills with no project entry.
- Scoped styles do not reach rendered Markdown. Wrap the body in `.prose` and style it with `:global()`.
- The two script paths in decision 2 are the allow-list in `quality/scripts/check-banned.mjs`.

## Accepted exceptions

- The Figma home page has a backdrop of language logos, which conflicts with the rules against decoration. Kept for now.

## Open items

- Marker colour: the Figma screens use green in light and yellow in dark; the Foundations page shows yellow in both. Do not write `tokens.css` until this is settled.
- `docs/design-brief.md` and `docs/hifi-design-note.md` are to be added.
- GitHub, LinkedIn, public email and resume are to be confirmed.
- No layout, home content, Legible case study or content config yet. Tests for them are marked pending in `quality/tests/pages.spec.ts`. The Legible route is assumed to be `/projects/legible/`.
- Check Cloudflare plan limits and the Pages or Workers default at setup.
