"use client";

import * as React from "react";
import { Avatar as BaseAvatar } from "@base-ui/react/avatar";
import { User } from "@neume-icons/react";
import { cn } from "@/lib/utils";
import { REVEAL } from "@/registry/consort/lib/motion-presets";

type Size = "sm" | "md" | "lg";

const curve = (ease: readonly number[]) => `cubic-bezier(${ease.join(", ")})`;

/** The photo comes in with Consort's reveal, in place: it unblurs and fades in. */
const IMAGE_REVEAL = {
  "--reveal-blur": `${REVEAL.blur}px`,
  "--reveal-in": `${REVEAL.enter.duration}s`,
  "--reveal-in-ease": curve(REVEAL.enter.ease),
} as React.CSSProperties;

/**
 * Each size: the avatar, its initials and icon, how far it overlaps the one before it in a
 * group, and how far it moves apart when the group is hovered.
 */
const SIZES: Record<Size, { avatar: string; icon: number; overlap: string; spread: string }> = {
  sm: { avatar: "size-6 text-[0.625rem]", icon: 12, overlap: "-ms-1.5", spread: "3px" },
  md: { avatar: "size-8 text-xs", icon: 16, overlap: "-ms-2", spread: "4px" },
  lg: { avatar: "size-12 text-base", icon: 24, overlap: "-ms-3", spread: "6px" },
};

/** Set by a group: the size of its avatars. */
const AvatarContext = React.createContext<{ size: Size } | null>(null);

/** One or two letters for a name: the first of its first and last words. */
function initialsOf(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "";
  const first = Array.from(words[0])[0] ?? "";
  const last = words.length > 1 ? (Array.from(words[words.length - 1])[0] ?? "") : "";
  return (first + last).toLocaleUpperCase();
}

export interface AvatarProps extends Omit<
  BaseAvatar.Root.Props,
  "className" | "render" | "children"
> {
  /** The photo. While it loads, or if it fails, the initials of `name` show instead. */
  src?: string;
  /** Who it is: the photo's description for assistive tech, and the initials without a photo. */
  name?: string;
  /** `sm` in a list or a field, `md` beside a name, `lg` on a profile. Taken from a group. */
  size?: Size;
  /** Classes for the avatar. */
  className?: string;
}

/**
 * A person, as a round photo. Without a photo, or until it loads, their initials show in the
 * pixel accent; without a name, a person icon. The photo unblurs and fades in once loaded.
 *
 * Built on Base UI's Avatar, which loads the photo and holds the initials until it's ready.
 */
export function Avatar({ src, name, size, className, style, ...props }: AvatarProps) {
  const group = React.useContext(AvatarContext);
  const resolvedSize = size ?? group?.size ?? "md";
  const initials = name ? initialsOf(name) : "";
  return (
    <BaseAvatar.Root
      data-slot="avatar"
      // Named once, for assistive tech, whatever it shows: the photo, the initials or nothing yet.
      role={name ? "img" : undefined}
      aria-label={name}
      aria-hidden={name ? undefined : true}
      style={{ ...IMAGE_REVEAL, ...style }}
      className={cn(
        "relative isolate inline-flex shrink-0 align-middle select-none",
        SIZES[resolvedSize].avatar,
        // In a group, a cut-out in the page's colour parts it from the avatar it covers.
        group &&
          "before:absolute before:-inset-0.5 before:-z-10 before:rounded-full before:bg-consort-bg before:content-['']",
        className,
      )}
      {...props}
    >
      <span
        data-slot="avatar-face"
        className={cn(
          "relative flex size-full items-center justify-center overflow-hidden rounded-full",
          "bg-consort-bg-muted font-consort-accent leading-none text-consort-fg-muted",
          // A hairline inside the edge keeps a pale photo off a pale page.
          "after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:content-['']",
          "after:shadow-[inset_0_0_0_1px_oklch(0_0_0/0.08)] dark:after:shadow-[inset_0_0_0_1px_oklch(1_0_0/0.1)]",
        )}
      >
        {src ? (
          <BaseAvatar.Image
            src={src}
            alt=""
            className={cn(
              "absolute inset-0 size-full object-cover",
              "transition-[opacity,filter] duration-(--reveal-in) ease-(--reveal-in-ease)",
              "data-starting-style:opacity-0 data-starting-style:blur-(--reveal-blur)",
              "motion-reduce:data-starting-style:blur-none",
            )}
          />
        ) : null}
        {/* Held back a moment, so a photo that loads at once doesn't flash the initials first. */}
        <BaseAvatar.Fallback delay={src ? 250 : undefined} aria-hidden>
          {initials || <User size={SIZES[resolvedSize].icon} />}
        </BaseAvatar.Fallback>
      </span>
    </BaseAvatar.Root>
  );
}

export interface AvatarGroupProps extends React.ComponentProps<"div"> {
  /** The size of every avatar in the group. */
  size?: Size;
  /** How many avatars to show; the rest are counted in a last one, such as "+3". */
  max?: number;
}

/**
 * Avatars stacked in a row, each overlapping the one before it, for the people on a document or
 * in a team. Hovered, they move apart a little. Past `max`, the rest are counted in a last avatar.
 * Give it an `aria-label`, such as "Shared with".
 */
export function AvatarGroup({
  size = "md",
  max,
  className,
  style,
  children,
  ...props
}: AvatarGroupProps) {
  const context = React.useMemo(() => ({ size }), [size]);
  const avatars = React.Children.toArray(children).filter(React.isValidElement);
  const shown = max != null && avatars.length > max ? avatars.slice(0, max) : avatars;
  const rest = avatars.length - shown.length;
  const items = [
    ...shown,
    ...(rest > 0
      ? [
          <span
            key="rest"
            role="img"
            aria-label={`${rest} more`}
            className={cn(
              "relative isolate inline-flex shrink-0 select-none",
              SIZES[size].avatar,
              "before:absolute before:-inset-0.5 before:-z-10 before:rounded-full before:bg-consort-bg before:content-['']",
            )}
          >
            <span className="flex size-full items-center justify-center rounded-full bg-consort-bg-muted font-consort-accent leading-none text-consort-fg tabular-nums">
              +{rest}
            </span>
          </span>,
        ]
      : []),
  ];
  return (
    <AvatarContext.Provider value={context}>
      <div
        role="group"
        data-slot="avatar-group"
        style={
          {
            "--avatar-spread": SIZES[size].spread,
            ...style,
          } as React.CSSProperties
        }
        className={cn("group/avatars inline-flex items-center", className)}
        {...props}
      >
        {items.map((item, index) => (
          <span
            key={item.key ?? index}
            style={{ "--i": index } as React.CSSProperties}
            className={cn(
              "inline-flex",
              index > 0 && SIZES[size].overlap,
              // Hovered, the stack fans out from its first avatar, on the house spring.
              "transition-transform duration-500 ease-consort-spring motion-reduce:transition-none",
              "[@media(hover:hover)]:group-hover/avatars:translate-x-[calc(var(--i)*var(--avatar-spread))]",
              "rtl:[@media(hover:hover)]:group-hover/avatars:-translate-x-[calc(var(--i)*var(--avatar-spread))]",
            )}
          >
            {item}
          </span>
        ))}
      </div>
    </AvatarContext.Provider>
  );
}
