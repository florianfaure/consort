"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Archive,
  ArrowLeft,
  File,
  Inbox as InboxIcon,
  Mail,
  Search,
  Send,
  Settings,
  Star,
  StarSolid,
  Tag,
  Trash,
} from "@neume-icons/react";
import { cn } from "@/lib/utils";
import { Composer, type ComposerMessage } from "@/registry/consort/components/composer";
import {
  EmptyState,
  EmptyStateDescription,
  EmptyStateTitle,
} from "@/registry/consort/components/empty-state";
import { Input } from "@/registry/consort/components/input";
import { Reveal } from "@/registry/consort/components/reveal";
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/registry/consort/components/segmented-control";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/registry/consort/components/sidebar";
import { toast } from "@/registry/consort/components/toast";
import { Toggle } from "@/registry/consort/components/toggle";
import { Avatar } from "@/registry/consort/ui/avatar";
import { Badge } from "@/registry/consort/ui/badge";
import { Button } from "@/registry/consort/ui/button";
import { PixelGlow } from "@/registry/consort/ui/pixel-glow";
import { SCROLL_FADE, ScrollFade, scrollFadeMask } from "@/registry/consort/ui/scroll-fade";
import { REVEAL, reveal } from "@/registry/consort/lib/motion-presets";

type Person = { name: string; email: string; avatar?: string };
type Message = { from: Person; time: string; body: string };
type Conversation = {
  id: string;
  subject: string;
  labels: string[];
  messages: Message[];
  time: string;
  unread?: boolean;
  starred?: boolean;
  /** Where it is: the inbox, the archive or the bin. */
  place: "inbox" | "archive" | "trash";
};

const YOU: Person = { name: "You", email: "you@acme.studio" };
const ADA = { name: "Ada Moreau", email: "ada@acme.studio", avatar: "/avatars/ada.svg" };
const BRUNO = { name: "Bruno Lefèvre", email: "bruno@acme.studio", avatar: "/avatars/bruno.svg" };
const CHLOE = { name: "Chloé Martin", email: "chloe@acme.studio", avatar: "/avatars/chloe.svg" };
const DEV = { name: "Dev Patel", email: "dev@northwind.io", avatar: "/avatars/dev.svg" };
const ELENA = { name: "Elena Rossi", email: "elena@acme.studio", avatar: "/avatars/elena.svg" };
const FELIX = { name: "Félix Bernard", email: "felix@acme.studio", avatar: "/avatars/felix.svg" };

/** The conversations, newest first. In your app, they come from your mail. */
const CONVERSATIONS: Conversation[] = [
  {
    id: "c1",
    subject: "Tabs spec, round two",
    labels: ["Design"],
    time: "9:41",
    unread: true,
    place: "inbox",
    messages: [
      {
        from: ADA,
        time: "9:41",
        body: "Morning! I went through your notes on the tabs.\n\nThe underline now stretches like a drop between tabs, and it waits for the pointer to settle before it moves. I kept the spring you liked and shortened the leave.\n\nCould you look before the review at 3? Two questions are left at the end of the doc.",
      },
    ],
  },
  {
    id: "c2",
    subject: "Launch checklist for Thursday",
    labels: ["Engineering"],
    time: "8:15",
    unread: true,
    starred: true,
    place: "inbox",
    messages: [
      {
        from: BRUNO,
        time: "8:15",
        body: "Here's where we are for Thursday:\n\n— Release notes: drafted, need a second pair of eyes\n— Status page: ready\n— Rollback plan: written, tested on staging\n\nI'd like to freeze the scope tomorrow at noon. Shout if anything should still go in.",
      },
    ],
  },
  {
    id: "c3",
    subject: "Photos from the offsite",
    labels: ["Team"],
    time: "Yesterday",
    place: "inbox",
    messages: [
      {
        from: CHLOE,
        time: "Yesterday, 18:02",
        body: "All the photos are in the shared folder, sorted by day. The sunset on the harbour came out beautifully.\n\nIf you'd rather one of yours stayed out, tell me and I'll take it down.",
      },
    ],
  },
  {
    id: "c4",
    subject: "Invoice 1042",
    labels: ["Finance"],
    time: "Yesterday",
    place: "inbox",
    messages: [
      {
        from: YOU,
        time: "Monday, 10:20",
        body: "Hi Dev, could you send the November invoice again with our new address? Thanks!",
      },
      {
        from: DEV,
        time: "Yesterday, 11:47",
        body: "Of course, here it is with the new address. Nothing else changed: same amount, due on the 30th.\n\nHave a good week,\nDev",
      },
    ],
  },
  {
    id: "c5",
    subject: "Coffee next week?",
    labels: [],
    time: "Mon",
    starred: true,
    place: "inbox",
    messages: [
      {
        from: ELENA,
        time: "Monday, 16:30",
        body: "I'm in town from Tuesday to Thursday. Coffee on Wednesday morning, near the office? I'd love to hear how the new team is settling in.",
      },
    ],
  },
  {
    id: "c6",
    subject: "Feedback on the onboarding",
    labels: ["Design"],
    time: "Mon",
    place: "inbox",
    messages: [
      {
        from: FELIX,
        time: "Monday, 9:05",
        body: "I watched five people go through the new onboarding. Four finished it without help; the fifth got stuck on the invite step, where the button reads as optional.\n\nI've put the clips and my notes in the research folder.",
      },
    ],
  },
  {
    id: "c7",
    subject: "Your plan renews on the 1st",
    labels: ["Finance"],
    time: "12 Dec",
    place: "inbox",
    messages: [
      {
        from: { name: "Harbor Cloud", email: "billing@harbor.cloud" },
        time: "12 December, 7:00",
        body: "Your Team plan renews on 1 January for 12 seats. There's nothing to do: the card on file will be charged as usual.",
      },
    ],
  },
  {
    id: "c8",
    subject: "Q4 planning notes",
    labels: ["Team"],
    time: "2 Dec",
    place: "archive",
    messages: [
      {
        from: ADA,
        time: "2 December, 14:10",
        body: "Notes from today's planning are in the doc. Three goals for the quarter, an owner on each.",
      },
    ],
  },
];

type Folder = "inbox" | "starred" | "sent" | "archive" | "trash";

const FOLDERS: { id: Folder; label: string; icon: React.ReactElement }[] = [
  { id: "inbox", label: "Inbox", icon: <InboxIcon /> },
  { id: "starred", label: "Starred", icon: <Star /> },
  { id: "sent", label: "Sent", icon: <Send /> },
  { id: "archive", label: "Archive", icon: <Archive /> },
  { id: "trash", label: "Bin", icon: <Trash /> },
];
const LABELS = ["Design", "Engineering", "Team", "Finance"];

/** What a folder, or a label, holds. */
function inFolder(conversation: Conversation, view: string) {
  switch (view) {
    case "inbox":
    case "archive":
    case "trash":
      return conversation.place === view;
    case "starred":
      return conversation.starred === true && conversation.place !== "trash";
    case "sent":
      return conversation.messages.some((message) => message.from === YOU);
    default:
      return conversation.labels.includes(view) && conversation.place !== "trash";
  }
}

const last = <T,>(items: T[]) => items[items.length - 1];

/** Below this width, the sidebar starts folded to its rail of icons. */
const ROOMY = 960;
/** From this width (Tailwind's `@3xl`, with the folded rail), the list and a conversation fit side by side. */
const SIDE_BY_SIDE = 768 + 48;

export type InboxProps = Omit<React.ComponentProps<"div">, "children">;

/**
 * A mail app, whole: a sidebar of folders and labels, the list of conversations, and the one
 * being read, with a field to answer it. Pressing a conversation opens it and marks it read;
 * the arrow keys move along the list. Archived or binned, it leaves the list and a toast offers
 * to undo. In a narrow box the list and the conversation take turns, with a way back; on a phone,
 * the sidebar slides in from the edge.
 *
 * A block: its conversations live in its source, to be replaced by your mail. Mount the Toaster
 * once in your app for its toasts.
 */
export function Inbox({ className, ...props }: InboxProps) {
  const [conversations, setConversations] = React.useState(CONVERSATIONS);
  const [view, setView] = React.useState<string>("inbox");
  const [filter, setFilter] = React.useState<"all" | "unread">("all");
  const [query, setQuery] = React.useState("");
  const [openId, setOpenId] = React.useState<string | null>(CONVERSATIONS[0].id);
  // In a narrow box, the conversation covers the list while it is read.
  const [reading, setReading] = React.useState(false);
  const [collapsed, setCollapsed] = React.useState(false);
  const root = React.useRef<HTMLDivElement>(null);

  // Where the box is narrow, the sidebar starts folded (after that, it is the reader's) and the
  // list shows alone. Where the list and a conversation fit side by side, the first one is open.
  React.useLayoutEffect(() => {
    const width = root.current?.offsetWidth ?? 0;
    if (width < ROOMY) setCollapsed(true);
    if (width < SIDE_BY_SIDE) setOpenId(null);
    else setConversations((all) => all.map((c, i) => (i === 0 ? { ...c, unread: false } : c)));
  }, []);

  const shown = conversations.filter((conversation) => {
    if (!inFolder(conversation, view)) return false;
    if (filter === "unread" && !conversation.unread) return false;
    const words = query.trim().toLowerCase();
    if (!words) return true;
    return [conversation.subject, ...conversation.messages.map((m) => `${m.from.name} ${m.body}`)]
      .join(" ")
      .toLowerCase()
      .includes(words);
  });
  const open = shown.find((conversation) => conversation.id === openId) ?? null;
  const unread = conversations.filter((c) => c.place === "inbox" && c.unread).length;
  const title = FOLDERS.find((folder) => folder.id === view)?.label ?? view;

  const change = (id: string, patch: Partial<Conversation>) =>
    setConversations((all) => all.map((c) => (c.id === id ? { ...c, ...patch } : c)));

  function select(id: string) {
    setOpenId(id);
    setReading(true);
    change(id, { unread: false });
  }

  function go(next: string) {
    setView(next);
    setReading(false);
    setOpenId(conversations.find((c) => inFolder(c, next))?.id ?? null);
  }

  /** Moves the open conversation out of the list, opens the next one, and offers to undo. */
  function move(conversation: Conversation, place: Conversation["place"]) {
    const index = shown.indexOf(conversation);
    const next = shown[index + 1] ?? shown[index - 1];
    const before = conversation.place;
    change(conversation.id, { place });
    setOpenId(next?.id ?? null);
    if (!next) setReading(false);
    toast(place === "archive" ? "Conversation archived" : "Moved to the bin", {
      id: "inbox-move",
      description: conversation.subject,
      action: {
        label: "Undo",
        onClick: () => {
          change(conversation.id, { place: before });
          setOpenId(conversation.id);
        },
      },
    });
  }

  function reply(conversation: Conversation, { text }: ComposerMessage) {
    if (!text) return;
    const now = new Date().toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit" });
    setConversations((all) =>
      all.map((c) =>
        c.id === conversation.id
          ? { ...c, time: now, messages: [...c.messages, { from: YOU, time: now, body: text }] }
          : c,
      ),
    );
  }

  const item = (id: string, label: string, icon: React.ReactElement, badge?: number) => (
    <SidebarItem
      key={id}
      // In your app, a link to the folder: `href`, or your router's link through `render`.
      render={<button type="button" />}
      icon={icon}
      badge={badge || undefined}
      active={view === id}
      onClick={() => go(id)}
    >
      {label}
    </SidebarItem>
  );

  return (
    <SidebarProvider
      ref={root}
      collapsed={collapsed}
      onCollapsedChange={setCollapsed}
      data-slot="inbox"
      className={cn(
        "@container h-[40rem] min-h-0 w-full overflow-hidden rounded-consort-xl bg-consort-bg shadow-[0_0_0_1px_var(--consort-border)]",
        className,
      )}
      {...props}
    >
      <Sidebar className="h-full">
        <SidebarHeader>
          <div className="flex h-8 items-center gap-2 ps-1 group-data-collapsed/sidebar:ps-0">
            <span className="grid size-6 shrink-0 place-items-center rounded-consort-sm bg-consort-bg-inverse font-consort-accent text-xs text-consort-fg-inverse group-data-collapsed/sidebar:hidden">
              A
            </span>
            <span className="flex-1 truncate font-medium group-data-collapsed/sidebar:hidden">
              Acme
            </span>
            <SidebarTrigger className="group-data-mobile/sidebar:hidden" />
          </div>
        </SidebarHeader>
        <SidebarContent aria-label="Mail">
          <SidebarGroup>
            {FOLDERS.map(({ id, label, icon }) =>
              item(id, label, icon, id === "inbox" ? unread : undefined),
            )}
          </SidebarGroup>
          <SidebarGroup label="Labels">
            {LABELS.map((label) => item(label, label, <Tag />))}
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarGroup>
            <SidebarItem render={<button type="button" />} icon={<Settings />}>
              Settings
            </SidebarItem>
          </SidebarGroup>
        </SidebarFooter>
      </Sidebar>

      <div className="flex min-w-0 flex-1">
        <section
          aria-labelledby="inbox-list-title"
          className={cn(
            "flex min-w-0 flex-1 flex-col @3xl:w-80 @3xl:flex-none @3xl:shadow-[inset_-1px_0_0_var(--consort-border)]",
            reading && open && "@max-3xl:hidden",
          )}
        >
          <header className="flex h-12 shrink-0 items-center gap-2 px-4">
            {/* On a phone the sidebar leaves the page: its trigger stays here. */}
            <SidebarTrigger className="-ms-2 md:hidden" />
            <h2 id="inbox-list-title" className="flex-1 truncate font-medium text-consort-fg">
              {title}
            </h2>
            <SegmentedControl
              size="sm"
              aria-label="Show"
              value={filter}
              onValueChange={(value) => setFilter(value as "all" | "unread")}
            >
              <SegmentedControlItem value="all">All</SegmentedControlItem>
              <SegmentedControlItem value="unread">Unread</SegmentedControlItem>
            </SegmentedControl>
          </header>
          <div className="px-3 pb-2">
            <Input
              size="sm"
              type="search"
              aria-label="Search mail"
              placeholder="Search"
              iconStart={<Search />}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <ConversationList
            conversations={shown}
            openId={open?.id ?? null}
            onSelect={select}
            empty={
              <EmptyState icon={view === "inbox" ? <InboxIcon /> : <Mail />} className="py-10">
                <EmptyStateTitle>
                  {query || filter === "unread"
                    ? "Nothing matches"
                    : view === "inbox"
                      ? "You're all caught up"
                      : `Nothing in ${title}`}
                </EmptyStateTitle>
                <EmptyStateDescription>
                  {query || filter === "unread"
                    ? "Try other words, or show all the mail."
                    : view === "inbox"
                      ? "New mail lands here. Enjoy the quiet."
                      : "Conversations you move here show up in this list."}
                </EmptyStateDescription>
              </EmptyState>
            }
          />
        </section>

        <section
          aria-label={open ? open.subject : "No conversation open"}
          className={cn("min-w-0 flex-1 flex-col", reading && open ? "flex" : "hidden @3xl:flex")}
        >
          {open ? (
            <Reading
              key={open.id}
              conversation={open}
              onBack={() => setReading(false)}
              onArchive={() => move(open, "archive")}
              onTrash={() => move(open, "trash")}
              onUnread={() => {
                change(open.id, { unread: true });
                setReading(false);
              }}
              onStar={(starred) => change(open.id, { starred })}
              onReply={(message) => reply(open, message)}
            />
          ) : (
            <EmptyState icon={<Mail />} className="m-auto">
              <EmptyStateTitle>No conversation open</EmptyStateTitle>
              <EmptyStateDescription>Pick one from the list to read it here.</EmptyStateDescription>
            </EmptyState>
          )}
        </section>
      </div>
    </SidebarProvider>
  );
}

/** Which edges of a box that scrolls have more past them, and the mask that fades those. */
function useScrollEdges() {
  const ref = React.useRef<HTMLUListElement>(null);
  const [edges, setEdges] = React.useState({ top: false, bottom: false });
  const update = React.useCallback(() => {
    const node = ref.current;
    if (!node) return;
    const below = node.scrollHeight - node.scrollTop - node.clientHeight;
    // Each edge fades as far as there is left to scroll there, up to the full depth.
    node.style.setProperty("--fade-top", `${Math.min(SCROLL_FADE, node.scrollTop)}px`);
    node.style.setProperty("--fade-bottom", `${Math.min(SCROLL_FADE, Math.max(below, 0))}px`);
    const top = node.scrollTop > 1;
    const bottom = below > 1;
    setEdges((now) => (now.top === top && now.bottom === bottom ? now : { top, bottom }));
  }, []);
  React.useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, [update]);
  return { ref, edges, update };
}

const LIST_MASK = scrollFadeMask("y", "var(--fade-top, 0px)", "var(--fade-bottom, 0px)");

interface ConversationListProps {
  conversations: Conversation[];
  openId: string | null;
  onSelect: (id: string) => void;
  empty: React.ReactNode;
}

/**
 * The conversations, one row each: who, when, the subject and the start of the last message. An
 * unread one is set heavier, with a dot. A row that leaves folds away.
 */
function ConversationList({ conversations, openId, onSelect, empty }: ConversationListProps) {
  const reduceMotion = useReducedMotion() ?? false;
  const { ref, edges, update } = useScrollEdges();

  // Up and Down move along the rows, Home and End to either end; Enter or Space opens one.
  const onKeyDown = (event: React.KeyboardEvent<HTMLUListElement>) => {
    const rows = [...event.currentTarget.querySelectorAll<HTMLElement>("[data-row]")];
    const index = rows.indexOf(document.activeElement as HTMLElement);
    const to = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: rows.length - 1 }[
      event.key
    ];
    if (to === undefined || index === -1) return;
    event.preventDefault();
    rows[Math.max(0, Math.min(rows.length - 1, to))]?.focus();
  };

  if (conversations.length === 0) {
    return <div className="flex flex-1 items-center justify-center px-4">{empty}</div>;
  }

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      {/* The arrow keys of the rows' buttons, handled once for all of them. */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
      <ul
        ref={ref}
        onScroll={update}
        onKeyDown={onKeyDown}
        aria-label="Conversations"
        className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-y-contain px-2 pb-2"
        style={{ maskImage: LIST_MASK }}
      >
        <AnimatePresence initial={false}>
          {conversations.map((conversation) => {
            const message = last(conversation.messages);
            const sender = conversation.messages.find((m) => m.from !== YOU)?.from ?? YOU;
            const selected = conversation.id === openId;
            return (
              <motion.li
                key={conversation.id}
                // A row that leaves folds its height away, and fades.
                initial={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                animate={reduceMotion ? { opacity: 1 } : { opacity: 1, height: "auto" }}
                exit={
                  reduceMotion
                    ? { opacity: 0, transition: REVEAL.exit }
                    : { opacity: 0, height: 0, transition: REVEAL.exit }
                }
                transition={REVEAL.enter}
                className="shrink-0 overflow-hidden"
              >
                {/*
                  Hand-drawn rather than a Button: a row of the list has a layout of its own,
                  three lines with a face, and its own selected state.
                */}
                <button
                  type="button"
                  data-row=""
                  data-sound="tap"
                  aria-current={selected ? "true" : undefined}
                  onClick={() => onSelect(conversation.id)}
                  className={cn(
                    "relative isolate my-0.5 flex w-full cursor-consort-pointer gap-3 rounded-consort-md px-2 py-2.5 text-start",
                    "transition-colors duration-150 ease-consort-out hover:bg-consort-bg-subtle",
                    "outline-2 -outline-offset-2 outline-transparent focus-visible:outline-consort-ring",
                    selected && "bg-consort-bg-muted hover:bg-consort-bg-muted",
                  )}
                >
                  <PixelGlow strength={0.11} />
                  <Avatar name={sender.name} src={sender.avatar} size="md" className="mt-0.5" />
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5 text-sm">
                    <span className="flex items-baseline gap-2">
                      <span
                        className={cn(
                          "flex-1 truncate text-consort-fg",
                          conversation.unread && "font-semibold",
                        )}
                      >
                        {sender.name}
                        {conversation.messages.length > 1 && (
                          <span className="ms-1 font-normal text-consort-fg-subtle">
                            {conversation.messages.length}
                          </span>
                        )}
                      </span>
                      <span className="shrink-0 text-xs text-consort-fg-subtle">
                        {conversation.time}
                      </span>
                    </span>
                    <span className="flex items-center gap-2">
                      <span
                        className={cn(
                          "flex-1 truncate",
                          conversation.unread
                            ? "font-semibold text-consort-fg"
                            : "text-consort-fg-muted",
                        )}
                      >
                        {conversation.subject}
                      </span>
                      {conversation.starred && (
                        <StarSolid
                          size={12}
                          aria-label="Starred"
                          className="text-consort-fg-muted"
                        />
                      )}
                      {conversation.unread && (
                        <span
                          aria-label="Unread"
                          className="size-2 shrink-0 rounded-full bg-consort-fg"
                        />
                      )}
                    </span>
                    <span className="line-clamp-1 text-consort-fg-subtle">
                      {message.from === YOU && "You: "}
                      {message.body.replace(/\s+/g, " ")}
                    </span>
                  </span>
                </button>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
      <ScrollFade edge="top" visible={edges.top} />
      <ScrollFade edge="bottom" visible={edges.bottom} />
    </div>
  );
}

interface ReadingProps {
  conversation: Conversation;
  onBack: () => void;
  onArchive: () => void;
  onTrash: () => void;
  onUnread: () => void;
  onStar: (starred: boolean) => void;
  onReply: (message: ComposerMessage) => void;
}

/** The conversation open: its actions, its messages, and the field to answer. */
function Reading({
  conversation,
  onBack,
  onArchive,
  onTrash,
  onUnread,
  onStar,
  onReply,
}: ReadingProps) {
  const reduceMotion = useReducedMotion() ?? false;
  const scroller = React.useRef<HTMLDivElement>(null);
  const sender = conversation.messages.find((m) => m.from !== YOU)?.from ?? YOU;
  const count = conversation.messages.length;

  // An answer of yours brings the conversation down to it.
  const previous = React.useRef(count);
  React.useEffect(() => {
    if (count > previous.current) {
      scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
    }
    previous.current = count;
  }, [count]);

  return (
    <>
      <div
        role="toolbar"
        aria-label="Conversation"
        className="flex h-12 shrink-0 items-center gap-0.5 px-2 shadow-[inset_0_-1px_0_var(--consort-border)]"
      >
        <Button
          variant="ghost"
          size="sm"
          icon={<ArrowLeft />}
          label="Back to the list"
          onClick={onBack}
          className="@3xl:hidden"
        />
        <Button variant="ghost" size="sm" icon={<Archive />} label="Archive" onClick={onArchive} />
        <Button
          variant="ghost"
          size="sm"
          icon={<Trash />}
          label="Move to the bin"
          onClick={onTrash}
        />
        <Button
          variant="ghost"
          size="sm"
          icon={<Mail />}
          label="Mark as unread"
          onClick={onUnread}
        />
        <span className="flex-1" />
        <Toggle
          size="sm"
          icon={<Star />}
          pressedIcon={<StarSolid />}
          label="Star"
          pressed={conversation.starred === true}
          onPressedChange={onStar}
        />
      </div>

      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain">
        <Reveal trigger="load" className="flex flex-col gap-6 px-6 py-5">
          <div className="flex flex-col gap-2">
            <h3 className="text-xl font-semibold tracking-tight text-pretty text-consort-fg">
              {conversation.subject}
            </h3>
            {conversation.labels.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {conversation.labels.map((label) => (
                  <Badge key={label} icon={<Tag />}>
                    {label}
                  </Badge>
                ))}
              </div>
            )}
          </div>
          <AnimatePresence initial={false}>
            {conversation.messages.map((message, index) => (
              <motion.article
                key={index}
                // An answer of yours rises in with Consort's reveal.
                initial={reduceMotion ? { opacity: 0 } : reveal.hidden}
                animate={reduceMotion ? { opacity: 1 } : reveal.shown}
                transition={REVEAL.enter}
                aria-label={`From ${message.from.name}, ${message.time}`}
                className="flex flex-col gap-3 border-t border-consort-border pt-5 first-of-type:border-t-0 first-of-type:pt-0"
              >
                <header className="flex items-center gap-3">
                  <Avatar name={message.from.name} src={message.from.avatar} size="md" />
                  <div className="flex min-w-0 flex-1 flex-col text-sm leading-5">
                    <span className="truncate font-medium text-consort-fg">
                      {message.from.name}
                    </span>
                    <span className="truncate text-xs text-consort-fg-muted">
                      {message.from.email}
                    </span>
                  </div>
                  <span className="shrink-0 text-xs text-consort-fg-subtle">{message.time}</span>
                </header>
                <p className="text-sm leading-relaxed whitespace-pre-line text-consort-fg">
                  {message.body}
                </p>
                {conversation.id === "c4" && message.from === DEV && (
                  <a
                    href="#invoice"
                    className="relative isolate flex w-fit items-center gap-2 rounded-consort-md px-3 py-2 text-sm text-consort-fg shadow-[0_0_0_1px_var(--consort-border)] transition-colors hover:bg-consort-bg-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-consort-ring"
                  >
                    <PixelGlow strength={0.11} />
                    <File size={16} aria-hidden className="text-consort-fg-muted" />
                    invoice-1042.pdf
                    <span className="text-consort-fg-subtle">84 KB</span>
                  </a>
                )}
              </motion.article>
            ))}
          </AnimatePresence>
        </Reveal>
      </div>

      <div className="shrink-0 p-3 pt-0">
        <Composer
          aria-label={`Reply to ${sender.name}`}
          placeholder={`Reply to ${sender.name.split(" ")[0]}`}
          onSend={onReply}
        />
      </div>
    </>
  );
}
