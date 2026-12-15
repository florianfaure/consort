"use client";

import * as React from "react";

/** How long a finger holds before it counts, in ms: past a tap, short of impatience. */
const DELAY = 450;
/** How far a finger may wander while holding, in px, before it is taken for a scroll. */
const SLOP = 8;

/** Where the finger held, when the press counts. */
export type LongPressPoint = { x: number; y: number; pointerId: number };

export interface LongPressOptions {
  /** How long to hold, in ms. */
  delay?: number;
  /** Off, the handlers do nothing. */
  enabled?: boolean;
}

export interface LongPress {
  /** Spread on the element the finger holds. */
  handlers: {
    onPointerDown: (event: React.PointerEvent) => void;
    onPointerMove: (event: React.PointerEvent) => void;
    onPointerUp: () => void;
    onPointerCancel: () => void;
    onContextMenu: (event: React.MouseEvent) => void;
    onClickCapture: (event: React.MouseEvent) => void;
  };
  /** True while a finger holds, before it counts: to sink the element, as a promise. */
  pressing: boolean;
}

/**
 * A long press with a finger or a pen. The mouse has its own ways, hover and the right click, so
 * it is left alone. Moving the finger further than a few pixels lets it scroll instead.
 *
 * When it counts, `onLongPress` gets where the finger is, the device buzzes once where it can, and
 * the click that follows on release is swallowed. The browser's own long-press menu (the callout
 * on iOS, the context menu on Android) is held back; add `[-webkit-touch-callout:none]` and
 * `select-none` to the element so iOS doesn't select the text under the finger.
 */
export function useLongPress(
  onLongPress: (point: LongPressPoint) => void,
  { delay = DELAY, enabled = true }: LongPressOptions = {},
): LongPress {
  const [pressing, setPressing] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const origin = React.useRef<{ x: number; y: number } | null>(null);
  const last = React.useRef<{ x: number; y: number } | null>(null);
  const fired = React.useRef(false);
  const callback = React.useRef(onLongPress);
  React.useEffect(() => {
    callback.current = onLongPress;
  });

  const stop = React.useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    origin.current = null;
    setPressing(false);
  }, []);

  React.useEffect(() => stop, [stop]);

  const handlers = {
    onPointerDown: (event: React.PointerEvent) => {
      if (!enabled || event.pointerType === "mouse" || !event.isPrimary) return;
      fired.current = false;
      origin.current = { x: event.clientX, y: event.clientY };
      last.current = origin.current;
      setPressing(true);
      const pointerId = event.pointerId;
      timer.current = setTimeout(() => {
        fired.current = true;
        timer.current = null;
        setPressing(false);
        navigator.vibrate?.(8);
        callback.current({ ...(last.current ?? { x: 0, y: 0 }), pointerId });
      }, delay);
    },
    onPointerMove: (event: React.PointerEvent) => {
      const start = origin.current;
      last.current = { x: event.clientX, y: event.clientY };
      if (!start || !timer.current) return;
      if (Math.hypot(event.clientX - start.x, event.clientY - start.y) > SLOP) stop();
    },
    onPointerUp: stop,
    onPointerCancel: stop,
    // Android opens its menu on a long press; the press is ours.
    onContextMenu: (event: React.MouseEvent) => {
      if (enabled && (timer.current || fired.current)) event.preventDefault();
    },
    onClickCapture: (event: React.MouseEvent) => {
      if (!fired.current) return;
      fired.current = false;
      event.preventDefault();
      event.stopPropagation();
    },
  };

  return { handlers, pressing };
}
