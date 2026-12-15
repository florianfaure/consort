"use client";

import * as React from "react";
import { AlertTriangle, CreditCard, Rocket, ShieldCheck } from "@neume-icons/react";
import {
  NotificationCenter,
  NotificationGroup,
  NotificationItem,
} from "@/registry/consort/components/notification-center";

const EVENTS = [
  {
    id: "deploy",
    icon: <Rocket />,
    title: "Production deploy finished",
    body: "consort-docs · 42 s",
    time: "2 min",
    unread: true,
  },
  {
    id: "alert",
    icon: <AlertTriangle />,
    title: "Error rate above 2 %",
    body: "api · eu-west · since 09:41",
    time: "18 min",
    unread: true,
  },
  {
    id: "invoice",
    icon: <CreditCard />,
    title: "Invoice paid",
    body: "December · €48.00",
    time: "1 h",
    unread: false,
  },
  {
    id: "login",
    icon: <ShieldCheck />,
    title: "New sign-in from Lyon",
    body: "Firefox on macOS",
    time: "3 h",
    unread: false,
  },
];

/** A product's own events, with icons rather than faces, and no "Mark all as read". */
export default function NotificationCenterSystem() {
  const [events, setEvents] = React.useState(EVENTS);
  return (
    <NotificationCenter label="Activity" count={events.filter((event) => event.unread).length}>
      <NotificationGroup label="Today">
        {events.map((event) => (
          <NotificationItem
            key={event.id}
            title={event.title}
            time={event.time}
            unread={event.unread}
            media={event.icon}
            onSelect={() =>
              setEvents((all) =>
                all.map((each) => (each.id === event.id ? { ...each, unread: false } : each)),
              )
            }
            onDismiss={() => setEvents((all) => all.filter((each) => each.id !== event.id))}
          >
            {event.body}
          </NotificationItem>
        ))}
      </NotificationGroup>
    </NotificationCenter>
  );
}
