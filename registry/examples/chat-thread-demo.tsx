"use client";

import * as React from "react";
import {
  ChatBubble,
  ChatDivider,
  ChatFile,
  ChatGroup,
  ChatImage,
  ChatThread,
  ChatTyping,
  type ChatReaction,
  type ChatStatus,
} from "@/registry/consort/components/chat-thread";
import { Composer, type ComposerMessage } from "@/registry/consort/components/composer";
import { Avatar } from "@/registry/consort/ui/avatar";

type Picture = { src: string; alt: string; width: number; height: number };
type Message = {
  id: string;
  from: "ada" | "me";
  day: string;
  time: string;
  text: string;
  reactions: ChatReaction[];
  replyTo?: string;
  pictures?: Picture[];
  files?: { name: string; size: number }[];
};

const START: Message[] = [
  {
    id: "m1",
    from: "ada",
    day: "Yesterday",
    time: "18:02",
    text: "Here's the harbour from the new office 🌊",
    reactions: [{ emoji: "😮", count: 1, by: ["you"], mine: true }],
    pictures: [{ src: "/covers/harbor.svg", alt: "A harbour at dusk", width: 4, height: 3 }],
  },
  {
    id: "m2",
    from: "ada",
    day: "Yesterday",
    time: "18:03",
    text: "Can you check the tabs spec before tomorrow?",
    reactions: [],
  },
  {
    id: "m3",
    from: "me",
    day: "Yesterday",
    time: "18:20",
    text: "On it. Notes are in the doc.",
    reactions: [{ emoji: "🙏", count: 1, by: ["Ada"] }],
    files: [{ name: "tabs-spec.pdf", size: 2_400_000 }],
  },
  {
    id: "m4",
    from: "ada",
    day: "Today",
    time: "9:41",
    text: "Morning! The underline stretches like a drop now.",
    reactions: [{ emoji: "❤️", count: 2, by: ["Bruno", "Chloé"] }],
  },
  {
    id: "m5",
    from: "me",
    day: "Today",
    time: "9:44",
    text: "I saw it, it feels alive. Shipping it this afternoon.",
    reactions: [],
    replyTo: "m4",
  },
];

const REPLIES = ["Perfect 🙌", "Ha, love that.", "Send me the link?", "Looks great from here."];

/** Messages in a row from one person on one day, grouped, and the days between them. */
function sections(messages: Message[]) {
  return messages.reduce<{ day: string; groups: Message[][] }[]>((days, message) => {
    let day = days[days.length - 1];
    if (!day || day.day !== message.day) days.push((day = { day: message.day, groups: [] }));
    const group = day.groups[day.groups.length - 1];
    if (group && group[0].from === message.from) group.push(message);
    else day.groups.push([message]);
    return days;
  }, []);
}

/** Your reaction toggled: added, or taken back. */
function toggle(reactions: ChatReaction[], emoji: string): ChatReaction[] {
  const found = reactions.find((reaction) => reaction.emoji === emoji);
  if (!found) return [...reactions, { emoji, count: 1, mine: true, by: ["you"] }];
  if (found.mine) {
    return found.count === 1
      ? reactions.filter((reaction) => reaction !== found)
      : reactions.map((reaction) =>
          reaction === found
            ? {
                ...reaction,
                count: reaction.count - 1,
                mine: false,
                by: reaction.by?.filter((name) => name !== "you"),
              }
            : reaction,
        );
  }
  return reactions.map((reaction) =>
    reaction === found
      ? { ...reaction, count: reaction.count + 1, mine: true, by: [...(reaction.by ?? []), "you"] }
      : reaction,
  );
}

const now = () => new Date().toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit" });

export function ChatThreadDemo() {
  const [messages, setMessages] = React.useState(START);
  const [status, setStatus] = React.useState<ChatStatus>("read");
  const [typing, setTyping] = React.useState(false);
  const [replyTo, setReplyTo] = React.useState<string | null>(null);
  const next = React.useRef(START.length + 1);
  const replies = React.useRef(0);
  const timers = React.useRef<number[]>([]);

  React.useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((timer) => window.clearTimeout(timer));
  }, []);

  const later = (ms: number, run: () => void) => timers.current.push(window.setTimeout(run, ms));

  const add = (message: Omit<Message, "id" | "day" | "time" | "reactions">) =>
    setMessages((all) => [
      ...all,
      { id: `m${next.current++}`, day: "Today", time: now(), reactions: [], ...message },
    ]);

  const send = ({ text, files }: ComposerMessage) => {
    add({
      from: "me",
      text,
      replyTo: replyTo ?? undefined,
      pictures: files
        .filter((file) => file.type.startsWith("image/"))
        .map((file) => ({ src: URL.createObjectURL(file), alt: file.name, width: 4, height: 3 })),
      files: files
        .filter((file) => !file.type.startsWith("image/"))
        .map((file) => ({ name: file.name, size: file.size })),
    });
    setReplyTo(null);
    // It leaves, arrives, Ada reads it, writes, and answers.
    setStatus("sending");
    later(600, () => setStatus("sent"));
    later(1400, () => setStatus("read"));
    later(1900, () => setTyping(true));
    later(3600, () => {
      setTyping(false);
      add({ from: "ada", text: REPLIES[replies.current++ % REPLIES.length] });
    });
  };

  const react = (id: string, emoji: string) =>
    setMessages((all) =>
      all.map((message) =>
        message.id === id ? { ...message, reactions: toggle(message.reactions, emoji) } : message,
      ),
    );

  const ada = <Avatar name="Ada Moreau" src="/avatars/ada.svg" size="sm" />;
  const days = sections(messages);
  const lastMine = [...messages].reverse().find((message) => message.from === "me")?.id;
  const quoted = (id?: string) => {
    const message = messages.find((item) => item.id === id);
    return (
      message && {
        messageId: message.id,
        author: message.from === "me" ? "You" : "Ada",
        text: message.text || "Attachment",
      }
    );
  };
  const lastGroupIsAda = messages[messages.length - 1]?.from === "ada";

  return (
    <div className="flex h-[34rem] w-full max-w-md flex-col overflow-hidden rounded-consort-xl bg-consort-bg shadow-[0_0_0_1px_var(--consort-border)]">
      <header className="flex items-center gap-3 px-4 py-3 shadow-[inset_0_-1px_0_var(--consort-border)]">
        <Avatar name="Ada Moreau" src="/avatars/ada.svg" />
        <div className="flex flex-col text-sm leading-5">
          <span className="font-medium text-consort-fg">Ada Moreau</span>
          <span className="text-xs text-consort-fg-muted">{typing ? "Typing…" : "Active now"}</span>
        </div>
      </header>

      <ChatThread aria-label="Chat with Ada" className="flex-1">
        {days.map(({ day, groups }) => (
          <React.Fragment key={day}>
            <ChatDivider>{day}</ChatDivider>
            {groups.map((group, index) => {
              const mine = group[0].from === "me";
              const last = day === days[days.length - 1].day && index === groups.length - 1;
              return (
                <ChatGroup
                  key={group[0].id}
                  side={mine ? "end" : "start"}
                  author={mine ? undefined : "Ada"}
                  avatar={mine ? undefined : ada}
                  time={group[0].time}
                >
                  {group.map((message) => (
                    <ChatBubble
                      key={message.id}
                      messageId={message.id}
                      replyTo={quoted(message.replyTo)}
                      reactions={message.reactions}
                      onReact={(emoji) => react(message.id, emoji)}
                      onReply={() => setReplyTo(message.id)}
                      status={message.id === lastMine ? status : undefined}
                      readBy={
                        <Avatar
                          name="Ada Moreau"
                          src="/avatars/ada.svg"
                          size="sm"
                          className="size-4"
                        />
                      }
                      attachments={
                        message.pictures?.length || message.files?.length ? (
                          <>
                            {message.pictures?.map((picture) => (
                              <ChatImage key={picture.src} {...picture} />
                            ))}
                            {message.files?.map((file) => (
                              <ChatFile key={file.name} href="#" {...file} />
                            ))}
                          </>
                        ) : undefined
                      }
                    >
                      {message.text}
                    </ChatBubble>
                  ))}
                  {/* Ada writing again, under her own last messages. */}
                  {typing && last && !mine && <ChatTyping />}
                </ChatGroup>
              );
            })}
          </React.Fragment>
        ))}
        {typing && !lastGroupIsAda && (
          <ChatGroup author="Ada" avatar={ada}>
            <ChatTyping />
          </ChatGroup>
        )}
      </ChatThread>

      <div className="p-3 pt-0">
        <Composer
          onSend={send}
          replyTo={quoted(replyTo ?? undefined)}
          onCancelReply={() => setReplyTo(null)}
        />
      </div>
    </div>
  );
}
