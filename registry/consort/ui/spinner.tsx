"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/** Each pixel is 2 px square, with 1 px between pixels: finer than the pixel glow's, to fit. */
const CELL = 2;
const GAP = 1;
const STEP = CELL + GAP;
/** The brightness steps a pixel can take, as in the pixel glow. */
const LEVELS = 4;
/** One turn of the light around the ring, in ms. */
const TURN_MS = 1000;
/** How much the light hurries and lingers within a turn, out of a turn: it never runs evenly. */
const SWAY = 0.06;
/** Once the light has passed, a pixel loses half its light every 120 ms: the trail. */
const TRAIL_HALF_LIFE = 120;
/** How faint the ring rests where the light isn't, out of 1. */
const REST = 0.14;
/** One breath of the ring, under reduced motion, in ms. */
const BREATH_MS = 2400;
/** The ring's radius, and the reach of the light around it, as shares of the spinner's size. */
const RING = 0.34;
const REACH = 0.3;
const WIDTH = 0.12;

export interface SpinnerProps extends Omit<React.ComponentProps<"span">, "children"> {
  /**
   * Its size in px: 16 beside words or in a button, 24 in an area that waits, 32 for a whole
   * page. Its pixels stay 2 px at every size; a larger spinner has more of them.
   */
  size?: 16 | 24 | 32;
  /** What is happening, for assistive tech. Pass `aria-hidden` instead where words already say it. */
  label?: string;
}

/**
 * Something is on its way: a ring of small pixels, and a light that runs around it, lighting
 * them in a few steps and leaving a trail that fades, as the pixel glow does under a pointer. It
 * hurries and lingers a little within each turn. It takes the colour of its text. Under reduced
 * motion the ring breathes instead, slowly.
 */
export function Spinner({
  size = 16,
  label = "Loading",
  className,
  style,
  ...props
}: SpinnerProps) {
  const ref = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // The grid: an odd number of pixels a side, so one sits in the middle and the ring is
    // symmetric, set on whole px and centred. The ring is drawn around the grid's own centre.
    const fits = Math.floor((size + GAP) / STEP);
    const count = fits % 2 ? fits : fits - 1;
    const span = count * STEP - GAP;
    const offset = Math.floor((size - span) / 2);
    const centre = offset + span / 2;
    const cells: { x: number; y: number; ring: number; angle: number }[] = [];
    for (let row = 0; row < count; row++) {
      for (let col = 0; col < count; col++) {
        const x = offset + col * STEP;
        const y = offset + row * STEP;
        const dx = x + CELL / 2 - centre;
        const dy = y + CELL / 2 - centre;
        // How close the cell lies to the ring: 1 on it, 0 a ring's width away or more.
        const off = Math.abs(Math.hypot(dx, dy) - size * RING) / (size * WIDTH);
        const ring = Math.max(0, 1 - off * off);
        if (ring > 0) cells.push({ x, y, ring, angle: Math.atan2(dy, dx) });
      }
    }
    const light = new Float32Array(cells.length);

    /** Where the light stands at a time, in radians: a turn per TURN_MS, swaying a little. */
    const headAt = (time: number) => {
      const turn = time / TURN_MS;
      return 2 * Math.PI * (turn + SWAY * Math.sin(2 * Math.PI * turn)) - Math.PI / 2;
    };

    /** Moves the light on by `elapsed` ms: pixels it reaches brighten at once, the rest dim. */
    const step = (time: number, elapsed: number) => {
      const head = headAt(time);
      const keep = 0.5 ** (elapsed / TRAIL_HALF_LIFE);
      const hx = centre + Math.cos(head) * size * RING;
      const hy = centre + Math.sin(head) * size * RING;
      cells.forEach((cell, i) => {
        const distance =
          Math.hypot(cell.x + CELL / 2 - hx, cell.y + CELL / 2 - hy) / (size * REACH);
        const target = distance < 1 ? 1 - distance * distance : 0;
        const value = target >= light[i] ? target : light[i] * keep;
        // A trace too faint to see goes out, or the steps would round it up to the first one.
        light[i] = value < 0.05 ? 0 : value;
      });
    };

    const paint = (glow: (i: number) => number) => {
      ctx.clearRect(0, 0, size, size);
      ctx.fillStyle = getComputedStyle(canvas).color;
      cells.forEach((cell, i) => {
        const lit = Math.ceil(glow(i) * cell.ring * LEVELS) / LEVELS;
        // Where the light isn't, the ring's core still shows, faintly, so its shape reads.
        const alpha = Math.max(lit, cell.ring > 0.5 ? REST : 0);
        if (alpha === 0) return;
        ctx.globalAlpha = alpha;
        ctx.fillRect(cell.x, cell.y, CELL, CELL);
      });
      ctx.globalAlpha = 1;
    };

    let frame = 0;
    let last = 0;
    const start = performance.now();
    // Run the first few frames unseen, so the light starts with its trail behind it.
    for (let time = -320; time < 0; time += 16) step(time, 16);

    const draw = (now: number) => {
      const time = now - start;
      if (motion.matches) {
        const breath = 0.5 - 0.5 * Math.cos((2 * Math.PI * time) / BREATH_MS);
        paint(() => 0.3 + 0.4 * breath);
      } else {
        step(time, last ? now - last : 16);
        paint((i) => light[i]);
      }
      last = now;
      frame = requestAnimationFrame(draw);
    };
    paint((i) => light[i]);
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [size]);

  const announced = props["aria-hidden"] ? undefined : label;

  return (
    <span
      role={announced ? "status" : undefined}
      aria-label={announced}
      data-slot="spinner"
      style={{ width: size, height: size, ...style }}
      className={cn("inline-block shrink-0", className)}
      {...props}
    >
      <canvas ref={ref} aria-hidden className="block size-full" />
    </span>
  );
}
