# Consort

**Components that play well together.**

Open-source React components with motion, polish and taste. Copy the source, make it yours, and hand your agents something that already feels finished.

> Consort is in early development and built in public. Components land one at a time.

## Install

Consort uses the [shadcn CLI](https://ui.shadcn.com/docs/cli) to copy components into your project. It does not depend on shadcn/ui components.

Register the namespace in `components.json`:

```json
{
  "registries": {
    "@consort": "https://consort.naybe-design.workers.dev/r/{name}.json"
  }
}
```

Then add the theme and any component:

```bash
npx shadcn@latest add @consort/theme
npx shadcn@latest add @consort/<component>
```

Requirements: React 19 and Tailwind CSS v4, in any React framework.

## Principles

- **Own the source.** Components are plain files in your project. No runtime package.
- **Standalone, but a good neighbour.** Consort ships its own `--consort-*` theme, and falls back to your shadcn/ui variables when they exist.
- **Motion with intent.** Interruptible springs, touch and pointer support, and reduced-motion fallbacks.
- **Ready for agents.** Every docs page is available as Markdown, and the site is indexed in `/llms.txt`.
- **One icon set.** Icons come from [Neume](https://github.com/florianfaure/neume).

## Development

```bash
npm install
npm run dev      # builds the registry, then starts the docs site
npm run build    # registry + lint + static export to out/
```

The repository is a single Next.js app. Next.js only runs the docs site: everything under `registry/` is framework-agnostic React and is what users install.

```
registry/consort/   what users install: ui, components, blocks, hooks, lib
registry/examples/  the demos shown on the site
registry.json       the list of installable items, and the theme
content/docs/       the docs pages, in MDX
app/                the docs site
scripts/            generators for the theme CSS, llms.txt and Markdown pages
```

## License

[MIT](./LICENSE)
