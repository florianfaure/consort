import type { Playground } from "@/registry/examples/types";

export const timelinePlayground: Playground = {
  knobs: [],
  defaults: {},
  code() {
    return `import { Timeline, TimelineItem } from "@/components/timeline";

<Timeline aria-label="Activity">
  <TimelineItem
    key="opened"
    avatar={<Avatar name="Léa Martin" size="sm" />}
    title={<><b>Léa Martin</b> opened the issue</>}
    time={openedAt}
  />
  <TimelineItem
    key="labelled"
    icon={<Tag />}
    title={<><b>Sam Okafor</b> added <Chip size="sm">Bug</Chip></>}
    time={labelledAt}
  />
  <TimelineItem
    key="commented"
    avatar={<Avatar name="Sam Okafor" size="sm" />}
    title={<><b>Sam Okafor</b> commented</>}
    time={commentedAt}
  >
    <p>It happens when the list is empty…</p>
  </TimelineItem>
  <TimelineItem
    key="closed"
    icon={<CheckCircle />}
    tone="positive"
    title={<><b>Léa Martin</b> closed the issue as done</>}
    time={closedAt}
  />
</Timeline>`;
  },
};
