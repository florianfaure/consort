import { Spinner } from "@/registry/consort/ui/spinner";
import type { PlaygroundState } from "@/registry/examples/types";

export function SpinnerDemo({ state }: { state: PlaygroundState }) {
  const size = state.size === "32" ? 32 : state.size === "24" ? 24 : 16;
  return <Spinner key={size} size={size} className="text-consort-fg" />;
}
