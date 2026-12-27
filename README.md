# Forme

Tactile React components: buttons, inputs, cards, charts, type, and shaders. Source you install and own, with accessibility behavior that is checked against the code in CI.

Live preview: https://forme-amber.vercel.app

## Develop and verify

Use Node.js 24+ and npm.

```sh
npm ci
npm run dev
npm test
npm run build
```

`npm test` runs the registry, library, and trait tests. `npm run build` generates the public registry and measured sizes, type-checks, builds, writes refreshable static entries.

## Components

106 components in 12 categories, all free.

| Category | Components |
| -------- | ---------- |
| Buttons | Key button, Slide to confirm, Hold to confirm, Like button, Async button, Delete with undo, Ink button, Speed dial, Copy button |
| Inputs | Text field, Select, Combobox, Radio cards, Range slider, Time slots, Knob, Mood slider, Sky toggle, Date range, Swatch fan, Rocker switch, Wheel picker, Ruler picker, File drop, Payment card, Number stepper, Signature pad, Checklist, Sortable list, Star rating, Tag input, Password input, Segmented switch, Signal slider, OTP input |
| Cards | Pricing plans, Product card, Ticket, Holo card, Envelope, Vinyl player, Folder card, Book, Card stack |
| Media | Cover flow, Photo fan, Loupe, Image compare, Marquee |
| Navigation | Notebook tabs, Dock, Outline rail, Glass nav, Animated tabs, Accordion, Pagination |
| Overlays | Dialog, Dropdown menu, Context menu, Popover, Side panel, Command palette, Bottom sheet, Tooltip |
| Feedback | Live island, Confetti, Toast |
| Chat | Chat thread, Prompt box, Voice note, Inbox, Avatar stack, Reaction bar |
| Text | Type wall, Split-flap board, Fridge magnets, Marker highlight, Proximity type, Countdown, Word rotator, Number ticker, Text reveal |
| Data | Data table, Bar chart, Donut chart, Usage meter, Order tracker, Spark chart, Gauge, Activity grid, Radar sweep, Oscilloscope |
| Loaders | Pour loader, Newton's cradle, Skeleton, Shimmer text |
| Shaders | Type bed, Fluted glass, Marbled ink, Halftone print, Mesh gradient, Contours, Light rays, Aurora, Dither terrain, Horizon |

Run `node scripts/generate-registry.mjs` after adding or removing a component, and add a sample render for it in `scripts/smoke/fixtures.tsx` (a test fails until you do).

## Install smoke test

`.github/workflows/install-smoke.yml` runs on every pull request and push to `main`. It builds the registry, creates fresh Next.js and Vite apps, installs every component with the real shadcn CLI, builds both in strict TypeScript, and renders every component in Chromium. It fails on install, type, build, page, or console errors, or if a component renders nothing. To run it locally:

```sh
npm run build
npm install --no-save playwright@1.64.0 && npx playwright install chromium
npx vite preview --port 4173 &
node scripts/smoke/run.mjs http://127.0.0.1:4173
```

## The edge: verifiable quality

- **Trait badges are tests.** Each component's badges (reduced motion, keyboard, pauses offscreen, pause control, WebGL fallback, zero deps) live in `src/catalog.ts`. `scripts/traits.test.mjs` reads the installed files and fails if a claimed behavior has no evidence in source, or if any render loop lacks an offscreen pause.
- **Measured size.** `scripts/build-registry.mjs` gzips every file the CLI would copy and writes `src/sizes.json`; the site shows those numbers.

## Install a free component

In a React project with shadcn and import aliases configured:

```sh
npx shadcn@latest add https://forme-amber.vercel.app/r/ticket.json
npx shadcn@latest add https://forme.vercel.app/r/horizon-shader.json
```

Most shaders share `shader-canvas.tsx` and `.css`. Every component uses React and browser APIs only.

## Layout

`src/App.tsx` pages, `src/Library.tsx` browsing, `src/Docs.tsx` playgrounds and guides (including `/docs/quality/`), `src/catalog.ts` metadata and traits, `src/registry/` components.

## Deploy

The linked Vercel project is `forme`. Machine-local linking and authentication are ignored by Git.

```sh
vercel deploy --prod --yes
vercel alias set <deployment-url> forme.vercel.app
```

Repeat the alias step after each CLI deployment. The project permits anonymous access so visitors and the shadcn CLI can use the preview and registry. Repository visibility remains private. `.vercelignore` excludes environment files, browser artifacts, Git, and research notes from uploads.

## License

[MIT](LICENSE). Use, change, and ship the components in personal and commercial projects; keep the copyright notice. Third-party assets keep their own licenses: the Unsplash photos used in previews (not included in installs) and the Instrument Sans font. See [CREDITS.md](CREDITS.md) and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
