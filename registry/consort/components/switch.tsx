"use client";

import * as React from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
  type Transition,
} from "motion/react";
import { cn } from "@/lib/utils";
import { playSound } from "@/registry/consort/lib/sounds";
import { REVEAL } from "@/registry/consort/lib/motion-presets";

type Size = "sm" | "md";

/**
 * The toggle is two edges on two springs. The leading edge leaves at once and lands without
 * bounce; the trailing edge waits 60 ms, then follows on a looser spring and overshoots: the
 * thumb stretches by about half its width on the way, then squashes against the end.
 */
const LEAD: Transition = { type: "spring", bounce: 0, duration: 0.32 };
const TRAIL: Transition = { type: "spring", bounce: 0.45, duration: 0.6, delay: 0.06 };
/** The stretch under a press: fast enough to show on a quick click. */
const PRESS: Transition = { type: "spring", bounce: 0, duration: 0.15 };
/** Letting go without toggling: a short spring with some give. */
const GIVE: Transition = { type: "spring", bounce: 0.35, duration: 0.35 };
/** How far a pointer travels on the track before a press becomes a drag, in px. */
const DRAG_THRESHOLD = 3;
/** The most the thumb can squash against either end when pulled past it, in px. */
const ELASTIC_LIMIT = 4;
/** The gap between the track and the thumb, in px. */
const INSET = 2;
/** Spam it, this many toggles within SPAM_WINDOW_MS, and it breaks for BROKEN_MS. */
const SPAM_TOGGLES = 7;
const SPAM_WINDOW_MS = 2000;
const BROKEN_MS = 2000;
/**
 * Once the last toggle has landed, the thumb shrinks away into a few pixels, like a vanishing
 * act. Two seconds later it comes back the way content reveals on scroll: rising, unblurring,
 * fading in.
 */
const BREAK_DELAY_MS = 260;
const VANISH: Transition = { duration: 0.32, ease: [0.55, 0, 1, 0.45] };
/** Consort's reveal, at the scale of a 20 px thumb. */
const REAPPEAR_LIFT = REVEAL.lift * 0.75;
const REAPPEAR_BLUR = REVEAL.blur / 2;
/** How many pixels the thumb turns into, their size and how long they drift, in px and ms. */
const DUST = 12;
const DUST_SIZE = 2;
const DUST_MS = 520;

/** iOS-style rubber band: follows the pull at first, then resists, never past the limit. */
function rubberBand(distance: number) {
  return (1 - 1 / ((distance * 0.55) / ELASTIC_LIMIT + 1)) * ELASTIC_LIMIT;
}

const SIZES: Record<
  Size,
  { track: string; label: string; thumb: number; travel: number; stretch: number }
> = {
  sm: { track: "h-5 w-8", label: "gap-2", thumb: 16, travel: 12, stretch: 2 },
  md: { track: "h-6 w-10", label: "gap-2.5", thumb: 20, travel: 16, stretch: 3 },
};

export interface SwitchProps extends Omit<
  React.ComponentPropsWithoutRef<"input">,
  "type" | "size" | "checked" | "defaultChecked" | "children"
> {
  /** Whether the switch is on, when you control it. */
  checked?: boolean;
  /** Whether the switch starts on, when you don't. */
  defaultChecked?: boolean;
  /** Called with the new state on click, Space, or the end of a drag. */
  onCheckedChange?: (checked: boolean) => void;
  /** `sm` for dense lists and toolbars, `md` everywhere else. */
  size?: Size;
  /** The label, shown after the switch. Without one, pass an `aria-label`. */
  children?: React.ReactNode;
}

/**
 * A switch that turns one setting on or off.
 *
 * Built on a native checkbox with `role="switch"`: Space, focus, forms and screen readers work
 * as they do for any switch. The thumb is two edges driven by Motion values: it stretches
 * toward the other side under a press, travels like a drop of liquid, follows a finger or a
 * cursor across the track and squashes against either end. The "on" colour spreads from the
 * thumb, so it follows a drag too. Spam it and it breaks: the track rattles, the thumb drops
 * flat, and it ignores input for two seconds before popping back. Props other than the ones
 * below go to the input; `className` styles the label that wraps everything.
 */
export function Switch({
  checked: checkedProp,
  defaultChecked = false,
  onCheckedChange,
  size = "md",
  disabled = false,
  className,
  children,
  onChange,
  onKeyDown,
  onKeyUp,
  onBlur,
  ...props
}: SwitchProps) {
  const isControlled = checkedProp !== undefined;
  const [uncontrolled, setUncontrolled] = React.useState(defaultChecked);
  const checked = isControlled ? checkedProp : uncontrolled;
  const reduceMotion = useReducedMotion() ?? false;
  const { thumb, travel, stretch } = SIZES[size];
  const end = travel + thumb;

  // The thumb's two edges, in px from the inner left of the track.
  const left = useMotionValue(checked ? travel : 0);
  const right = useMotionValue(checked ? end : thumb);
  /** 0 in place, 1 vanished: the broken easter egg. */
  const vanish = useMotionValue(0);
  const thumbElement = React.useRef<HTMLSpanElement>(null);
  const [dragging, setDragging] = React.useState(false);
  const [broken, setBroken] = React.useState(false);

  // Read by window listeners, which outlive the render that registered them.
  const latest = React.useRef({
    checked,
    pressed: false,
    /** Who pressed: the blur that follows a click on the label must not release a pointer press. */
    pressedBy: "pointer" as "pointer" | "key",
    broken: false,
    reduceMotion,
    onCheckedChange,
    isControlled,
  });
  React.useLayoutEffect(() => {
    Object.assign(latest.current, { checked, reduceMotion, onCheckedChange, isControlled });
  });

  const commit = React.useCallback((next: boolean) => {
    const current = latest.current;
    if (next === current.checked) return;
    if (!current.isControlled) setUncontrolled(next);
    playSound(next ? "toggleOn" : "toggleOff");
    current.onCheckedChange?.(next);
  }, []);

  /**
   * Moves the edges to where the state and the press say the thumb rests: its far edge stays
   * on the wall and, pressed, the near one reaches toward the other side. `toggle` sends the
   * edges off on their two springs, `press` stretches, `give` lets go.
   */
  const settle = React.useCallback(
    (kind: "toggle" | "press" | "give" | "jump") => {
      const { checked: on, pressed, reduceMotion: calm } = latest.current;
      const reach = calm || !pressed ? 0 : stretch;
      const l = on ? travel - reach : 0;
      const r = on ? end : thumb + reach;
      if (kind === "jump" || calm) {
        left.jump(l);
        right.jump(r);
      } else if (kind === "toggle") {
        animate(left, l, on ? TRAIL : LEAD);
        animate(right, r, on ? LEAD : TRAIL);
      } else {
        const transition = kind === "press" ? PRESS : GIVE;
        animate(left, l, transition);
        animate(right, r, transition);
      }
    },
    [stretch, travel, end, thumb, left, right],
  );

  const press = (by: "pointer" | "key") => {
    if (latest.current.pressed || latest.current.broken) return;
    latest.current.pressed = true;
    latest.current.pressedBy = by;
    settle("press");
  };

  /**
   * Lets go of a press. A click usually follows within the same task and toggles: the thumb
   * then leaves from its stretched shape instead of shrinking first. If no toggle comes, the
   * stretch is released a moment later.
   */
  const toggles = React.useRef(0);
  const release = () => {
    latest.current.pressed = false;
    const before = toggles.current;
    window.setTimeout(() => {
      if (toggles.current === before && !latest.current.pressed) settle("give");
    }, 40);
  };

  // Spammed, it breaks: the track rattles, the thumb drops flat and input is ignored for a
  // while, then the thumb pops back into shape.
  const track = React.useRef<HTMLSpanElement>(null);
  const breakTimers = React.useRef<number[]>([]);
  /** Where the thumb rests, in px inside the track. */
  const thumbBox = () => {
    const l = latest.current.checked ? travel : 0;
    return { x: INSET + l, y: INSET, width: thumb, height: thumb };
  };
  React.useEffect(() => () => breakTimers.current.forEach((id) => window.clearTimeout(id)), []);
  const breakDown = React.useCallback(() => {
    latest.current.broken = true;
    latest.current.pressed = false;
    setBroken(true);
    const box = thumbBox();
    const ink = thumbElement.current ? getComputedStyle(thumbElement.current).backgroundColor : "";
    if (track.current && box) dust(track.current, box, ink);
    animate(vanish, 1, VANISH);
    breakTimers.current.push(
      window.setTimeout(() => {
        vanish.jump(0);
        thumbElement.current?.animate(
          [
            { opacity: 0, translate: `0 ${REAPPEAR_LIFT}px`, filter: `blur(${REAPPEAR_BLUR}px)` },
            { opacity: 1, translate: "0 0", filter: "blur(0)" },
          ],
          {
            duration: REVEAL.enter.duration * 1000,
            easing: `cubic-bezier(${REVEAL.enter.ease.join(", ")})`,
          },
        );
        latest.current.broken = false;
        setBroken(false);
      }, BROKEN_MS),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps -- thumbBox only reads refs and values.
  }, [vanish]);

  // A new state sends the thumb across; a new size puts it in place at once.
  const shown = React.useRef(checked);
  const history = React.useRef<number[]>([]);
  React.useLayoutEffect(() => {
    // Compared with the last state drawn, so a re-run of the effect (StrictMode) isn't a toggle.
    if (shown.current === checked) {
      settle("jump");
      return;
    }
    shown.current = checked;
    toggles.current++;
    settle("toggle");
    const now = performance.now();
    history.current = [...history.current.filter((t) => now - t < SPAM_WINDOW_MS), now];
    if (history.current.length < SPAM_TOGGLES || latest.current.reduceMotion) return;
    history.current = [];
    latest.current.broken = true;
    breakTimers.current.push(window.setTimeout(breakDown, BREAK_DELAY_MS));
  }, [checked, settle, breakDown]);
  React.useLayoutEffect(() => settle("jump"), [size, settle]);

  // Dragging the thumb. Move and release are heard on the window from the press on, so a
  // release anywhere ends the gesture, and every end lands the thumb on a side.
  const drag = React.useRef<{ startX: number; from: number; active: boolean } | null>(null);
  const stopListening = React.useRef<(() => void) | null>(null);
  React.useEffect(() => () => stopListening.current?.(), []);

  const dragTo = (clientX: number) => {
    const current = drag.current;
    if (!current) return;
    const dx = clientX - current.startX;
    if (!current.active) {
      if (Math.abs(dx) < DRAG_THRESHOLD) return;
      current.active = true;
      setDragging(true);
      left.stop();
      right.stop();
      document.documentElement.style.setProperty("user-select", "none");
      document.documentElement.style.setProperty("-webkit-user-select", "none");
    }
    const width = thumb + (latest.current.reduceMotion ? 0 : stretch);
    const max = end - width;
    const wanted = current.from + dx;
    // Past either end the thumb stays in the track and squashes, the harder the pull.
    const x = Math.min(Math.max(wanted, 0), max);
    if (wanted < 0) {
      left.set(0);
      right.set(width - rubberBand(-wanted));
    } else if (wanted > max) {
      left.set(max + rubberBand(wanted - max));
      right.set(end);
    } else {
      left.set(x);
      right.set(x + width);
    }
  };

  const finishDrag = () => {
    stopListening.current?.();
    const current = drag.current;
    drag.current = null;
    if (!current?.active) {
      // A plain press: the label's click does the toggling.
      release();
      return;
    }
    latest.current.pressed = false;
    setDragging(false);
    document.documentElement.style.removeProperty("user-select");
    document.documentElement.style.removeProperty("-webkit-user-select");
    // A release over the switch makes the browser click its label, which would toggle again:
    // the drag already decided. That click is cancelled on its way down, before the label sees
    // it. Released elsewhere, no click comes, and the listener goes after a moment.
    const swallow = (click: MouseEvent) => {
      click.preventDefault();
      click.stopPropagation();
    };
    window.addEventListener("click", swallow, { capture: true, once: true });
    window.setTimeout(() => window.removeEventListener("click", swallow, { capture: true }), 50);
    const next = (left.get() + right.get()) / 2 > end / 2;
    if (next !== latest.current.checked) commit(next);
    else settle("toggle");
  };

  const onPointerDown = (event: React.PointerEvent<HTMLLabelElement>) => {
    if (disabled || event.button !== 0 || latest.current.broken) return;
    stopListening.current?.();
    const { pointerId } = event;
    const onTrack = track.current?.contains(event.target as Node) ?? false;
    // Only a press on the track can drag; one on the label text just presses.
    drag.current = {
      startX: event.clientX,
      from: latest.current.checked ? end - thumb - (latest.current.reduceMotion ? 0 : stretch) : 0,
      active: false,
    };
    press("pointer");

    const onMove = (move: PointerEvent) => {
      if (onTrack && move.pointerId === pointerId) dragTo(move.clientX);
    };
    const onEnd = (up: PointerEvent) => {
      if (up.pointerId === pointerId) finishDrag();
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onEnd);
    window.addEventListener("pointercancel", onEnd);
    window.addEventListener("blur", finishDrag);
    stopListening.current = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onEnd);
      window.removeEventListener("pointercancel", onEnd);
      window.removeEventListener("blur", finishDrag);
      stopListening.current = null;
    };
  };

  return (
    <label
      data-slot="switch"
      data-state={checked ? "checked" : "unchecked"}
      data-disabled={disabled ? "" : undefined}
      data-dragging={dragging ? "" : undefined}
      data-broken={broken ? "" : undefined}
      className={cn(
        "group/switch inline-flex cursor-consort-pointer items-center text-sm text-consort-fg select-none",
        "data-disabled:cursor-not-allowed data-disabled:opacity-50 data-broken:cursor-not-allowed",
        SIZES[size].label,
        className,
      )}
      onPointerDown={onPointerDown}
    >
      <input
        type="checkbox"
        role="switch"
        className="sr-only"
        checked={checked}
        disabled={disabled}
        onChange={(event) => {
          // Broken, it ignores input: React puts the box back to the current state.
          if (latest.current.broken) return;
          onChange?.(event);
          commit(event.target.checked);
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          // Space toggles on release, natively: held, the thumb stretches as under a finger.
          if (event.key === " " && !event.repeat) press("key");
        }}
        onKeyUp={(event) => {
          onKeyUp?.(event);
          if (event.key === " " && latest.current.pressed) release();
        }}
        onBlur={(event) => {
          onBlur?.(event);
          // Only a held Space is let go on blur. A click on the label blurs the input on press,
          // and must keep its stretch.
          if (latest.current.pressed && latest.current.pressedBy === "key") {
            latest.current.pressed = false;
            settle("give");
          }
        }}
        {...props}
      />
      <span
        ref={track}
        aria-hidden
        className={cn(
          "relative inline-block shrink-0 touch-pan-y rounded-full",
          // Off, a see-through grey: a step off any ground, the page's or a raised panel's, in
          // light and dark alike.
          "bg-[color-mix(in_oklch,var(--consort-border-strong)_35%,transparent)]",
          "transition-[background-color,outline-offset,outline-color] duration-200 ease-consort-out",
          // Hover darkens the track a notch.
          "[@media(hover:hover)]:group-[:hover:not([data-disabled])]/switch:bg-[color-mix(in_oklch,var(--consort-border-strong)_46%,transparent)]",
          // The focus ring arrives: it closes in from further out as it fades in.
          "outline-2 outline-offset-4 outline-transparent group-has-[:focus-visible]/switch:outline-offset-2 group-has-[:focus-visible]/switch:outline-consort-ring",
          // A larger invisible hit area, so the small size stays easy to grab.
          "after:absolute after:-inset-1.5 after:content-['']",
          SIZES[size].track,
        )}
      >
        <Fill left={left} right={right} thumb={thumb} travel={travel} stretch={stretch} />
        <Thumb
          ref={thumbElement}
          left={left}
          right={right}
          vanish={vanish}
          thumb={thumb}
          end={end}
        />
      </span>
      {children}
    </label>
  );
}

/** The "on" colour: a disc centred on the thumb, as large as the thumb is far along. */
function Fill({
  left,
  right,
  thumb,
  travel,
  stretch,
}: {
  left: MotionValue<number>;
  right: MotionValue<number>;
  thumb: number;
  travel: number;
  stretch: number;
}) {
  const clipPath = useTransform(() => {
    const center = (left.get() + right.get()) / 2;
    // Measured between the two pressed positions, so a press on either side doesn't move the
    // colour: none under a press when off, all of it under a press when on.
    const from = (thumb + stretch) / 2;
    const to = travel + thumb - (thumb + stretch) / 2;
    const progress = Math.min(Math.max((center - from) / (to - from), 0), 1);
    // Large enough at the far end to cover the whole track from the thumb's centre.
    const radius = progress * (travel + thumb + INSET * 2) * 1.25;
    return `circle(${radius.toFixed(2)}px at ${(center + INSET).toFixed(2)}px 50%)`;
  });

  return (
    <motion.span
      style={{ clipPath }}
      className={cn(
        "pointer-events-none absolute inset-0 rounded-full bg-consort-bg-inverse transition-[background-color] duration-200 ease-consort-out",
        "[@media(hover:hover)]:group-[:hover:not([data-disabled])]/switch:bg-[color-mix(in_oklch,var(--consort-bg-inverse),var(--consort-bg)_18%)]",
      )}
    />
  );
}

/** The thumb, drawn between its two edges and never outside the track. Broken, it shrinks away. */
function Thumb({
  ref,
  left,
  right,
  vanish,
  thumb,
  end,
}: {
  ref: React.Ref<HTMLSpanElement>;
  left: MotionValue<number>;
  right: MotionValue<number>;
  vanish: MotionValue<number>;
  thumb: number;
  end: number;
}) {
  const x = useTransform(() => Math.min(Math.max(left.get(), 0), end));
  const width = useTransform(
    () => Math.min(right.get(), end) - Math.min(Math.max(left.get(), 0), end),
  );
  const scale = useTransform(() => 1 - vanish.get());

  return (
    <motion.span
      ref={ref}
      style={{ x, width, scale, height: thumb, top: INSET, left: INSET }}
      className={cn(
        "pointer-events-none absolute rounded-full",
        "transition-[background-color] duration-200 ease-consort-out",
        // Off, always a light thumb, as on iOS: the inverse ink, lifted to 0.92 lightness at least.
        // On, the inverse ink itself, against the inverse track.
        "bg-[oklch(from_var(--consort-fg-inverse)_max(l,0.92)_c_h)] group-data-[state=checked]/switch:bg-consort-fg-inverse",
      )}
    />
  );
}

/**
 * The vanishing act: square pixels in the thumb's colour, scattered over where it rests, that
 * drift up and away as the thumb shrinks. They move in pixel steps, never glide.
 */
function dust(
  track: HTMLElement,
  box: { x: number; y: number; width: number; height: number },
  color: string,
) {
  const cx = box.x + box.width / 2;
  for (let i = 0; i < DUST; i++) {
    const snap = (value: number) => Math.round(value / DUST_SIZE) * DUST_SIZE;
    const px = snap(box.x + Math.random() * (box.width - DUST_SIZE));
    const py = snap(box.y + Math.random() * (box.height - DUST_SIZE));
    const dx = snap((px - cx) * 0.35 + (Math.random() - 0.5) * 4);
    const dy = snap(-2 - Math.random() * 6);
    const bit = document.createElement("span");
    Object.assign(bit.style, {
      position: "absolute",
      left: `${px}px`,
      top: `${py}px`,
      width: `${DUST_SIZE}px`,
      height: `${DUST_SIZE}px`,
      background: color,
      pointerEvents: "none",
    });
    track.append(bit);
    const here = { transform: "translate(0, 0)", opacity: 1 };
    bit
      .animate(
        [here, { ...here, offset: 0.2 }, { transform: `translate(${dx}px, ${dy}px)`, opacity: 0 }],
        {
          duration: DUST_MS,
          delay: Math.random() * 160,
          easing: "steps(5, end)",
          fill: "backwards",
        },
      )
      .finished.then(
        () => bit.remove(),
        () => bit.remove(),
      );
  }
}
