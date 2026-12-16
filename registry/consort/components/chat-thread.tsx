"use client";

import * as React from "react";
import {
  AlertCircle,
  ArrowDown,
  Check,
  CheckCheck,
  Clock,
  Download,
  File,
  Reply,
  RotateCw,
  Smile,
} from "@neume-icons/react";
import {
  AnimatePresence,
  motion,
  useDragControls,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogTitle } from "@/registry/consort/components/dialog";
import { formatBytes } from "@/registry/consort/components/file-upload";
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/consort/components/popover";
import { ReactionBar, Reactions, type Reaction } from "@/registry/consort/components/reaction-bar";
import { Tooltip } from "@/registry/consort/components/tooltip";
import { useLongPress } from "@/registry/consort/hooks/use-long-press";
import { REVEAL, reveal } from "@/registry/consort/lib/motion-presets";
import { Button, buttonVariants } from "@/registry/consort/ui/button";
import { PixelGlow } from "@/registry/consort/ui/pixel-glow";
import { SCROLL_FADE, ScrollFade, scrollFadeMask } from "@/registry/consort/ui/scroll-fade";

const THREAD_MASK = scrollFadeMask("y", "var(--fade-top, 0px)", "var(--fade-bottom, 0px)");

export type { Reaction as ChatReaction } from "@/registry/consort/components/reaction-bar";

/** How close to the end, in px, the thread still counts as read to the bottom. */
const BOTTOM = 48;
/** How far the top edge fades, in px: less than the others, to stay clear of the day stuck
 * there. The bottom fades as everything that scrolls does, `SCROLL_FADE`. */
const FADE_TOP = 12;
/** How far a bubble is pulled aside, in px, before letting go answers it. */
const SWIPE = 48;
const CALM = { duration: 0.15 };

type Side = "start" | "end";

type ThreadContext = {
  /** False on the first render: the messages already there don't rise in. */
  ready: boolean;
  reduceMotion: boolean;
  choices?: string[];
  /** Brings a message into view and makes it glow: where a quote leads. */
  jumpTo: (messageId: string) => void;
  /** Goes down to the end, wherever the reader was: for a message of your own. */
  toEnd: () => void;
};
type GroupContext = { side: Side; author?: string };

const ThreadContext = React.createContext<ThreadContext | null>(null);
const GroupContext = React.createContext<GroupContext>({ side: "start" });

function useThread(part: string) {
  const context = React.useContext(ThreadContext);
  if (!context) throw new Error(`${part} must be inside a ChatThread.`);
  return context;
}

export interface ChatThreadProps extends React.ComponentProps<"div"> {
  /** Names the conversation for assistive tech, such as "Chat with Ada". */
  "aria-label": string;
  /** The reactions a bubble offers at once. Six common ones by default. */
  reactionChoices?: string[];
}

/**
 * A conversation that scrolls, held to its end: while it is read to the bottom, a new message
 * or a typing indicator brings it into view; scrolled up, it stays put, and a "New messages"
 * button comes up to go down. A message of your own always brings it down. Give it a height
 * with `className`.
 *
 * It is a log for assistive tech: what is added is read out, politely.
 */
export function ChatThread({ reactionChoices, className, children, ...props }: ChatThreadProps) {
  const reduceMotion = useReducedMotion() ?? false;
  const scroller = React.useRef<HTMLDivElement>(null);
  const content = React.useRef<HTMLDivElement>(null);
  const [ready, setReady] = React.useState(false);
  const [unseen, setUnseen] = React.useState(false);
  // Whether there is more above and below, for the bands of blur over those edges.
  const [edges, setEdges] = React.useState({ top: false, bottom: false });
  // Read to the bottom, and whether a scroll of ours is on its way there.
  const atBottom = React.useRef(true);
  const following = React.useRef(false);

  const distance = () => {
    const node = scroller.current;
    return node ? node.scrollHeight - node.scrollTop - node.clientHeight : 0;
  };

  const toBottom = React.useCallback(
    (smooth: boolean) => {
      const node = scroller.current;
      if (!node) return;
      following.current = true;
      atBottom.current = true;
      node.scrollTo({
        top: node.scrollHeight,
        behavior: smooth && !reduceMotion ? "smooth" : "instant",
      });
    },
    [reduceMotion],
  );

  // It opens on its last message. Then, whenever what it holds grows, it follows if it was read
  // to the bottom, and offers the way down if not.
  React.useLayoutEffect(() => {
    const node = content.current;
    if (!node) return;
    toBottom(false);
    const frame = requestAnimationFrame(() => setReady(true));
    let last = node.offsetHeight;
    const observer = new ResizeObserver(() => {
      const height = node.offsetHeight;
      const grew = height > last;
      last = height;
      if (!grew) return;
      if (atBottom.current) toBottom(true);
      else setUnseen(true);
    });
    observer.observe(node);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [toBottom]);

  // Each edge fades as far as there is left to scroll there: read to the bottom, nothing fades
  // above the field, so the last message is never cut short.
  const fade = React.useCallback(() => {
    const node = scroller.current;
    if (!node) return;
    const below = node.scrollHeight - node.scrollTop - node.clientHeight;
    node.style.setProperty("--fade-top", `${Math.min(FADE_TOP, node.scrollTop)}px`);
    node.style.setProperty("--fade-bottom", `${Math.min(SCROLL_FADE, Math.max(below, 0))}px`);
    const top = node.scrollTop > 1;
    const bottom = below > 1;
    setEdges((current) =>
      current.top === top && current.bottom === bottom ? current : { top, bottom },
    );
  }, []);

  React.useLayoutEffect(() => {
    const node = scroller.current;
    if (!node) return;
    fade();
    const observer = new ResizeObserver(fade);
    observer.observe(node);
    if (content.current) observer.observe(content.current);
    return () => observer.disconnect();
  }, [fade]);

  const onScroll = () => {
    fade();
    const away = distance();
    if (following.current) {
      if (away <= 1) following.current = false;
      atBottom.current = true;
    } else atBottom.current = away < BOTTOM;
    if (atBottom.current) setUnseen(false);
  };
  // The reader's own scroll takes over from ours.
  const yieldScroll = () => {
    following.current = false;
  };

  const jumpTo = React.useCallback(
    (messageId: string) => {
      const node = scroller.current;
      const target = node?.querySelector<HTMLElement>(
        `[data-message-id="${CSS.escape(messageId)}"] [data-slot=chat-bubble]`,
      );
      if (!node || !target) return;
      following.current = false;
      // Centred in the thread, without scrolling the page around it.
      const box = target.getBoundingClientRect();
      const frame = node.getBoundingClientRect();
      node.scrollTo({
        top: node.scrollTop + box.top - frame.top - (node.clientHeight - box.height) / 2,
        behavior: reduceMotion ? "instant" : "smooth",
      });
      target.animate(
        [{ boxShadow: "0 0 0 3px var(--consort-ring)" }, { boxShadow: "0 0 0 3px transparent" }],
        { duration: 1400, delay: reduceMotion ? 0 : 350, easing: "ease-in", fill: "backwards" },
      );
    },
    [reduceMotion],
  );

  const toEnd = React.useCallback(() => {
    setUnseen(false);
    toBottom(true);
  }, [toBottom]);

  const context = React.useMemo(
    () => ({ ready, reduceMotion, choices: reactionChoices, jumpTo, toEnd }),
    [ready, reduceMotion, reactionChoices, jumpTo, toEnd],
  );

  return (
    <ThreadContext.Provider value={context}>
      <div
        data-slot="chat-thread"
        className={cn(
          "relative flex min-h-0 flex-col rounded-[inherit]",
          // The ring is drawn here, outside the fades, so they never wash it out.
          "outline-2 -outline-offset-2 outline-transparent has-[[role=log]:focus-visible]:outline-consort-ring",
          className,
        )}
      >
        {/* The listeners only notice the reader scrolling, to stop following the end. */}
        {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
        <div
          ref={scroller}
          role="log"
          // It scrolls: a keyboard reaches it to scroll it.
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
          tabIndex={0}
          onScroll={onScroll}
          onWheel={yieldScroll}
          onTouchStart={yieldScroll}
          onKeyDown={yieldScroll}
          className={cn(
            "min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-y-contain rounded-[inherit] outline-none",
          )}
          style={{ maskImage: THREAD_MASK }}
          {...props}
        >
          <div ref={content} data-slot="chat-thread-content" className="flex flex-col gap-4 p-4">
            {children}
          </div>
        </div>
        <ScrollFade edge="top" size={FADE_TOP} visible={edges.top} />
        <ScrollFade edge="bottom" visible={edges.bottom} />
        <AnimatePresence>
          {unseen && (
            <motion.div
              key="unseen"
              initial={reduceMotion ? { opacity: 0 } : reveal.hidden}
              animate={reduceMotion ? { opacity: 1 } : reveal.shown}
              exit={
                reduceMotion
                  ? { opacity: 0, transition: CALM }
                  : { ...reveal.gone, transition: REVEAL.exit }
              }
              transition={reduceMotion ? CALM : REVEAL.enter}
              className="pointer-events-none absolute inset-x-0 bottom-3 z-30 flex justify-center"
            >
              <Button
                size="sm"
                iconStart={<ArrowDown />}
                className="pointer-events-auto shadow-[0_0_0_1px_var(--consort-border),var(--consort-shadow-md)]"
                onClick={() => {
                  setUnseen(false);
                  toBottom(true);
                }}
              >
                New messages
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </ThreadContext.Provider>
  );
}

/**
 * A day in the conversation: "Today", "Yesterday", "Monday 12 May". It sticks to the top while
 * its messages scroll under it, until the next day takes its place.
 */
export function ChatDivider({ className, children, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="chat-divider"
      className={cn("pointer-events-none sticky top-3 z-20 -my-2 flex justify-center", className)}
      {...props}
    >
      <span className="rounded-full bg-consort-bg-raised px-2.5 py-0.5 text-xs font-medium text-consort-fg-muted shadow-[0_0_0_1px_var(--consort-border),var(--consort-shadow-sm)]">
        {children}
      </span>
    </div>
  );
}

export interface ChatGroupProps extends React.ComponentProps<"div"> {
  /** `start` for the others, with their face and name; `end` for your own, on the other side. */
  side?: Side;
  /** Who wrote them. Shown above the others' messages; your own read as "You". */
  author?: string;
  /** Their face beside the last bubble: an Avatar, `size="sm"`. */
  avatar?: React.ReactNode;
  /** When, as people read it: "10:42". */
  time?: React.ReactNode;
}

/**
 * Messages in a row from one person: their name and the time above, their face beside the
 * last bubble, and bubbles that hug each other, their inner corners tightened.
 */
export function ChatGroup({
  side = "start",
  author,
  avatar,
  time,
  className,
  children,
  ...props
}: ChatGroupProps) {
  const mine = side === "end";
  const name = mine ? "You" : author;
  return (
    <GroupContext.Provider value={{ side, author: name }}>
      <div
        role="group"
        aria-label={name}
        data-slot="chat-group"
        data-side={side}
        className={cn("group/chat flex items-end gap-2", mine && "flex-row-reverse", className)}
        {...props}
      >
        {!mine && avatar != null && (
          // Beside the last bubble: lifted over its reactions when it has some.
          <div className="mb-0.5 flex shrink-0 group-has-[[data-slot=chat-row]:last-child>[data-slot=reactions]]/chat:mb-5.5">
            {avatar}
          </div>
        )}
        <div
          className={cn(
            "flex max-w-[80%] min-w-0 flex-col gap-1",
            // With a pointer, the reaction and reply buttons come beside the bubble: a long
            // message leaves them room, clear of the edge.
            mine
              ? "pointer-fine:max-w-[min(80%,calc(100%-4.75rem))]"
              : "pointer-fine:max-w-[min(80%,calc(100%-6.75rem))]",
            mine ? "items-end" : "items-start",
          )}
        >
          {(time != null || (!mine && author)) && (
            <div className="flex items-baseline gap-2 px-1 text-xs">
              {!mine && author && (
                <span className="font-medium text-consort-fg-muted">{author}</span>
              )}
              {time != null && <span className="text-consort-fg-subtle">{time}</span>}
            </div>
          )}
          <div className={cn("flex flex-col gap-0.5", mine ? "items-end" : "items-start")}>
            {children}
          </div>
        </div>
      </div>
    </GroupContext.Provider>
  );
}

/** A bubble's shape: round, its corners on the author's side tightened where bubbles meet. */
function bubbleShape(side: Side) {
  return side === "end"
    ? "rounded-consort-lg rounded-e-consort-xs group-first/row:rounded-se-consort-lg"
    : "rounded-consort-lg rounded-s-consort-xs group-first/row:rounded-ss-consort-lg";
}

/** A row that rises in with the reveal, unless it was there when the thread opened. */
function Row({
  messageId,
  className,
  children,
}: {
  messageId?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const { ready, reduceMotion, toEnd } = useThread("A chat bubble");
  const { side } = React.useContext(GroupContext);
  // A message of your own, sent while reading back, brings the thread down to it.
  const sent = React.useRef(ready && side === "end");
  React.useEffect(() => {
    if (!sent.current) return;
    sent.current = false;
    toEnd();
  }, [toEnd]);
  return (
    <motion.div
      data-slot="chat-row"
      data-message-id={messageId}
      initial={ready ? (reduceMotion ? { opacity: 0 } : reveal.hidden) : false}
      animate={reduceMotion ? { opacity: 1 } : reveal.shown}
      transition={reduceMotion ? CALM : REVEAL.enter}
      className={cn(
        "group/row flex max-w-full flex-col",
        side === "end" ? "items-end" : "items-start",
        className,
      )}
    >
      {children}
    </motion.div>
  );
}

/** Where a message is: on its way, delivered, seen, or not sent. */
export type ChatStatus = "sending" | "sent" | "read" | "failed";

/** The message a bubble answers, quoted at its top. */
export type ChatQuote = {
  /** The answered message's `messageId`: a press on the quote leads to it. */
  messageId?: string;
  author: string;
  text: string;
};

export interface ChatBubbleProps extends React.ComponentProps<"div"> {
  /** Names the message, so that a quote can lead back to it. */
  messageId?: string;
  /** The message it answers, quoted at its top. */
  replyTo?: ChatQuote;
  /** Pictures and files in the message: `ChatImage`, `ChatFile`. */
  attachments?: React.ReactNode;
  /** The reactions under it, each with its count. */
  reactions?: Reaction[];
  /**
   * Called with an emoji added from the bar, or pressed under the bubble to join it or take
   * yours back. With it, the bubble offers reactions: on hover, by its smile, or a long press.
   */
  onReact?: (emoji: string) => void;
  /** Called to answer it: from the arrow on hover, or by swiping the bubble aside. */
  onReply?: () => void;
  /** Where your message is, shown under it: give it to your last message. */
  status?: ChatStatus;
  /** Who read it, in place of "Read": small Avatars. */
  readBy?: React.ReactNode;
  /** Called to send a failed message again. */
  onRetry?: () => void;
  /** Marks a message changed after it was sent. */
  edited?: boolean;
}

/**
 * One message: the others' on a muted fill, yours on the ink. It can quote the message it
 * answers, hold pictures and files, carry reactions, and say where it is.
 *
 * With `onReact`, reactions come on hover by a smile beside it, or by a long press with a finger,
 * which opens the bar above it: slide along it and let go on an emoji. With `onReply`, an arrow
 * beside it, or a swipe of the bubble aside, answers it.
 */
export function ChatBubble({
  messageId,
  replyTo,
  attachments,
  reactions,
  onReact,
  onReply,
  status,
  readBy,
  onRetry,
  edited = false,
  className,
  children,
  ...props
}: ChatBubbleProps) {
  const { choices, jumpTo } = useThread("ChatBubble");
  const { side } = React.useContext(GroupContext);
  const mine = side === "end";
  const bubble = React.useRef<HTMLDivElement>(null);
  const [picking, setPicking] = React.useState(false);
  // A finger that opened the bar and still holds: the emoji under it, and whether it slides.
  const [sliding, setSliding] = React.useState(false);
  const [highlighted, setHighlighted] = React.useState<string | null>(null);
  const hasText = children != null && children !== false && children !== "";
  const bare = !hasText && !replyTo;

  const react = (emoji: string) => {
    onReact?.(emoji);
    setPicking(false);
  };

  const longPress = useLongPress(
    () => {
      setPicking(true);
      setSliding(true);
    },
    { enabled: !!onReact },
  );

  // After a long press the finger may slide along the bar and let go on an emoji. Meanwhile the
  // thread doesn't scroll under it.
  React.useEffect(() => {
    if (!sliding) return;
    const over = (event: PointerEvent) =>
      (
        document
          .elementFromPoint(event.clientX, event.clientY)
          ?.closest("[data-reaction]") as HTMLElement | null
      )?.dataset.reaction ?? null;
    const onMove = (event: PointerEvent) => setHighlighted(over(event));
    const onUp = (event: PointerEvent) => {
      const emoji = over(event);
      setSliding(false);
      setHighlighted(null);
      if (emoji) {
        onReact?.(emoji);
        setPicking(false);
      }
    };
    const hold = (event: TouchEvent) => event.preventDefault();
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    window.addEventListener("touchmove", hold, { passive: false });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("touchmove", hold);
    };
  }, [sliding, onReact]);

  // Swiping the bubble aside, with a finger, answers it: an arrow fills in as it goes.
  const drag = useDragControls();
  const x = useMotionValue(0);
  const arrow = useTransform(x, [8, SWIPE], [0, 1]);
  const arrowScale = useTransform(x, [8, SWIPE], [0.6, 1]);
  const armed = React.useRef(false);

  const selected = reactions?.filter((reaction) => reaction.mine).map((r) => r.emoji);
  const tone = mine
    ? "bg-consort-bg-inverse text-consort-fg-inverse"
    : "bg-consort-bg-muted text-consort-fg";

  return (
    <Row messageId={messageId}>
      <motion.div
        drag={onReply ? "x" : false}
        dragListener={false}
        dragControls={drag}
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={{ left: 0, right: 0.5 }}
        dragDirectionLock
        dragSnapToOrigin
        onDrag={() => {
          const past = x.get() >= SWIPE;
          if (past && !armed.current) navigator.vibrate?.(8);
          armed.current = past;
        }}
        onDragEnd={() => {
          if (armed.current) onReply?.();
          armed.current = false;
        }}
        onPointerDown={(event) => {
          if (onReply && event.pointerType !== "mouse") drag.start(event);
        }}
        style={{ x, touchAction: "pan-y" }}
        className="relative flex max-w-full"
      >
        {onReply && (
          <motion.span
            aria-hidden
            style={{ opacity: arrow, scale: arrowScale }}
            className="absolute end-full top-1/2 me-2 grid size-7 -translate-y-1/2 place-items-center rounded-full bg-consort-bg-muted text-consort-fg-muted"
          >
            <Reply size={16} />
          </motion.span>
        )}

        <div
          ref={bubble}
          data-slot="chat-bubble"
          data-pressing={longPress.pressing || undefined}
          {...longPress.handlers}
          className={cn(
            "flex min-w-0 flex-col overflow-hidden text-sm leading-relaxed",
            // A finger holding sinks it, slowly, as a promise of what comes.
            "transition-[scale] duration-200 ease-consort-out data-pressing:scale-[0.96] data-pressing:duration-[450ms]",
            "motion-reduce:data-pressing:scale-100",
            onReact && "[-webkit-touch-callout:none] pointer-coarse:select-none",
            !bare && tone,
            bubbleShape(side),
            className,
          )}
          {...props}
        >
          {replyTo && (
            <button
              type="button"
              disabled={!replyTo.messageId}
              onClick={() => replyTo.messageId && jumpTo(replyTo.messageId)}
              aria-label={`Replying to ${replyTo.author}: ${replyTo.text}`}
              data-slot="chat-quote"
              // Drawn by hand: a quote you press to go back to the message it quotes.
              className={cn(
                "mx-1 mt-1 flex min-w-0 flex-col rounded-consort-md px-2.5 py-1.5 text-start text-xs leading-4",
                "shadow-[inset_2px_0_0_currentColor] outline-2 -outline-offset-2 outline-transparent focus-visible:outline-consort-ring",
                "enabled:cursor-consort-pointer",
                mine
                  ? "bg-consort-fg-inverse/10 enabled:hover:bg-consort-fg-inverse/15"
                  : "bg-consort-fg/5 enabled:hover:bg-consort-fg/8",
              )}
            >
              <span className="font-medium">{replyTo.author}</span>
              <span className="line-clamp-2 opacity-75">{replyTo.text}</span>
            </button>
          )}
          {attachments != null && (
            <div className={cn("flex flex-col gap-1", !bare && "px-1 pt-1")}>{attachments}</div>
          )}
          {hasText && (
            <div className="px-3 py-2 break-words whitespace-pre-wrap">
              {children}
              {edited && <span className="ms-1.5 text-xs opacity-60">(edited)</span>}
            </div>
          )}
        </div>

        {(onReact || onReply) && (
          <div
            data-slot="chat-bubble-actions"
            data-open={picking || undefined}
            className={cn(
              "absolute top-1/2 flex -translate-y-1/2 items-center",
              mine ? "end-full me-1 flex-row-reverse" : "start-full ms-1",
              // Under the pointer, or reached by the keyboard. A finger has the long press and
              // the swipe instead.
              "opacity-0 transition-opacity duration-150 focus-within:opacity-100 data-open:opacity-100",
              "pointer-fine:group-hover/row:opacity-100",
            )}
          >
            {onReact && (
              <Popover open={picking} onOpenChange={setPicking}>
                <Tooltip label="Add reaction">
                  <PopoverTrigger
                    aria-label="Add reaction"
                    className={buttonVariants({
                      variant: "ghost",
                      size: "sm",
                      icon: true,
                      className: "text-consort-fg-subtle hover:text-consort-fg",
                    })}
                  >
                    <PixelGlow strength={0.11} />
                    <Smile size={16} />
                  </PopoverTrigger>
                </Tooltip>
                <PopoverContent
                  anchor={bubble}
                  side="top"
                  align={mine ? "end" : "start"}
                  sideOffset={6}
                  // Above the message or below it, never beside: the bar belongs to its bubble.
                  collisionAvoidance={{ fallbackAxisSide: "none" }}
                  className="w-auto rounded-none bg-transparent p-0 shadow-none"
                >
                  <ReactionBar
                    choices={choices}
                    selected={selected}
                    highlighted={highlighted}
                    onSelect={react}
                  />
                </PopoverContent>
              </Popover>
            )}
            {onReply && (
              <Button
                variant="ghost"
                size="sm"
                icon={<Reply />}
                label="Reply"
                className="text-consort-fg-subtle hover:text-consort-fg"
                onClick={onReply}
              />
            )}
          </div>
        )}
      </motion.div>

      {reactions && reactions.length > 0 && (
        <Reactions
          reactions={reactions}
          onToggle={onReact}
          // Pinned to the bubble's lower edge, overlapping it a little.
          className={cn("relative z-10 -mt-1.5 px-2", mine && "justify-end")}
        />
      )}

      {status && (
        <div
          data-slot="chat-status"
          aria-live="polite"
          className="mt-1 flex items-center gap-1 px-1 text-xs text-consort-fg-subtle"
        >
          {status === "sending" && (
            <>
              <Clock size={12} />
              Sending
            </>
          )}
          {status === "sent" && (
            <>
              <Check size={12} />
              Sent
            </>
          )}
          {status === "read" &&
            (readBy != null ? (
              <span className="flex items-center gap-1">
                <span className="sr-only">Read by</span>
                {readBy}
              </span>
            ) : (
              <>
                <CheckCheck size={12} />
                Read
              </>
            ))}
          {status === "failed" && (
            <>
              <AlertCircle size={12} className="text-consort-fg-negative" />
              <span className="text-consort-fg-negative">Not sent</span>
              {onRetry && (
                <Button
                  variant="ghost"
                  size="sm"
                  iconStart={<RotateCw />}
                  className="-my-1 h-6 px-1.5 text-xs"
                  onClick={onRetry}
                >
                  Retry
                </Button>
              )}
            </>
          )}
        </div>
      )}
    </Row>
  );
}

export interface ChatImageProps {
  src: string;
  /** What the picture shows, read out and shown when it opens. */
  alt: string;
  /** Its size in px, so its room is kept before it loads. */
  width: number;
  height: number;
}

/**
 * A picture in a message, in a bubble's `attachments`. It keeps its shape, up to 240 px wide;
 * a press opens it large.
 */
export function ChatImage({ src, alt, width, height }: ChatImageProps) {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <button
        type="button"
        aria-label={`Open picture: ${alt}`}
        onClick={() => setOpen(true)}
        data-slot="chat-image"
        // Drawn by hand: a picture you press to see it large.
        className={cn(
          "relative block w-60 max-w-full cursor-zoom-in overflow-hidden rounded-consort-md bg-consort-bg-muted",
          "outline-2 -outline-offset-2 outline-transparent focus-visible:outline-consort-ring",
          // A faint inner edge, so a light picture keeps its shape.
          "after:absolute after:inset-0 after:rounded-[inherit] after:shadow-[inset_0_0_0_1px_oklch(0_0_0/0.08)] dark:after:shadow-[inset_0_0_0_1px_oklch(1_0_0/0.1)]",
        )}
        style={{ aspectRatio: `${width} / ${height}` }}
      >
        <img
          src={src}
          alt=""
          width={width}
          height={height}
          loading="lazy"
          className="size-full max-h-80 object-cover"
        />
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-3xl p-2">
          <DialogTitle className="sr-only">{alt}</DialogTitle>
          <img
            src={src}
            alt={alt}
            width={width}
            height={height}
            className="h-auto w-full rounded-consort-lg"
          />
        </DialogContent>
      </Dialog>
    </>
  );
}

export interface ChatFileProps extends React.ComponentProps<"a"> {
  name: string;
  /** Its size in bytes, shown as "2.4 MB". */
  size?: number;
}

/** A file in a message, in a bubble's `attachments`: its name and size, a press downloads it. */
export function ChatFile({ name, size, className, ...props }: ChatFileProps) {
  return (
    <a
      download={name}
      data-slot="chat-file"
      className={cn(
        "group/file relative isolate flex w-60 max-w-full items-center gap-2.5 overflow-hidden rounded-consort-md p-2 pe-3",
        "bg-consort-bg text-consort-fg shadow-[inset_0_0_0_1px_var(--consort-border)]",
        "outline-2 -outline-offset-2 outline-transparent focus-visible:outline-consort-ring",
        className,
      )}
      {...props}
    >
      <PixelGlow strength={0.11} />
      <span className="grid size-9 shrink-0 place-items-center rounded-consort-sm bg-consort-bg-muted text-consort-fg-muted">
        <File size={16} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col text-xs leading-4">
        <span className="truncate font-medium">{name}</span>
        {size != null && <span className="text-consort-fg-subtle">{formatBytes(size)}</span>}
      </span>
      <Download
        size={16}
        className="shrink-0 text-consort-fg-subtle transition-colors group-hover/file:text-consort-fg"
      />
    </a>
  );
}

/** Three dots that rise one after the other, in a bubble, while the other person writes. */
export function ChatTyping({ className }: { className?: string }) {
  const { reduceMotion } = useThread("ChatTyping");
  const { side, author } = React.useContext(GroupContext);
  return (
    <Row>
      <div
        data-slot="chat-typing"
        className={cn(
          "flex h-9 items-center gap-1 bg-consort-bg-muted px-3.5",
          bubbleShape(side),
          className,
        )}
      >
        <span className="sr-only">{author ? `${author} is typing` : "Typing"}</span>
        {[0, 1, 2].map((dot) => (
          <motion.span
            key={dot}
            aria-hidden
            className="size-1.5 rounded-full bg-consort-fg-subtle"
            animate={reduceMotion ? { opacity: [0.4, 1, 0.4] } : { y: [0, -3, 0] }}
            transition={{
              duration: reduceMotion ? 1.2 : 0.6,
              repeat: Infinity,
              repeatDelay: reduceMotion ? 0 : 0.4,
              delay: dot * 0.15,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>
    </Row>
  );
}
