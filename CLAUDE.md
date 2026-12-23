# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Luis Padilla's personal site (luispdoesai.com). Its goal is to get people to reach out, by showing what Luis has built. Next.js 15 App Router, React 19, three.js and plain CSS. Every page is statically generated; there is no API, database or environment variable.

## Commands

```bash
npm run dev          # dev server
npm run build        # production build; fails on type errors
npm run lint         # ESLint
npx tsc --noEmit     # typecheck only; writes an untracked tsconfig.tsbuildinfo, delete it afterwards
```

- There is no test suite.
- `package-lock.json` and `bun.lock` are both committed, so a dependency change needs both updated.
- `dev` and `build` share `.next`. Don't build while a dev server is running.

## Where things are

- `lib/site.ts` holds every fact about Luis and the projects, plus the booking and guides links (`BOOKING_URL`, `GUIDES_URL`). Change copy there first. Page-only copy is in the page file.
- `app/` has the pages: home, `/work`, `/work/[id]` (one per entry in `PROJECTS`), `/about`, `/book`. Redirects from the old agency site are in `next.config.ts`.
- `components/Part.tsx` has the one interactive piece each project gets.
- `lib/sheet/` is the drawing code.

## How the drawings work

A page puts empty squares in its markup with `<Slot pic="fenlio" />` and one `<Stage />` at the end. `Stage` starts two canvases that cover the page and draw into every slot:

- `dots.js` (WebGL2) draws each object as a plan made of dots, and pours those dots to the next slot as you scroll.
- `blocks.js` (three.js) drops in the blocks once an object is at rest, and draws the five robots.
- `labels.js` draws the line that names the picked part.

They share state through `hook` and `picked` in `kit.ts`, and both get their scroll position from `where()`, so they stay in step. A React component changes a drawing by writing to `picked` or `hook` and calling `hook.wake()`.

- Everything that starts takes an `AbortSignal` and must stop when it aborts, because pages mount and unmount as people navigate. Pass `signal` to every listener.
- `kit.ts` is also imported on the server, so it can't touch `window` outside the `browser` check.
- A new large object needs a shape in `shaders.js`, the same shape in `SOLID` in `blocks.js`, and entries in `LOOK`, `SPOT` and `NAMES` in `kit.ts`. A project with `big: false` only needs a tile in `ART` in `mini.js` and a `LOOK` entry.
- `Ink` colours a heading with a canvas over the real text. The text stays in the page for search engines and screen readers.
- Without WebGL, `<html>` gets `data-flat` and the empty slots close up. With reduced motion, everything is drawn once and holds still. Check both after changing the drawings.

## Copy

- First person, whole sentences, plain words. No em dashes, no hype words, no third-person brand voice.
- Don't add claims about users, revenue, clients, results or credentials unless Luis has confirmed them. "Over 800 people have asked for the guides Luis shares on social media" is confirmed. Don't call them customers, and don't say that anything here runs a business.
- Say "blocks". Never name the game the style may remind people of.
- Invented samples, such as the message Fen drafts, are labelled as examples on the page.
- Some projects are private. Show only the short snippets already in `lib/site.ts`, with no customer data, keys or addresses.

## Deployment

The repo is public and linked to Vercel. A push to `main` goes live.
