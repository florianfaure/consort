import type { Playground } from "@/registry/examples/types";

export const skeletonPlayground: Playground = {
  knobs: [
    {
      key: "state",
      label: "State",
      options: [
        { value: "loading", label: "Loading" },
        { value: "loaded", label: "Loaded" },
      ],
    },
  ],
  defaults: { state: "loading" },
  code(state) {
    const loading = state.state === "loaded" ? "false" : "true";
    return `import { Skeleton } from "@/components/ui/skeleton";

<Skeleton loading={${loading}} className="rounded-full">
  <Avatar size="lg" src={user.photo} name={user.name} />
</Skeleton>
<Skeleton loading={${loading}}>
  <p>{user.name}</p>
</Skeleton>
<Skeleton loading={${loading}} className="rounded-consort-md">
  <Button size="sm">Follow</Button>
</Skeleton>`;
  },
};
