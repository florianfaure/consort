"use client";

import * as React from "react";
import { Plus } from "@neume-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { EmojiPicker, emojiName } from "@/registry/consort/components/emoji-picker";
import { NumberTicker } from "@/registry/consort/components/number-ticker";
import { Tooltip } from "@/registry/consort/components/tooltip";
import { Button } from "@/registry/consort/ui/button";
import { PixelGlow } from "@/registry/consort/ui/pixel-glow";

/**
 * The one spring: an emoji pops in on it, swells under the pointer, and a reaction under a
 * message pops in and out.
 */
const SPRING = { type: "spring", bounce: 0.4, duration: 0.35 } as const;
const CALM = { duration: 0.15 };
/** Six reactions, the ones most messages get. */
const CHOICES = ["👍", "❤️", "😂", "😮", "😢", "🙏"];

/** "Ada, Bruno and you". */
function names(by: string[]) {
  if (by.length < 2) return by.join("");
  return `${by.slice(0, -1).join(", ")} and ${by[by.length - 1]}`;
}

export interface ReactionBarProps extends Omit<
  React.ComponentProps<"div">,
  "onSelect" | "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"
> {
  /** The emojis offered at once. Six common ones by default. */
  choices?: string[];
  /** Your reactions already there, marked in the bar. */
  selected?: string[];
  /** Called with the emoji picked, from the bar or from the full picker. */
  onSelect: (emoji: string) => void;
  /**
   * The emoji a finger is over, sliding along the bar from a long press, before it lets go: it
   * swells as under the pointer. The `data-reaction` of each choice tells which is under it.
   */
  highlighted?: string | null;
  /** A + at the end that opens every emoji in place. On by default. */
  more?: boolean;
}

/**
 * A row of quick reactions, on a raised panel: the emojis pop in one after the other, and swell
 * under the pointer or the finger. The + at the end opens the Emoji Picker in its place, the panel
 * growing into it. Its emojis are the size of a small Button, and the panel's corners follow
 * theirs, as the Picker's do.
 *
 * Usually in a Popover above a message, opened by hover, a button or a long press. It is a
 * toolbar: the arrows move along it.
 */
export function ReactionBar({
  choices = CHOICES,
  selected = [],
  onSelect,
  highlighted = null,
  more = true,
  className,
  ...props
}: ReactionBarProps) {
  const reduceMotion = useReducedMotion() ?? false;
  const [expanded, setExpanded] = React.useState(false);
  const row = React.useRef<HTMLDivElement>(null);
  // The corners, read from the theme once laid out: given to the motion in pixels, they keep
  // their shape while the panel grows into the picker.
  const root = React.useRef<HTMLDivElement>(null);
  const [radius, setRadius] = React.useState<string>();
  React.useLayoutEffect(() => {
    if (root.current) setRadius(getComputedStyle(root.current).borderTopLeftRadius);
  }, []);

  // Opened, the picker goes back to the bar on a press outside it, or Escape, which gives the
  // focus back to the bar.
  const collapse = React.useCallback((focus: boolean) => {
    setExpanded(false);
    if (focus) requestAnimationFrame(() => row.current?.querySelector("button")?.focus());
  }, []);
  React.useEffect(() => {
    if (!expanded) return;
    const onPress = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) collapse(false);
    };
    document.addEventListener("pointerdown", onPress);
    return () => document.removeEventListener("pointerdown", onPress);
  }, [expanded, collapse]);
  // Opened from the +, the search takes the focus so typing finds an emoji at once.
  const focusSearch = React.useCallback((node: HTMLDivElement | null) => {
    node?.querySelector("input")?.focus();
  }, []);

  // The arrows move along the bar, which keeps a single tab stop.
  const onKeyDown = (event: React.KeyboardEvent) => {
    const keys: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, Home: -99, End: 99 };
    if (!(event.key in keys)) return;
    const buttons = Array.from(row.current?.querySelectorAll<HTMLElement>("button") ?? []);
    const index = buttons.indexOf(document.activeElement as HTMLElement);
    const next = Math.min(Math.max(index + keys[event.key], 0), buttons.length - 1);
    event.preventDefault();
    buttons[next]?.focus();
  };

  return (
    <motion.div
      layout={!reduceMotion}
      transition={SPRING}
      ref={root}
      data-slot="reaction-bar"
      style={radius ? { borderRadius: radius } : undefined}
      className={cn(
        // A small Button's corners, and the padding around it.
        "overflow-hidden rounded-consort-lg bg-consort-bg-raised shadow-[0_0_0_1px_var(--consort-border),var(--consort-shadow-md)]",
        className,
      )}
      {...props}
    >
      {expanded ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={reduceMotion ? CALM : { duration: 0.2, delay: 0.05 }}
        >
          <EmojiPicker
            onSelect={(emoji) => {
              onSelect(emoji);
              collapse(false);
            }}
            onKeyDown={(event) => {
              if (event.key !== "Escape") return;
              // Back to the bar, one step, rather than closing what holds it.
              event.stopPropagation();
              collapse(true);
            }}
            className="bg-transparent"
            ref={focusSearch}
          />
        </motion.div>
      ) : (
        <div
          ref={row}
          role="toolbar"
          aria-label="Reactions"
          onKeyDown={onKeyDown}
          className="flex items-center gap-0.5 p-1"
        >
          {choices.map((emoji, index) => {
            const mine = selected.includes(emoji);
            const lit = highlighted === emoji;
            return (
              <motion.button
                key={emoji}
                type="button"
                data-reaction={emoji}
                aria-label={`React with ${emojiName(emoji) ?? emoji}`}
                aria-pressed={mine}
                tabIndex={index === 0 ? 0 : -1}
                onClick={() => onSelect(emoji)}
                initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.4, y: 6 }}
                animate={
                  reduceMotion
                    ? { opacity: 1 }
                    : { opacity: 1, scale: lit ? 1.3 : 1, y: lit ? -4 : 0 }
                }
                whileHover={reduceMotion ? undefined : { scale: 1.3, y: -4 }}
                whileTap={reduceMotion ? undefined : { scale: 1.1 }}
                transition={reduceMotion ? CALM : { ...SPRING, delay: lit ? 0 : index * 0.025 }}
                // Drawn by hand: an emoji that swells, larger than any Button's icon.
                className={cn(
                  "relative grid size-8 cursor-consort-pointer place-items-center rounded-consort-md text-xl leading-none",
                  "outline-2 -outline-offset-2 outline-transparent focus-visible:outline-consort-ring",
                  // Yours already: a soft disc behind it.
                  mine && "bg-consort-fg/10",
                )}
              >
                <span aria-hidden>{emoji}</span>
              </motion.button>
            );
          })}
          {more && (
            <motion.div
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.4 }}
              animate={reduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
              transition={reduceMotion ? CALM : { ...SPRING, delay: choices.length * 0.025 }}
              className="flex"
            >
              <Button
                variant="ghost"
                size="sm"
                icon={<Plus />}
                label="More reactions"
                tabIndex={-1}
                className="text-consort-fg-muted"
                onClick={() => setExpanded(true)}
              />
            </motion.div>
          )}
        </div>
      )}
    </motion.div>
  );
}

export type Reaction = {
  emoji: string;
  /** How many reacted with it, you included. */
  count: number;
  /** Whether you are one of them. */
  mine?: boolean;
  /** Who reacted, for the tooltip: "Ada", "Bruno", "you". */
  by?: string[];
};

export interface ReactionsProps extends Omit<React.ComponentProps<"div">, "onToggle"> {
  reactions: Reaction[];
  /** Called with an emoji pressed: add yours, or take it back. Without it, they only show. */
  onToggle?: (emoji: string) => void;
}

/**
 * The reactions a message got, as small counts: each pops in, its number rolls as it changes,
 * yours stands out with a darker edge, and a press joins it or takes yours back. A tooltip says
 * who reacted.
 */
export function Reactions({ reactions, onToggle, className, ...props }: ReactionsProps) {
  const reduceMotion = useReducedMotion() ?? false;
  return (
    <div
      data-slot="reactions"
      className={cn("flex flex-wrap items-center gap-1", className)}
      {...props}
    >
      <AnimatePresence initial={false} mode="popLayout">
        {reactions.map((reaction) => {
          const name = emojiName(reaction.emoji) ?? reaction.emoji;
          const tip = reaction.by?.length ? `${names(reaction.by)} reacted` : name;
          return (
            <motion.div
              key={reaction.emoji}
              layout={!reduceMotion}
              initial={reduceMotion ? { opacity: 0 } : { scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={reduceMotion ? { opacity: 0 } : { scale: 0.5, opacity: 0 }}
              transition={reduceMotion ? CALM : SPRING}
              className="flex"
            >
              <Tooltip label={tip}>
                <button
                  type="button"
                  aria-pressed={!!reaction.mine}
                  aria-label={`${name}, ${reaction.count}${reaction.mine ? ", yours" : ""}`}
                  disabled={!onToggle}
                  onClick={() => onToggle?.(reaction.emoji)}
                  data-slot="reaction"
                  // Drawn by hand: a count you press to join, smaller than any Button or Toggle.
                  className={cn(
                    "relative isolate inline-flex h-6 items-center gap-1 overflow-hidden rounded-full ps-1.5 pe-2",
                    "bg-consort-bg text-xs text-consort-fg-muted tabular-nums select-none",
                    "shadow-[inset_0_0_0_1px_var(--consort-border)] transition-[background-color,box-shadow,color] duration-150",
                    "outline-2 outline-offset-2 outline-transparent focus-visible:outline-consort-ring",
                    "enabled:cursor-consort-pointer enabled:hover:bg-consort-bg-muted",
                    "active:scale-95 motion-reduce:active:scale-100",
                    reaction.mine &&
                      "bg-consort-bg-muted font-medium text-consort-fg shadow-[inset_0_0_0_1px_var(--consort-border-strong)]",
                  )}
                >
                  {onToggle && <PixelGlow strength={0.11} />}
                  <span aria-hidden className="text-sm leading-none">
                    {reaction.emoji}
                  </span>
                  <span aria-hidden>
                    <NumberTicker value={reaction.count} />
                  </span>
                </button>
              </Tooltip>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
