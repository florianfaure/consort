"use client";

import { Pagination } from "@/registry/consort/components/pagination";
import type { PlaygroundState } from "@/registry/examples/types";

export function PaginationDemo({ state }: { state: PlaygroundState }) {
  return <Pagination key={state.total} total={Number(state.total)} />;
}
