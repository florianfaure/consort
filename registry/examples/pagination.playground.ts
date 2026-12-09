import type { Playground } from "@/registry/examples/types";

export const paginationPlayground: Playground = {
  knobs: [
    {
      key: "total",
      label: "Pages",
      options: [
        { value: "20", label: "20" },
        { value: "5", label: "5" },
      ],
    },
  ],
  defaults: { total: "20" },
  code(state) {
    return `import { Pagination } from "@/components/pagination";

<Pagination total={${state.total}} page={page} onPageChange={setPage} />`;
  },
};
