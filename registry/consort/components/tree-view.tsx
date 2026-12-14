"use client";

import * as React from "react";
import { Collapsible } from "@base-ui/react/collapsible";
import { ChevronRight } from "@neume-icons/react";
import { cn } from "@/lib/utils";
import { PANEL_CONTENT_REVEAL, PANEL_REVEAL_VARS } from "@/registry/consort/lib/motion-presets";
import { PixelGlow } from "@/registry/consort/ui/pixel-glow";

/** How far each level steps in: a chevron and its gap, so a child's chevron sits under its parent's icon. */
const INDENT = 22;
/** Type-ahead: letters typed within this many ms build one search. */
const TYPEAHEAD_MS = 500;
/** Neume draws each size on its own grid, so the icon is asked for at the row's size. */
const ICON_SIZE = 16;

interface TreeViewContextValue {
  expanded: readonly string[];
  setOpen: (value: string, open: boolean) => void;
  selected: readonly string[];
  /** Selects from a pointer or a key: alone, added or taken away, or as far as the anchor. */
  select: (value: string, how: "only" | "toggle" | "range") => void;
  /** The item that Tab lands on. */
  tabbable: string | null;
}

const TreeViewContext = React.createContext<TreeViewContextValue | null>(null);
const LevelContext = React.createContext(1);

function useTreeView(part: string) {
  const context = React.useContext(TreeViewContext);
  if (!context) throw new Error(`${part} must be used inside a TreeView.`);
  return context;
}

/** A value held by the tree, or by its owner when it passes one. */
function useControlled<T>(value: T | undefined, defaultValue: T, onChange?: (value: T) => void) {
  const [own, setOwn] = React.useState(defaultValue);
  const controlled = value !== undefined;
  const current = controlled ? value : own;
  const set = React.useCallback(
    (next: T) => {
      if (!controlled) setOwn(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );
  return [current, set] as const;
}

const EMPTY: readonly string[] = [];

/** The items a person can reach: every ancestor of theirs is open. */
function visibleItems(tree: HTMLElement) {
  return [...tree.querySelectorAll<HTMLElement>('[role="treeitem"]')].filter((item) => {
    let parent = item.parentElement?.closest<HTMLElement>('[role="treeitem"]');
    while (parent && tree.contains(parent)) {
      if (parent.getAttribute("aria-expanded") !== "true") return false;
      parent = parent.parentElement?.closest<HTMLElement>('[role="treeitem"]');
    }
    return true;
  });
}

const valueOf = (item: Element) => (item as HTMLElement).dataset.value ?? "";

export interface TreeViewProps extends Omit<React.ComponentProps<"div">, "defaultValue"> {
  /** The open branches, by value. Controlled. */
  expanded?: readonly string[];
  /** The branches open at first, when not controlled. */
  defaultExpanded?: readonly string[];
  /** Called with the open branches when one opens or closes. */
  onExpandedChange?: (expanded: string[]) => void;
  /** The selected items, by value. Controlled. */
  selected?: readonly string[];
  /** The items selected at first, when not controlled. */
  defaultSelected?: readonly string[];
  /** Called with the selected items when the selection changes. */
  onSelectedChange?: (selected: string[]) => void;
  /** Several items can be selected: with ⌘ or Ctrl to add one, Shift for a run. */
  multiple?: boolean;
}

/**
 * A hierarchy of items, such as files in folders, that a person opens branch by branch and
 * chooses from. Each `TreeViewItem` with items inside is a branch.
 *
 * Built by hand on the WAI-ARIA tree pattern: Base UI has no tree. Each branch's children slide
 * open with Base UI's Collapsible and Consort's reveal.
 */
export function TreeView({
  expanded: expandedProp,
  defaultExpanded = EMPTY,
  onExpandedChange,
  selected: selectedProp,
  defaultSelected = EMPTY,
  onSelectedChange,
  multiple = false,
  className,
  style,
  onKeyDown,
  onFocus,
  children,
  ...props
}: TreeViewProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useControlled<readonly string[]>(
    expandedProp,
    defaultExpanded,
    onExpandedChange as ((value: readonly string[]) => void) | undefined,
  );
  const [selected, setSelected] = useControlled<readonly string[]>(
    selectedProp,
    defaultSelected,
    onSelectedChange as ((value: readonly string[]) => void) | undefined,
  );
  const [focused, setFocused] = React.useState<string | null>(null);
  // Where a Shift run starts: the last item chosen on its own.
  const anchor = React.useRef<string | null>(null);
  const typeahead = React.useRef({ text: "", at: 0 });

  const setOpen = React.useCallback(
    (value: string, open: boolean) => {
      if (open === expanded.includes(value)) return;
      setExpanded(open ? [...expanded, value] : expanded.filter((v) => v !== value));
    },
    [expanded, setExpanded],
  );

  const select = React.useCallback(
    (value: string, how: "only" | "toggle" | "range") => {
      const tree = ref.current;
      if (!multiple || how === "only") {
        anchor.current = value;
        setSelected([value]);
      } else if (how === "toggle") {
        anchor.current = value;
        setSelected(
          selected.includes(value) ? selected.filter((v) => v !== value) : [...selected, value],
        );
      } else if (tree) {
        const values = visibleItems(tree).map(valueOf);
        const from = values.indexOf(anchor.current ?? value);
        const to = values.indexOf(value);
        if (from < 0) {
          anchor.current = value;
          setSelected([value]);
        } else {
          setSelected(values.slice(Math.min(from, to), Math.max(from, to) + 1));
        }
      }
    },
    [multiple, selected, setSelected],
  );

  // Tab lands on the item last focused, or else the first selected one, or else the first item:
  // whichever is in reach, outside any closed branch.
  const [tabbable, setTabbable] = React.useState<string | null>(null);
  React.useLayoutEffect(() => {
    const tree = ref.current;
    if (!tree) return;
    const values = visibleItems(tree).map(valueOf);
    const next =
      [focused, ...selected].find((value) => value != null && values.includes(value)) ??
      values[0] ??
      null;
    if (next !== tabbable) setTabbable(next);
  }, [focused, selected, expanded, tabbable, children]);

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event);
    const tree = ref.current;
    const item = event.target as HTMLElement;
    if (event.defaultPrevented || !tree || item.getAttribute("role") !== "treeitem") return;
    const items = visibleItems(tree);
    const index = items.indexOf(item);
    const value = valueOf(item);
    const branch = item.hasAttribute("aria-expanded");
    const open = item.getAttribute("aria-expanded") === "true";
    const range = multiple && event.shiftKey;

    const move = (to: HTMLElement | undefined) => {
      if (!to) return;
      event.preventDefault();
      to.focus();
      to.scrollIntoView({ block: "nearest" });
      if (range) select(valueOf(to), "range");
    };

    switch (event.key) {
      case "ArrowDown":
        return move(items[index + 1]);
      case "ArrowUp":
        return move(items[index - 1]);
      case "Home":
        return move(items[0]);
      case "End":
        return move(items[items.length - 1]);
      case "ArrowRight":
      case "ArrowLeft": {
        const rtl = getComputedStyle(tree).direction === "rtl";
        const inward = (event.key === "ArrowRight") !== rtl;
        event.preventDefault();
        if (inward) {
          if (branch && !open) setOpen(value, true);
          else if (open) move(items[index + 1]);
        } else if (open) {
          setOpen(value, false);
        } else {
          const parent = item.parentElement?.closest<HTMLElement>('[role="treeitem"]');
          if (parent && tree.contains(parent)) move(parent);
        }
        return;
      }
      case "Enter":
        event.preventDefault();
        select(value, "only");
        if (branch) setOpen(value, !open);
        return;
      case " ":
        event.preventDefault();
        select(value, multiple ? (event.shiftKey ? "range" : "toggle") : "only");
        return;
      case "*": {
        // Opens every branch beside this one.
        event.preventDefault();
        const level = item.getAttribute("aria-level");
        const container = item.parentElement;
        const siblings = [
          ...(container?.querySelectorAll<HTMLElement>(
            `:scope > [role="treeitem"][aria-level="${level}"][aria-expanded]`,
          ) ?? []),
        ].map(valueOf);
        setExpanded([...new Set([...expanded, ...siblings])]);
        return;
      }
    }

    if (multiple && (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "a") {
      event.preventDefault();
      setSelected(items.map(valueOf));
      return;
    }

    // Type-ahead: the next item whose name starts with the letters typed.
    if (event.key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) {
      const now = event.timeStamp;
      const search = typeahead.current;
      search.text = now - search.at > TYPEAHEAD_MS ? event.key : search.text + event.key;
      search.at = now;
      const text = search.text.toLowerCase();
      const name = (el: HTMLElement) =>
        (el.querySelector('[data-slot="tree-view-label"]')?.textContent ?? "").toLowerCase();
      // One letter, or the same one again and again, moves on to the next name it starts;
      // a word stays on the current item while it still matches.
      const cycling = [...text].every((letter) => letter === text[0]);
      const query = cycling ? text[0] : text;
      const start = cycling ? index + 1 : index;
      const ordered = [...items.slice(start), ...items.slice(0, start)];
      const match = ordered.find((el) => name(el).startsWith(query));
      if (match) move(match);
    }
  }

  const context = React.useMemo(
    () => ({ expanded, setOpen, selected, select, tabbable }),
    [expanded, setOpen, selected, select, tabbable],
  );

  return (
    <TreeViewContext.Provider value={context}>
      {/* The tree is reached through its items, one of which takes the Tab: the roving focus. */}
      {/* eslint-disable-next-line jsx-a11y/interactive-supports-focus */}
      <div
        ref={ref}
        role="tree"
        aria-multiselectable={multiple || undefined}
        data-slot="tree-view"
        style={{ "--tree-view-indent": `${INDENT}px`, ...style } as React.CSSProperties}
        className={cn("flex flex-col text-sm", className)}
        onKeyDown={handleKeyDown}
        onFocus={(event) => {
          onFocus?.(event);
          const item = event.target as HTMLElement;
          if (item.getAttribute("role") === "treeitem") setFocused(valueOf(item));
        }}
        {...props}
      >
        <LevelContext.Provider value={1}>{children}</LevelContext.Provider>
      </div>
    </TreeViewContext.Provider>
  );
}

/** A Neume icon asked for at the row's size; anything else as it is, fitted by CSS. */
function sized(icon: React.ReactNode) {
  return React.isValidElement(icon) && typeof icon.type !== "string"
    ? React.cloneElement(icon as React.ReactElement<{ size?: number }>, { size: ICON_SIZE })
    : icon;
}

export interface TreeViewItemProps extends Omit<
  React.ComponentProps<"div">,
  "children" | "onSelect"
> {
  /** What identifies the item in `expanded` and `selected`. Unique in the tree. */
  value: string;
  /** Its name. Plain text reads best: type-ahead searches it. */
  label: React.ReactNode;
  /** An icon before the name. */
  icon?: React.ReactNode;
  /** A short detail after the name: a count, a status. */
  badge?: React.ReactNode;
  /** The items inside. An item with any is a branch, and opens and closes. */
  children?: React.ReactNode;
}

/**
 * One item of the tree. With items inside, it is a branch: a chevron before it turns as it opens,
 * and pressing it opens or closes it, besides selecting it.
 */
export function TreeViewItem({
  value,
  label,
  icon,
  badge,
  children,
  className,
  ...props
}: TreeViewItemProps) {
  const tree = useTreeView("TreeViewItem");
  const level = React.useContext(LevelContext);
  const branch = React.Children.toArray(children).length > 0;
  const open = branch && tree.expanded.includes(value);
  const selected = tree.selected.includes(value);
  const labelId = React.useId();

  const item = {
    role: "treeitem",
    // Named by its row alone: a branch holds its children's names too.
    "aria-labelledby": labelId,
    "aria-level": level,
    "aria-selected": selected,
    "aria-expanded": branch ? open : undefined,
    tabIndex: tree.tabbable === value ? 0 : -1,
    "data-value": value,
    "data-slot": "tree-view-item",
    className: cn(
      "flex flex-col outline-none",
      // The ring is the row's own: the item holds its children too.
      "[&:focus-visible>[data-slot=tree-view-row]]:outline-2 [&:focus-visible>[data-slot=tree-view-row]]:-outline-offset-2 [&:focus-visible>[data-slot=tree-view-row]]:outline-consort-ring",
      className,
    ),
    ...props,
  };

  const row = (
    // The pointer's part of the item: the keyboard's is the tree's, on the focused treeitem.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
    <div
      data-slot="tree-view-row"
      data-selected={selected ? "" : undefined}
      onClick={(event) => {
        if (event.shiftKey) tree.select(value, "range");
        else if (event.metaKey || event.ctrlKey) tree.select(value, "toggle");
        else {
          tree.select(value, "only");
          if (branch) tree.setOpen(value, !open);
        }
      }}
      // Shift and a press would select the page's text from the last press.
      onMouseDown={(event) => {
        if (event.shiftKey) event.preventDefault();
      }}
      style={{ marginInlineStart: `calc(${level - 1} * var(--tree-view-indent))` }}
      className={cn(
        "group/row relative isolate flex h-8 min-w-0 cursor-default items-center gap-1.5 overflow-hidden rounded-consort-md px-2",
        "whitespace-nowrap text-consort-fg-muted select-none",
        "transition-colors duration-150",
        "[@media(hover:hover)]:hover:bg-consort-bg-muted/60 [@media(hover:hover)]:hover:text-consort-fg",
        "data-selected:bg-consort-bg-muted data-selected:font-medium data-selected:text-consort-fg",
      )}
    >
      <PixelGlow strength={0.11} />
      {branch ? (
        <ChevronRight
          size={ICON_SIZE}
          aria-hidden
          data-slot="tree-view-chevron"
          className={cn(
            "shrink-0 text-consort-fg-subtle",
            "[transition:rotate_500ms_var(--consort-ease-spring)] motion-reduce:transition-none",
            "rtl:-scale-x-100",
            open && "rotate-90 rtl:-rotate-90",
          )}
        />
      ) : (
        // A leaf keeps the chevron's room, so names line up across a level.
        <span aria-hidden className="size-4 shrink-0" />
      )}
      {icon != null && (
        <span
          className={cn(
            "grid size-4 shrink-0 place-items-center text-consort-fg-subtle transition-colors duration-150 [&_svg]:size-4",
            "[@media(hover:hover)]:group-hover/row:text-consort-fg",
            selected && "text-consort-fg",
          )}
        >
          {sized(icon)}
        </span>
      )}
      <span id={labelId} data-slot="tree-view-label" className="min-w-0 flex-1 truncate">
        {label}
      </span>
      {badge != null && (
        <span className="shrink-0 font-consort-accent text-xs font-normal text-consort-fg-subtle tabular-nums">
          {badge}
        </span>
      )}
    </div>
  );

  if (!branch) {
    return <div {...item}>{row}</div>;
  }

  return (
    <Collapsible.Root
      open={open}
      onOpenChange={(next) => tree.setOpen(value, next)}
      render={<div />}
      {...item}
    >
      {row}
      <Collapsible.Panel
        role="group"
        data-slot="tree-view-group"
        style={PANEL_REVEAL_VARS as React.CSSProperties}
        className={cn(
          "group/panel relative h-(--collapsible-panel-height) overflow-hidden",
          "transition-[height] duration-(--reveal-in) ease-(--reveal-in-ease)",
          "data-starting-style:h-0 data-ending-style:h-0",
          "data-ending-style:duration-(--panel-out) data-ending-style:ease-consort-in-out",
          // Reduced motion: the branch opens at once, and its items only fade.
          "motion-reduce:transition-none",
        )}
      >
        {/* A thread from the branch's chevron down its children, beside their rows. */}
        <span
          aria-hidden
          data-slot="tree-view-guide"
          style={{ insetInlineStart: `calc(${level - 1} * var(--tree-view-indent) + 15.5px)` }}
          className="absolute inset-y-1 w-px bg-consort-border"
        />
        <div className={cn("flex flex-col", PANEL_CONTENT_REVEAL)}>
          <LevelContext.Provider value={level + 1}>{children}</LevelContext.Provider>
        </div>
      </Collapsible.Panel>
    </Collapsible.Root>
  );
}
