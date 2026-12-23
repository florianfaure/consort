# CLAUDE.md — Consort

> Hand-written. Next.js 16 would overwrite this file with boilerplate on `next dev`; that is
> turned off by `agentRules: false` in `next.config.ts`. Do not delete or regenerate it.

Consort is an open-source React UI library: components with motion, polish and taste, installed as
source through a shadcn-compatible registry. It is **not a design system**: no laws, no manifest.
Free, MIT, built in public. Everything public is in **English**: code, comments, docs, commits.

## Stack

Next.js 16 (docs site only, static export) · React 19 · TypeScript · Tailwind v4 (no
`tailwind.config`) · MDX for docs · shadcn CLI 4 for the registry · Cloudflare static assets.
Components will use Motion for springs and gestures and Base UI for accessible primitives, added as
dependencies of the registry items that need them. Icons: Neume (`@neume-icons/react`) only.

## Layout

```
registry.json             ← every installable item, and the theme's CSS variables (single source)
registry/consort/ui/      ← primitives (button, tooltip, kbd…): installed as dependencies, short docs
registry/consort/components/ ← the showcase: interactive components with live previews
registry/consort/blocks/  ← patterns composed of several components
registry/consort/hooks/   ← shared hooks
registry/consort/lib/     ← shared helpers: motion-presets.ts holds the reveal (a `registry:lib` item)
registry/examples/        ← demos rendered on the docs site, never installed
content/docs/             ← docs pages in MDX + docs.json (metadata) + index.ts (loaders)
app/                      ← the docs site
scripts/build-theme.mjs   ← registry.json theme → app/consort-theme.css (generated, gitignored)
scripts/build-llms.mjs    ← docs → public/docs/<slug>.md, public/llms.txt, public/r/index.json (generated)
packages/consortui/       ← the `consortui` npm package: `add` (over the shadcn CLI), `list`, `skill`
                            and the MCP server (`consortui mcp`). Its own project: own deps, tsconfig, build.
skills/consort/SKILL.md   ← the agent skill; build-llms serves it at /skills/consort/SKILL.md, where
                            `consortui skill` fetches it. Keep it in step with the rules of the house.
```

`shadcn build` writes `public/r/<name>.json` (generated, gitignored). `npm run registry` runs all
three generators; `dev` and `build` run it first.

## Rules of the house

1. **Registry code is framework-agnostic.** Nothing under `registry/` imports `next/*` or the docs
   site. ESLint enforces it.
2. **Components read `--consort-*` variables only**, through the Tailwind utilities they generate
   (`bg-consort-bg`, `text-consort-fg-muted`, `rounded-consort-lg`…). A new variable goes into the
   `theme` item of `registry.json` when a component needs it, never before. Colours fall back to
   their shadcn/ui equivalent where one exists. Values go in the item's `css` field (`:root`,
   `.dark, [data-theme="dark"]`), Tailwind mappings in `cssVars.theme`: values in `cssVars.light/dark` make the shadcn
   CLI write self-referencing variables into the user's `@theme inline`.
3. **Fewer options, each tuned.** A variant or size exists only if it has a distinct job. One
   spring per component unless a second one earns its place. Content (text, icons) is shown in
   examples, not as a knob.
4. **`className` is accepted** on every component and merged with `cn` from `@/lib/utils`
   (declared as the `utils` registry dependency: Consort's own item, `lib/utils.ts`, not shadcn's,
   which can change under us).
5. **Icons are Neume.** A missing icon is drawn in the Neume repo and released there, not inlined.
6. **One reveal.** Content that appears or leaves (panels, popovers, toasts…) uses `REVEAL` from
   `lib/motion-presets.ts`: shift 8 px, unblur, fade in; leave faster. Free content (a dialog, a
   toast, a tab panel) uses `reveal`: it rises, and leaves still rising. Content anchored to a
   trigger (a popover, a menu, a list, a bubble) moves away from it with `anchoredReveal` and
   `ANCHORED_REVEAL`, read from its `data-side`: below its trigger it travels down, above it up,
   beside it outwards; it leaves back towards the trigger, half as far. A component that uses it
   lists `@consort/motion-presets` in its `registryDependencies`.
7. **Pixel touch, light.** The look is smooth and rounded; Pixelify Sans (`font-consort-accent`) and pixel
   icons are accents, not the base.
8. **Pixels under the pointer.** A surface you hover and press (a button, a menu item, a tab, a
   row…) lights fine pixels around the cursor (2 px, 1 px apart, scattered towards the edge) with
   `PixelGlow` from `ui/pixel-glow.tsx`, on top of its tint: first child of a `relative isolate`
   element, whose radius it inherits, tuned with `strength` (0.11 on a quiet surface, about 0.2 on
   a filled one; a dark ink lights at 60 % of it on its own). To light a smaller shape, like the
   Tabs' hover pill, give it that shape through `className`. Use it on every new interactive
   surface unless it has a reason not to. A component that uses it lists `@consort/pixel-glow` in
   its `registryDependencies`.
9. **Build on what exists.** Before styling a part by hand, use the item that already does it: a
   button is the `Button` (or `buttonVariants` on a Base UI part, or `render={<Button />}`), a
   lone icon inside a field is `FieldButton`, a key is `Kbd`, a link in text is `Link`, a person
   is `Avatar`, a removable tag is `Chip`, a menu is the Dropdown Menu. Examples follow the same
   rule. Hand-drawn is for parts with a job of their own (a tab, a page of the Pagination, a
   toggle), and the component's comments say why.
10. **One edge for what scrolls.** Where content runs past an edge (a list, a thread, a row of
    chips or tabs), that edge says so with `ui/scroll-fade.tsx`: `scrollFadeMask` on the element
    that scrolls (the content fades a little, never out) and, for a box, a `ScrollFade` band of
    light blur over each edge, both shown only where there is more. `SCROLL_FADE` is the depth; a
    shorter one only for a reason (the Chat Thread's top, under its sticky day). A marquee's or a
    wheel's fade is part of its effect, not an overflow, and stays its own. A component that uses
    it lists `@consort/scroll-fade` in its `registryDependencies`.

## Adding a component

1. Source in `registry/consort/<ui|components|blocks>/<name>.tsx` (`"use client"` only if needed).
2. An entry in `registry.json`: `name`, `type`, `title`, `description`, `dependencies` (npm),
   `registryDependencies` (the `utils` and `theme` items, other Consort items, by their full URL),
   `files`.
3. A demo in `registry/examples/<name>-demo.tsx`.
4. A docs page: `content/docs/<name>.mdx`, its entry in `docs.json`, its loader in `index.ts`.
   Sections: preview, installation, usage, props, keyboard and accessibility, motion, notes for AI.
5. `npm run build` passes.

## Definition of done

- Works with a cursor **and** a finger; every interactive part is reachable and usable by keyboard.
- `:focus-visible` is visible; WCAG 2.2 AA contrast in light and dark.
- `prefers-reduced-motion` gets a calm version, not a broken one.
- Installs cleanly with `npx shadcn add` in a fresh Vite project and in a shadcn/ui project.
- A design review with the `checklist-design` skill on the rendered demo.

## Site address

Until consortui.dev is bought, the site lives at `https://consort.naybe-design.workers.dev`. The
address is written in `README.md`, `content/docs/installation.mdx`, `content/docs/cli.mdx`,
`registry.json` (`homepage`), `app/layout.tsx` (`metadataBase`), `scripts/build-llms.mjs` (`SITE`)
and `packages/consortui` (`src/registry.ts`, `package.json`, `README.md`). Switching domains means
replacing it everywhere (`git grep naybe-design`), then releasing a new `consortui`.

## The consortui package

`packages/consortui` reads the site at run time (`public/r/index.json`, the `.md` pages, the
`r/<name>.json` items and the skill), so new items need no release; only a change to the CLI or the MCP server
does. `CONSORT_URL=http://localhost:3000` points it at `npm run dev`. Build with `npm run build`
inside it; publish with `npm publish` from that folder.

## Commands

```bash
npm run dev        # registry generators, then the docs site
npm run build      # registry generators, lint, static export to out/
npm run registry   # only the generators
```
