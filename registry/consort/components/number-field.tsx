"use client";

import * as React from "react";
import { NumberField as BaseNumberField } from "@base-ui/react/number-field";
import { AnimatePresence, motion, useReducedMotion, type Transition } from "motion/react";
import { ArrowLeftRight, Minus, Plus } from "@neume-icons/react";
import { cn } from "@/lib/utils";
import { PixelGlow } from "@/registry/consort/ui/pixel-glow";

type Size = "sm" | "md";

/** How brightly the pixels light up under the pointer, on the field and on its buttons. */
const GLOW = 0.11;

/** A digit rolling in: quick, with a touch of bounce as it lands. */
const ROLL: Transition = { type: "spring", bounce: 0.25, duration: 0.4 };

/** Each size: the height and radius of a Button of that size, and its buttons inside. */
const SIZES: Record<Size, { field: string; button: string }> = {
  sm: { field: "h-8 rounded-consort-md text-sm", button: "size-6 rounded-consort-sm" },
  md: { field: "h-10 rounded-consort-lg text-sm", button: "size-8 rounded-consort-md" },
};

/** What changes the value by steps, rather than by typing. */
const STEPS = new Set(["increment-press", "decrement-press", "keyboard", "wheel", "scrub"]);

export interface NumberFieldProps extends Omit<
  BaseNumberField.Root.Props,
  "className" | "render" | "children"
> {
  /** Classes for the field and its label: its width, its margins. */
  className?: string;
  /** `sm` for toolbars and dense UI, `md` everywhere else, the height of a Button of that size. */
  size?: Size;
  /**
   * The field's label, above it. Dragging it sideways changes the value, as on a design tool's
   * inspector. Without one, pass an `aria-label`.
   */
  label?: React.ReactNode;
  /** The field's name when it has no visible label. */
  "aria-label"?: string;
  /** Shown while the field is empty. */
  placeholder?: string;
}

/** A − or + button, inside the field, concentric with its corners. */
const STEPPER = cn(
  "relative isolate grid shrink-0 cursor-pointer place-items-center overflow-hidden text-consort-fg-subtle",
  "transition-[color,background-color,opacity,scale] duration-150 ease-consort-out",
  "hover:bg-consort-bg-muted hover:text-consort-fg active:scale-90 motion-reduce:active:scale-100",
  "outline-2 outline-transparent focus-visible:outline-consort-ring",
  "data-disabled:pointer-events-none data-disabled:opacity-40",
  "[&_svg]:size-4",
);

/**
 * A field for a number, with − and + buttons. It looks like Consort's Input, and its value sits in
 * the pixel accent. Stepped, by the buttons, the arrow keys or a drag on the label, the value's
 * digits roll, up as it grows and down as it shrinks; typed, the field shows what is typed.
 * Holding a button keeps stepping.
 *
 * Built on Base UI's Number Field: the parsing, the formatting, the steps (`Shift` for a large
 * one, `Alt` for a small one), the limits and the drag come from there.
 */
export function NumberField({
  className,
  size = "md",
  label,
  "aria-label": ariaLabel,
  placeholder,
  id: idProp,
  onValueChange,
  ...props
}: NumberFieldProps) {
  const generatedId = React.useId();
  const id = idProp ?? generatedId;
  const input = React.useRef<HTMLInputElement>(null);
  const [focused, setFocused] = React.useState(false);
  // Stepped since the last keystroke: the rolling digits show over the input, even while focused.
  const [stepped, setStepped] = React.useState(false);
  const [text, setText] = React.useState("");
  const [direction, setDirection] = React.useState(1);
  const last = React.useRef<number | null>(null);

  // The digits show what the input shows, once Base UI has formatted it.
  const sync = React.useCallback(() => {
    requestAnimationFrame(() => setText(input.current?.value ?? ""));
  }, []);
  React.useEffect(() => {
    last.current = props.value ?? props.defaultValue ?? null;
    sync();
    // Only on mount: later values arrive through `onValueChange`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // A controlled value set from outside.
  React.useEffect(() => {
    if (props.value === undefined) return;
    if (last.current != null && props.value != null && props.value !== last.current) {
      setDirection(props.value > last.current ? 1 : -1);
    }
    last.current = props.value;
    sync();
  }, [props.value, sync]);

  const handleValueChange: NumberFieldProps["onValueChange"] = (value, details) => {
    if (last.current != null && value != null && value !== last.current) {
      setDirection(value > last.current ? 1 : -1);
    }
    last.current = value;
    setStepped(STEPS.has(details.reason));
    sync();
    onValueChange?.(value, details);
  };

  const rolling = !focused || stepped;

  return (
    <BaseNumberField.Root
      data-slot="number-field"
      id={id}
      onValueChange={handleValueChange}
      className={cn("flex w-full min-w-0 flex-col gap-2", className)}
      {...props}
    >
      {label != null && (
        <BaseNumberField.ScrubArea
          data-slot="number-field-label"
          className="w-fit cursor-ew-resize text-sm font-medium text-consort-fg select-none"
        >
          <label htmlFor={id} className="cursor-ew-resize">
            {label}
          </label>
          {/* Shown in place of the pointer while dragging, which hides the real one. */}
          <BaseNumberField.ScrubAreaCursor className="text-consort-fg drop-shadow-[0_0_2px_var(--consort-bg)] [&_svg]:size-4">
            <ArrowLeftRight />
          </BaseNumberField.ScrubAreaCursor>
        </BaseNumberField.ScrubArea>
      )}

      <BaseNumberField.Group
        data-slot="number-field-group"
        className={cn(
          "group/number relative isolate flex w-full min-w-0 items-center overflow-hidden px-[3px]",
          "border border-consort-border bg-consort-bg text-consort-fg",
          "transition-[border-color,box-shadow] duration-200 ease-consort-out",
          "hover:border-consort-border-strong/50",
          "has-[input:focus]:border-consort-border-strong has-[input:focus]:ring-3 has-[input:focus]:ring-consort-ring/10",
          "has-[input[aria-invalid=true]]:border-consort-negative",
          "has-[input[aria-invalid=true]:focus]:ring-consort-negative/20",
          "data-disabled:cursor-not-allowed data-disabled:opacity-50",
          // Typing, the pixels step aside; over a button, the button lights its own.
          "has-[input:focus]:[&>[data-slot=pixel-glow]]:opacity-0",
          "has-[[data-slot=number-field-button]:hover]:[&>[data-slot=pixel-glow]]:opacity-0",
          SIZES[size].field,
        )}
      >
        <PixelGlow strength={GLOW} />
        <BaseNumberField.Decrement
          data-slot="number-field-button"
          aria-label="Decrease"
          className={cn(STEPPER, SIZES[size].button)}
        >
          <PixelGlow strength={GLOW} />
          <Minus />
        </BaseNumberField.Decrement>

        <div className="relative flex h-full min-w-0 flex-1 items-center">
          <BaseNumberField.Input
            ref={input}
            data-slot="number-field-input"
            aria-label={label == null ? ariaLabel : undefined}
            placeholder={placeholder}
            onFocus={() => setFocused(true)}
            onBlur={() => {
              setFocused(false);
              setStepped(false);
              sync();
            }}
            // A press in the input puts the caret there: the typed value takes over.
            onPointerDown={() => setStepped(false)}
            className={cn(
              "h-full w-full min-w-0 bg-transparent text-center font-consort-accent tabular-nums outline-none",
              "placeholder:font-sans placeholder:text-consort-fg-muted disabled:cursor-not-allowed",
              rolling && "text-transparent caret-transparent selection:bg-transparent",
            )}
          />
          {rolling && <RollingDigits text={text} direction={direction} />}
        </div>

        <BaseNumberField.Increment
          data-slot="number-field-button"
          aria-label="Increase"
          className={cn(STEPPER, SIZES[size].button)}
        >
          <PixelGlow strength={GLOW} />
          <Plus />
        </BaseNumberField.Increment>
      </BaseNumberField.Group>
    </BaseNumberField.Root>
  );
}

/**
 * The value, laid over the input in the same type, each character in its own slot, counted from
 * the end so units stay units. A changed character rolls: the old one leaves and the new one comes
 * in, upwards as the value grows, downwards as it shrinks. Reduced motion: they swap in place.
 */
function RollingDigits({ text, direction }: { text: string; direction: number }) {
  const reduceMotion = useReducedMotion() ?? false;
  const chars = Array.from(text);
  const shift = reduceMotion ? "0%" : `${direction * 100}%`;
  const away = reduceMotion ? "0%" : `${direction * -100}%`;
  return (
    <span
      aria-hidden
      data-slot="number-field-digits"
      className="pointer-events-none absolute inset-0 flex items-center justify-center font-consort-accent tabular-nums"
    >
      {chars.map((char, index) => (
        <span
          key={chars.length - index}
          className="relative inline-flex h-[1lh] overflow-hidden whitespace-pre"
        >
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span
              key={char}
              initial={{ y: shift, opacity: 0 }}
              animate={{ y: "0%", opacity: 1 }}
              exit={{ y: away, opacity: 0 }}
              transition={reduceMotion ? { duration: 0.12 } : ROLL}
              className="inline-block"
            >
              {char}
            </motion.span>
          </AnimatePresence>
        </span>
      ))}
    </span>
  );
}
