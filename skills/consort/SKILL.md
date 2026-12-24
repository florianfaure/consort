---
name: consort
description: Consort, the React 19 + Tailwind CSS v4 library of blocks and components installed as source. Use when building or changing UI in a project that has Consort (files reading `--consort-*` variables, or `consort-` utilities such as `bg-consort-bg`), or when the user asks for Consort, its blocks or its components.
---

# Consort

Consort is a library of blocks (whole screens and sections: an inbox, a sign-in, pricing, settings, an assistant) and components (dialogs, menus, tabs, toasts…), with motion, sounds and accessibility built in. Each item installs as plain source files in the project, and is the user's code from then on.

Look things up with the **Consort MCP server** when it is connected (`list_items`, `get_item`, `install_command`). Without it, use the CLI and the Markdown pages:

- `npx consortui list --all` lists every item, with a line on what it does.
- `https://consort.naybe-design.workers.dev/docs/<name>.md` is an item's page. The theme and its font are on `/docs/theming.md`.
- A helper or hook with no page (`motion-presets`, `sounds`, `use-long-press`…) documents itself in its source, at `https://consort.naybe-design.workers.dev/r/<name>.json`, or in the project once installed.

## Build a screen

1. **Take stock.** Find the Consort files already in the project: components in `components/`, primitives in `components/ui/`, helpers in `lib/`. Done when you know which items are installed, and whether the user has edited them.
2. **Start from a block.** When a block matches the screen, it is the starting point: install it and adapt its words, data and handlers in place, keeping its structure. Otherwise, compose the screen from components.
3. **Read every item you use.** Its page gives the props, the keyboard behaviour, the motion and the _Notes for AI_. Done when you have read the page of each item the screen uses, blocks included.
4. **Install with the CLI**, from the project's root: `npx consortui add <names> -y`. It brings each item's dependencies and the theme, and keeps any file the project already has, such as its own `lib/utils.ts`. An item already installed is the user's code: use it and edit it as it stands; reinstall it with `--overwrite` only when the user agrees to lose their changes. The installed files import through the `@/` alias: it resolves in `tsconfig.json` and in the bundler (Vite: `resolve.alias`), as shadcn/ui sets it up.
5. **Write the code around it** with the rules below. Done when every rule holds for the code you wrote.

## Rules

### Build on what exists

Each job has its item. Reach for it before styling an element by hand:

| Job                             | Item                                                                                       |
| ------------------------------- | ------------------------------------------------------------------------------------------ |
| An action                       | `Button` (`variant`: primary, secondary, ghost, destructive; `size`: sm, md)               |
| An icon-only action             | `Button` with `icon` and `label`: the label names it and fills its tooltip                 |
| A link that looks like a button | `Button` with `href`, or the router's link in `render`: it keeps the glow and tooltip      |
| A link in text                  | `Link`; a brand's mark goes in its `logo` and follows the pointer over it                  |
| A person                        | `Avatar`                                                                                   |
| A short status                  | `Badge`                                                                                    |
| A removable tag                 | `Chip`                                                                                     |
| A key or shortcut               | `Kbd`                                                                                      |
| A labelled field                | `Field` with `Input`, `Textarea`, `Select`, `Combobox`                                     |
| A lone icon inside a field      | `FieldButton`                                                                              |
| A menu                          | `Dropdown Menu`, or `Context Menu` on right click                                          |
| A window, a sheet, a bubble     | `Dialog`, `Drawer`, `Popover`, `Tooltip`                                                   |
| A short message                 | `toast()`, with `<Toaster />` mounted once at the app's root (`main.tsx`, the root layout) |
| A box of content                | `Card`                                                                                     |
| Nothing to show yet             | `Empty State`                                                                              |
| Loading                         | `Skeleton`, `Spinner`                                                                      |
| Views or options in a row       | `Tabs`, `Segmented Control`                                                                |

Primitives import from `@/components/ui/<name>`, components and blocks from `@/components/<name>`, helpers from `@/lib/<name>`, following the project's `components.json` aliases.

### Colours, radii, type

Write Tailwind utilities on Consort's theme, so the screen follows the theme and dark mode:

- Grounds: `bg-consort-bg`, `-bg-subtle`, `-bg-muted`, `-bg-raised`, `-bg-inverse`.
- Inks: `text-consort-fg`, `-fg-muted`, `-fg-subtle`, `-fg-inverse`; tones `-fg-positive`, `-fg-warning`, `-fg-negative`.
- Lines and focus: `border-consort-border`, `-border-strong`, `outline-consort-ring`.
- Radii `rounded-consort-xs` to `-xl`; shadows `shadow-consort-sm` to `-lg`; eases `ease-consort-out`, `-in-out`, `-spring`.
- `cursor-consort-pointer` on anything you can press that you draw yourself, never `cursor-pointer`: it is Consort's pixel hand, which a project changes through `--consort-cursor-pointer`.
- `z-(--consort-z-overlay,50)` on a layer you draw yourself over the page; a project whose fixed header covers the dialogs raises that variable.
- `font-consort-accent` is the pixel accent face: for a small label, an eyebrow, a count. Body text stays in the project's font.

Dark mode is the `.dark` class on `<html>`, or `data-theme="dark"`; with the attribute, Tailwind's `dark:` variant must point at it (Theming). Merge classes with `cn` from `@/lib/utils`.

Consort's components also use Tailwind's default scales (spacing, `text-xs`…, `shadow-md`, `black`, `white`): in a project whose `@theme` closes them (`--spacing: initial`, `--text-*: initial`), open them again, or the components lose their padding and sizes without an error.

### Icons

Icons come from Neume: `import { Check } from "@neume-icons/react"`, asked for at their size (`<Check size={16} />`), with `aria-hidden` when words beside them say the same.

### Motion

- Content that appears or leaves in the app (a panel, a list's new row, a step) uses `reveal` from `@/lib/motion-presets` with Motion: `initial="hidden" animate="shown" exit="gone"`, inside `AnimatePresence`. Content beside its trigger uses `anchoredReveal` with the `ANCHORED_REVEAL` classes. Consort's own components already do this.
- A section that enters once as the page scrolls (a landing page, a marketing section) uses the `Reveal` component.
- An interactive surface you draw yourself (a row, a card you press) lights pixels under the pointer: make it `relative isolate` and give it `<PixelGlow strength={0.11} />` as its first child.
- Where a list or a row scrolls past its edge, the edge fades with `ScrollFade` and `scrollFadeMask`.

Consort's components already give reduced motion its calm version; the code around them follows `prefers-reduced-motion` the same way.

### Sounds

Sounds are off until the app turns them on with `setSounds({ enabled: true })` from `@/lib/sounds`, ideally from a setting the user controls. Buttons play a tap; give `sound={false}` to a button whose action plays its own result, with `playSound("success")` or `playSound("error")`.

### Accessibility

Every interactive part works with a cursor, a finger and the keyboard, shows its focus, and has a name. Headings follow the page's outline.
