"use client";

import * as React from "react";
import { Inbox } from "@neume-icons/react";
import {
  EmptyState,
  EmptyStateDescription,
  EmptyStateTitle,
} from "@/registry/consort/components/empty-state";
import {
  NotificationCenter,
  NotificationGroup,
  NotificationItem,
} from "@/registry/consort/components/notification-center";
import { Avatar } from "@/registry/consort/ui/avatar";
import { Button } from "@/registry/consort/ui/button";

type Notice = {
  id: string;
  day: "Today" | "Yesterday";
  who: string;
  avatar: string;
  title: string;
  body: string;
  time: string;
  unread: boolean;
};

const NOTICES: Notice[] = [
  {
    id: "1",
    day: "Today",
    who: "Ada Moreau",
    avatar: "ada",
    title: "Ada mentioned you in Onboarding",
    body: "Can you look at the empty state before Friday?",
    time: "4 min",
    unread: true,
  },
  {
    id: "2",
    day: "Today",
    who: "Bruno Lima",
    avatar: "bruno",
    title: "Bruno approved your pull request",
    body: "Tabs: steady the hover pill on resize",
    time: "1 h",
    unread: true,
  },
  {
    id: "3",
    day: "Today",
    who: "Chloe Martin",
    avatar: "chloe",
    title: "Chloe commented on Pricing",
    body: "The yearly toggle reads well now. Ship it.",
    time: "3 h",
    unread: false,
  },
  {
    id: "4",
    day: "Yesterday",
    who: "Dev Patel",
    avatar: "dev",
    title: "Dev assigned you a task",
    body: "Write the docs for the Notification Center",
    time: "Mon",
    unread: true,
  },
  {
    id: "5",
    day: "Yesterday",
    who: "Elena Rossi",
    avatar: "elena",
    title: "Elena invited you to Roadmap",
    body: "Q3 planning, shared with the design team",
    time: "Mon",
    unread: false,
  },
];

/** What arrives when the button is pressed, in turn. */
const ARRIVING = [
  {
    who: "Felix Wagner",
    avatar: "felix",
    title: "Felix replied to your comment",
    body: "Agreed, one spring is enough here.",
  },
  {
    who: "Ada Moreau",
    avatar: "ada",
    title: "Ada reacted to your post",
    body: "The new Marquee is lovely.",
  },
  {
    who: "Bruno Lima",
    avatar: "bruno",
    title: "Bruno requested your review",
    body: "Image Compare: a trail of pixels",
  },
];

/** A team's inbox: mentions, reviews and invitations, by day. */
export function NotificationCenterDemo() {
  const [notices, setNotices] = React.useState(NOTICES);
  const sent = React.useRef(0);
  const unread = notices.filter((notice) => notice.unread).length;

  const update = (id: string, change: Partial<Notice> | null) =>
    setNotices((all) =>
      change === null
        ? all.filter((notice) => notice.id !== id)
        : all.map((notice) => (notice.id === id ? { ...notice, ...change } : notice)),
    );

  const send = () => {
    const next = ARRIVING[sent.current % ARRIVING.length];
    sent.current += 1;
    setNotices((all) => [
      { ...next, id: `new-${sent.current}`, day: "Today", time: "Now", unread: true },
      ...all,
    ]);
  };

  const days = (["Today", "Yesterday"] as const)
    .map((day) => ({ day, items: notices.filter((notice) => notice.day === day) }))
    .filter((group) => group.items.length > 0);

  return (
    <div className="flex items-center gap-2">
      <Button onClick={send}>Send a notification</Button>
      <NotificationCenter
        count={unread}
        onReadAll={() => setNotices((all) => all.map((notice) => ({ ...notice, unread: false })))}
        onClearRead={() => setNotices((all) => all.filter((notice) => notice.unread))}
      >
        {days.length === 0 ? (
          <EmptyState icon={<Inbox />} className="py-8">
            <EmptyStateTitle>All caught up</EmptyStateTitle>
            <EmptyStateDescription>
              New mentions and reviews will show up here.
            </EmptyStateDescription>
          </EmptyState>
        ) : (
          days.map(({ day, items }) => (
            <NotificationGroup key={day} label={day}>
              {items.map((notice) => (
                <NotificationItem
                  key={notice.id}
                  title={notice.title}
                  time={notice.time}
                  unread={notice.unread}
                  media={
                    <Avatar name={notice.who} src={`/avatars/${notice.avatar}.svg`} size="sm" />
                  }
                  onSelect={() => update(notice.id, { unread: false })}
                  onDismiss={() => update(notice.id, null)}
                >
                  {notice.body}
                </NotificationItem>
              ))}
            </NotificationGroup>
          ))
        )}
      </NotificationCenter>
    </div>
  );
}
