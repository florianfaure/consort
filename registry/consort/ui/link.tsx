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

/**
 * How it tips with the sideways speed, like a card dragged on the Kanban, the side it travels
 * towards dipping: in degrees per px/ms, and at most. Twice the Kanban's: a logo is small, and
 * reads a tip only when it is clear.
 */
const LOGO_SWAY = 14;
const LOGO_SWAY_MAX = 20;
/**
 * How it tilts in depth with the up and down speed, its leading edge leaning away: in degrees per
 * px/ms, and at most. A tilt in depth reads less than a tip in the plane, so it goes further.
 */
const LOGO_PITCH = 30;
const LOGO_PITCH_MAX = 35;
/** The depth its tilt is seen from, in px: close, for a picture about 24 px wide. */
const LOGO_PERSPECTIVE = 120;
/** The tip and the tilt, on the Kanban's swing: quick, a little overshoot as it rights itself. */
const LOGO_SWING = { stiffness: 380, damping: 20, mass: 0.5 };

/** A speed in px/s, turned into an angle: `per` degrees per px/ms, never past `max`. */
const angleFor = (speed: number, per: number, max: number) =>
  Math.max(-max, Math.min(max, (speed / 1000) * per));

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
 * It stays on the pointer, with no delay, and tips with its speed, like a card dragged on the
 * Kanban: towards the left its left side dips, towards the right its right side; up or down it
 * tilts in depth, its leading edge leaning away. Stop and it rights itself. Reduced motion keeps
 * it on the pointer, level.
 */
export function Link({ render, className, children, logo, ...props }: LinkProps) {
  const newTab = props.target === "_blank";
  const [following, setFollowing] = React.useState(false);
  const reduceMotion = useReducedMotion();
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  // The pointer's speed, in px/s, as the Kanban reads it: the angles answer the hand at once,
  // and the swing's spring carries them back to level once the hand stops.
  const rotate = useSpring(
    useTransform(useVelocity(pointerX), (speed) => angleFor(speed, LOGO_SWAY, LOGO_SWAY_MAX)),
    LOGO_SWING,
  );
  // Down, the bottom edge leans away (a negative tilt); up, the top edge.
  const rotateX = useSpring(
    useTransform(useVelocity(pointerY), (speed) => -angleFor(speed, LOGO_PITCH, LOGO_PITCH_MAX)),
    LOGO_SWING,
  );

  const follow = (event: React.PointerEvent<HTMLElement>) => {
    const layer = event.currentTarget.querySelector<HTMLElement>(":scope > [data-slot=link-logo]");
    // A touch has no hover: the picture would show up under the finger as it taps.
    if (!layer || event.pointerType === "touch") return;
    // 8 px right of the hotspot and 16 px under it, so the hand stays whole.
    const nextX = event.clientX + 8;
    const nextY = event.clientY + 16;
    if (!following) {
      // It appears level where the pointer is: the jump from where it last left is no speed.
      pointerX.jump(nextX);
      pointerY.jump(nextY);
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
              <FollowingLogo
                x={pointerX}
                y={pointerY}
                rotate={reduceMotion ? 0 : rotate}
                rotateX={reduceMotion ? 0 : rotateX}
                following={following}
              >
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
 * parent clips or shifts it. Two nodes: the outer one is the layer, the inner one moves, tips and
 * fades. It stays mounted, as a leaving node could not fade.
 */
function FollowingLogo({
  x,
  y,
  rotate,
  rotateX,
  following,
  children,
}: {
  x: MotionValue<number>;
  y: MotionValue<number>;
  rotate: MotionValue<number> | number;
  rotateX: MotionValue<number> | number;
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
        style={{ x, y, rotate, rotateX, transformPerspective: LOGO_PERSPECTIVE }}
        className={cn(
          "absolute top-0 left-0",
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
