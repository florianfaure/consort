"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  type Transition,
} from "motion/react";
import { cn } from "@/lib/utils";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/registry/consort/components/popover";
import { ScrollArea } from "@/registry/consort/components/scroll-area";
import { ANCHORED_REVEAL, REVEAL, anchoredReveal } from "@/registry/consort/lib/motion-presets";
import { LIST_ITEM, ListItemContent } from "@/registry/consort/ui/list-item";

/** The highlight glides from suggestion to suggestion, as in the Combobox. */
const GLIDE: Transition = { type: "spring", bounce: 0.1, duration: 0.3 };
const CALM: Transition = { duration: 0.15 };
/** How many suggestions show at most. */
const LIMIT = 8;
/** How long a query can grow before it stops being one, in characters. */
const LONGEST = 40;
/** The list's width, and its gap to the line it suggests for, in px. */
const WIDTH = 256;
const GAP = 6;
/** The list's tallest, and the room it wants below the line before it opens above instead, in px. */
const TALLEST = 288;
/** What it keeps from the window's edges, in px. */
const MARGIN = 8;
/** What can come just before a trigger: nothing, a space, or an opening mark. */
const BEFORE_TRIGGER = /[\s([{"'«“]/;

export type MentionItem = {
  /** What it stands for, for your app: an id, a command's name. */
  value: string;
  /** What is written into the text after the trigger, and shown in the list: "Ada Moreau". */
  label: string;
  /** A line under it in the list: a role, what a command does. */
  description?: React.ReactNode;
  /** A Neume icon before it in the list. */
  icon?: React.ReactNode;
  /** A face before it in the list, in place of an icon: an Avatar, `size="sm"`. */
  avatar?: React.ReactNode;
};

export type MentionTrigger = {
  /** The character that opens the list: `"@"`, `"/"`, `"#"`. */
  char: string;
  items: MentionItem[];
  /** Names the list for assistive tech: "People", "Commands". */
  label: string;
  /** Said when nothing matches. "No matches" by default. */
  empty?: string;
};

/** A mention found in the text: which item, by which trigger, and where. */
export type FoundMention = {
  item: MentionItem;
  trigger: MentionTrigger;
  start: number;
  end: number;
};

const fold = (text: string) => text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/**
 * The mentions written in `text`: every trigger followed by one of its items' labels, set apart
 * from the words around it. Read them when the message is sent, to notify people or run a command.
 */
export function findMentions(text: string, triggers: MentionTrigger[]): FoundMention[] {
  const tokens = triggers
    .flatMap((trigger) =>
      trigger.items.map((item) => ({ item, trigger, token: trigger.char + item.label })),
    )
    // The longest first: "@Ada Moreau" before "@Ada".
    .sort((a, b) => b.token.length - a.token.length);
  const found: FoundMention[] = [];
  let index = 0;
  while (index < text.length) {
    const at = index;
    const match =
      at === 0 || BEFORE_TRIGGER.test(text[at - 1])
        ? tokens.find(({ token }) => {
            if (!text.startsWith(token, at)) return false;
            const next = text[at + token.length];
            return next === undefined || !/[\p{L}\p{N}_-]/u.test(next);
          })
        : undefined;
    if (match) {
      found.push({
        item: match.item,
        trigger: match.trigger,
        start: at,
        end: at + match.token.length,
      });
      index = at + match.token.length;
    } else index += 1;
  }
  return found;
}

/** The trigger being typed before the caret, and what follows it so far. */
type Query = { trigger: MentionTrigger; start: number; text: string };

function queryAt(element: HTMLTextAreaElement, triggers: MentionTrigger[]): Query | null {
  const caret = element.selectionStart;
  if (caret !== element.selectionEnd) return null;
  const before = element.value.slice(0, caret);
  let best: Query | null = null;
  for (const trigger of triggers) {
    const start = before.lastIndexOf(trigger.char);
    if (start < 0 || (best && start < best.start)) continue;
    if (start > 0 && !BEFORE_TRIGGER.test(before[start - 1])) continue;
    const text = before.slice(start + trigger.char.length);
    if (text.length > LONGEST || /\n/.test(text)) continue;
    // Past a space, it is still a query only while a label goes on that way: "@Ada Mo".
    if (/\s/.test(text) && !trigger.items.some((item) => fold(item.label).startsWith(fold(text))))
      continue;
    best = { trigger, start, text };
  }
  return best;
}

/** The suggestions for a query: labels that start with it first, then those with a word that does. */
function suggest(query: Query) {
  const wanted = fold(query.text);
  const starts: MentionItem[] = [];
  const words: MentionItem[] = [];
  for (const item of query.trigger.items) {
    const label = fold(item.label);
    if (label.startsWith(wanted)) starts.push(item);
    else if (label.split(/[\s._-]+/).some((word) => word.startsWith(wanted))) words.push(item);
  }
  return [...starts, ...words].slice(0, LIMIT);
}

/** The styles a copy of the textarea needs to lay its text out the same way. */
const COPIED = [
  "boxSizing",
  "width",
  "height",
  "paddingTop",
  "paddingRight",
  "paddingBottom",
  "paddingLeft",
  "borderTopWidth",
  "borderRightWidth",
  "borderBottomWidth",
  "borderLeftWidth",
  "fontFamily",
  "fontSize",
  "fontWeight",
  "fontStyle",
  "fontVariant",
  "lineHeight",
  "letterSpacing",
  "wordSpacing",
  "textTransform",
  "textIndent",
  "tabSize",
] as const;

function copyLayout(from: HTMLTextAreaElement, to: HTMLElement) {
  const style = getComputedStyle(from);
  for (const key of COPIED) to.style[key] = style[key];
  to.style.borderStyle = "solid";
  to.style.borderColor = "transparent";
  to.style.whiteSpace = "pre-wrap";
  to.style.overflowWrap = "break-word";
}

/** Where a character of the textarea sits on screen: its top, its left, and the line's height. */
function caretBox(element: HTMLTextAreaElement, index: number) {
  const copy = document.createElement("div");
  copyLayout(element, copy);
  Object.assign(copy.style, {
    position: "absolute",
    top: "0",
    left: "0",
    visibility: "hidden",
    overflow: "hidden",
    width: `${element.offsetWidth}px`,
    height: "auto",
  });
  copy.textContent = element.value.slice(0, index);
  const mark = document.createElement("span");
  mark.textContent = element.value.slice(index) || ".";
  copy.append(mark);
  document.body.append(copy);
  const box = element.getBoundingClientRect();
  const line = parseFloat(getComputedStyle(element).lineHeight) || 20;
  const place = {
    top: box.top + mark.offsetTop - element.scrollTop,
    left: box.left + mark.offsetLeft - element.scrollLeft,
    line,
  };
  copy.remove();
  return place;
}

/**
 * Replaces part of the textarea's text as typing would: React and a controlled value hear of it,
 * and the browser's undo takes it back. Where the browser can't edit that way, the value is set.
 */
function replace(element: HTMLTextAreaElement, from: number, to: number, text: string) {
  element.focus();
  element.setSelectionRange(from, to);
  const edited = text
    ? document.execCommand("insertText", false, text)
    : document.execCommand("delete", false);
  if (edited) return;
  const value = element.value.slice(0, from) + text + element.value.slice(to);
  Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")?.set?.call(
    element,
    value,
  );
  element.dispatchEvent(new Event("input", { bubbles: true }));
  element.setSelectionRange(from + text.length, from + text.length);
}

type Place = { left: number; top: number; height: number; side: "top" | "bottom" };

export interface MentionsProps extends React.ComponentProps<"div"> {
  /** What opens a list, and what it offers: people after `@`, commands after `/`. */
  triggers: MentionTrigger[];
  /** Called with an item picked from a list, once it is written into the text. */
  onMention?: (item: MentionItem, trigger: MentionTrigger) => void;
  /** The field to add mentions to: a Textarea, or a Composer. */
  children: React.ReactNode;
}

/**
 * Mentions for the field inside it, a Textarea or a Composer: typing a trigger, `@` or `/`, opens
 * a list of suggestions by the caret that narrows as you type. The arrows move through it, Enter
 * or Tab writes the one highlighted into the text, Escape closes it.
 *
 * Written, a mention is plain text, "@Ada Moreau", tinted where it stands so it reads as one, and
 * a Backspace after it takes it away whole. `findMentions` reads them back from the text.
 */
export function Mentions({ triggers, onMention, className, children, ...props }: MentionsProps) {
  const reduceMotion = useReducedMotion() ?? false;
  const root = React.useRef<HTMLDivElement>(null);
  const field = React.useRef<HTMLTextAreaElement | null>(null);
  const [query, setQuery] = React.useState<Query | null>(null);
  const [active, setActive] = React.useState(0);
  const [place, setPlace] = React.useState<Place | null>(null);
  // A query closed with Escape stays closed until its trigger moves or goes.
  const dismissed = React.useRef<number | null>(null);
  const id = React.useId();
  const listId = `${id}-list`;
  const optionId = (index: number) => `${id}-option-${index}`;

  const suggestions = React.useMemo(() => (query ? suggest(query) : []), [query]);
  const open = query !== null;

  const textarea = (target: EventTarget | null) => {
    const element = root.current?.querySelector("textarea") ?? null;
    field.current = element;
    return element && target === element ? element : null;
  };

  /** Reads the text before the caret again: opens, narrows or closes the list. */
  const update = (element: HTMLTextAreaElement) => {
    const next = queryAt(element, triggers);
    if (next && next.start === dismissed.current) return setQuery(null);
    if (!next) dismissed.current = null;
    setQuery((current) => {
      if (
        current &&
        next &&
        current.start === next.start &&
        current.text === next.text &&
        current.trigger === next.trigger
      )
        return current;
      return next;
    });
    if (!next || next.start !== query?.start || next.text !== query?.text) setActive(0);
  };

  const close = () => setQuery(null);

  const pick = (item: MentionItem) => {
    const element = field.current;
    if (!element || !query) return;
    const caret = element.selectionStart;
    const spaced = /^\s/.test(element.value.slice(caret));
    const token = query.trigger.char + item.label;
    replace(element, query.start, caret, token + (spaced ? "" : " "));
    if (spaced)
      element.setSelectionRange(query.start + token.length + 1, query.start + token.length + 1);
    setQuery(null);
    onMention?.(item, query.trigger);
  };

  // Where the list goes: under the trigger's line, or over it without room below.
  React.useLayoutEffect(() => {
    const element = field.current;
    if (!query || !element) return setPlace(null);
    const measure = () => {
      const box = caretBox(element, query.start);
      const below = window.innerHeight - (box.top + box.line + GAP + MARGIN);
      const above = box.top - GAP - MARGIN;
      const side = below < TALLEST && above > below ? "top" : "bottom";
      setPlace({
        left: Math.max(MARGIN, Math.min(box.left - 8, window.innerWidth - WIDTH - MARGIN)),
        top: side === "bottom" ? box.top + box.line + GAP : box.top - GAP,
        // Short of room either way, it takes what there is and scrolls.
        height: Math.min(TALLEST, side === "bottom" ? below : above),
        side,
      });
    };
    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
    };
  }, [query]);

  // The field names the list it drives and the suggestion highlighted, as a combobox does.
  React.useEffect(() => {
    const element = root.current?.querySelector("textarea");
    if (!element) return;
    element.setAttribute("aria-autocomplete", "list");
    if (open) element.setAttribute("aria-controls", listId);
    else element.removeAttribute("aria-controls");
    if (open && suggestions.length) element.setAttribute("aria-activedescendant", optionId(active));
    else element.removeAttribute("aria-activedescendant");
  });

  // The list keeps the highlighted suggestion in view.
  React.useEffect(() => {
    if (open) document.getElementById(optionId(active))?.scrollIntoView({ block: "nearest" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, open]);

  const onKeyDownCapture = (event: React.KeyboardEvent) => {
    const element = textarea(event.target);
    if (!element || event.nativeEvent.isComposing) return;
    if (open) {
      const count = suggestions.length;
      const handled = (run: () => void) => {
        event.preventDefault();
        // Kept from the field's own keys: Enter doesn't send, Escape doesn't stop an answer.
        event.stopPropagation();
        run();
      };
      if (event.key === "Escape") {
        return handled(() => {
          dismissed.current = query.start;
          close();
        });
      }
      if (!count) return;
      if (event.key === "ArrowDown") return handled(() => setActive((active + 1) % count));
      if (event.key === "ArrowUp") return handled(() => setActive((active - 1 + count) % count));
      if ((event.key === "Enter" && !event.shiftKey) || event.key === "Tab")
        return handled(() => pick(suggestions[active]));
      return;
    }
    // A Backspace just after a mention takes it away whole.
    if (event.key === "Backspace" && element.selectionStart === element.selectionEnd) {
      const caret = element.selectionStart;
      const mention = findMentions(element.value, triggers).find(({ end }) => end === caret);
      if (!mention) return;
      event.preventDefault();
      replace(element, mention.start, mention.end, "");
    }
  };

  const reread = (event: React.SyntheticEvent) => {
    const element = textarea(event.target);
    if (element) update(element);
  };

  return (
    // The listeners hear the field inside, which keeps the focus and the keyboard.
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions
    <div
      ref={root}
      data-slot="mentions"
      className={cn("relative isolate", className)}
      onKeyDownCapture={onKeyDownCapture}
      onInput={reread}
      onKeyUp={(event) => {
        // The caret moved by the keyboard: what is before it may be another query, or none.
        if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) reread(event);
      }}
      onClick={reread}
      onFocus={reread}
      onBlur={(event) => {
        if (textarea(event.target)) close();
      }}
      {...props}
    >
      {children}
      <Tints triggers={triggers} root={root} />
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {open && place && (
              <motion.div
                key="mentions"
                data-side={place.side}
                variants={anchoredReveal}
                initial={reduceMotion ? { opacity: 0 } : "hidden"}
                animate={reduceMotion ? { opacity: 1 } : "shown"}
                exit={
                  reduceMotion
                    ? { opacity: 0, transition: CALM }
                    : { ...anchoredReveal.gone, transition: REVEAL.exit }
                }
                transition={reduceMotion ? CALM : REVEAL.enter}
                style={{
                  left: place.left,
                  top: place.top,
                  width: WIDTH,
                  maxHeight: place.height,
                  translate: place.side === "top" ? "0 -100%" : undefined,
                }}
                className={cn(
                  "fixed z-(--consort-z-overlay,50) flex flex-col overflow-hidden rounded-consort-md bg-consort-bg-raised text-sm text-consort-fg",
                  "shadow-[0_0_0_1px_var(--consort-border),var(--consort-shadow-md)]",
                  ANCHORED_REVEAL,
                )}
              >
                <ScrollArea focusable={false} className="rounded-[inherit]">
                  <div
                    id={listId}
                    role="listbox"
                    aria-label={query.trigger.label}
                    className="relative isolate flex flex-col p-1"
                  >
                    <Highlight index={suggestions.length ? active : -1} listId={listId} />
                    {suggestions.map((item, index) => (
                      // Reached by the arrows from the field, as `aria-activedescendant`: the
                      // focus never leaves it. A press picks.
                      // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/interactive-supports-focus
                      <div
                        key={item.value}
                        id={optionId(index)}
                        role="option"
                        aria-selected={index === active}
                        data-highlighted={index === active || undefined}
                        className={cn(LIST_ITEM, "cursor-consort-pointer")}
                        // The focus stays in the field.
                        onPointerDown={(event) => event.preventDefault()}
                        onPointerMove={() => index !== active && setActive(index)}
                        onClick={() => pick(item)}
                      >
                        <ListItemContent
                          icon={
                            item.avatar != null ? (
                              <span className="flex shrink-0">{item.avatar}</span>
                            ) : (
                              item.icon
                            )
                          }
                          description={item.description}
                        >
                          {item.label}
                        </ListItemContent>
                      </div>
                    ))}
                    {!suggestions.length && (
                      <p className="px-2 py-1.5 text-consort-fg-muted">
                        {query.trigger.empty ?? "No matches"}
                      </p>
                    )}
                  </div>
                </ScrollArea>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
      <span className="sr-only" aria-live="polite">
        {open
          ? suggestions.length
            ? `${suggestions.length} ${suggestions.length === 1 ? "suggestion" : "suggestions"}`
            : (query.trigger.empty ?? "No matches")
          : ""}
      </span>
    </div>
  );
}

/** One highlight under the suggestions, gliding to the one highlighted, as in the Combobox. */
function Highlight({ index, listId }: { index: number; listId: string }) {
  const reduceMotion = useReducedMotion() ?? false;
  const y = useMotionValue(0);
  const height = useMotionValue(0);
  const opacity = useMotionValue(0);
  React.useLayoutEffect(() => {
    const list = document.getElementById(listId);
    const item = index >= 0 ? list?.querySelectorAll<HTMLElement>("[role=option]")[index] : null;
    if (!item) {
      opacity.set(0);
      return;
    }
    if (!reduceMotion && opacity.get() > 0) {
      animate(y, item.offsetTop, GLIDE);
      animate(height, item.offsetHeight, GLIDE);
    } else {
      y.jump(item.offsetTop);
      height.jump(item.offsetHeight);
    }
    opacity.set(1);
  });
  return (
    <motion.span
      aria-hidden
      data-slot="mentions-highlight"
      style={{ y, height, opacity }}
      className="pointer-events-none absolute inset-x-1 top-0 -z-10 rounded-consort-sm bg-consort-bg-muted"
    />
  );
}

/**
 * The mentions' tint: a copy of the field's text laid exactly over it, invisible but for a soft
 * fill behind each mention. It follows the field as it grows and scrolls.
 */
function Tints({
  triggers,
  root,
}: {
  triggers: MentionTrigger[];
  root: React.RefObject<HTMLDivElement | null>;
}) {
  const copy = React.useRef<HTMLDivElement>(null);
  const [text, setText] = React.useState("");
  // The field may come after the first render, or be replaced: it is looked for again as the
  // content changes.
  const [element, setElement] = React.useState<HTMLTextAreaElement | null>(null);

  React.useEffect(() => {
    const container = root.current;
    if (!container) return;
    const find = () => setElement(container.querySelector("textarea"));
    const frame = requestAnimationFrame(find);
    const observer = new MutationObserver(find);
    observer.observe(container, { childList: true, subtree: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [root]);

  React.useLayoutEffect(() => {
    const node = copy.current;
    if (!element || !node || !root.current) return;
    const container = root.current;
    const sync = () => {
      copyLayout(element, node);
      const box = element.getBoundingClientRect();
      const frame = container.getBoundingClientRect();
      node.style.top = `${box.top - frame.top}px`;
      node.style.left = `${box.left - frame.left}px`;
      node.style.width = `${element.offsetWidth}px`;
      node.style.height = `${element.offsetHeight}px`;
      node.scrollTop = element.scrollTop;
      setText(element.value);
    };
    sync();
    // A value set from outside, a send that empties it, comes by React: the next frame reads it.
    let frame = 0;
    const later = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(sync);
    };
    const observer = new ResizeObserver(later);
    observer.observe(element);
    observer.observe(container);
    element.addEventListener("input", later);
    element.addEventListener("scroll", sync);
    const mutation = new MutationObserver(later);
    mutation.observe(element, { attributes: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      mutation.disconnect();
      element.removeEventListener("input", later);
      element.removeEventListener("scroll", sync);
    };
  }, [root, element]);

  // React sets a controlled value without an input event, a send that empties it: read it again
  // after each render, on the next frame.
  React.useEffect(() => {
    const element = root.current?.querySelector("textarea");
    if (!element || element.value === text) return;
    const frame = requestAnimationFrame(() => setText(element.value));
    return () => cancelAnimationFrame(frame);
  });

  const mentions = findMentions(text, triggers);
  const parts: React.ReactNode[] = [];
  let from = 0;
  mentions.forEach((mention, index) => {
    parts.push(text.slice(from, mention.start));
    parts.push(
      <span
        key={index}
        data-slot="mention"
        className="rounded-[4px] bg-consort-fg/8 shadow-[0_0_0_2px_color-mix(in_oklch,var(--consort-fg)_8%,transparent)] [box-decoration-break:clone]"
      >
        {text.slice(mention.start, mention.end)}
      </span>,
    );
    from = mention.end;
  });
  parts.push(text.slice(from));

  return (
    <div
      ref={copy}
      aria-hidden
      data-slot="mentions-tints"
      className="pointer-events-none absolute overflow-hidden text-transparent select-none"
    >
      {parts}
      {/* A line break at the very end of a textarea still makes a line. */}
      {text.endsWith("\n") && " "}
    </div>
  );
}

export interface MentionTextProps extends Omit<React.ComponentProps<"span">, "children"> {
  /** The text, as it was written: a sent message. */
  text: string;
  /** The same triggers as the field's, so the mentions are found again. */
  triggers: MentionTrigger[];
  /** More for a mention's card, under its name: a status, actions. */
  details?: (item: MentionItem, trigger: MentionTrigger) => React.ReactNode;
}

/**
 * Text with its mentions brought to life: a message once it's sent. Each mention stands out from
 * the words around it, and resting the pointer on it, or pressing it, opens a card with what it
 * stands for: a person's face, name and role, a command and what it does.
 */
export function MentionText({ text, triggers, details, className, ...props }: MentionTextProps) {
  const parts: React.ReactNode[] = [];
  let from = 0;
  findMentions(text, triggers).forEach((mention) => {
    parts.push(text.slice(from, mention.start));
    parts.push(
      <Mention
        key={mention.start}
        item={mention.item}
        trigger={mention.trigger}
        details={details?.(mention.item, mention.trigger)}
      />,
    );
    from = mention.end;
  });
  parts.push(text.slice(from));
  return (
    <span data-slot="mention-text" className={cn("whitespace-pre-wrap", className)} {...props}>
      {parts}
    </span>
  );
}

export interface MentionProps {
  item: MentionItem;
  trigger: MentionTrigger;
  /** More for its card, under the name. */
  details?: React.ReactNode;
  className?: string;
}

/**
 * One mention in shown text, and its card. Drawn by hand: it is a word in a line, tinted in the
 * text's own colour so it reads on a bubble of any colour, and it wraps with the line. For the
 * same reason it lights no pixels, like a Link.
 */
export function Mention({ item, trigger, details, className }: MentionProps) {
  return (
    <Popover>
      <PopoverTrigger
        openOnHover
        delay={300}
        data-slot="mention"
        className={cn(
          "cursor-consort-pointer rounded-[4px] bg-current/10 px-0.5 font-medium [box-decoration-break:clone]",
          "transition-colors duration-150 ease-consort-out hover:bg-current/16 data-popup-open:bg-current/16",
          "outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-consort-ring",
        )}
        render={<button type="button" className={className} />}
      >
        {trigger.char + item.label}
      </PopoverTrigger>
      <PopoverContent side="top" className="w-64">
        <div className="flex items-center gap-3">
          {item.avatar != null ? (
            // The list's small face, at the card's size.
            <span className="flex shrink-0 [&_[data-slot=avatar]]:size-10 [&_[data-slot=avatar]]:text-sm">
              {item.avatar}
            </span>
          ) : item.icon != null ? (
            <span className="flex size-10 shrink-0 items-center justify-center rounded-consort-md bg-consort-bg-muted text-consort-fg [&_svg]:size-5">
              {item.icon}
            </span>
          ) : null}
          <div className="min-w-0">
            <PopoverTitle className="truncate text-sm leading-5">
              {item.avatar != null ? item.label : trigger.char + item.label}
            </PopoverTitle>
            {item.description != null && (
              <p className="truncate text-xs leading-4 text-consort-fg-muted">{item.description}</p>
            )}
          </div>
        </div>
        {details != null && <div className="mt-3">{details}</div>}
      </PopoverContent>
    </Popover>
  );
}
