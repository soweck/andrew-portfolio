# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Andrew Swasti's software-engineering portfolio: static Astro 7, hand-written CSS. Readers are a recruiter (5-10 s), an engineer (about 60 s) and an interviewer (deep). The site is a work sample, so code quality, accessibility and performance are the product.

- `docs/design-brief.md`: read for design or copy work (not added yet)
- `docs/hifi-design-note.md`: high-fidelity design note (not added yet)
- `docs/decisions.md`: decisions and open items
- Figma: https://www.figma.com/design/2aj4mhWp6xoVkfYUUgRERi

## Commands

| Command                      | Use                                                                         |
| :--------------------------- | :-------------------------------------------------------------------------- |
| `npx astro dev --background` | Dev server on port 4321; manage with `npx astro dev status`, `logs`, `stop` |
| `npm run check`              | Run after every change                                                      |
| `npm run verify`             | Run and paste the output before saying done                                 |
| `npm run check:release`      | Before a release                                                            |
| `npm run lighthouse`         | Mobile Lighthouse on the built site (not part of verify)                    |

## Astro docs rule

Before writing or changing any Astro-specific code (config, routing, content collections, images, view transitions, integrations, adapters), query the Astro docs MCP first. Do not rely on memory. Match the installed Astro version in package.json. If the docs and my memory disagree, the docs win.

The server is `astro-docs`, defined in the local, git-ignored `.mcp.json`.

## Decisions (change docs/decisions.md first; don't re-litigate)

- Static output, no adapter, no server islands.
- No client JavaScript by default and no framework islands. Only the theme toggle, the head theme script and the backdrop tooltip's Escape handler. New JS needs all three: HTML/CSS can't do it, the page works without it, the design names it.
- Prose in `src/content/projects/*.md`, records in `src/data/*.yaml` via `file()`. Markdown, not MDX.
- Hand-written CSS only; raw values only in `src/styles/tokens.css`; styles scoped per component.
- Deploy to Cloudflare static assets, GitHub Pages as fallback.
- File and folder naming follows the Astro docs conventions.
- `CLAUDE.md` is committed. `AGENTS.md`, `.claude/` and `.mcp.json` stay git-ignored.

## Hard rules (docs/design-brief.md sections 5-7; the brief wins)

Enforced by `quality/scripts/check-banned.mjs` where possible.

- No generic AI look: Inter hero, purple palette, decorative gradients, glows, glassmorphism, icon-card rows, stat banners, emoji icons, skill bars, stock or AI imagery.
- Zilla Slab SemiBold headings, Atkinson Hyperlegible Next body, no monospace, self-hosted. Body 16-18 px, lines 60-75 characters.
- The highlighter marker means "I built this" and nothing else, always with words.
- Native scroll; feedback of 200 ms or less, off under reduced motion.
- WCAG 2.2 AA, `lang="en-AU"`, light and dark with a manual toggle.
- LCP 2.5 s, INP 200 ms, CLS 0.1 or better; Lighthouse mobile 95+; no third-party trackers or embeds.
- 360 to 1440 px and up, no horizontal scroll, first-screen links reachable at 390 px.
- Australian English, specific facts, no marketese.

## Content honesty

- Never invent numbers, users, dates, features or skills. Use `[[TODO: Andrew to add]]`.
- Say "finalist", not "winner". State team contributions honestly.
- CommunityEats: no code excerpts and no public code link until written approval.
- study_finder: don't show. Hide links that don't exist.

## Gotchas

- Scoped Astro styles don't reach rendered Markdown: wrap the body in `.prose` and style it with `:global()`.
- Palette is Figma "Sage + Fern", light and dark (docs/decisions.md). Change both theme blocks and the no-JavaScript dark block together.
- Every Figma-to-code job: build to the full window width, not Figma's fixed frame width; don't centre content at 1280.
- A broken `reference()` does not fail the build. Resolve with `getEntries()` and throw on a missing result.
- Astro runs `preview` in the background for AI agents; Playwright sets `ASTRO_PREVIEW_BACKGROUND=0`.
- Don't copy Astro documentation into this file; query the docs MCP when needed.
- Add one line here each time Andrew corrects you.

## Definition of done

`npm run verify` output, screenshots at 360 and 1280 in light and dark for UI changes, and a list of remaining TODOs.

## Working agreement

- Andrew is strong in HTML, CSS and JS and must be able to explain every line in an interview: prefer simple, readable code; comment only what isn't obvious.
- Interrogate vague requests. Disagree with reasons. Flag contradictions with the decisions before acting.
- Before anything destructive, show the plan and wait for "proceed".
- Never commit or push unless asked. "Do it yourself" means: create a new branch and commit there, following git best practices. Ask before pushing.
