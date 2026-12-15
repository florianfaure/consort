import type { Playground } from "@/registry/examples/types";

export const announcementPlayground: Playground = {
  knobs: [],
  defaults: {},
  code() {
    return `import { Announcement } from "@/components/announcement";

<Announcement badge="New" href="/blog/1-0">
  Consort 1.0 is out
</Announcement>`;
  },
};
