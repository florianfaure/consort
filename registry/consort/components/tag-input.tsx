"use client";

import * as React from "react";
import { Field as BaseField } from "@base-ui/react/field";
import { Close } from "@neume-icons/react";
import { AnimatePresence, motion, useReducedMotion, type Transition } from "motion/react";
import { cn } from "@/lib/utils";
import { Tooltip } from "@/registry/consort/components/tooltip";
import { REVEAL } from "@/registry/consort/lib/motion-presets";
import { Chip, ChipRemove } from "@/registry/consort/ui/chip";
import { FieldButton } from "@/registry/consort/ui/field-button";
import { PixelGlow } from "@/registry/consort/ui/pixel-glow";

/** A tag arrives on a light spring, and the others glide aside for it, or into its place. */
const POP: Transition = { type: "spring", bounce: 0.25, duration: 0.35 };
const GLIDE: Transition = { type: "spring", bounce: 0.1, duration: 0.3 };
const CALM: Transition = { duration: 0.15 };
/** A tag typed again shakes where it already is: "it's here". */
const SHAKE_MS = 320;
const GLOW = 0.11;

type Size = "sm" | "md";

/** Each size, as the Combobox's with several values: the field, its first row, the text. */
const SIZES: Record<Size, { field: string; chips: string; text: string; empty: string }> = {
  sm: {
    field: "min-h-8 gap-1.5 rounded-consort-md pl-[5px]",
    chips: "py-[5px]",
    text: "h-5",
    empty: "pl-[7px]",
  },
  md: {
    field: "min-h-10 gap-2 rounded-consort-lg pl-[7px]",
    chips: "py-[7px]",
    text: "h-6",
    empty: "pl-[9px]",
  },
};

/** Typed or pasted, a comma or a new line ends a tag. */
const SEPARATORS = /[,\n]/;

export interface TagInputProps extends Omit<
  React.ComponentProps<"input">,
  "value" | "defaultValue" | "size" | "onChange" | "className" | "max"
> {
  /** The tags, when you hold them. */
  value?: string[];
  /** The tags it starts with, when it holds them. */
  defaultValue?: string[];
  /** Called with all the tags each time one is added or removed. */
  onValueChange?: (tags: string[]) => void;
  /** The most tags it takes. Past it, typing adds nothing, and says so. */
  max?: number;
  /** `sm` for toolbars and dense UI, `md` everywhere else, the height of a Button of that size. */
  size?: Size;
  /** Classes for the field: its width, its margins. */
  className?: string;
}

/**
 * A field that turns what you type into tags. `Enter` or a comma adds the text as a tag, which
 * pops into the field as a Chip; pasting a list adds each of its items. `Backspace` in an empty
 * field steps onto the last tag, and again removes it; the arrow keys move from tag to tag.
 * A tag typed twice isn't added again: the one already there shakes.
 *
 * It looks and moves like the Combobox with several values, which is the one to use when the
 * tags are picked from a list. Inside a Field, its label names the text, and its description and
 * error are read with it.
 */
export function TagInput({
  value,
  defaultValue,
  onValueChange,
  max,
  size = "md",
  disabled,
  placeholder,
  className,
  onKeyDown,
  onBlur,
  onPaste,
  ...props
}: TagInputProps) {
  const reduceMotion = useReducedMotion() ?? false;
  const [own, setOwn] = React.useState<string[]>(defaultValue ?? []);
  const tags = value ?? own;
  const [text, setText] = React.useState("");
  // What changed, said to assistive tech: the tags themselves are only seen.
  const [news, setNews] = React.useState("");
  const input = React.useRef<HTMLInputElement>(null);
  const chips = React.useRef(new Map<string, HTMLElement>());

  const commit = (next: string[]) => {
    if (value === undefined) setOwn(next);
    onValueChange?.(next);
  };

  const shake = (tag: string) => {
    const chip = chips.current.get(tag);
    if (!chip || reduceMotion) return;
    // `translate`, not `transform`, which Motion holds for the glide.
    chip.animate(
      [
        { translate: "0" },
        { translate: "-3px" },
        { translate: "3px" },
        { translate: "-2px" },
        { translate: "0" },
      ],
      { duration: SHAKE_MS, easing: "ease-out" },
    );
  };

  /**
   * Adds each item of the text, and says what happened. Returns the items left out past `max`,
   * which stay in the text: nothing typed or pasted is lost.
   */
  const add = (raw: string) => {
    const items = raw
      .split(SEPARATORS)
      .map((item) => item.trim())
      .filter(Boolean);
    if (!items.length) return "";
    const next = [...tags];
    const said: string[] = [];
    const left: string[] = [];
    for (const item of items) {
      const twin = next.find((tag) => tag.toLowerCase() === item.toLowerCase());
      if (twin) {
        shake(twin);
        said.push(`${twin} is already added.`);
      } else if (max != null && next.length >= max) {
        left.push(item);
      } else {
        next.push(item);
        said.push(`${item} added.`);
      }
    }
    if (left.length) said.push(`No more than ${max} tags.`);
    if (next.length !== tags.length) commit(next);
    setNews(said.join(" "));
    return left.join(", ");
  };

  /** Removes a tag, and moves the focus where the keyboard expects it. */
  const remove = (index: number, focus?: "previous" | "next") => {
    const tag = tags[index];
    commit(tags.filter((_, i) => i !== index));
    setNews(`${tag} removed.`);
    if (!focus) return;
    const target = focus === "previous" ? tags[index - 1] : tags[index + 1];
    const element = target != null ? chips.current.get(target) : input.current;
    (element ?? input.current)?.focus();
  };

  const moveFrom = (index: number, step: -1 | 1) => {
    const target = tags[index + step];
    if (target != null) chips.current.get(target)?.focus();
    else if (step === 1) input.current?.focus();
  };

  return (
    <div
      data-slot="tag-input"
      data-disabled={disabled ? "" : undefined}
      onPointerDown={(event) => {
        // A press on the field, not on a tag or a button, goes to the text.
        if (disabled || (event.target as Element).closest("[data-slot=chip], button, input"))
          return;
        event.preventDefault();
        input.current?.focus();
      }}
      className={cn(
        "group/tags relative isolate flex w-full min-w-0 cursor-text items-start overflow-hidden pr-[3px] text-sm",
        "border border-consort-border bg-consort-bg text-consort-fg",
        "transition-[border-color,box-shadow] duration-200 ease-consort-out",
        "hover:border-consort-border-strong/50",
        // Focused: the stroke goes dark and a faint halo hugs it, as on the Input.
        "has-[:focus-visible,input:focus]:border-consort-border-strong",
        "has-[:focus-visible,input:focus]:ring-3 has-[:focus-visible,input:focus]:ring-consort-ring/10",
        "has-[input[aria-invalid=true]]:border-consort-negative",
        "has-[input[aria-invalid=true]:focus]:ring-consort-negative/20",
        "data-disabled:cursor-not-allowed data-disabled:opacity-50",
        // Disabled, nothing answers the pointer: no pixels, no tag's cross.
        "data-disabled:[&_[data-slot=chip-remove]]:pointer-events-none",
        "data-disabled:[&>[data-slot=pixel-glow]]:hidden",
        // Typing, the pixels step aside; over a button, the button lights its own.
        "has-[input:focus]:[&>[data-slot=pixel-glow]]:opacity-0",
        "has-[button:hover]:[&>[data-slot=pixel-glow]]:opacity-0",
        SIZES[size].field,
        className,
      )}
    >
      <PixelGlow strength={GLOW} />
      <div
        data-slot="tag-input-tags"
        className={cn(
          // `relative`: a leaving tag is taken out of the row, so the others can close in.
          "relative flex min-w-0 flex-1 flex-wrap items-center gap-1",
          SIZES[size].chips,
        )}
      >
        <AnimatePresence initial={false} mode="popLayout">
          {tags.map((tag, index) => (
            <Chip
              key={tag}
              ref={(element: HTMLElement | null) => {
                if (element) chips.current.set(tag, element);
                else chips.current.delete(tag);
              }}
              size={size}
              tabIndex={-1}
              data-slot="chip"
              onKeyDown={(event: React.KeyboardEvent) => {
                if (disabled) return;
                if (event.key === "Backspace" || event.key === "Delete") {
                  event.preventDefault();
                  remove(index, event.key === "Backspace" && index > 0 ? "previous" : "next");
                } else if (event.key === "ArrowLeft") {
                  event.preventDefault();
                  moveFrom(index, -1);
                } else if (event.key === "ArrowRight") {
                  event.preventDefault();
                  moveFrom(index, 1);
                } else if (event.key.length === 1 || event.key === "Escape") {
                  // Typing on a tag goes on in the text.
                  input.current?.focus();
                }
              }}
              render={
                <motion.span
                  layout={reduceMotion ? false : "position"}
                  initial={
                    reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.6, filter: "blur(2px)" }
                  }
                  animate={{
                    opacity: 1,
                    scale: 1,
                    filter: "blur(0px)",
                    transitionEnd: { filter: "none" },
                  }}
                  exit={
                    reduceMotion
                      ? { opacity: 0, transition: CALM }
                      : { opacity: 0, scale: 0.6, filter: "blur(2px)", transition: REVEAL.exit }
                  }
                  transition={reduceMotion ? CALM : { default: POP, layout: GLIDE }}
                />
              }
            >
              <span>{tag}</span>
              {/* For the pointer: the keyboard removes a tag with Backspace or Delete. */}
              <ChipRemove
                label={`Remove ${tag}`}
                tabIndex={-1}
                disabled={disabled}
                onClick={() => remove(index)}
              />
            </Chip>
          ))}
        </AnimatePresence>
        <BaseField.Control
          ref={input}
          data-slot="tag-input-control"
          value={text}
          disabled={disabled}
          // With tags in the field, the placeholder steps aside.
          placeholder={tags.length ? undefined : placeholder}
          enterKeyHint="enter"
          onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
            const next = event.currentTarget.value;
            // A comma typed, or a list dropped in, ends the tags before it.
            if (SEPARATORS.test(next)) {
              const parts = next.split(SEPARATORS);
              const rest = parts.pop() ?? "";
              const left = add(parts.join(","));
              setText(left ? `${left}, ${rest.trimStart()}` : rest.trimStart());
            } else {
              setText(next);
            }
          }}
          onKeyDown={(event: React.KeyboardEvent<HTMLInputElement>) => {
            onKeyDown?.(event);
            if (event.defaultPrevented) return;
            const caret = event.currentTarget.selectionStart === 0;
            const nothing = caret && event.currentTarget.selectionEnd === 0;
            if (event.key === "Enter" && text.trim()) {
              // Enter adds the tag; in an empty field, it submits the form as usual.
              event.preventDefault();
              setText(add(text));
            } else if ((event.key === "Backspace" || event.key === "ArrowLeft") && nothing) {
              const last = tags.at(-1);
              if (last == null) return;
              event.preventDefault();
              chips.current.get(last)?.focus();
            }
          }}
          onPaste={(event: React.ClipboardEvent<HTMLInputElement>) => {
            onPaste?.(event);
            const pasted = event.clipboardData.getData("text");
            if (event.defaultPrevented || !SEPARATORS.test(pasted)) return;
            // A pasted list becomes its tags at once.
            event.preventDefault();
            setText(add(text + pasted));
          }}
          onBlur={(event: React.FocusEvent<HTMLInputElement>) => {
            onBlur?.(event);
            // Leaving the field keeps what was typed, as a tag.
            setText(add(text));
          }}
          className={cn(
            "min-w-16 flex-1 bg-transparent outline-none",
            "placeholder:text-consort-fg-muted disabled:cursor-not-allowed",
            SIZES[size].text,
            tags.length ? "pl-1" : SIZES[size].empty,
          )}
          {...(props as BaseField.Control.Props)}
        />
      </div>
      {/* Level with the first row, 3 px from the stroke, as on the Combobox. */}
      <div className="mt-[3px] flex shrink-0 items-center self-start">
        <AnimatePresence initial={false}>
          {tags.length > 0 && !disabled && (
            <motion.div
              key="clear"
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.75 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.75 }}
              transition={CALM}
            >
              <Tooltip label="Clear">
                <FieldButton
                  size={size}
                  aria-label="Clear"
                  data-slot="tag-input-clear"
                  onClick={() => {
                    commit([]);
                    setNews("All tags removed.");
                    input.current?.focus();
                  }}
                >
                  <Close size={16} />
                </FieldButton>
              </Tooltip>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <span role="status" className="sr-only">
        {news}
      </span>
    </div>
  );
}
