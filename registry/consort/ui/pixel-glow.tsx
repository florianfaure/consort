"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/** Each pixel is 2 px square, with 1 px between pixels: a fine grain. */
const CELL = 2;
const GAP = 1;
const STEP = CELL + GAP;
/** How far the glow reaches around the pointer, in px. */
const RADIUS = 32;
/** The share of pixels left dark right under the pointer, and how much more at the glow's edge. */
const SPARSE = 0.12;
const SPARSE_EDGE = 0.6;
/** How much duller than its neighbours a pixel can be, out of 1. */
const UNEVEN = 0.45;
/** Fine, scattered pixels cover less of a surface: each lights this much more to make up for it. */
const BOOST = 1.4;
/** The brightness steps a pixel can take. */
const LEVELS = 4;
/** Once the pointer has moved on, a pixel loses half its light every 110 ms: a short trail. */
const TRAIL_HALF_LIFE = 110;
/** Once the pointer leaves, every pixel is out within about 100 ms. */
const OUT_HALF_LIFE = 18;
/** Dark ink on a light surface reads heavier than light ink on a dark one: it lights less. */
const DARK_INK = 0.6;

/** A fixed number from 0 to 1 for a cell and a seed: the same every frame, another next door. */
function chance(col: number, row: number, seed: number) {
  let h = Math.imul(col, 374761393) ^ Math.imul(row, 668265263) ^ Math.imul(seed, 2246822519);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** How strongly an ink lights, by colour: dark inks are toned down. Measured once per colour. */
const inkWeights = new Map<string, number>();
function inkWeight(color: string) {
  let weight = inkWeights.get(color);
  if (weight !== undefined) return weight;
  weight = 1;
  const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  if (probe) {
    probe.fillStyle = color;
    probe.fillRect(0, 0, 1, 1);
    const [r, g, b] = probe.getImageData(0, 0, 1, 1).data;
    if (0.2126 * r + 0.7152 * g + 0.0722 * b < 128) weight = DARK_INK;
  }
  // A colour transition passes through many colours: keep the cache small.
  if (inkWeights.size > 64) inkWeights.clear();
  inkWeights.set(color, weight);
  return weight;
}

export interface PixelGlowProps {
  /** How strongly the glow lights in a light ink, from 0 to 1. A dark ink lights less. */
  strength: number;
  /**
   * Classes for the canvas. It fills its parent; to light a smaller shape inside it, set its
   * position, height and radius, as the Tabs do for their pill.
   */
  className?: string;
}

/**
 * A glow made of fine pixels, lit around the pointer in a few brightness steps: dense under it,
 * scattered towards the edge, each a little brighter or duller than its neighbours. It leaves a
 * short trail as the pointer moves, and goes out almost at once when the pointer leaves. It fills
 * its parent, which must be positioned and `isolate`, and takes the parent's text colour. It
 * follows the parent's rounded corners; a parent that can't clip its overflow passes the radius
 * through `className`. A finger lights it where it presses.
 *
 * It only draws while the pointer is over its parent or the trail is fading. Reduced motion
 * keeps the glow under the pointer and drops the trail.
 */
export function PixelGlow({ strength, className }: PixelGlowProps) {
  const ref = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const canvas = ref.current;
    const parent = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !parent || !ctx) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

    /** The lit pixels only, by their place on the grid: a wide surface has no more to visit. */
    const light = new Map<number, number>();
    let cols = 0;
    let rows = 0;
    let pointer: { x: number; y: number } | null = null;
    let frame = 0;
    let last = 0;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      // The laid-out size: a pressed parent shrinks for a moment, its pixels shouldn't.
      const width = canvas.offsetWidth;
      const height = canvas.offsetHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(width / STEP);
      rows = Math.ceil(height / STEP);
      light.clear();
    };

    /** Lights the pixels around the pointer: dense under it, scattered towards the edge. */
    const shine = ({ x, y }: { x: number; y: number }) => {
      const firstRow = Math.max(0, Math.floor((y - RADIUS) / STEP));
      const lastRow = Math.min(rows - 1, Math.floor((y + RADIUS) / STEP));
      const firstCol = Math.max(0, Math.floor((x - RADIUS) / STEP));
      const lastCol = Math.min(cols - 1, Math.floor((x + RADIUS) / STEP));
      for (let row = firstRow; row <= lastRow; row++) {
        for (let col = firstCol; col <= lastCol; col++) {
          const dx = col * STEP + CELL / 2 - x;
          const dy = row * STEP + CELL / 2 - y;
          const distance = Math.hypot(dx, dy) / RADIUS;
          if (distance >= 1) continue;
          // Drawn once from the pixel's place, never per frame: the grain stays put under a moving
          // pointer instead of flickering.
          if (chance(col, row, 1) < SPARSE + SPARSE_EDGE * distance) continue;
          const value = (1 - distance * distance) * (1 - UNEVEN * chance(col, row, 2));
          const key = row * cols + col;
          // A pixel brightens at once, and dims slowly: the trail.
          if (value > (light.get(key) ?? 0)) light.set(key, value);
        }
      }
    };

    const draw = (now: number) => {
      frame = 0;
      // Fades are timed, not counted in frames, so they last as long on any screen.
      const elapsed = last ? now - last : 16;
      last = now;
      const halfLife = pointer ? (motion.matches ? 0 : TRAIL_HALF_LIFE) : OUT_HALF_LIFE;
      const keep = halfLife ? 0.5 ** (elapsed / halfLife) : 0;
      for (const [key, value] of light) {
        const next = value * keep;
        if (next < 0.02) light.delete(key);
        else light.set(key, next);
      }
      if (pointer) shine(pointer);

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const ink = getComputedStyle(parent).color;
      ctx.fillStyle = ink;
      const peak = Math.min(1, strength * BOOST) * inkWeight(ink);
      for (const [key, value] of light) {
        ctx.globalAlpha = (Math.ceil(value * LEVELS) / LEVELS) * peak;
        ctx.fillRect((key % cols) * STEP, Math.floor(key / cols) * STEP, CELL, CELL);
      }
      ctx.globalAlpha = 1;
      if (light.size || pointer) frame = requestAnimationFrame(draw);
      else last = 0;
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };

    const onMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      // Back from the screen to the canvas's own px, should its parent be scaled.
      const scale = rect.width ? canvas.offsetWidth / rect.width : 1;
      pointer = { x: (event.clientX - rect.left) * scale, y: (event.clientY - rect.top) * scale };
      wake();
    };
    const onLeave = () => {
      pointer = null;
      wake();
    };
    // A finger lifting fades the glow from where it pressed; a mouse keeps it while over.
    const onUp = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") onLeave();
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    parent.addEventListener("pointermove", onMove);
    parent.addEventListener("pointerdown", onMove);
    parent.addEventListener("pointerleave", onLeave);
    parent.addEventListener("pointerup", onUp);
    parent.addEventListener("pointercancel", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      parent.removeEventListener("pointermove", onMove);
      parent.removeEventListener("pointerdown", onMove);
      parent.removeEventListener("pointerleave", onLeave);
      parent.removeEventListener("pointerup", onUp);
      parent.removeEventListener("pointercancel", onLeave);
    };
  }, [strength]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      data-slot="pixel-glow"
      className={cn(
        "pointer-events-none absolute inset-0 -z-10 size-full rounded-[inherit]",
        className,
      )}
    />
  );
}
