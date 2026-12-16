"use client";

import * as React from "react";
import { Check, Pipette } from "@neume-icons/react";
import { cn } from "@/lib/utils";
import { Input } from "@/registry/consort/components/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/consort/components/popover";
import { Tooltip } from "@/registry/consort/components/tooltip";
import { Button } from "@/registry/consort/ui/button";
import { PixelGlow } from "@/registry/consort/ui/pixel-glow";

/** A colour as the picker holds it: hue in degrees, saturation and brightness from 0 to 1. */
type Hsv = { h: number; s: number; v: number };

/** A palette to start from, two rows of seven: the hues of a rainbow, then softer ones and greys. */
const SWATCHES = [
  "#e5484d",
  "#f76b15",
  "#ffc53d",
  "#46a758",
  "#12a594",
  "#0090ff",
  "#3e63dd",
  "#8e4ec6",
  "#d6409f",
  "#ad7f58",
  "#bdee63",
  "#7ce2fe",
  "#8b8d98",
  "#1c2024",
];

const HEX = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;

/** "#3B8", "3b82f6" → "#33bb88", "#3b82f6"; anything else → null. */
export function normalizeHex(text: string) {
  const match = HEX.exec(text.trim());
  if (!match) return null;
  const digits = match[1].length === 3 ? [...match[1]].map((d) => d + d).join("") : match[1];
  return `#${digits.toLowerCase()}`;
}

function toHex({ h, s, v }: Hsv) {
  const f = (n: number) => {
    const k = (n + h / 60) % 6;
    return v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
  };
  return `#${[f(5), f(3), f(1)]
    .map((c) =>
      Math.round(c * 255)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}

/** A hex to hue, saturation and brightness; a grey or black keeps the hue and saturation it had. */
function toHsv(hex: string, previous?: Hsv): Hsv {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => c / 255);
  const max = Math.max(r, g, b);
  const delta = max - Math.min(r, g, b);
  let h = previous?.h ?? 0;
  if (delta > 0) {
    if (max === r) h = 60 * (((g - b) / delta + 6) % 6);
    else if (max === g) h = 60 * ((b - r) / delta + 2);
    else h = 60 * ((r - g) / delta + 4);
  }
  const s = max === 0 ? (previous?.s ?? 0) : delta / max;
  return { h, s, v: max };
}

/**
 * Whether a colour is light enough to take black ink rather than white: a yellow, a lime, a sky
 * blue. Most hues at full take white, as on Radix's palettes, which keeps 3:1 for the check.
 */
function prefersBlackInk(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const x = c / 255;
    return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance > 0.4;
}

/** Whether the browser can pick a colour from the screen. */
function subscribeNothing() {
  return () => {};
}
function canPickFromScreen() {
  return typeof window !== "undefined" && "EyeDropper" in window;
}

type EyeDropperResult = { sRGBHex: string };
type EyeDropperConstructor = new () => { open: () => Promise<EyeDropperResult> };

const clamp = (value: number) => Math.max(0, Math.min(1, value));

/**
 * A press, then a drag, on a surface: reports where the pointer is, from 0 to 1 on each axis.
 * The thumb glides to a press on the spring, then follows the drag as is.
 */
function usePointerPosition(
  onMove: (x: number, y: number) => void,
): [boolean, React.HTMLAttributes<HTMLDivElement>] {
  const [dragging, setDragging] = React.useState(false);
  const pressed = React.useRef<{ id: number; x: number; y: number } | null>(null);

  const report = (element: HTMLElement, event: React.PointerEvent) => {
    const box = element.getBoundingClientRect();
    onMove(
      clamp((event.clientX - box.left) / box.width),
      clamp((event.clientY - box.top) / box.height),
    );
  };

  return [
    dragging,
    {
      onPointerDown(event) {
        if (event.button !== 0) return;
        const element = event.currentTarget;
        // The press takes the focus, so the arrow keys go on from where it landed.
        event.preventDefault();
        element.focus({ preventScroll: true });
        element.setPointerCapture(event.pointerId);
        pressed.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
        report(element, event);
      },
      onPointerMove(event) {
        const press = pressed.current;
        if (!press || press.id !== event.pointerId) return;
        if (!dragging && Math.hypot(event.clientX - press.x, event.clientY - press.y) < 3) return;
        setDragging(true);
        report(event.currentTarget, event);
      },
      onPointerUp(event) {
        if (pressed.current?.id !== event.pointerId) return;
        pressed.current = null;
        setDragging(false);
      },
      onPointerCancel() {
        pressed.current = null;
        setDragging(false);
      },
    },
  ];
}

/**
 * The round thumb on the area and the hue strip: always light, with a hairline and a soft shadow
 * to stand off any colour, as the Slider's. It glides to a press or a key on the spring, and
 * follows a drag as is.
 */
// Every colour sits in a hairline of the page's ink, a little of it: dark on a light page, light on
// a dark one, so black stands out in dark mode and white in light.
const THUMB = cn(
  "pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full",
  "border-[3px] border-[oklch(from_var(--consort-fg-inverse)_max(l,0.97)_c_h)]",
  "shadow-[0_0_0_1px_oklch(0_0_0/0.18),var(--consort-shadow-sm)]",
  "[transition:left_400ms_var(--consort-ease-spring),top_400ms_var(--consort-ease-spring),scale_300ms_var(--consort-ease-spring)]",
  "group-data-dragging/surface:[transition:scale_300ms_var(--consort-ease-spring)] motion-reduce:transition-none!",
  "group-data-dragging/surface:scale-125",
);

/** Under the keyboard: a 1 % step, or 10 % with Shift, as on a slider. */
function step(event: React.KeyboardEvent) {
  return event.shiftKey ? 0.1 : 0.01;
}

export interface ColorPickerProps {
  /** The colour, as a hex: `#3b82f6`. Controlled. */
  value?: string;
  /** The colour at first, when not controlled. */
  defaultValue?: string;
  /** Called with the new colour, as a lowercase 6-digit hex, as it changes, drags included. */
  onValueChange?: (value: string) => void;
  /** Colours to pick in one press, under the picker. An empty list hides them. */
  swatches?: string[];
  /** Submits the colour with a form, under this name. */
  name?: string;
  disabled?: boolean;
  /** What the colour is for, for assistive tech: "Brand colour". Or `aria-labelledby`. */
  "aria-label"?: string;
  "aria-labelledby"?: string;
  /** Classes for the trigger button. */
  className?: string;
}

/**
 * A colour, picked in a popover: a field of saturation and brightness, a strip of hues, its hex,
 * a pipette for any colour on the screen where the browser has one, and swatches. Its trigger is
 * a button that shows the colour and its hex.
 */
export function ColorPicker({
  value: valueProp,
  defaultValue = "#0090ff",
  onValueChange,
  swatches = SWATCHES,
  name,
  disabled,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  className,
}: ColorPickerProps) {
  const [uncontrolled, setUncontrolled] = React.useState(
    () => normalizeHex(defaultValue) ?? "#000000",
  );
  const value = normalizeHex(valueProp ?? "") ?? uncontrolled;

  // Held as hue, saturation and brightness, so a grey keeps its hue: dragged back into colour,
  // it comes back the colour it was. Brought in line when the value changes from outside.
  const [hsv, setHsv] = React.useState(() => toHsv(value));
  const [seen, setSeen] = React.useState(value);
  if (value !== seen) {
    setSeen(value);
    if (toHex(hsv) !== value) setHsv(toHsv(value, hsv));
  }

  const change = (next: Hsv) => {
    const hex = toHex(next);
    setHsv(next);
    setSeen(hex);
    if (valueProp === undefined) setUncontrolled(hex);
    if (hex !== value) onValueChange?.(hex);
  };
  const pick = (hex: string) => change(toHsv(hex, hsv));

  const hexId = React.useId();
  const upper = value.toUpperCase();
  const pure = toHex({ h: hsv.h, s: 1, v: 1 });

  const [areaDragging, areaPointer] = usePointerPosition((x, y) =>
    change({ ...hsv, s: x, v: 1 - y }),
  );
  const [hueDragging, huePointer] = usePointerPosition((x) =>
    change({ ...hsv, h: Math.min(x * 360, 359.9) }),
  );

  const onAreaKey = (event: React.KeyboardEvent) => {
    const by = step(event);
    const moves: Record<string, Partial<Hsv>> = {
      ArrowRight: { s: clamp(hsv.s + by) },
      ArrowLeft: { s: clamp(hsv.s - by) },
      ArrowUp: { v: clamp(hsv.v + by) },
      ArrowDown: { v: clamp(hsv.v - by) },
    };
    if (!(event.key in moves)) return;
    event.preventDefault();
    change({ ...hsv, ...moves[event.key] });
  };

  const onHueKey = (event: React.KeyboardEvent) => {
    const by = event.shiftKey ? 10 : 1;
    const moves: Record<string, number> = {
      ArrowRight: hsv.h + by,
      ArrowUp: hsv.h + by,
      ArrowLeft: hsv.h - by,
      ArrowDown: hsv.h - by,
      Home: 0,
      End: 359,
    };
    if (!(event.key in moves)) return;
    event.preventDefault();
    change({ ...hsv, h: Math.max(0, Math.min(moves[event.key], 359.9)) });
  };

  // What is typed in the hex field, while it has the focus; its colour applies once it is whole.
  const [draft, setDraft] = React.useState<string | null>(null);

  const eyeDropper = React.useSyncExternalStore(subscribeNothing, canPickFromScreen, () => false);
  const pickFromScreen = async () => {
    const EyeDropper = (window as unknown as { EyeDropper: EyeDropperConstructor }).EyeDropper;
    try {
      const { sRGBHex } = await new EyeDropper().open();
      const hex = normalizeHex(sRGBHex);
      if (hex) pick(hex);
    } catch {
      // Escape, or a click outside the page: nothing picked.
    }
  };

  const percent = (n: number) => `${Math.round(n * 100)}%`;

  return (
    <Popover>
      <PopoverTrigger
        disabled={disabled}
        aria-label={ariaLabel ? `${ariaLabel}, ${upper}` : undefined}
        aria-labelledby={ariaLabelledBy ? `${ariaLabelledBy} ${hexId}` : undefined}
        render={
          <Button
            variant="secondary"
            data-slot="color-picker-trigger"
            className={cn("ps-2", className)}
            iconStart={
              <span
                aria-hidden
                style={{ backgroundColor: value }}
                className="size-5 rounded-consort-sm shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--consort-fg)_14%,transparent)] transition-[background-color] duration-200 ease-consort-out"
              />
            }
          />
        }
      >
        <span id={hexId} className="font-mono tabular-nums">
          {upper}
        </span>
      </PopoverTrigger>
      {name && <input type="hidden" name={name} value={value} />}

      <PopoverContent
        align="start"
        aria-label={ariaLabel ?? "Colour"}
        className="flex w-64 flex-col gap-3 p-3"
      >
        {/* Saturation across, brightness up: the hue at full on top of white and black. */}
        <div
          data-slot="color-picker-area"
          data-dragging={areaDragging ? "" : undefined}
          role="slider"
          tabIndex={0}
          aria-label="Saturation and brightness"
          aria-roledescription="2D slider"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(hsv.s * 100)}
          aria-valuetext={`Saturation ${percent(hsv.s)}, brightness ${percent(hsv.v)}`}
          onKeyDown={onAreaKey}
          {...areaPointer}
          style={{ backgroundColor: pure }}
          className={cn(
            "group/surface relative h-40 cursor-crosshair touch-none rounded-consort-md select-none",
            "bg-[linear-gradient(to_top,#000,transparent),linear-gradient(to_right,#fff,transparent)]",
            "shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--consort-fg)_10%,transparent)]",
            "outline-2 outline-offset-2 outline-transparent focus-visible:outline-consort-ring",
          )}
        >
          <span
            aria-hidden
            style={{ left: percent(hsv.s), top: percent(1 - hsv.v), backgroundColor: value }}
            className={THUMB}
          />
        </div>

        <div className="flex items-center gap-2">
          {eyeDropper && (
            <Button
              variant="ghost"
              size="sm"
              icon={<Pipette />}
              label="Pick a colour from the screen"
              onClick={pickFromScreen}
              className="-ms-1"
            />
          )}
          {/* Every hue, red round to red. A strip of its own: its track is the colours themselves. */}
          <div
            data-slot="color-picker-hue"
            data-dragging={hueDragging ? "" : undefined}
            role="slider"
            tabIndex={0}
            aria-label="Hue"
            aria-valuemin={0}
            aria-valuemax={359}
            aria-valuenow={Math.round(hsv.h)}
            aria-valuetext={`${Math.round(hsv.h)}°`}
            onKeyDown={onHueKey}
            {...huePointer}
            className={cn(
              "group/surface relative h-3 flex-1 cursor-consort-pointer touch-none rounded-full select-none",
              "bg-[linear-gradient(to_right,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)]",
              "shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--consort-fg)_10%,transparent)]",
              "outline-2 outline-offset-2 outline-transparent focus-visible:outline-consort-ring",
              // A taller hit area than the strip, for a finger.
              "after:absolute after:-inset-y-2 after:inset-x-0 after:content-['']",
            )}
          >
            <span
              aria-hidden
              style={{ left: percent(hsv.h / 360), top: "50%", backgroundColor: pure }}
              className={THUMB}
            />
          </div>
        </div>

        <Input
          size="sm"
          aria-label="Hex colour"
          prefix="#"
          spellCheck={false}
          autoComplete="off"
          maxLength={7}
          value={draft ?? upper.slice(1)}
          onFocus={() => setDraft(upper.slice(1))}
          onBlur={() => setDraft(null)}
          onChange={(event) => {
            const text = event.currentTarget.value;
            setDraft(text);
            // Only a whole hex applies: three or six digits, the # left out or not.
            const hex = text.replace(/^#/, "").length === 6 ? normalizeHex(text) : null;
            if (hex) pick(hex);
          }}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return;
            const hex = normalizeHex(event.currentTarget.value);
            if (hex) pick(hex);
            setDraft(null);
            event.currentTarget.blur();
          }}
          className="font-mono uppercase"
        />

        {swatches.length > 0 && (
          // Swatches, by hand: a press on one takes its colour, and the one in use carries a check.
          // Under the pointer, pixels light in the check's ink: white on a dark colour, black on a
          // light one.
          <div
            role="group"
            aria-label="Swatches"
            className="grid grid-cols-[repeat(auto-fill,1.5rem)] justify-between gap-1.5"
          >
            {swatches.map((swatch) => {
              const hex = normalizeHex(swatch);
              if (!hex) return null;
              const current = hex === value;
              const light = prefersBlackInk(hex);
              return (
                <Tooltip key={hex} label={hex.toUpperCase()}>
                  <button
                    type="button"
                    aria-label={hex.toUpperCase()}
                    aria-pressed={current}
                    onClick={() => pick(hex)}
                    style={{ backgroundColor: hex }}
                    className={cn(
                      "relative isolate grid size-6 cursor-consort-pointer place-items-center overflow-hidden rounded-consort-sm",
                      "shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--consort-fg)_14%,transparent)]",
                      "transition-[scale] duration-300 ease-consort-spring [@media(hover:hover)]:hover:scale-110 active:scale-95",
                      "motion-reduce:transition-none motion-reduce:hover:scale-100",
                      "outline-2 outline-offset-2 outline-transparent focus-visible:outline-consort-ring",
                      light ? "text-black" : "text-white",
                    )}
                  >
                    <PixelGlow strength={0.2} />
                    <Check
                      size={12}
                      aria-hidden
                      className={cn(
                        "transition-[opacity,scale] duration-200 ease-consort-out motion-reduce:transition-none",
                        !current && "scale-50 opacity-0",
                      )}
                    />
                  </button>
                </Tooltip>
              );
            })}
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
