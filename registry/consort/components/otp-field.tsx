"use client";

import * as React from "react";
import { OTPField as BaseOTPField } from "@base-ui/react/otp-field";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { REVEAL, reveal } from "@/registry/consort/lib/motion-presets";
import { PixelGlow } from "@/registry/consort/ui/pixel-glow";

/** How brightly the pixels light up under the pointer, on a slot. */
const GLOW = 0.11;

/**
 * The light that crosses the slots while the code is checked, each slot a beat after the one
 * before: a pass, then a short rest, again until the result comes.
 */
const PASS_MS = 900;
const REST = 0.22;
const STAGGER_MS = 60;

type Status = "valid" | "invalid";

/** One step of the light, from 1 to 4: a quarter of the peak each, in the page's ink. */
const step = (n: number) =>
  `color-mix(in oklch, var(--consort-fg) calc(var(--otp-peak) * ${n * 25}%), transparent)`;

/** Each result: the colour of the slots' stroke and halo. */
const STATUS: Record<Status, string> = {
  valid:
    "border-consort-positive hover:border-consort-positive has-[input:focus]:border-consort-positive has-[input:focus]:ring-consort-positive/20",
  invalid:
    "border-consort-negative hover:border-consort-negative has-[input:focus]:border-consort-negative has-[input:focus]:ring-consort-negative/20",
};

/**
 * The light, a band of pixels the PixelGlow's size: 2 px squares 1 px apart, cut by a mask, lit in
 * four steps from the band's edges to its middle. It sits just before its slot at 100 % and just
 * past it at 0 %.
 */
const PIXEL_SHINE: React.CSSProperties = {
  backgroundImage: `linear-gradient(90deg, transparent 30%, ${step(1)} 30% 35%, ${step(2)} 35% 40%, ${step(3)} 40% 45%, ${step(4)} 45% 55%, ${step(3)} 55% 60%, ${step(2)} 60% 65%, ${step(1)} 65% 70%, transparent 70%)`,
  backgroundSize: "300% 100%",
  backgroundRepeat: "no-repeat",
  backgroundPosition: "100% 0",
  maskImage:
    "linear-gradient(90deg, #000 2px, transparent 2px), linear-gradient(#000 2px, transparent 2px)",
  maskSize: "3px 3px",
  maskPosition: "center",
  maskComposite: "intersect",
};

export interface OTPFieldProps extends Omit<
  BaseOTPField.Root.Props,
  "className" | "render" | "children" | "length"
> {
  /** How many characters the code has. Six or more split into two halves. */
  length?: number;
  /**
   * The code once checked. Until it is set, a band of pixels keeps crossing the complete code.
   * Then `valid`: the slots turn green and hop, one after the other; `invalid`: they turn red and
   * the row shakes. Clear it as the code changes.
   */
  status?: Status;
  /** Classes for the row of slots. */
  className?: string;
  /** The field's name for assistive tech, such as "Verification code". */
  "aria-label"?: string;
}

/**
 * Boxes for a one-time code, one character each, in the pixel accent. Each character rises into
 * its box as it is typed, the caret blinks in the box that waits, and pasting the code fills them
 * all at once. Complete, a band of pixels crosses the boxes while the code is checked; then,
 * accepted, they turn green and hop, and refused, they turn red and shake.
 *
 * Built on Base UI's OTP Field: the focus moving from box to box, paste, autofill from a text
 * message, the arrow keys and backspace come from there.
 */
export function OTPField({
  length = 6,
  status,
  className,
  "aria-label": ariaLabel = "Verification code",
  value: valueProp,
  defaultValue = "",
  onValueChange,
  onValueComplete,
  mask = false,
  ...props
}: OTPFieldProps) {
  const reduceMotion = useReducedMotion() ?? false;
  const scope = React.useRef<HTMLDivElement>(null);
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue);
  const value = valueProp ?? uncontrolled;
  const [focused, setFocused] = React.useState<number | null>(null);
  const labelId = React.useId();

  // Checking: from the moment the code is complete until its status comes, the light keeps
  // crossing the slots.
  const waves = React.useRef<Animation[]>([]);
  const [checking, setChecking] = React.useState(false);
  const shown = checking ? undefined : status;

  const stopWaves = () => {
    waves.current.forEach((wave) => wave.cancel());
    waves.current = [];
    setChecking(false);
  };

  const startWaves = () => {
    const root = scope.current;
    stopWaves();
    if (!root || reduceMotion) return;
    const [from, to] = getComputedStyle(root).direction === "rtl" ? ["0%", "100%"] : ["100%", "0%"];
    const lights = root.querySelectorAll<HTMLElement>("[data-slot=otp-field-shine]");
    waves.current = Array.from(lights, (light, index) =>
      light.animate(
        [
          { backgroundPosition: `${from} 0`, opacity: 1, easing: "cubic-bezier(0.45, 0, 0.55, 1)" },
          { backgroundPosition: `${to} 0`, opacity: 1, offset: 1 - REST },
          { backgroundPosition: `${to} 0`, opacity: 1 },
        ],
        { duration: PASS_MS, delay: index * STAGGER_MS, iterations: Infinity },
      ),
    );
    setChecking(true);
  };

  // The status is in: the light leaves at once, as fast as Consort's reveal leaves, then the
  // status shows.
  React.useEffect(() => {
    if (!checking || !status) return;
    const running = waves.current;
    const fades = Array.from(
      scope.current?.querySelectorAll<HTMLElement>("[data-slot=otp-field-shine]") ?? [],
      (light) =>
        light.animate([{ opacity: 0 }], {
          duration: REVEAL.exit.duration * 1000,
          easing: `cubic-bezier(${REVEAL.exit.ease.join(", ")})`,
          fill: "forwards",
        }),
    );
    Promise.all(fades.map((fade) => fade.finished))
      .then(() => {
        fades.forEach((fade) => fade.cancel());
        if (waves.current === running) stopWaves();
      })
      .catch(() => {});
  }, [checking, status]);

  // Shown: accepted, the slots hop, one after the other; refused, the row shakes.
  const previous = React.useRef(shown);
  React.useEffect(() => {
    const was = previous.current;
    previous.current = shown;
    const root = scope.current;
    if (!shown || shown === was || reduceMotion || !root) return;
    if (shown === "invalid") {
      root.animate(
        { transform: [0, -6, 6, -4, 4, -2, 0].map((x) => `translateX(${x}px)`) },
        { duration: 400, easing: "ease-out" },
      );
      return;
    }
    root.querySelectorAll<HTMLElement>("[data-slot=otp-field-slot]").forEach((slot, index) => {
      slot.animate(
        [
          { transform: "translateY(0)" },
          { transform: "translateY(-4px)", offset: 0.35, easing: "ease-in-out" },
          { transform: "translateY(0)" },
        ],
        { duration: 420, delay: index * STAGGER_MS, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
      );
    });
  }, [shown, reduceMotion]);

  const half = length >= 6 && length % 2 === 0 ? length / 2 : null;

  return (
    <BaseOTPField.Root
      ref={scope}
      data-slot="otp-field"
      length={length}
      mask={mask}
      value={valueProp}
      defaultValue={defaultValue}
      onValueChange={(next, details) => {
        if (valueProp === undefined) setUncontrolled(next);
        if (next.length < length) stopWaves();
        onValueChange?.(next, details);
      }}
      onValueComplete={(next, details) => {
        startWaves();
        onValueComplete?.(next, details);
      }}
      aria-label={ariaLabel}
      className={cn(
        "flex w-fit items-center gap-2 [--otp-peak:0.22] dark:[--otp-peak:0.3]",
        className,
      )}
      {...props}
    >
      {Array.from({ length }, (_, index) => (
        <React.Fragment key={index}>
          {half !== null && index === half && (
            <BaseOTPField.Separator
              data-slot="otp-field-separator"
              className="mx-1 h-0.5 w-2.5 shrink-0 rounded-full bg-consort-border-strong/60"
            />
          )}
          <Slot
            char={value[index]}
            mask={mask}
            status={shown}
            waiting={focused === index && !value[index]}
            reduceMotion={reduceMotion}
            label={`Character ${index + 1} of ${length}`}
            labelId={`${labelId}-${index}`}
            onFocus={() => setFocused(index)}
            onBlur={() => setFocused((current) => (current === index ? null : current))}
          />
        </React.Fragment>
      ))}
    </BaseOTPField.Root>
  );
}

/**
 * One box: the real input, its text hidden, under the character drawn over it, which rises in
 * with Consort's reveal. While it waits for a character, a caret blinks in it.
 */
function Slot({
  char,
  mask,
  status,
  waiting,
  reduceMotion,
  label,
  labelId,
  onFocus,
  onBlur,
}: {
  char: string | undefined;
  mask: boolean;
  status: Status | undefined;
  waiting: boolean;
  reduceMotion: boolean;
  label: string;
  labelId: string;
  onFocus: () => void;
  onBlur: () => void;
}) {
  return (
    <div
      data-slot="otp-field-slot"
      className={cn(
        "relative isolate grid h-12 w-10 shrink-0 place-items-center overflow-hidden rounded-consort-lg",
        "border border-consort-border bg-consort-bg text-lg text-consort-fg",
        "transition-[border-color,box-shadow] duration-200 ease-consort-out",
        "hover:border-consort-border-strong/50",
        "has-[input:focus]:border-consort-border-strong has-[input:focus]:ring-3 has-[input:focus]:ring-consort-ring/10",
        "has-[input:disabled]:cursor-not-allowed has-[input:disabled]:opacity-50",
        status && STATUS[status],
        // Typing, the pixels step aside.
        "has-[input:focus]:[&>[data-slot=pixel-glow]]:opacity-0",
      )}
    >
      <PixelGlow strength={GLOW} />
      {/* Base UI skips `aria-label` on the first box: each box is named by this text instead. */}
      <span id={labelId} hidden>
        {label}
      </span>
      <BaseOTPField.Input
        data-slot="otp-field-input"
        aria-labelledby={labelId}
        aria-invalid={status === "invalid" || undefined}
        onFocus={onFocus}
        onBlur={onBlur}
        className="absolute inset-0 size-full cursor-text bg-transparent text-center text-transparent caret-transparent outline-none selection:bg-transparent"
      />
      <span
        aria-hidden
        className="pointer-events-none col-start-1 row-start-1 font-consort-accent leading-none"
      >
        <AnimatePresence initial={false} mode="popLayout">
          {char ? (
            <motion.span
              key={char}
              initial={reduceMotion ? { opacity: 0 } : reveal.hidden}
              animate={reduceMotion ? { opacity: 1 } : reveal.shown}
              exit={{ opacity: 0, transition: REVEAL.exit }}
              transition={reduceMotion ? { duration: 0.12 } : REVEAL.enter}
              className="inline-block"
            >
              {mask ? "•" : char}
            </motion.span>
          ) : null}
        </AnimatePresence>
      </span>
      {waiting && (
        <motion.span
          aria-hidden
          data-slot="otp-field-caret"
          className="pointer-events-none col-start-1 row-start-1 h-5 w-0.5 bg-consort-fg"
          animate={reduceMotion ? undefined : { opacity: [1, 1, 0, 0] }}
          transition={{ duration: 1, repeat: Infinity, times: [0, 0.5, 0.5, 1], ease: "linear" }}
        />
      )}
      <span
        aria-hidden
        data-slot="otp-field-shine"
        style={PIXEL_SHINE}
        className="pointer-events-none absolute inset-0 opacity-0"
      />
    </div>
  );
}
