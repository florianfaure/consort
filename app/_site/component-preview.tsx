import { highlight } from "@/app/_site/highlight";
import { PlaygroundView } from "@/app/_site/playground-view";
import { PLAYGROUNDS } from "@/registry/examples";
import { allStates, stateKey } from "@/registry/examples/types";

/**
 * The live preview of a component, with its knobs and the code they produce. Every
 * combination of knobs is highlighted here, at build time, so the client only swaps HTML.
 */
export async function ComponentPreview({ name }: { name: string }) {
  const playground = PLAYGROUNDS[name];
  if (!playground) throw new Error(`No playground for "${name}".`);

  const snippets: Record<string, { code: string; html: string }> = {};
  for (const state of allStates(playground.knobs)) {
    const code = playground.code(state);
    snippets[stateKey(playground.knobs, state)] = { code, html: await highlight(code, "tsx") };
  }

  return (
    <PlaygroundView
      name={name}
      knobs={playground.knobs}
      defaults={playground.defaults}
      snippets={snippets}
    />
  );
}
