"use client";

import * as React from "react";
import {
  animate,
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  useVelocity,
  type MotionValue,
} from "motion/react";
import { cn } from "@/lib/utils";

/** The drum's spring: it passes every digit on the way, and lands with a small bounce. */
const SPIN = { type: "spring", bounce: 0.2, duration: 0.9 } as const;
/** Each place waits this long after the one to its right, in seconds, as on an odometer. */
const STAGGER = 0.035;
/** A digit column that comes or goes opens or closes its width, and fades. */
const RESIZE = { type: "spring", bounce: 0, duration: 0.45 } as const;
/** The digits blur a little with their speed, at most this many px. */
const BLUR_MAX = 1.5;

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

type Token =
  { kind: "digit"; key: string; digit: number } | { kind: "text"; key: string; text: string };

/**
 * The formatted value, split into tokens with keys that hold still as it changes: integer digits
 * by their place from the right, so units stay units when a digit is added on the left; fraction
 * digits by their place after the point; separators by the digit they precede; the rest (a
 * currency, a sign, a percent, a unit) by their kind.
 */
function tokenize(parts: Intl.NumberFormatPart[]): Token[] {
  const integers = parts
    .filter((part) => part.type === "integer")
    .reduce((count, part) => count + part.value.length, 0);
  let place = integers;
  let fraction = 0;
  const seen: Record<string, number> = {};
  const tokens: Token[] = [];
  for (const part of parts) {
    if (part.type === "integer" || part.type === "fraction") {
      for (const char of part.value) {
        const integer = part.type === "integer";
        const key = integer ? `i${--place}` : `f${fraction++}`;
        if (/[0-9]/.test(char)) {
          tokens.push({ kind: "digit", key, digit: Number(char) });
        } else {
          // A digit of another numbering system: shown as it is, without a drum.
          tokens.push({ kind: "text", key, text: char });
        }
      }
    } else if (part.type === "group") {
      tokens.push({ kind: "text", key: `g${place}`, text: part.value });
    } else {
      seen[part.type] = (seen[part.type] ?? 0) + 1;
      tokens.push({ kind: "text", key: `${part.type}${seen[part.type]}`, text: part.value });
    }
  }
  return tokens;
}

export interface NumberTickerProps extends Omit<React.ComponentProps<"span">, "children"> {
  /** The number to show. As it changes, its digits roll to the new one. */
  value: number;
  /**
   * How to write it, as `Intl.NumberFormat` takes it: a currency, a percent, a unit, a compact
   * notation, a number of decimals.
   */
  format?: Intl.NumberFormatOptions;
  /** The locale to write it in. The reader's own by default. */
  locale?: string;
}

/**
 * A number whose digits roll like an odometer's when it changes: each one spins on a drum past
 * every digit between the old and the new, upwards as the number grows and downwards as it
 * shrinks, each place a beat after the one to its right. A digit that appears opens its room,
 * one that goes closes it. It reads as the formatted number to assistive tech.
 */
export function NumberTicker({ value, format, locale, className, ...props }: NumberTickerProps) {
  const reduceMotion = useReducedMotion() ?? false;
  // The options are compared by what they say, so an inline object doesn't make a new formatter.
  const options = JSON.stringify(format ?? {});
  const formatter = React.useMemo(
    () => new Intl.NumberFormat(locale, JSON.parse(options) as Intl.NumberFormatOptions),
    [locale, options],
  );
  const text = formatter.format(value);
  const tokens = tokenize(formatter.formatToParts(value));

  // The way the drums turn: up as the number grows, down as it shrinks. Set during render, so the
  // digits that change in this render already know it.
  const [previous, setPrevious] = React.useState(value);
  const [direction, setDirection] = React.useState<1 | -1>(1);
  if (value !== previous) {
    setPrevious(value);
    setDirection(value > previous ? 1 : -1);
  }

  // Digits there from the start stand still; those that come later roll in from zero.
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  // Each digit's rank from the right, for its beat: the last decimal turns first.
  const digits = tokens.filter((token) => token.kind === "digit");
  const rank = (key: string) => digits.length - 1 - digits.findIndex((token) => token.key === key);

  return (
    <span
      data-slot="number-ticker"
      className={cn("inline-flex whitespace-nowrap tabular-nums", className)}
      {...props}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden className="inline-flex select-none">
        <AnimatePresence initial={false}>
          {tokens.map((token) => (
            <motion.span
              key={token.key}
              className="inline-flex overflow-hidden"
              initial={reduceMotion ? { opacity: 0 } : { width: 0, opacity: 0 }}
              animate={reduceMotion ? { opacity: 1 } : { width: "auto", opacity: 1 }}
              exit={reduceMotion ? { opacity: 0 } : { width: 0, opacity: 0 }}
              transition={reduceMotion ? { duration: 0.12 } : RESIZE}
            >
              {token.kind === "digit" ? (
                <Drum
                  digit={token.digit}
                  direction={direction}
                  delay={rank(token.key) * STAGGER}
                  from={mounted ? 0 : token.digit}
                  reduceMotion={reduceMotion}
                />
              ) : (
                <span className="whitespace-pre">{token.text}</span>
              )}
            </motion.span>
          ))}
        </AnimatePresence>
      </span>
    </span>
  );
}

/**
 * One place: a drum of the ten digits, turned to its digit. The drum's position counts every
 * digit it has passed, so 9 → 0 going up is one step forward, not nine back.
 */
function Drum({
  digit,
  direction,
  delay,
  from,
  reduceMotion,
}: {
  digit: number;
  direction: 1 | -1;
  delay: number;
  from: number;
  reduceMotion: boolean;
}) {
  const position = useMotionValue(from);
  const target = React.useRef(from);
  const speed = useVelocity(position);
  const filter = useTransform(speed, (v) =>
    reduceMotion ? "none" : `blur(${Math.min(BLUR_MAX, Math.abs(v) * 0.06).toFixed(2)}px)`,
  );

  React.useEffect(() => {
    // The drum's target moves once per new digit; an effect run twice keeps it, and still turns.
    const at = ((target.current % 10) + 10) % 10;
    if (at !== digit) {
      target.current += direction > 0 ? (digit - at + 10) % 10 : -((at - digit + 10) % 10);
    }
    if (position.get() === target.current) return;
    if (reduceMotion) {
      position.set(target.current);
      return;
    }
    const controls = animate(position, target.current, { ...SPIN, delay });
    return () => controls.stop();
  }, [digit, direction, delay, reduceMotion, position]);

  return (
    <motion.span
      className="relative inline-block h-[1lh] [mask-image:linear-gradient(transparent,#000_18%,#000_82%,transparent)]"
      style={{ filter }}
    >
      {/* The width of a digit, and the line's height: the drum turns inside it. */}
      <span className="invisible">0</span>
      {DIGITS.map((each) => (
        <Face key={each} digit={each} position={position} />
      ))}
    </motion.span>
  );
}

/** A digit on the drum, as far above or below the window as it is from the drum's position. */
function Face({ digit, position }: { digit: number; position: MotionValue<number> }) {
  const y = useTransform(position, (at) => {
    // Its distance from the window, wrapped onto the drum: five places each way.
    let offset = (((digit - at) % 10) + 10) % 10;
    if (offset > 5) offset -= 10;
    return `${offset * 100}%`;
  });
  return (
    <motion.span className="absolute inset-x-0 top-0 text-center" style={{ y }}>
      {digit}
    </motion.span>
  );
}
