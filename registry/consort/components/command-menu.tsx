"use client";

import * as React from "react";
import { Autocomplete } from "@base-ui/react/autocomplete";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  type MotionValue,
  type Transition,
} from "motion/react";
import { Close, Search } from "@neume-icons/react";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/registry/consort/components/scroll-area";
import { buttonVariants } from "@/registry/consort/ui/button";
import { Kbd } from "@/registry/consort/ui/kbd";
import { PixelGlow } from "@/registry/consort/ui/pixel-glow";
import { REVEAL, reveal } from "@/registry/consort/lib/motion-presets";

/** The icons' size, in px: Neume draws each size on its own grid, so it is asked for, not scaled. */
const ICON_SIZE = 16;

/**
 * A command's icon, from Neume, asked for at its size. Anything else, an HTML or SVG element
 * included, is left as it is, fitted by CSS.
 */
function sized(icon: React.ReactNode) {
  return React.isValidElement(icon) && typeof icon.type !== "string"
    ? React.cloneElement(icon as React.ReactElement<{ size?: number }>, { size: ICON_SIZE })
    : icon;
}

/** The highlight gliding from command to command, and the panel following the results. */
const GLIDE: Transition = { type: "spring", bounce: 0.1, duration: 0.3 };
/** The highlight fades in on the first command it reaches, and out once none is highlighted. */
const FADE_IN: Transition = { duration: 0.1, ease: "easeOut" };
const FADE_OUT: Transition = { duration: 0.15, ease: "easeOut" };
/** The backdrop dims at the pace of the reveal, as on the Dialog. */
const DIM: Transition = { duration: 0.3, ease: REVEAL.enter.ease };
/** Reduced motion: the menu fades, the highlight and the panel's height jump. */
const CALM: Transition = { duration: 0.15 };
/** How brightly the pixels light up under the pointer, on the commands. */
const GLOW = 0.11;

type OpenChange = (open: boolean, details?: BaseDialog.Root.ChangeEventDetails) => void;

type CommandMenuContextValue = {
  open: boolean;
  setOpen: OpenChange;
  items: readonly unknown[];
  filter: CommandMenuProps["filter"];
};

const CommandMenuContext = React.createContext<CommandMenuContextValue>({
  open: false,
  setOpen: () => {},
  items: [],
  filter: undefined,
});

/** The text typed in the search, so the commands can show what matches it. */
const QueryContext = React.createContext("");

export interface CommandMenuProps {
  /** Whether the menu is open, when you control it. */
  open?: boolean;
  /** Whether the menu is open at first, when you don't. */
  defaultOpen?: boolean;
  /** Called as the menu opens or closes. `details` is left out when the shortcut did it. */
  onOpenChange?: OpenChange;
  /**
   * Every command, or every group of commands, each with its own `items`. The search filters
   * them: give objects a `label`, it is what the search matches.
   */
  items: readonly unknown[];
  /** Your own matching. `null` turns filtering off, for results you fetch. */
  filter?: Autocomplete.Root.Props<unknown>["filter"];
  /** A letter that opens and closes the menu with ⌘ on a Mac, Ctrl elsewhere: `"k"`. */
  shortcut?: string;
  children?: React.ReactNode;
}

/**
 * A menu of commands over the page, found by typing: go to a page, run an action, change a
 * setting. It rises in at the top of the screen; the search filters the commands as you type,
 * a highlight glides from one to the next, and the panel follows the results.
 *
 * Built on Base UI's Dialog and Autocomplete: focus, filtering, keyboard and dismissal come
 * from there.
 */
export function CommandMenu({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  items,
  filter,
  shortcut,
  children,
}: CommandMenuProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultOpen);
  const open = openProp ?? uncontrolled;
  const setOpen = React.useCallback<OpenChange>(
    (next, details) => {
      if (openProp === undefined) setUncontrolled(next);
      onOpenChange?.(next, details);
    },
    [openProp, onOpenChange],
  );

  // ⌘K on a Mac, Ctrl+K elsewhere: both are accepted, so a keyboard of either kind works.
  React.useEffect(() => {
    if (!shortcut) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== shortcut.toLowerCase()) return;
      if (!(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) return;
      event.preventDefault();
      setOpen(!open);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [shortcut, open, setOpen]);

  const context = React.useMemo(
    () => ({ open, setOpen, items, filter }),
    [open, setOpen, items, filter],
  );

  return (
    <CommandMenuContext.Provider value={context}>
      <BaseDialog.Root open={open} onOpenChange={setOpen}>
        {children}
      </BaseDialog.Root>
    </CommandMenuContext.Provider>
  );
}

export type CommandMenuTriggerProps = BaseDialog.Trigger.Props;

/** The button that opens the menu. Unstyled: pass your own with `render`. */
export function CommandMenuTrigger(props: CommandMenuTriggerProps) {
  return <BaseDialog.Trigger data-slot="command-menu-trigger" {...props} />;
}

/**
 * The panel follows what it holds: as the results grow or shrink, its height glides to theirs.
 * It measures what it wraps, inside the panel, and sets the panel's `height`. The first measure
 * is taken as it is, so the panel opens at its size.
 */
function FollowHeight({
  height,
  children,
}: {
  height: MotionValue<number | "auto">;
  children: React.ReactNode;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion() ?? false;

  React.useLayoutEffect(() => {
    const content = ref.current;
    if (!content) return;
    let measured = false;
    const update = () => {
      const next = content.offsetHeight;
      if (!measured || reduceMotion) height.jump(next);
      else animate(height, next, GLIDE);
      measured = true;
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(content);
    return () => {
      observer.disconnect();
      height.jump("auto");
    };
  }, [reduceMotion, height]);

  return (
    <div ref={ref} className="flex flex-col">
      {children}
    </div>
  );
}

/** The search: its text, mirrored for the commands, and the Escape key's two steps. */
function SearchRoot({ children }: { children: React.ReactNode }) {
  const { items, filter, setOpen } = React.useContext(CommandMenuContext);
  const [query, setQuery] = React.useState("");

  return (
    <QueryContext.Provider value={query}>
      <Autocomplete.Root
        open
        inline
        items={items as unknown[]}
        filter={filter}
        autoHighlight="always"
        keepHighlight
        value={query}
        onValueChange={(text, details) => {
          // Running a command doesn't write its label into the search.
          if (details.reason === "item-press") return;
          setQuery(text);
        }}
        onOpenChange={(next, details) => {
          // The list is always open: Escape closes the menu instead.
          if (!next && details.reason === "escape-key") setOpen(false);
        }}
      >
        {children}
      </Autocomplete.Root>
    </QueryContext.Provider>
  );
}

export interface CommandMenuContentProps extends Omit<
  BaseDialog.Popup.Props,
  "className" | "render"
> {
  className?: string;
}

/**
 * The menu's panel, near the top of the screen over a dimmed page: room below it for the
 * results, and clear of a phone's keyboard. It holds a `CommandMenuInput`, a `CommandMenuEmpty`
 * and a `CommandMenuList`, and a `CommandMenuFooter` if you like.
 */
export function CommandMenuContent({
  className,
  children,
  "aria-label": label = "Command menu",
  ...props
}: CommandMenuContentProps) {
  const { open } = React.useContext(CommandMenuContext);
  const reduceMotion = useReducedMotion() ?? false;
  const height = useMotionValue<number | "auto">("auto");

  return (
    <AnimatePresence>
      {open ? (
        <BaseDialog.Portal keepMounted>
          <BaseDialog.Backdrop
            data-slot="command-menu-backdrop"
            render={
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: reduceMotion ? CALM : REVEAL.exit }}
                transition={reduceMotion ? CALM : DIM}
              />
            }
            // The page blurs as it dims. iOS Safari: absolute covers the gap under its toolbar.
            className="fixed inset-0 z-50 bg-black/20 backdrop-blur-sm supports-[-webkit-touch-callout:none]:absolute dark:bg-black/50"
          />
          <BaseDialog.Viewport className="fixed inset-0 z-50 flex items-start justify-center overflow-hidden px-4 pt-[min(15dvh,8rem)] pb-4">
            <BaseDialog.Popup
              data-slot="command-menu-content"
              aria-label={label}
              render={
                <motion.div
                  initial={reduceMotion ? { opacity: 0 } : reveal.hidden}
                  animate={reduceMotion ? { opacity: 1 } : reveal.shown}
                  exit={
                    reduceMotion
                      ? { opacity: 0, transition: CALM }
                      : { ...reveal.gone, transition: REVEAL.exit }
                  }
                  transition={reduceMotion ? CALM : REVEAL.enter}
                  style={{ height }}
                />
              }
              className={cn(
                "relative w-full max-w-xl overflow-hidden rounded-consort-xl bg-consort-bg-raised",
                "text-sm text-consort-fg outline-none",
                "shadow-[0_0_0_1px_var(--consort-border),var(--consort-shadow-lg)]",
                className,
              )}
              {...props}
            >
              <FollowHeight height={height}>
                <SearchRoot>{children}</SearchRoot>
              </FollowHeight>
            </BaseDialog.Popup>
          </BaseDialog.Viewport>
        </BaseDialog.Portal>
      ) : null}
    </AnimatePresence>
  );
}

export interface CommandMenuInputProps extends Omit<
  Autocomplete.Input.Props,
  "className" | "render"
> {
  className?: string;
}

/**
 * The search at the top of the menu, focused as it opens. An Esc keycap at its end closes the
 * menu under a pointer; under a finger, it is a cross.
 */
export function CommandMenuInput({
  className,
  "aria-label": label = "Search commands",
  ...props
}: CommandMenuInputProps) {
  return (
    <div
      data-slot="command-menu-search"
      className={cn(
        "flex h-12 shrink-0 items-center gap-3 border-b border-consort-border pr-2 pl-4",
        "[&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-consort-fg-subtle",
        className,
      )}
    >
      <Search size={16} aria-hidden />
      <Autocomplete.Input
        data-slot="command-menu-input"
        aria-label={label}
        className={cn(
          "h-full min-w-0 flex-1 bg-transparent text-sm outline-none",
          // A phone zooms into a field whose text is under 16 px.
          "pointer-coarse:text-base placeholder:text-consort-fg-muted",
        )}
        {...props}
      />
      <BaseDialog.Close
        aria-label="Close"
        data-slot="command-menu-close"
        // A small ghost Button around a key: its tint, its press, its pixels.
        className={buttonVariants({
          variant: "ghost",
          size: "sm",
          // The ring stays inside: the bar it sits in clips what passes its edge.
          className:
            "min-w-8 px-1.5 -outline-offset-2 text-consort-fg-subtle hover:text-consort-fg",
        })}
      >
        <PixelGlow strength={GLOW} />
        <Kbd className="pointer-coarse:hidden">Esc</Kbd>
        <Close size={16} className="hidden pointer-coarse:block" />
      </BaseDialog.Close>
    </div>
  );
}

/** A command the highlight can rest on, inside this list. */
const HIGHLIGHTED = '[role="option"][data-highlighted]';

/**
 * One highlight per list, always there, that moves to whichever command is highlighted. Shown,
 * it glides from command to command; hidden, it appears in place. As the list filters, it
 * follows its command to its new place.
 */
function Highlight() {
  const ref = React.useRef<HTMLSpanElement>(null);
  const reduceMotion = useReducedMotion() ?? false;
  const y = useMotionValue(0);
  const height = useMotionValue(0);
  const opacity = useMotionValue(0);

  React.useEffect(() => {
    const list = ref.current?.parentElement;
    if (!list) return;
    const update = () => {
      const item = list.querySelector<HTMLElement>(HIGHLIGHTED);
      if (!item) {
        animate(opacity, 0, FADE_OUT);
        return;
      }
      if (!reduceMotion && opacity.get() > 0) {
        animate(y, item.offsetTop, GLIDE);
        animate(height, item.offsetHeight, GLIDE);
      } else {
        y.jump(item.offsetTop);
        height.jump(item.offsetHeight);
      }
      animate(opacity, 1, FADE_IN);
    };
    update();
    const observer = new MutationObserver(update);
    observer.observe(list, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["data-highlighted"],
    });
    return () => observer.disconnect();
  }, [reduceMotion, y, height, opacity]);

  return (
    <motion.span
      ref={ref}
      aria-hidden
      data-slot="command-menu-highlight"
      style={{ y, height, opacity }}
      className="pointer-events-none absolute inset-x-2 top-0 -z-10 rounded-consort-md bg-consort-bg-muted"
    />
  );
}

export interface CommandMenuListProps extends Omit<Autocomplete.List.Props, "className"> {
  className?: string;
}

/**
 * The commands. Pass a function as its child: it is called with each command left after
 * filtering. For groups, it is called with each group; render a `CommandMenuCollection` inside.
 * Past 352 px, or half the screen, it scrolls, in a Scroll Area.
 */
export function CommandMenuList({ className, ...props }: CommandMenuListProps) {
  return (
    <ScrollArea
      focusable={false}
      data-slot="command-menu-scroller"
      className="max-h-[min(50dvh,22rem)]"
    >
      {/* `isolate`: the highlight sits under every command's text, even while it glides past them. */}
      <div className="relative isolate [&:has([role=option])]:p-2">
        <Highlight />
        <Autocomplete.List data-slot="command-menu-list" className={className} {...props} />
      </div>
    </ScrollArea>
  );
}

export type CommandMenuCollectionProps = Autocomplete.Collection.Props;

/** The commands of a group, left after filtering. It takes the same function as the list. */
export function CommandMenuCollection(props: CommandMenuCollectionProps) {
  return <Autocomplete.Collection {...props} />;
}

export interface CommandMenuEmptyProps extends Omit<Autocomplete.Empty.Props, "className"> {
  className?: string;
}

/**
 * What the menu says when nothing matches. It is always there, so screen readers hear it the
 * moment it shows, and holds no space until then.
 */
export function CommandMenuEmpty({ className, ...props }: CommandMenuEmptyProps) {
  return (
    <Autocomplete.Empty
      data-slot="command-menu-empty"
      className={cn(
        "text-center text-sm text-consort-fg-muted [&:not(:empty)]:px-4 [&:not(:empty)]:py-10",
        className,
      )}
      {...props}
    />
  );
}

/** A letter's base form: lowercase, without its accent, as the filter compares them. */
function fold(letter: string) {
  return letter.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

/**
 * A command's label with what matches the search in the full ink and a heavier weight, and the
 * rest a step quieter. Matched as the filter does, ignoring case and accents.
 */
function Match({ text, query }: { text: string; query: string }) {
  const letters = Array.from(text);
  const folded = letters.map(fold);
  const needle = Array.from(query.trim()).map(fold).join("");
  if (!needle) return text;
  // Where each letter starts in the folded label, to map a match back onto the letters.
  const starts: number[] = [];
  let length = 0;
  for (const part of folded) {
    starts.push(length);
    length += part.length;
  }
  const at = folded.join("").indexOf(needle);
  if (at < 0) return text;
  const from = starts.findIndex((start, index) => start + folded[index].length > at);
  let to = from;
  while (to < letters.length && starts[to] < at + needle.length) to++;
  return (
    <>
      <span className="text-consort-fg-muted">{letters.slice(0, from).join("")}</span>
      <span className="font-medium">{letters.slice(from, to).join("")}</span>
      <span className="text-consort-fg-muted">{letters.slice(to).join("")}</span>
    </>
  );
}

export interface CommandMenuItemProps extends Omit<
  Autocomplete.Item.Props,
  "className" | "render"
> {
  className?: string;
  /** An icon before the label. */
  icon?: React.ReactNode;
  /** The keys that run it outside the menu, one per keycap: `["⌘", "N"]`. */
  shortcut?: readonly string[];
}

/**
 * A command. A click, a tap or Enter runs its `onClick` and closes the menu; call
 * `event.preventDefault()` in it to keep the menu open. When its label is plain text, what
 * matches the search stands out.
 */
export function CommandMenuItem({
  className,
  icon,
  shortcut,
  onClick,
  children,
  ...props
}: CommandMenuItemProps) {
  const { setOpen } = React.useContext(CommandMenuContext);
  const query = React.useContext(QueryContext);
  return (
    <Autocomplete.Item
      data-slot="command-menu-item"
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) setOpen(false);
      }}
      className={cn(
        // `isolate` and `overflow-hidden` keep the command's pixels inside it, over the highlight.
        "relative isolate flex h-10 cursor-default items-center gap-3 overflow-hidden rounded-consort-md px-3 outline-none select-none",
        "data-disabled:pointer-events-none data-disabled:opacity-50",
        "[&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-consort-fg-subtle",
        className,
      )}
      {...props}
    >
      <PixelGlow strength={GLOW} />
      {sized(icon)}
      <span className="min-w-0 flex-1 truncate">
        {typeof children === "string" ? <Match text={children} query={query} /> : children}
      </span>
      {shortcut?.length ? (
        <span data-slot="command-menu-shortcut" className="flex shrink-0 gap-1">
          {shortcut.map((key) => (
            <Kbd key={key}>{key}</Kbd>
          ))}
        </span>
      ) : null}
    </Autocomplete.Item>
  );
}

export type CommandMenuGroupProps = Autocomplete.Group.Props;

/** Groups related commands, under a label. */
export function CommandMenuGroup({ className, ...props }: CommandMenuGroupProps) {
  return (
    <Autocomplete.Group
      data-slot="command-menu-group"
      className={cn("not-first:mt-2", className)}
      {...props}
    />
  );
}

export interface CommandMenuLabelProps extends Omit<Autocomplete.GroupLabel.Props, "className"> {
  className?: string;
}

/** The name of a group, in the pixel accent. It goes inside a `CommandMenuGroup`. */
export function CommandMenuLabel({ className, ...props }: CommandMenuLabelProps) {
  return (
    <Autocomplete.GroupLabel
      data-slot="command-menu-label"
      className={cn(
        "px-3 pt-1 pb-1.5 font-consort-accent text-xs text-consort-fg-subtle select-none",
        className,
      )}
      {...props}
    />
  );
}

export interface CommandMenuSeparatorProps extends Omit<Autocomplete.Separator.Props, "className"> {
  className?: string;
}

/** A line between groups. */
export function CommandMenuSeparator({ className, ...props }: CommandMenuSeparatorProps) {
  return (
    <Autocomplete.Separator
      data-slot="command-menu-separator"
      className={cn("-mx-2 my-2 h-px bg-consort-border", className)}
      {...props}
    />
  );
}

export type CommandMenuFooterProps = React.ComponentProps<"div">;

/**
 * A strip at the foot of the menu, for what the keys do: "↵ Open", "↑ ↓ Move". Under a finger
 * it has nothing to say, and is hidden.
 */
export function CommandMenuFooter({ className, ...props }: CommandMenuFooterProps) {
  return (
    <div
      data-slot="command-menu-footer"
      className={cn(
        "flex h-10 shrink-0 items-center gap-4 border-t border-consort-border px-4",
        "text-xs text-consort-fg-muted select-none pointer-coarse:hidden",
        "[&_[data-slot=kbd]]:mr-1",
        className,
      )}
      {...props}
    />
  );
}
