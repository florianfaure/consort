"use client";

import * as React from "react";
import { Field as BaseField } from "@base-ui/react/field";
import { AlertCircleSolid } from "@neume-icons/react";
import { cn } from "@/lib/utils";
import { REVEAL } from "@/registry/consort/lib/motion-presets";

const curve = (ease: readonly number[]) => `cubic-bezier(${ease.join(", ")})`;

/**
 * Consort's reveal for content anchored to what is above it, passed to CSS as variables: the
 * error comes out of the field's control, travelling 8 px down as it unblurs and fades in, and
 * leaves faster, back up, half as far. Its row opens at the reveal's pace, so what is below the
 * field glides down instead of jumping, and closes a little slower than the words leave.
 */
const ERROR_REVEAL = {
  "--reveal-from": `${-REVEAL.lift}px`,
  "--reveal-gone": `${-REVEAL.lift / 2}px`,
  "--reveal-blur": `${REVEAL.blur}px`,
  "--reveal-in": `${REVEAL.enter.duration}s`,
  "--reveal-in-ease": curve(REVEAL.enter.ease),
  "--reveal-out": `${REVEAL.exit.duration}s`,
  "--reveal-out-ease": curve(REVEAL.exit.ease),
  "--row-out": "0.25s",
} as React.CSSProperties;

/** Set by the field: whether the app marks it invalid, so its error shows. */
const InvalidContext = React.createContext(false);

export interface FieldProps extends Omit<BaseField.Root.Props, "className"> {
  /** Classes for the field: its width, its margins. */
  className?: string;
}

/**
 * A form control with its label, a description and an error message, tied together for
 * assistive tech: the label names the control, and the description and the error are read with
 * it. Put any Consort control inside: an Input, a Textarea, a Select, a Combobox, a Number Field,
 * an OTP Field. `invalid` marks it in error and shows its `FieldError`; `disabled` dims the label
 * with the control.
 *
 * Built on Base UI's Field: it can also check the control itself, with the control's `required`,
 * `type` or `pattern`, or with `validate`, and show the browser's message or yours. The props not
 * listed below go to its Root.
 */
export function Field({ className, invalid = false, ...props }: FieldProps) {
  return (
    <InvalidContext.Provider value={invalid}>
      <BaseField.Root
        data-slot="field"
        invalid={invalid}
        className={cn("flex min-w-0 flex-col gap-2", className)}
        {...props}
      />
    </InvalidContext.Provider>
  );
}

export interface FieldLabelProps extends Omit<BaseField.Label.Props, "className"> {
  className?: string;
}

/** What the control is for, in a few words, above it. A press on it focuses the control. */
export function FieldLabel({ className, ...props }: FieldLabelProps) {
  return (
    <BaseField.Label
      data-slot="field-label"
      className={cn(
        "w-fit text-sm leading-5 font-medium text-consort-fg data-disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

export interface FieldDescriptionProps extends Omit<BaseField.Description.Props, "className"> {
  className?: string;
}

/** A hint under the control: the format it expects, what it is used for. Read with the control. */
export function FieldDescription({ className, ...props }: FieldDescriptionProps) {
  return (
    <BaseField.Description
      data-slot="field-description"
      className={cn("text-xs leading-4 text-pretty text-consort-fg-muted", className)}
      {...props}
    />
  );
}

export interface FieldErrorProps extends Omit<BaseField.Error.Props, "className" | "render"> {
  className?: string;
}

/**
 * What is wrong and how to put it right, under the control, after its description, with a
 * small alert icon. It shows while the field is `invalid`, or, without it, while the control
 * fails its own checks: then, without words of yours, it says the browser's message. `match`
 * shows it for one failed check only, such as `"valueMissing"`. Read with the control.
 */
export function FieldError({ className, children, match, style, ...props }: FieldErrorProps) {
  const invalid = React.useContext(InvalidContext);
  return (
    <BaseField.Error
      data-slot="field-error"
      // Marked invalid by the app, the field has no failed check to match: show it all the same.
      match={match ?? (invalid || undefined)}
      style={{ ...ERROR_REVEAL, ...style }}
      className={cn(
        // Its row opens from nothing. The field's gap is taken back, and given again inside the
        // row, so the space above the words opens with them.
        "group/error -mt-2 grid grid-rows-[1fr]",
        "transition-[grid-template-rows] duration-(--reveal-in) ease-(--reveal-in-ease)",
        "data-starting-style:grid-rows-[0fr] data-ending-style:grid-rows-[0fr]",
        "data-ending-style:duration-(--row-out) data-ending-style:ease-consort-in-out",
        // Reduced motion: the row opens at once, and the words only fade.
        "motion-reduce:transition-none",
      )}
      {...props}
      render={(errorProps) => (
        <div {...errorProps}>
          <div className="min-h-0 overflow-hidden">
            <p
              className={cn(
                "flex items-start gap-1.5 pt-2 text-xs leading-4 text-pretty text-consort-fg-negative",
                "transition-[opacity,translate,filter] duration-(--reveal-in) ease-(--reveal-in-ease)",
                "group-data-starting-style/error:translate-y-(--reveal-from) group-data-starting-style/error:opacity-0 group-data-starting-style/error:blur-(--reveal-blur)",
                "group-data-ending-style/error:translate-y-(--reveal-gone) group-data-ending-style/error:opacity-0 group-data-ending-style/error:blur-(--reveal-blur)",
                "group-data-ending-style/error:duration-(--reveal-out) group-data-ending-style/error:ease-(--reveal-out-ease)",
                "motion-reduce:translate-y-0! motion-reduce:blur-none!",
                className,
              )}
            >
              {/* Level with the first line: 12 px in a 16 px line. */}
              <AlertCircleSolid size={12} aria-hidden className="mt-0.5 shrink-0" />
              <span className="min-w-0">{errorProps.children}</span>
            </p>
          </div>
        </div>
      )}
    >
      {children}
    </BaseField.Error>
  );
}
