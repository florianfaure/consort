"use client";

import * as React from "react";
import {
  AnimatePresence,
  motion,
  useAnimationControls,
  useReducedMotion,
  type TargetAndTransition,
  type Transition,
} from "motion/react";
import { cn } from "@/lib/utils";
import { REVEAL, reveal } from "@/registry/consort/lib/motion-presets";
import { PixelGlow } from "@/registry/consort/ui/pixel-glow";

/** Reduced motion: only fades. */
const CALM: Transition = { duration: 0.15 };
/** How long a save lights the box, and a message stays once it can't be, in ms. */
const SAVED_FOR = 1400;
const MESSAGE_FOR = 3200;
/** A refusal: the field shakes its head. */
const SHAKE: TargetAndTransition = {
  x: [0, -5, 5, -3, 3, 0],
  transition: { duration: 0.35, ease: "easeOut" },
};

/**
 * The box the text sits in, the same at rest and in the field, so nothing moves as it opens: it
 * reaches a little past the text, on every side, so the text lines up with the words around it.
 */
const BOX = "-mx-1.5 -my-0.5 rounded-consort-sm px-1.5 py-0.5";

type Status = "idle" | "saving" | "saved";

export interface InlineEditProps {
  /** The text, controlled. */
  value?: string;
  /** The text at first, uncontrolled. */
  defaultValue?: string;
  /**
   * Called with the new text once it is confirmed. Return a promise to save it somewhere: the
   * new text shows while it is pending, and the old one comes back if it rejects, with its
   * message.
   */
  onValueChange?: (value: string) => void | Promise<unknown>;
  /** Names the text for assistive tech, and in the field: "Title", "Description". */
  label: string;
  /** Shown, quieter, when there is no text: "Untitled". */
  placeholder?: string;
  /** For a paragraph: the text wraps, and Shift+Enter starts a new line. */
  multiline?: boolean;
  /** Says what is wrong with a text, or nothing if it is fine. A wrong text isn't confirmed. */
  validate?: (value: string) => string | undefined;
  disabled?: boolean;
  className?: string;
}

/**
 * Text that edits in place: a title, a name, a description. At rest it reads as text, on a grey
 * ground under the pointer; pressed, it becomes a field set in the same type, in the same place,
 * its text selected. Enter or a click away confirms, Escape puts the text back.
 *
 * Saving, the new text breathes; saved, its box lights up green and fades. A text it can't take
 * makes the field shake its head and says why under it.
 */
export function InlineEdit({
  value: valueProp,
  defaultValue = "",
  onValueChange,
  label,
  placeholder,
  multiline = false,
  validate,
  disabled = false,
  className,
}: InlineEditProps) {
  const reduceMotion = useReducedMotion() ?? false;
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue);
  const value = valueProp ?? uncontrolled;
  const [editing, setEditing] = React.useState(false);
  const [draft, setDraft] = React.useState(value);
  // The text being saved, shown in place of the value until it is.
  const [pending, setPending] = React.useState<string | null>(null);
  const [status, setStatus] = React.useState<Status>("idle");
  // Counts the saves, so each one lights the box again.
  const [saved, setSaved] = React.useState(0);
  const [message, setMessage] = React.useState<string | null>(null);
  const field = React.useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  const button = React.useRef<HTMLButtonElement>(null);
  // Whether the focus goes back to the text once the field closes: not after a click away.
  const refocus = React.useRef(false);
  const shake = useAnimationControls();
  const id = React.useId();
  const messageId = `${id}-message`;
  const hintId = `${id}-hint`;
  const shown = pending ?? value;

  // Opened, the field takes the focus: a line with its text selected, a paragraph with the caret
  // at its end. Closed by the keyboard, the focus goes back to the text.
  React.useEffect(() => {
    if (editing) {
      const element = field.current;
      if (!element) return;
      element.focus();
      if (multiline) element.setSelectionRange(element.value.length, element.value.length);
      else element.select();
    } else if (refocus.current) {
      refocus.current = false;
      button.current?.focus();
    }
  }, [editing, multiline]);

  // The check and a message go by themselves.
  React.useEffect(() => {
    if (status !== "saved") return;
    const timer = setTimeout(() => setStatus("idle"), SAVED_FOR);
    return () => clearTimeout(timer);
  }, [status]);
  React.useEffect(() => {
    if (!message || editing) return;
    const timer = setTimeout(() => setMessage(null), MESSAGE_FOR);
    return () => clearTimeout(timer);
  }, [message, editing]);

  const refuse = (why: string) => {
    setMessage(why);
    if (!reduceMotion) void shake.start(SHAKE);
  };

  const open = () => {
    if (disabled || pending !== null) return;
    setDraft(shown);
    setMessage(null);
    setEditing(true);
  };

  const close = (keyboard: boolean) => {
    refocus.current = keyboard;
    setEditing(false);
  };

  /** Confirms the draft. Wrong, it stays open from the keyboard, and goes back after a click away. */
  const confirm = (keyboard: boolean) => {
    const next = multiline ? draft.replace(/\s+$/, "") : draft.trim();
    if (next === value) return close(keyboard);
    const problem = validate?.(next);
    if (problem) {
      refuse(problem);
      if (!keyboard) close(false);
      return;
    }
    close(keyboard);
    setMessage(null);
    const saving = onValueChange?.(next);
    if (!(saving instanceof Promise)) {
      if (valueProp === undefined) setUncontrolled(next);
      setStatus("saved");
      setSaved((count) => count + 1);
      return;
    }
    setPending(next);
    setStatus("saving");
    saving.then(
      () => {
        if (valueProp === undefined) setUncontrolled(next);
        setPending(null);
        setStatus("saved");
        setSaved((count) => count + 1);
      },
      (error: unknown) => {
        setPending(null);
        setStatus("idle");
        refuse(error instanceof Error && error.message ? error.message : "Couldn't save");
      },
    );
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      setMessage(null);
      close(true);
    } else if (event.key === "Enter" && (!multiline || !event.shiftKey)) {
      event.preventDefault();
      confirm(true);
    }
  };

  const Field = multiline ? "textarea" : "input";

  return (
    <motion.span
      data-slot="inline-edit"
      data-editing={editing || undefined}
      animate={shake}
      className={cn(
        "group/inline-edit relative max-w-full align-baseline",
        multiline ? "flex w-full" : "inline-flex",
        className,
      )}
    >
      {editing ? (
        // The field grows with its text: a copy of it, unseen, sizes the cell both share.
        <span
          className={cn(
            BOX,
            "relative grid bg-consort-bg shadow-[inset_0_0_0_1px_var(--consort-border)]",
            "has-focus-visible:outline-2 has-focus-visible:outline-offset-0 has-focus-visible:outline-consort-ring",
            "has-[[aria-invalid=true]]:shadow-[inset_0_0_0_1px_var(--consort-negative)]",
            multiline ? "w-full" : "min-w-16",
          )}
        >
          <span
            aria-hidden
            className={cn(
              "invisible col-start-1 row-start-1",
              multiline ? "break-words whitespace-pre-wrap" : "whitespace-pre",
            )}
          >
            {(draft || placeholder || "") + (multiline ? "​" : " ")}
          </span>
          <Field
            ref={field}
            aria-label={label}
            aria-invalid={message ? true : undefined}
            aria-describedby={message ? messageId : undefined}
            value={draft}
            placeholder={placeholder}
            rows={multiline ? 1 : undefined}
            onChange={(event: React.ChangeEvent<HTMLInputElement & HTMLTextAreaElement>) => {
              setDraft(event.target.value);
              if (message) setMessage(null);
            }}
            onKeyDown={onKeyDown}
            onBlur={() => confirm(false)}
            className={cn(
              "col-start-1 row-start-1 h-full w-full min-w-0 resize-none overflow-hidden bg-transparent p-0",
              "[font:inherit] [letter-spacing:inherit] text-inherit outline-none",
              "placeholder:text-consort-fg-muted",
            )}
          />
        </span>
      ) : (
        <button
          ref={button}
          type="button"
          disabled={disabled}
          aria-describedby={message ? `${hintId} ${messageId}` : hintId}
          onClick={open}
          className={cn(
            BOX,
            "relative isolate cursor-text text-start [font:inherit] [letter-spacing:inherit] text-inherit",
            "transition-colors duration-150 ease-consort-out",
            "hover:bg-consort-bg-muted disabled:cursor-default disabled:hover:bg-transparent",
            "outline-none focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-consort-ring",
            multiline ? "w-full break-words whitespace-pre-wrap" : "whitespace-pre-wrap",
            // Saving, the new text breathes, faded, until it's saved.
            pending !== null && "animate-pulse opacity-60 motion-reduce:animate-none",
          )}
        >
          {!disabled && <PixelGlow strength={0.11} />}
          {/* Saved, its box lights up green and fades. */}
          {saved > 0 && (
            <motion.span
              key={saved}
              aria-hidden
              initial={{ opacity: 1 }}
              animate={{ opacity: 0 }}
              transition={{ duration: SAVED_FOR / 1000, ease: "easeIn" }}
              className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit] bg-consort-positive/15"
            />
          )}
          {shown || <span className="text-consort-fg-muted">{placeholder}</span>}
        </button>
      )}
      {/* Read after the text, and kept out of a heading's own name. */}
      <span id={hintId} hidden>
        Edit {label}
      </span>
      {/* "Saving", then "Saved", for assistive tech. */}
      <span role="status" className="sr-only">
        {pending !== null ? "Saving" : status === "saved" ? "Saved" : ""}
      </span>
      <AnimatePresence>
        {message && (
          <motion.span
            key="message"
            id={messageId}
            role="alert"
            initial={reduceMotion ? { opacity: 0 } : reveal.hidden}
            animate={reduceMotion ? { opacity: 1 } : reveal.shown}
            exit={{ opacity: 0, transition: reduceMotion ? CALM : REVEAL.exit }}
            transition={reduceMotion ? CALM : REVEAL.enter}
            className={cn(
              "absolute top-full start-0 z-10 mt-1.5 -ms-1.5 w-max max-w-64 rounded-consort-sm bg-consort-bg-raised px-2 py-1",
              // The page's own type, not the heading's it may sit in.
              "font-sans text-xs leading-4 font-normal tracking-normal normal-case text-consort-fg-negative",
              "shadow-[0_0_0_1px_var(--consort-border),var(--consort-shadow-sm)]",
            )}
          >
            {message}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.span>
  );
}
