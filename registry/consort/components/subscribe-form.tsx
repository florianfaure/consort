"use client";

import * as React from "react";
import { CheckCircleSolid, Mail } from "@neume-icons/react";
import { cn } from "@/lib/utils";
import { playSound } from "@/registry/consort/lib/sounds";
import { Input } from "@/registry/consort/components/input";
import { Button } from "@/registry/consort/ui/button";
import { Field, FieldError, FieldLabel } from "@/registry/consort/ui/field";
import { Spinner } from "@/registry/consort/ui/spinner";

type Phase = "idle" | "sending" | "done";

export interface SubscribeFormProps extends Omit<React.ComponentProps<"form">, "onSubmit"> {
  /**
   * Called with the address. Return a promise to show it's being sent; throw, or reject with an
   * `Error`, and its message is shown under the field.
   */
  onSubscribe: (email: string) => void | Promise<void>;
  /** The field's name, for assistive tech: it isn't shown. */
  label?: string;
  placeholder?: string;
  /** The words on the button. */
  submitLabel?: string;
  /** What it says once the address is in. */
  successMessage?: React.ReactNode;
}

/**
 * An email field and its button, in a row: a newsletter, a waitlist, release notes. It checks
 * the address before sending it; while it goes, the button spins; once it's in, the form gives
 * way to a line that says so, rising in. What went wrong shows under the field.
 */
export function SubscribeForm({
  onSubscribe,
  label = "Email address",
  placeholder = "you@example.com",
  submitLabel = "Subscribe",
  successMessage = "You're in. Check your inbox to confirm.",
  className,
  ...props
}: SubscribeFormProps) {
  const [phase, setPhase] = React.useState<Phase>("idle");
  const [error, setError] = React.useState<string | null>(null);
  const input = React.useRef<HTMLInputElement>(null);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (phase !== "idle") return;
    const field = input.current;
    if (!field) return;
    if (!field.value.trim() || !field.checkValidity()) {
      setError("Enter an email address, like name@example.com.");
      playSound("error");
      field.focus();
      return;
    }
    setError(null);
    setPhase("sending");
    playSound("tap");
    try {
      await onSubscribe(field.value.trim());
      setPhase("done");
      playSound("success");
    } catch (reason) {
      setPhase("idle");
      playSound("error");
      setError(
        reason instanceof Error && reason.message
          ? reason.message
          : "That didn't go through. Try again.",
      );
      field.focus();
    }
  }

  if (phase === "done") {
    return (
      <p
        role="status"
        data-slot="subscribe-form"
        data-phase="done"
        className={cn(
          "flex h-10 w-full max-w-md items-center gap-2 text-sm text-consort-fg",
          // It rises in with Consort's reveal; under reduced motion, it only fades.
          "transition-[opacity,translate,filter] duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
          "starting:translate-y-2 starting:opacity-0 starting:blur-[4px] motion-reduce:starting:translate-y-0 motion-reduce:starting:blur-none",
          className,
        )}
      >
        <CheckCircleSolid aria-hidden size={16} className="shrink-0 text-consort-fg-positive" />
        {successMessage}
      </p>
    );
  }

  const sending = phase === "sending";
  return (
    <form
      noValidate
      data-slot="subscribe-form"
      data-phase={phase}
      onSubmit={submit}
      className={cn("w-full max-w-md", className)}
      {...props}
    >
      <Field invalid={error !== null}>
        <FieldLabel className="sr-only">{label}</FieldLabel>
        <div className="flex gap-2">
          <Input
            ref={input}
            type="email"
            name="email"
            autoComplete="email"
            inputMode="email"
            required
            placeholder={placeholder}
            iconStart={<Mail />}
            readOnly={sending}
            onValueChange={() => error && setError(null)}
            className="min-w-0 flex-1"
          />
          <Button
            type="submit"
            // The form sounds itself: a tap as it sends, then how it went.
            sound={false}
            variant="primary"
            aria-disabled={sending || undefined}
            iconStart={sending ? <Spinner aria-hidden /> : undefined}
          >
            {submitLabel}
          </Button>
        </div>
        <FieldError>{error}</FieldError>
      </Field>
    </form>
  );
}
