"use client";

import * as React from "react";

/** Each pixel is 3 px square, with 1 px between pixels. */
const CELL = 3;
const GAP = 1;
const STEP = CELL + GAP;
/** How far the glow reaches around the pointer, in px. */
const RADIUS = 44;
/** The brightness steps a pixel can take. */
const LEVELS = 4;
/** Once the pointer has moved on, a pixel loses half its light every 110 ms: a short trail. */
const TRAIL_HALF_LIFE = 110;
/** Once the pointer leaves, every pixel is out within about 100 ms. */
const OUT_HALF_LIFE = 18;

export interface PixelGlowProps {
  /** How strongly the ink lights a pixel at full glow, from 0 to 1. */
  strength: number;
}

/**
 * A glow made of pixels, lit around the pointer in a few brightness steps, that leaves a short
 * trail as the pointer moves. It goes out almost at once when the pointer leaves. It fills its
 * parent, which must be positioned and clip its overflow, and takes the parent's text colour.
 * A finger lights it where it presses.
 *
 * It only draws while the pointer is over its parent or the trail is fading. Reduced motion
 * keeps the glow under the pointer and drops the trail.
 */
export function PixelGlow({ strength }: PixelGlowProps) {
  const ref = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const canvas = ref.current;
    const parent = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !parent || !ctx) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

    let cols = 0;
    let rows = 0;
    let light = new Float32Array(0);
    let pointer: { x: number; y: number } | null = null;
    let frame = 0;
    let last = 0;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const { width, height } = parent.getBoundingClientRect();
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(width / STEP);
      rows = Math.ceil(height / STEP);
      light = new Float32Array(cols * rows);
    };

    const draw = (now: number) => {
      frame = 0;
      // Fades are timed, not counted in frames, so they last as long on any screen.
      const elapsed = last ? now - last : 16;
      last = now;
      const halfLife = pointer ? (motion.matches ? 0 : TRAIL_HALF_LIFE) : OUT_HALF_LIFE;
      const keep = halfLife ? 0.5 ** (elapsed / halfLife) : 0;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = getComputedStyle(parent).color;
      let lit = false;
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const i = row * cols + col;
          let target = 0;
          if (pointer) {
            const dx = col * STEP + CELL / 2 - pointer.x;
            const dy = row * STEP + CELL / 2 - pointer.y;
            const distance = Math.hypot(dx, dy) / RADIUS;
            if (distance < 1) target = 1 - distance * distance;
          }
          // A pixel brightens at once, and dims slowly: the trail.
          let value = target >= light[i] ? target : light[i] * keep;
          if (value < 0.02) value = 0;
          light[i] = value;
          if (value === 0) continue;
          lit = true;
          ctx.globalAlpha = (Math.ceil(value * LEVELS) / LEVELS) * strength;
          ctx.fillRect(col * STEP, row * STEP, CELL, CELL);
        }
      }
      ctx.globalAlpha = 1;
      if (lit || pointer) frame = requestAnimationFrame(draw);
      else last = 0;
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };

    const onMove = (event: PointerEvent) => {
      const rect = parent.getBoundingClientRect();
      pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };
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
    observer.observe(parent);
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
      className="pointer-events-none absolute inset-0 -z-10 size-full"
    />
  );
}
