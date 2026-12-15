"use client";

import * as React from "react";
import { Check, Close, Copy } from "@neume-icons/react";
import { Field as BaseField } from "@base-ui/react/field";
import { cn } from "@/lib/utils";
import { Tooltip } from "@/registry/consort/components/tooltip";
import { FieldButton, type FieldButtonProps } from "@/registry/consort/ui/field-button";
import { PixelGlow } from "@/registry/consort/ui/pixel-glow";

/** How brightly the pixels light up under the pointer, on the field and on its buttons. */
const GLOW = 0.11;
/** The line height of the text, and the field's padding above and below it, in px. */
const LINE = 20;
const PADDING = 10;
/** The tallest a drag can make it, in lines. */
const MAX_DRAG_ROWS = 40;
/** A screen reader hears how many characters are left at these counts only, not at every key. */
const ANNOUNCE_AT = [20, 10, 5, 0];
/** How long the copy button shows its check before it goes back to a copy icon, in ms. */
const COPIED_FOR = 1500;
/** The text's right padding beside the buttons in the corner: 3 px, a button each, and air. */
const BESIDE_BUTTONS = ["pr-4", "pr-10", "pr-[72px]"];

/**
 * The grip's two short strokes, the corner mark every resizable textarea has, drawn across a
 * 10 px square: a long one from corner to corner, a short one nearer the corner. One pixel each.
 */
const GRIP_STROKES =
  "linear-gradient(135deg, transparent 0 46.5%, currentColor 46.5% 53.5%, transparent 53.5% 71.5%, currentColor 71.5% 78.5%, transparent 78.5%)";

export interface TextareaProps extends Omit<
  React.ComponentProps<"textarea">,
  "className" | "rows"
> {
  /** Classes for the field around the textarea: its width, its margins. */
  className?: string;
  /** How many lines it shows when empty. It grows with the text from there. */
  rows?: number;
  /** How many lines it grows to before it scrolls. */
  maxRows?: number;
  /** A grip in the bottom right corner that drags its height. A double click gives it back. */
  resizable?: boolean;
  /** A cross in the top right corner that empties the field. It shows once there is text. */
  clearable?: boolean;
  /** A button in the top right corner that copies the text. */
  copyable?: boolean;
  /** Above the text, inside the field: a quoted message, files about to be sent. */
  header?: React.ReactNode;
  /** A bar under the text, for actions: attach a file, send. */
  footer?: React.ReactNode;
}

/**
 * A FieldButton with its tooltip. Like any lone icon, it carries its name in a tooltip; `tip` can
 * say more than the name, such as "Copied!" once it is done.
 */
function FieldAction({
  label,
  tip = label,
  confirm = false,
  ...props
}: Omit<FieldButtonProps, "aria-label" | "size" | "render"> & {
  label: string;
  tip?: string;
  /** Shows the tooltip even without hover or focus: for a confirmation a finger should see. */
  confirm?: boolean;
}) {
  return (
    <Tooltip label={tip} forceVisible={confirm}>
      <FieldButton aria-label={label} {...props} />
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
 * A field for several lines of text, the Input's sibling: the same stroke that darkens under the
 * pointer with pixels lit around the cursor, the same faint halo when focused, red when invalid.
 * It grows with the text, from `rows` lines up to `maxRows`, then scrolls; a grip in the corner
 * drags it to any height.
 *
 * In the top right corner, beside the first line, a copy button and a cross that empties it.
 * Under the text, a bar for actions of your own (`footer`) and, with a `maxLength`, a counter in
 * the pixel accent font. A native `textarea`: every prop not listed above goes to it.
 */
export function Textarea({
  className,
  rows = 3,
  maxRows = 10,
  resizable = true,
  clearable = false,
  copyable = false,
  header,
  footer,
  maxLength,
  onChange,
  style,
  "aria-describedby": describedBy,
  ref,
  ...props
}: TextareaProps) {
  const field = React.useRef<HTMLDivElement>(null);
  const control = React.useRef<HTMLTextAreaElement>(null);
  const hintId = React.useId();
  const [typed, setTyped] = React.useState(() => String(props.defaultValue ?? "").length);
  const length = props.value !== undefined ? String(props.value).length : typed;
  const counted = maxLength !== undefined;
  const left = counted ? maxLength - length : 0;
  // Announced only at a few counts: the count changing at every key would drown the typing.
  const [announced, setAnnounced] = React.useState("");
  if (counted && ANNOUNCE_AT.includes(left) && announced !== `${left}`) setAnnounced(`${left}`);
  if (counted && left > ANNOUNCE_AT[0] && announced !== "") setAnnounced("");

  /** The height set with the grip, in px; none while it follows its text. */
  const [height, setHeight] = React.useState<number | null>(null);
  const [copied, setCopied] = React.useState(false);

  const min = rows * LINE + PADDING * 2;
  const max = maxRows * LINE + PADDING * 2;
  const tallest = MAX_DRAG_ROWS * LINE + PADDING * 2;
  const clamp = (value: number) => Math.round(Math.min(Math.max(value, min), tallest));

  // It grows with its text: by CSS where `field-sizing` is supported, by measuring elsewhere.
  React.useLayoutEffect(() => {
    const element = control.current;
    if (!element || height !== null || CSS.supports("field-sizing", "content")) return;
    element.style.height = "auto";
    element.style.height = `${Math.min(Math.max(element.scrollHeight, min), max)}px`;
  });

  // A form reset puts the text back without an input event: the count follows it.
  React.useEffect(() => {
    const form = control.current?.form;
    if (!form) return;
    const onReset = () => setTimeout(() => setTyped(control.current?.value.length ?? 0));
    form.addEventListener("reset", onReset);
    return () => form.removeEventListener("reset", onReset);
  }, []);

  // A press on the field around the text puts the caret at the end. A press on one of its own
  // buttons leaves the focus where it is, so typing can go on.
  React.useEffect(() => {
    const element = field.current;
    if (!element) return;
    const onMouseDown = (event: MouseEvent) => {
      const textarea = control.current;
      const target = event.target as HTMLElement;
      if (!textarea || target === textarea) return;
      if (target.closest("[data-slot=field-button]")) return event.preventDefault();
      if (target.closest("button, a, input, [role=button], [role=separator]")) return;
      event.preventDefault();
      textarea.focus();
      textarea.setSelectionRange(textarea.value.length, textarea.value.length);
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
    const element = control.current;
    if (!element) return;
    // Through the native setter and an input event, so React and a controlled value hear of it
    // as if someone had deleted the text.
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")?.set?.call(element, "");
    element.dispatchEvent(new Event("input", { bubbles: true }));
    element.focus();
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(control.current?.value ?? "");
      setCopied(true);
    } catch {
      // No clipboard outside a secure context, or permission denied: nothing to show.
    }
  };

  // Dragging the grip sets the height; the arrow keys move it a line at a time.
  const drag = React.useRef<{ y: number; from: number } | null>(null);
  const endDrag = () => {
    drag.current = null;
    document.documentElement.style.removeProperty("user-select");
  };

  const locked = props.disabled || props.readOnly;
  const showClear = clearable && length > 0 && !locked;
  // The room beside the first line is kept for the cross even while it is hidden, so the text
  // doesn't rewrap when it appears.
  const buttons = Number(clearable && !locked) + Number(copyable);
  const sized = height !== null;

  return (
    <div
      ref={field}
      data-slot="textarea"
      className={cn(
        "relative isolate flex w-full min-w-0 cursor-text flex-col overflow-hidden rounded-consort-lg",
        "border border-consort-border bg-consort-bg text-sm text-consort-fg",
        "transition-[border-color,box-shadow] duration-200 ease-consort-out",
        "hover:border-consort-border-strong/50",
        // Focused: the stroke goes dark and a faint halo hugs it, as on the Input.
        "has-[textarea:focus]:border-consort-border-strong has-[textarea:focus]:ring-3 has-[textarea:focus]:ring-consort-ring/10",
        // Invalid: a red stroke, and a red halo when focused.
        "has-[textarea[aria-invalid=true]]:border-consort-negative",
        "has-[textarea[aria-invalid=true]:focus]:ring-consort-negative/20",
        "has-[textarea:disabled]:cursor-not-allowed has-[textarea:disabled]:opacity-50",
        // Typing, the pixels step aside: they are for finding the field, not for reading it. Over
        // a button, the button lights its own.
        "has-[textarea:focus]:[&>[data-slot=pixel-glow]]:opacity-0",
        "has-[button:hover]:[&>[data-slot=pixel-glow]]:opacity-0",
        className,
      )}
    >
      <PixelGlow strength={GLOW} />
      {header != null && (
        <div data-slot="textarea-header" className="flex min-w-0 flex-col gap-1 p-[3px] pb-0">
          {header}
        </div>
      )}
      {/* A Base UI field control, so that inside a Field the label, the description and the
       * error are tied to it; alone, it is a plain textarea. */}
      <BaseField.Control
        render={<textarea />}
        {...(props as BaseField.Control.Props)}
        // Its own ref, and the one given, both get the textarea.
        ref={(node: HTMLTextAreaElement | null) => {
          control.current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) ref.current = node;
        }}
        data-slot="textarea-control"
        maxLength={maxLength}
        // The limit is read with the field, after its own description.
        aria-describedby={[describedBy, counted && hintId].filter(Boolean).join(" ") || undefined}
        // Set with the grip, the height holds and the text scrolls; otherwise it follows the text.
        style={{
          minHeight: sized ? height : min,
          maxHeight: sized ? height : max,
          height: sized ? height : undefined,
          ...style,
        }}
        className={cn(
          "w-full resize-none bg-transparent py-2.5 pl-4 leading-5 outline-none",
          BESIDE_BUTTONS[buttons],
          !sized && "field-sizing-content",
          "placeholder:text-consort-fg-muted disabled:cursor-not-allowed",
          // A bar sits under the text, so the text stops a little higher.
          (footer != null || counted) && "pb-1",
        )}
        onChange={(event) => {
          setTyped(event.target.value.length);
          // It renders a textarea: its events are a textarea's.
          onChange?.(event as unknown as React.ChangeEvent<HTMLTextAreaElement>);
        }}
      />

      {buttons > 0 && (
        // Beside the first line, 3 px off the stroke: copy in the corner, the cross before it.
        <div className="absolute top-[3px] right-[3px] flex items-center">
          {showClear && (
            <FieldAction
              label="Clear"
              onClick={clear}
              className="starting:scale-75 starting:opacity-0"
            >
              <Close size={16} />
            </FieldAction>
          )}
          {copyable && (
            <FieldAction
              label="Copy"
              tip={copied ? "Copied!" : "Copy"}
              confirm={copied}
              onClick={copy}
              disabled={props.disabled}
            >
              <Swap swap={copied} from={<Copy size={16} />} to={<Check size={16} />} />
            </FieldAction>
          )}
        </div>
      )}

      {(footer != null || counted) && (
        <div
          data-slot="textarea-bar"
          className={cn(
            "flex items-center",
            // With actions, the bar is as tall as a button; with a counter alone, it stays slim.
            footer != null ? "gap-1 p-[3px] pt-0" : "justify-end px-4 pb-2",
            // Room for the grip in the corner.
            resizable && (footer != null ? "pr-6" : "pr-7"),
          )}
        >
          {footer != null && <div className="flex min-w-0 flex-1 items-center gap-1">{footer}</div>}
          {counted && (
            <span
              aria-hidden
              className={cn(
                "font-consort-accent text-xs text-consort-fg-subtle tabular-nums transition-colors duration-200",
                footer != null && "px-2",
                // Close to the limit, the count steps forward; at it, it turns red.
                left <= ANNOUNCE_AT[0] && "text-consort-fg",
                left <= 0 && "text-consort-fg-negative",
              )}
            >
              {length}/{maxLength}
            </span>
          )}
        </div>
      )}

      {resizable && (
        // A focusable separator is ARIA's window splitter, an interactive role the rule doesn't know.
        // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
        <span
          role="separator"
          aria-orientation="horizontal"
          aria-label="Resize"
          aria-valuemin={min}
          aria-valuemax={tallest}
          aria-valuenow={height ?? min}
          aria-valuetext={
            sized ? `${Math.round((height - PADDING * 2) / LINE)} lines` : "Fits the text"
          }
          tabIndex={props.disabled ? -1 : 0}
          data-slot="textarea-resize"
          className={cn(
            // The strokes sit 4 px off the stroke, inside the rounded corner; the 24 px box is the
            // target, for a finger as for a cursor.
            "absolute right-0 bottom-0 size-6 cursor-ns-resize touch-none text-consort-fg-subtle",
            "transition-colors duration-150 ease-consort-out hover:text-consort-fg",
            "rounded-consort-xs outline-2 -outline-offset-2 outline-transparent focus-visible:outline-consort-ring",
            props.disabled && "pointer-events-none",
          )}
          onPointerDown={(event) => {
            if (event.button !== 0) return;
            event.preventDefault();
            event.currentTarget.setPointerCapture(event.pointerId);
            drag.current = { y: event.clientY, from: control.current?.offsetHeight ?? min };
            document.documentElement.style.setProperty("user-select", "none");
          }}
          onPointerMove={(event) => {
            if (drag.current) setHeight(clamp(drag.current.from + event.clientY - drag.current.y));
          }}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onDoubleClick={() => setHeight(null)}
          onKeyDown={(event) => {
            const now = control.current?.offsetHeight ?? min;
            const next = {
              ArrowDown: clamp(now + LINE),
              ArrowUp: clamp(now - LINE),
              End: tallest,
              Home: null,
            }[event.key];
            if (next === undefined) return;
            event.preventDefault();
            setHeight(next);
          }}
        >
          <span
            aria-hidden
            className="absolute right-1 bottom-1 size-2.5"
            style={{ backgroundImage: GRIP_STROKES }}
          />
        </span>
      )}

      {counted && (
        <span id={hintId} className="sr-only">
          Up to {maxLength} characters.
        </span>
      )}
      {(counted || copyable) && (
        <span role="status" className="sr-only">
          {copied ? "Copied" : announced && `${announced} characters left`}
        </span>
      )}
    </div>
  );
}
