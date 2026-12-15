"use client";

import * as React from "react";
import { AppleSolid, ArrowLeft, CheckCircleSolid, GithubSolid, Mail } from "@neume-icons/react";
import { cn } from "@/lib/utils";
import { Input } from "@/registry/consort/components/input";
import { OTPField } from "@/registry/consort/components/otp-field";
import { Reveal } from "@/registry/consort/components/reveal";
import { playSound } from "@/registry/consort/lib/sounds";
import { Button } from "@/registry/consort/ui/button";
import { Card } from "@/registry/consort/ui/card";
import { Field, FieldError, FieldLabel } from "@/registry/consort/ui/field";
import { Separator } from "@/registry/consort/ui/separator";
import { Spinner } from "@/registry/consort/ui/spinner";

/** How many characters the emailed code has. */
const CODE_LENGTH = 6;
/** How long before a new code can be asked for, in s. */
const RESEND_AFTER = 30;
/** How long the accepted code shows green before the welcome, in ms. */
const ACCEPTED_FOR = 700;

type Step = "email" | "code" | "done";
export type SignInProvider = "github" | "apple";

export interface SignInProps extends Omit<React.ComponentProps<"section">, "children"> {
  /**
   * Sends a code to the address. Return a promise to show it's being sent; throw, or reject with
   * an `Error`, and its message shows under the field.
   */
  onSendCode: (email: string) => void | Promise<void>;
  /** Checks the code. Throw, or reject, when it doesn't match: the boxes shake and say so. */
  onVerify: (email: string, code: string) => void | Promise<void>;
  /** Called by the buttons that sign in with another account. Without it, they don't show. */
  onProvider?: (provider: SignInProvider) => void;
  /** Called with the address once the welcome shows: open the app from here. */
  onSignedIn?: (email: string) => void;
}

/**
 * Signing in without a password: an email, then the code sent to it, then a welcome. Each step
 * comes in with Consort's reveal and the card eases to its height. The code checks itself once
 * complete: a band of pixels crosses the boxes, then they hop in green, or shake in red with a
 * word on what to do. A new code can be asked for after a short wait, counted down.
 *
 * A block: its words are written here, to be edited in place; wire it to your auth.
 */
export function SignIn({
  onSendCode,
  onVerify,
  onProvider,
  onSignedIn,
  className,
  ...props
}: SignInProps) {
  const heading = React.useId();
  const [step, setStep] = React.useState<Step>("email");
  const [email, setEmail] = React.useState("");
  const body = React.useRef<HTMLDivElement>(null);
  const height = useHeight(body);

  // Each step takes the focus where the next thing to do is; the first one leaves it alone, so
  // the page doesn't jump to the card as it loads.
  const focused = React.useRef(step);
  React.useEffect(() => {
    if (focused.current === step) return;
    focused.current = step;
    const target = body.current?.querySelector<HTMLElement>(
      step === "done" ? "[data-focus]" : "input",
    );
    target?.focus({ preventScroll: true });
  }, [step]);

  return (
    <section
      data-slot="sign-in"
      data-step={step}
      aria-labelledby={heading}
      className={cn("w-full", className)}
      {...props}
    >
      <Card variant="elevated" className="mx-auto w-full max-w-sm py-0">
        {/* The card eases to each step's height instead of jumping. */}
        <div
          className="overflow-hidden transition-[height] duration-300 ease-consort-out motion-reduce:transition-none"
          style={{ height }}
        >
          <div ref={body} className="p-6">
            <Reveal key={step} trigger="load" className="flex flex-col gap-6">
              {step === "email" && (
                <EmailStep
                  heading={heading}
                  email={email}
                  onSent={(address) => {
                    setEmail(address);
                    setStep("code");
                  }}
                  onSendCode={onSendCode}
                  onProvider={onProvider}
                />
              )}
              {step === "code" && (
                <CodeStep
                  heading={heading}
                  email={email}
                  onSendCode={onSendCode}
                  onVerify={onVerify}
                  onBack={() => setStep("email")}
                  onAccepted={() => {
                    setStep("done");
                    onSignedIn?.(email);
                  }}
                />
              )}
              {step === "done" && <DoneStep heading={heading} />}
            </Reveal>
          </div>
        </div>
      </Card>
    </section>
  );
}

interface EmailStepProps extends Pick<SignInProps, "onSendCode" | "onProvider"> {
  heading: string;
  email: string;
  onSent: (email: string) => void;
}

function EmailStep({ heading, email, onSent, onSendCode, onProvider }: EmailStepProps) {
  const [sending, setSending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const field = event.currentTarget.elements.namedItem("email") as HTMLInputElement;
    const address = field.value.trim();
    if (!address || !field.checkValidity()) {
      setError("Enter an email address, like name@example.com.");
      playSound("error");
      field.focus();
      return;
    }
    setError(null);
    setSending(true);
    try {
      await onSendCode(address);
      onSent(address);
    } catch (reason) {
      setSending(false);
      setError(message(reason, "We couldn't send the code. Try again."));
      playSound("error");
      field.focus();
    }
  }

  return (
    <>
      <Header
        heading={heading}
        title="Sign in"
        text="Enter your email and we'll send you a code. No password to remember."
      />
      <form noValidate onSubmit={submit} className="flex flex-col gap-3">
        <Field invalid={error !== null}>
          <FieldLabel>Email</FieldLabel>
          <Input
            type="email"
            name="email"
            autoComplete="email"
            inputMode="email"
            required
            defaultValue={email}
            placeholder="you@example.com"
            iconStart={<Mail />}
            readOnly={sending}
            onValueChange={() => error && setError(null)}
          />
          <FieldError>{error}</FieldError>
        </Field>
        <Button
          type="submit"
          variant="primary"
          aria-disabled={sending || undefined}
          iconStart={sending ? <Spinner aria-hidden /> : undefined}
        >
          {sending ? "Sending the code" : "Continue with email"}
        </Button>
      </form>
      {onProvider && (
        <>
          <Separator className="text-xs text-consort-fg-muted">or</Separator>
          <div className="grid grid-cols-2 gap-2">
            <Button iconStart={<GithubSolid />} onClick={() => onProvider("github")}>
              GitHub
            </Button>
            <Button iconStart={<AppleSolid />} onClick={() => onProvider("apple")}>
              Apple
            </Button>
          </div>
        </>
      )}
    </>
  );
}

interface CodeStepProps extends Pick<SignInProps, "onSendCode" | "onVerify"> {
  heading: string;
  email: string;
  onBack: () => void;
  onAccepted: () => void;
}

function CodeStep({ heading, email, onSendCode, onVerify, onBack, onAccepted }: CodeStepProps) {
  const [code, setCode] = React.useState("");
  const [status, setStatus] = React.useState<"valid" | "invalid">();
  const [error, setError] = React.useState<string | null>(null);
  const [wait, setWait] = React.useState(RESEND_AFTER);
  const [resent, setResent] = React.useState(false);
  const check = React.useRef(0);

  // The wait before a new code can be asked for, counted down each second.
  React.useEffect(() => {
    if (wait <= 0) return;
    const timer = window.setTimeout(() => setWait((left) => left - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [wait]);

  async function verify(value: string) {
    const attempt = ++check.current;
    try {
      await onVerify(email, value);
      if (attempt !== check.current) return;
      setStatus("valid");
      playSound("success");
      window.setTimeout(onAccepted, ACCEPTED_FOR);
    } catch (reason) {
      if (attempt !== check.current) return;
      setStatus("invalid");
      setError(message(reason, "That code doesn't match. Check the latest email and try again."));
      playSound("error");
    }
  }

  async function resend() {
    setWait(RESEND_AFTER);
    setResent(false);
    try {
      await onSendCode(email);
      setResent(true);
    } catch (reason) {
      setError(message(reason, "We couldn't send a new code. Try again in a moment."));
      setWait(0);
    }
  }

  return (
    <>
      <Header
        heading={heading}
        title="Check your email"
        text={
          <>
            We sent a {CODE_LENGTH}-digit code to{" "}
            <span className="font-medium text-consort-fg">{email}</span>. It works for 10 minutes.
          </>
        }
      />
      <Field invalid={error !== null} className="items-center">
        <FieldLabel className="sr-only">Verification code</FieldLabel>
        <OTPField
          length={CODE_LENGTH}
          value={code}
          status={status}
          aria-label="Verification code"
          readOnly={status === "valid"}
          onValueChange={(next) => {
            setCode(next);
            if (next.length < CODE_LENGTH) {
              check.current++;
              setStatus(undefined);
              setError(null);
            }
          }}
          onValueComplete={verify}
        />
        <FieldError className="text-center">{error}</FieldError>
      </Field>
      <div className="flex flex-col items-center gap-1 text-sm text-consort-fg-muted">
        <p role="status" className="min-h-5">
          {wait > 0
            ? resent
              ? `A new code is on its way. Another in 0:${pad(wait)}.`
              : `Didn't get it? Ask for another in 0:${pad(wait)}.`
            : "Didn't get it? Check your spam, or ask for another."}
        </p>
        <div className="flex gap-1">
          <Button variant="ghost" size="sm" iconStart={<ArrowLeft />} onClick={onBack}>
            Change email
          </Button>
          <Button
            variant="ghost"
            size="sm"
            aria-disabled={wait > 0 || undefined}
            onClick={() => wait <= 0 && resend()}
          >
            Send a new code
          </Button>
        </div>
      </div>
    </>
  );
}

function DoneStep({ heading }: { heading: string }) {
  return (
    <div role="status" className="flex flex-col items-center gap-4 py-4 text-center">
      <CheckCircleSolid
        aria-hidden
        size={40}
        className="text-consort-fg-positive transition-[scale] duration-500 ease-consort-spring starting:scale-50 motion-reduce:starting:scale-100"
      />
      <div className="flex flex-col gap-1.5">
        <h2
          id={heading}
          data-focus
          tabIndex={-1}
          className="text-xl font-semibold tracking-tight text-consort-fg outline-none"
        >
          You’re in
        </h2>
        <p className="flex items-center justify-center gap-2 text-sm text-consort-fg-muted">
          <Spinner aria-hidden />
          Opening your workspace
        </p>
      </div>
    </div>
  );
}

function Header({
  heading,
  title,
  text,
}: {
  heading: string;
  title: string;
  text: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <h2 id={heading} className="text-xl font-semibold tracking-tight text-consort-fg">
        {title}
      </h2>
      <p className="text-sm text-pretty text-consort-fg-muted">{text}</p>
    </div>
  );
}

/** The height of an element, kept in step as it changes, for a box that eases to it. */
function useHeight(ref: React.RefObject<HTMLElement | null>) {
  const [height, setHeight] = React.useState<number>();
  React.useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(() => setHeight(element.offsetHeight));
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return height;
}

const pad = (seconds: number) => String(seconds).padStart(2, "0");

function message(reason: unknown, fallback: string) {
  return reason instanceof Error && reason.message ? reason.message : fallback;
}
