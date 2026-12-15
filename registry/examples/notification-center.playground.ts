import type { Playground } from "@/registry/examples/types";

export const notificationCenterPlayground: Playground = {
  knobs: [],
  defaults: {},
  code() {
    return `import {
  NotificationCenter,
  NotificationGroup,
  NotificationItem,
} from "@/components/notification-center";

<NotificationCenter count={unread} onReadAll={readAll}>
  <NotificationGroup label="Today">
    {notices.map((notice) => (
      <NotificationItem
        key={notice.id}
        title={notice.title}
        time={notice.time}
        unread={notice.unread}
        media={<Avatar name={notice.who} src={notice.avatar} size="sm" />}
        onSelect={() => markRead(notice.id)}
        onDismiss={() => dismiss(notice.id)}
      >
        {notice.body}
      </NotificationItem>
    ))}
  </NotificationGroup>
</NotificationCenter>`;
  },
};
