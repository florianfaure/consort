import * as React from "react";
import { cn } from "@/lib/utils";
import { Kbd, shortcutKeys } from "@/registry/consort/ui/kbd";
import { PixelGlow } from "@/registry/consort/ui/pixel-glow";

/**
 * The item of a list in a panel: a menu's action, a select's option, a command. The Dropdown
 * Menu, the Context Menu, the Select, the Combobox and the Command Menu draw theirs with it, so an
 * item looks and reads the same in each. It holds no behaviour: each component wraps it in its
 * own Base UI item, which brings the keyboard, the highlight and the ARIA.
 *
 * The chosen item, a checked option or a selected one, is set in the stronger weight. No dot, no
 * fill: the fill is the highlight's, which follows the pointer and the arrow keys.
 */
export const LIST_ITEM = cn(
  // `isolate` and `overflow-hidden` keep the item's pixels inside it, over the highlight.
  "relative isolate flex min-h-8 cursor-default items-center gap-2 overflow-hidden rounded-consort-sm px-2 py-1.5 outline-none select-none",
  "data-disabled:pointer-events-none data-disabled:opacity-50",
  "[&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-consort-fg-subtle",
  // Chosen: a checked menu option, a selected select or combobox option.
  "data-checked:font-semibold data-selected:font-semibold",
);

/** The icons' size, in px: Neume draws each size on its own grid, so it is asked for, not scaled. */
const ICON_SIZE = 16;

/** A Neume icon asked for at the item's size; anything else as it is, fitted by CSS. */
function sized(icon: React.ReactNode) {
  return React.isValidElement(icon) && typeof icon.type !== "string"
    ? React.cloneElement(icon as React.ReactElement<{ size?: number }>, { size: ICON_SIZE })
    : icon;
}

export interface ListItemSlots {
  /** An icon before the label. */
  icon?: React.ReactNode;
  /** An icon after the label, before the shortcut: an arrow out, a lock, a status. */
  iconEnd?: React.ReactNode;
  /**
   * A keyboard shortcut at the end, written as people read it, `"⌘⇧P"`, or one key per cap,
   * `["Ctrl", "K"]`. Each key is a Kbd. It only shows the keys: listening for them is yours.
   */
  shortcut?: string | readonly string[];
  /** A line under the label, in the quieter ink: what the item does, or a detail. */
  description?: React.ReactNode;
}

export interface ListItemContentProps extends ListItemSlots {
  /** The label. */
  children?: React.ReactNode;
  /** How brightly pixels light under the pointer; `0` for none. */
  glow?: number;
  /** Something after everything else, such as a submenu's chevron or a select's check. */
  end?: React.ReactNode;
}

/**
 * What an item shows, in order: the pixel glow, an icon, the label and its description, an icon,
 * the shortcut, and whatever comes last. Every part but the label is optional.
 */
export function ListItemContent({
  icon,
  iconEnd,
  shortcut,
  description,
  children,
  glow = 0.11,
  end,
}: ListItemContentProps) {
  const keys = typeof shortcut === "string" ? shortcutKeys(shortcut) : shortcut;
  return (
    <>
      {glow > 0 && <PixelGlow strength={glow} />}
      {sized(icon)}
      <span data-slot="list-item-label" className="flex min-w-0 flex-1 flex-col">
        <span className="flex min-w-0 items-center gap-2 truncate">{children}</span>
        {description != null && (
          <span
            data-slot="list-item-description"
            className="text-xs font-normal text-pretty text-consort-fg-subtle"
          >
            {description}
          </span>
        )}
      </span>
      {sized(iconEnd)}
      {keys?.length ? (
        <span data-slot="list-item-shortcut" className="flex shrink-0 items-center gap-0.5 pl-2">
          {keys.map((key, index) => (
            // On the highlight, which is the keys' own grey, they take the page's colour.
            <Kbd key={index} className="in-data-highlighted:bg-consort-bg">
              {key}
            </Kbd>
          ))}
        </span>
      ) : null}
      {end}
    </>
  );
}
