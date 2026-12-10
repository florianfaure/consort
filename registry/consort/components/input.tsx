"use client";

import * as React from "react";
import { Input as BaseInput } from "@base-ui/react/input";
import { Check, Close, Copy, Eye, EyeOff } from "@neume-icons/react";
import { cn } from "@/lib/utils";
import { Tooltip } from "@/registry/consort/components/tooltip";
import { FieldButton, type FieldButtonProps } from "@/registry/consort/ui/field-button";
import { PixelGlow } from "@/registry/consort/ui/pixel-glow";

/** The icons' size, in px: Neume draws each size on its own grid, so it is asked for, not scaled. */
const ICON_SIZE = 16;

/**
 * The field's icons, from Neume, asked for at their size. Anything else, an HTML or SVG element
 * included, is left as it is, fitted by CSS.
 */
function sized(icon: React.ReactNode) {
  return React.isValidElement(icon) && typeof icon.type !== "string"
    ? React.cloneElement(icon as React.ReactElement<{ size?: number }>, { size: ICON_SIZE })
    : icon;
}

type Size = "sm" | "md";

/** How brightly the pixels light up under the pointer, on the field and on its buttons. */
const GLOW = 0.11;

/** How long the copy button shows its check before it goes back to a copy icon, in ms. */
const COPIED_FOR = 1500;

/**
 * Each size: the height and radius of a Button of that size, so a field and a button line up in
 * a row. The padding is a little tighter on the side of an icon, as on the Button, and tighter
 * still beside a FieldButton, which sits 3 px from the stroke all around.
 */
const SIZES: Record<Size, { field: string; start: string; end: string }> = {
  sm: {
    field: "h-8 gap-1.5 rounded-consort-md px-3 text-sm",
    start: "pl-2.5",
    end: "pr-2.5",
  },
  md: {
    field: "h-10 gap-2 rounded-consort-lg px-4 text-sm",
    start: "pl-3",
    end: "pr-3",
  },
};

export interface InputProps extends Omit<
  BaseInput.Props,
  "className" | "size" | "render" | "prefix"
> {
  /** Classes for the field around the input: its width, its margins. */
  className?: string;
  /** `sm` for toolbars and dense UI, `md` everywhere else, the height of a Button of that size. */
  size?: Size;
  /** An icon before the text: a search glass, an envelope. */
  iconStart?: React.ReactNode;
  /** Something after the text: an icon, a shortcut. It sits before the field's buttons. */
  iconEnd?: React.ReactNode;
  /** Text set right before what is typed, in a quieter ink: `example.com/`, `$`. */
  prefix?: React.ReactNode;
  /** Text set right after what is typed, in a quieter ink: `.example.com`, `kg`. */
  suffix?: React.ReactNode;
  /** A cross at the end that empties the field. It shows once there is text. */
  clearable?: boolean;
  /** A button at the end that copies the value: a link, a key, a code. */
  copyable?: boolean;
}

/** A prefix or a suffix: in the placeholder's ink, so what is typed stands out from it. */
const AFFIX = "shrink-0 whitespace-nowrap text-consort-fg-muted select-none";

/**
 * A FieldButton with its tooltip. Like any lone icon, it carries its name in a tooltip; `tip` can
 * say more than the name, such as "Copied!" once it is done.
 */
function FieldAction({
  size,
  label,
  tip = label,
  confirm = false,
  ...props
}: Omit<FieldButtonProps, "aria-label" | "size" | "render"> & {
  size: Size;
  label: string;
  tip?: string;
  /** Shows the tooltip even without hover or focus: for a confirmation a finger should see. */
  confirm?: boolean;
}) {
  return (
    <Tooltip label={tip} forceVisible={confirm}>
      <FieldButton size={size} aria-label={label} {...props} />
    </Tooltip>
  );
}

/** Two icons in one place, crossfading from the first to the second when `swap` is on. */
function Swap({ swap, from, to }: { swap: boolean; from: React.ReactNode; to: React.ReactNode }) {
  const icon =
    "col-start-1 row-start-1 transition-[opacity,scale] duration-200 ease-consort-out motion-reduce:scale-100";
  return (
    <span className="grid">
      <span className={cn(icon, swap && "scale-50 opacity-0")}>{from}</span>
      <span className={cn(icon, !swap && "scale-50 opacity-0")}>{to}</span>
    </span>
  );
}

/**
 * A text field: a stroke on the page that darkens under the pointer, with pixels lit around the
 * cursor. Focused, the stroke goes dark and a faint halo hugs it; the pixels give way to the text.
 * Invalid, the stroke and the halo turn red.
 *
 * It can carry buttons at the end: a cross that empties it, a copy button, and, on a password, a
 * button that shows the password. Built on Base UI's Input, so it takes part in a Base UI Field.
 */
export function Input({
  className,
  size = "md",
  iconStart,
  iconEnd,
  prefix,
  suffix,
  clearable = false,
  copyable = false,
  type = "text",
  ...props
}: InputProps) {
  const field = React.useRef<HTMLDivElement>(null);
  const password = type === "password";
  const [revealed, setRevealed] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const [filled, setFilled] = React.useState(
    () => String(props.value ?? props.defaultValue ?? "") !== "",
  );

  const input = () => field.current?.querySelector("input") ?? null;

  // Whether there is text, for the cross: from typing, from a controlled value, from a form reset.
  React.useEffect(() => {
    const element = input();
    if (!element) return;
    const sync = () => setFilled(element.value !== "");
    // A reset fires before the form puts its values back.
    const onReset = () => setTimeout(sync);
    sync();
    element.addEventListener("input", sync);
    element.form?.addEventListener("reset", onReset);
    return () => {
      element.removeEventListener("input", sync);
      element.form?.removeEventListener("reset", onReset);
    };
  }, [props.value]);

  // A press anywhere on the field, its padding and icons included, puts the caret in the input.
  // A press on one of its buttons leaves the focus where it is, so typing can go on.
  React.useEffect(() => {
    const element = field.current;
    if (!element) return;
    const onMouseDown = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      const control = element.querySelector("input");
      if (!control || target === control) return;
      if (target.closest("[data-slot=field-button]")) return event.preventDefault();
      if (target.closest("button, a, [role=button]")) return;
      event.preventDefault();
      control.focus();
    };
    element.addEventListener("mousedown", onMouseDown);
    return () => element.removeEventListener("mousedown", onMouseDown);
  }, []);

  React.useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), COPIED_FOR);
    return () => clearTimeout(timer);
  }, [copied]);

  const clear = () => {
    const element = input();
    if (!element) return;
    // Through the native setter and an input event, so React, Base UI and a controlled value
    // all hear of it as if someone had deleted the text.
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(element, "");
    element.dispatchEvent(new Event("input", { bubbles: true }));
    element.focus();
  };

  const copy = async () => {
    const element = input();
    if (!element) return;
    try {
      await navigator.clipboard.writeText(element.value);
      setCopied(true);
    } catch {
      // No clipboard outside a secure context, or permission denied: nothing to show.
    }
  };

  const locked = props.disabled || props.readOnly;
  const showClear = clearable && filled && !locked;
  const buttons = showClear || copyable || password;

  return (
    <div
      ref={field}
      data-slot="input"
      className={cn(
        "group/input relative isolate flex w-full min-w-0 cursor-text items-center overflow-hidden",
        "border border-consort-border bg-consort-bg text-consort-fg",
        "transition-[border-color,box-shadow] duration-200 ease-consort-out",
        "hover:border-consort-border-strong/50",
        // Focused: the stroke goes dark and a faint halo hugs it, nothing that jumps at the eye.
        "has-[input:focus]:border-consort-border-strong has-[input:focus]:ring-3 has-[input:focus]:ring-consort-ring/10",
        // Invalid: a red stroke, and a red halo when focused.
        "has-[input[aria-invalid=true]]:border-consort-negative",
        "has-[input[aria-invalid=true]:focus]:ring-consort-negative/20",
        "has-[input:disabled]:cursor-not-allowed has-[input:disabled]:opacity-50",
        // Typing, the pixels step aside: they are for finding the field, not for reading it. Over a
        // button, the button lights its own.
        "has-[input:focus]:[&>[data-slot=pixel-glow]]:opacity-0",
        "has-[[data-slot=field-button]:hover]:[&>[data-slot=pixel-glow]]:opacity-0",
        "[&_svg]:size-4 [&_svg]:shrink-0 [&>svg]:text-consort-fg-subtle",
        SIZES[size].field,
        iconStart != null && SIZES[size].start,
        iconEnd != null && SIZES[size].end,
        buttons && "pr-[3px]",
        className,
      )}
    >
      <PixelGlow strength={GLOW} />
      {sized(iconStart)}
      {/* The prefix and the suffix sit flush against the text, as if part of one value. */}
      <div className="flex h-full min-w-0 flex-1 items-center">
        {prefix != null && <span className={AFFIX}>{prefix}</span>}
        <BaseInput
          data-slot="input-control"
          type={password && revealed ? "text" : type}
          className={cn(
            "h-full min-w-0 flex-1 bg-transparent outline-none",
            "placeholder:text-consort-fg-muted disabled:cursor-not-allowed",
            // With a suffix, the input is as wide as its text, so the suffix follows the last letter.
            suffix != null && "flex-initial field-sizing-content",
            // Beside fixed text, the placeholder goes a step lighter, so the example reads apart
            // from what is always there.
            (prefix != null || suffix != null) && "placeholder:text-consort-fg-subtle",
            // The browser's own clear and reveal buttons give way to the field's.
            "[&::-ms-reveal]:hidden [&::-webkit-search-cancel-button]:appearance-none",
            // A file input shows its button in the field's own type, unstyled.
            "file:mr-2 file:border-0 file:bg-transparent file:font-medium file:text-consort-fg",
          )}
          {...props}
        />
        {suffix != null && <span className={AFFIX}>{suffix}</span>}
      </div>
      {sized(iconEnd)}
      {buttons && (
        <div className="-ml-0.5 flex shrink-0 items-center">
          {showClear && (
            <FieldAction
              size={size}
              label="Clear"
              onClick={clear}
              className="starting:scale-75 starting:opacity-0"
            >
              <Close size={16} />
            </FieldAction>
          )}
          {copyable && (
            <FieldAction
              size={size}
              label="Copy"
              tip={copied ? "Copied!" : "Copy"}
              confirm={copied}
              onClick={copy}
              disabled={props.disabled}
            >
              <Swap swap={copied} from={<Copy size={16} />} to={<Check size={16} />} />
            </FieldAction>
          )}
          {password && (
            <FieldAction
              size={size}
              label="Show password"
              tip={revealed ? "Hide password" : "Show password"}
              aria-pressed={revealed}
              onClick={() => setRevealed(!revealed)}
              disabled={props.disabled}
            >
              <Swap swap={revealed} from={<Eye size={16} />} to={<EyeOff size={16} />} />
            </FieldAction>
          )}
          {copyable && (
            <span role="status" className="sr-only">
              {copied ? "Copied" : ""}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
