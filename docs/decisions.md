# Decisions

Architecture decision record, 3 December 2026. Change this file first, then the code.

`docs/design-brief.md` wins on any conflict. It is not in the repo yet.

| #   | Topic             | Decision                                                                                                                                                                                                                                                                                                                                                                        |
| --- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Output            | Static: `output: 'static'`, no adapter, no server islands. Contact is a mailto link.                                                                                                                                                                                                                                                                                            |
| 2   | Client JavaScript | None by default and no framework islands. The only scripts are the theme toggle (`src/components/ThemeToggle.astro`), a tiny inline head script that sets `data-theme` before first paint (`src/components/ThemeScript.astro`) and the Escape handler for the backdrop tooltips (`src/components/HeroBackdrop.astro`).                                                          |
| 3   | Content           | Case-study prose in `src/content/projects/*.md`; records in `src/data/*.yaml` via `file()`; config in `src/content.config.ts`. Markdown, not MDX, until a case study needs a component.                                                                                                                                                                                         |
| 4   | Schema            | Screenshot `alt` is required. Live, video and code links are optional. Skills use `reference()` to projects.                                                                                                                                                                                                                                                                    |
| 5   | Styling           | Hand-written CSS only. `src/styles/tokens.css` mirrors the Figma "2. Theme" roles and is the only place for raw colours, fonts and sizes. Component styles are scoped. No Tailwind, React or UI kit.                                                                                                                                                                            |
| 6   | Deploy            | Cloudflare static assets; GitHub Pages as fallback. Buy the domain from a registrar separate from the host. Set `site` in `astro.config.mjs` once the domain exists.                                                                                                                                                                                                            |
| 7   | Agent files       | `CLAUDE.md` is committed. `AGENTS.md`, `.claude/` and `.mcp.json` stay local and git-ignored.                                                                                                                                                                                                                                                                                   |
| 8   | Palette           | Figma palette "Sage + Fern", light and dark, mirroring the two modes of the Figma "2. Theme" variables.                                                                                                                                                                                                                                                                         |
| 9   | Themes            | A theme is a `[data-theme]` block in `tokens.css` plus an entry in `src/config/themes.ts`. The toggle and head script render only when there are two or more themes.                                                                                                                                                                                                            |
| 10  | Page content      | Home page records live in `src/data/site.yaml`. Header links point to section ids; a section that is not built yet gets an empty placeholder target. A link with no `href` is not rendered.                                                                                                                                                                                     |
| 11  | Fonts             | Astro Fonts API with the Fontsource provider: files are downloaded at build time and served from this site.                                                                                                                                                                                                                                                                     |
| 12  | Page width        | Full window width with the Figma page margin on each side, with no centred maximum. Text keeps its own maximum line width. This overrides the fixed 1280 px width in Figma.                                                                                                                                                                                                     |
| 13  | Backdrop logos    | Each logo shows its brand colour and name on hover and keyboard focus. CSS does this; the script only lets Escape close the tooltip (WCAG 1.4.13). CSS uses the CSS3 blue because the current logo colour is purple.                                                                                                                                                            |
| 14  | Project cards     | The home Projects section is built from the frontmatter in `src/content/projects/*.md`, sorted by `order`. A project with no screenshot shows the design's placeholder box, marked with a TODO comment so the release check blocks it. "Code on GitHub" needs a `links.code` URL; without one, only `codeNote` shows. The "Case study" link is added with the case study pages. |
| 15  | Project columns   | From 64rem the image and text columns keep Figma's 460 to 588 split of the full width. Text stops at 588 px.                                                                                                                                                                                                                                                                    |
| 16  | Header links      | In-page links scroll smoothly to their section, using CSS `scroll-behavior` in `src/styles/global.css` with no script. It is off under reduced motion. The browser sets the duration.                                                                                                                                                                                           |
| 17  | Projects legend   | The Projects section has no legend explaining the marker. The marker stays on each project row, where its words, "My role", say what it means.                                                                                                                                                                                                                                  |

## Admission rule for new JavaScript

All three must hold: HTML or CSS cannot do it, the page works fully without it, and the design names it.

Approved exception: the backdrop Escape handler is not named in the design. Andrew approved it for accessibility.

## Implementation notes

- A broken `reference()` does not fail the build (tested on Astro 7.4.13). Resolve references with `getEntries()` and throw if one is missing.
- `reference()` on a skill must be optional: the design lists skills with no project entry.
- Scoped styles do not reach rendered Markdown. Wrap the body in `.prose` and style it with `:global()`.
- The script paths in decision 2 are the allow-list in `quality/scripts/check-banned.mjs`.

## Accepted exceptions

- The Figma home page has a backdrop of language logos, which conflicts with the rules against decoration. Kept for now, with the hover and focus behaviour in decision 13.
- In dark, Figma's focus ring (`color/border/focus`) is the marker green, although the marker means "I built this". Kept: it is a 2 px outline on the focused control, not a highlight behind words.

## Open items

- `docs/design-brief.md` and `docs/hifi-design-note.md` are to be added.
- `public/resume.pdf` is still needed. GitHub (`github.com/soweck`), LinkedIn (`www.linkedin.com/in/andrew-swasti`) and the public email are confirmed.
- The home header, first screen and Projects are built. Experience, About, Skills, the footer and the case study pages are not. Tests that need them are marked pending in `quality/tests/pages.spec.ts`. The Legible route is assumed to be `/projects/legible/`.
- Projects still need: the Legible one-line description, team size and repository URL (no public repository was found), one CommunityEats result, and both images.
- The sticky mobile "Section nav" from Figma is not built; on small screens the header links wrap to a second row.
- Check Cloudflare plan limits and the Pages or Workers default at setup.
