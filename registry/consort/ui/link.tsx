"use client";

import * as React from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import {
  type MotionValue,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import { cn } from "@/lib/utils";

/** The logo's lag behind the pointer: soft, a little loose, so it trails like a tag on a string. */
const LOGO_SPRING = { stiffness: 420, damping: 24, mass: 0.6 };
/** How far it leans, in degrees, at full sideways speed: its bottom lags behind, as a hung tag. */
const LOGO_LEAN = 14;
/** The sideways speed, in px/s, at which it leans all the way. */
const LOGO_LEAN_SPEED = 1400;

export interface LinkProps extends useRender.ComponentProps<"a"> {
  /**
   * A small picture of where the link leads, such as a brand's logo: it follows the pointer
   * while it is over the link, below and to the right of the hand. A mouse or a pen only.
   */
  logo?: React.ReactNode;
}

/**
 * A link in running text: the words in the text's colour, over a 2 px line in a soft grey that
 * turns the colour of the text under the pointer or the keyboard focus. It wraps with the text,
 * each line underlined.
 *
 * An `<a>` by default: pass your router's link with `render`, such as `render={<NextLink href="/" />}`.
 *
 * With `target="_blank"` it opens a new tab, so it says so to assistive tech, after its words, and
 * keeps the new page from reaching back into this one (`rel="noopener noreferrer"` unless you set
 * your own `rel`).
 *
 * With a `logo`, the picture goes with the pointer over the link: 8 px to the right of it and
 * 16 px under, so the hand stays whole. It is decoration, hidden from assistive tech, and a
 * finger or the keyboard gets none of it. It is not the house reveal, on purpose: it belongs to
 * the pointer, so it is there at once and fades out where the pointer left it.
 *
 * It trails the pointer on a soft spring and leans with the sideways speed, hung from its top
 * like a tag: sweep right and it swings back, stop and it settles. Reduced motion pins it to the
 * pointer, upright.
 */
export function Link({ render, className, children, logo, ...props }: LinkProps) {
  const newTab = props.target === "_blank";
  const [following, setFollowing] = React.useState(false);
  const reduceMotion = useReducedMotion();
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const x = useSpring(pointerX, LOGO_SPRING);
  const y = useSpring(pointerY, LOGO_SPRING);
  const rotate = useTransform(
    useVelocity(x),
    [-LOGO_LEAN_SPEED, 0, LOGO_LEAN_SPEED],
    [-LOGO_LEAN, 0, LOGO_LEAN],
    { clamp: true },
  );

  const follow = (event: React.PointerEvent<HTMLElement>) => {
    const layer = event.currentTarget.querySelector<HTMLElement>(":scope > [data-slot=link-logo]");
    // A touch has no hover: the picture would show up under the finger as it taps.
    if (!layer || event.pointerType === "touch") return;
    // 8 px right of the hotspot and 16 px under it, so the hand stays whole.
    const nextX = event.clientX + 8;
    const nextY = event.clientY + 16;
    if (!following || reduceMotion) {
      // It appears where the pointer is, not flying in from where it last left.
      for (const value of [pointerX, x]) value.jump(nextX);
      for (const value of [pointerY, y]) value.jump(nextY);
    } else {
      pointerX.set(nextX);
      pointerY.set(nextY);
    }
    if (!layer.matches(":popover-open")) layer.showPopover();
    setFollowing(true);
  };
  return useRender({
    render,
    defaultTagName: "a",
    props: mergeProps<"a">(
      {
        ...{ "data-slot": "link" },
        className: cn(
          "cursor-consort-pointer text-consort-fg box-decoration-clone",
          // The line: a gradient of one colour along the bottom of each line of text, in a grey
          // between the stroke and the strong stroke.
          "bg-linear-to-r bg-no-repeat bg-[position:0_100%] bg-[size:100%_2px]",
          "[--link-line:color-mix(in_oklch,var(--consort-border),var(--consort-border-strong)_20%)] from-(--link-line) to-(--link-line)",
          "hover:from-consort-fg hover:to-consort-fg focus-visible:from-consort-fg focus-visible:to-consort-fg",
          "data-popup-open:from-consort-fg data-popup-open:to-consort-fg",
          "active:from-(--link-line) active:to-(--link-line)",
          "transition-colors duration-(--consort-duration-fast) ease-consort-out motion-reduce:transition-none",
          "outline-2 outline-offset-2 outline-transparent focus-visible:outline-consort-ring",
          className,
        ),
        rel: newTab ? "noopener noreferrer" : undefined,
        ...(logo != null && {
          onPointerMove: follow,
          onPointerLeave: () => setFollowing(false),
        }),
        children: (
          <>
            {children}
            {newTab && <span className="sr-only"> (opens in a new tab)</span>}
            {logo != null && (
              <FollowingLogo x={x} y={y} rotate={reduceMotion ? 0 : rotate} following={following}>
                {logo}
              </FollowingLogo>
            )}
          </>
        ),
      },
      props,
    ),
  });
}

/**
 * The picture that follows the pointer. It sits in the top layer, so no overflow or transformed
 * parent clips or shifts it. Two nodes: the outer one is the layer, the inner one moves (on the
 * spring) and fades. It stays mounted, as a leaving node could not fade.
 */
function FollowingLogo({
  x,
  y,
  rotate,
  following,
  children,
}: {
  x: MotionValue<number>;
  y: MotionValue<number>;
  rotate: MotionValue<number> | number;
  following: boolean;
  children: React.ReactNode;
}) {
  return (
    <span
      popover="manual"
      aria-hidden="true"
      data-slot="link-logo"
      className="pointer-events-none fixed inset-0 m-0 size-full overflow-visible border-0 bg-transparent p-0"
    >
      <motion.span
        data-state={following ? "open" : "closed"}
        style={{ x, y, rotate }}
        className={cn(
          "absolute top-0 left-0 origin-top",
          "hidden data-[state=open]:flex",
          "opacity-0 transition-[opacity,display] transition-discrete duration-(--consort-duration-fast) ease-consort-out",
          "data-[state=open]:opacity-100 data-[state=open]:duration-0",
          "motion-reduce:transition-none",
        )}
      >
        {children}
      </motion.span>
    </span>
  );
}
