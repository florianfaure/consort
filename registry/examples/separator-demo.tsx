import { Separator } from "@/registry/consort/ui/separator";
import type { PlaygroundState } from "@/registry/examples/types";

export function SeparatorDemo({ state }: { state: PlaygroundState }) {
  if (state.orientation === "vertical") {
    return (
      <div className="flex h-5 items-center gap-3 text-sm text-consort-fg-muted">
        <span>Docs</span>
        <Separator orientation="vertical" />
        <span>Changelog</span>
        <Separator orientation="vertical" />
        <span>Blog</span>
      </div>
    );
  }
  return (
    <div className="flex w-72 flex-col gap-4 text-sm">
      <div className="flex flex-col gap-0.5">
        <span className="font-medium text-consort-fg">Consort</span>
        <span className="text-consort-fg-muted">Components with motion, polish and taste.</span>
      </div>
      <Separator>{state.label === "on" ? "or" : null}</Separator>
      <span className="text-consort-fg-muted">Copy the source, and make it yours.</span>
    </div>
  );
}
