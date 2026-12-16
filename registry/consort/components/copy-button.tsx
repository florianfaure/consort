"use client";

import * as React from "react";
import { Check, Copy } from "@neume-icons/react";
import { cn } from "@/lib/utils";
import { playSound } from "@/registry/consort/lib/sounds";
import { Tooltip } from "@/registry/consort/components/tooltip";
import { Button } from "@/registry/consort/ui/button";

/** How long the button says it copied, or that it could not, before it is ready again, in ms. */
const CONFIRM_FOR = 1500;

type Status = "idle" | "copied" | "failed";

/**
 * Copies text to the clipboard: through the Clipboard API, or, where it is missing or refused,
 * through a selection copied the old way. Resolves to whether it worked.
 */
export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Outside a secure context, or refused: select the text in a hidden field and copy that.
    const field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.cssText = "position:fixed;inset-block-start:0;opacity:0;pointer-events:none";
    const focused = document.activeElement as HTMLElement | null;
    document.body.append(field);
    field.select();
    let done = false;
    try {
      done = document.execCommand("copy");
    } catch {
      done = false;
    }
    field.remove();
    focused?.focus({ preventScroll: true });
    return done;
  }
}

export interface CopyButtonProps extends Omit<
  React.ComponentProps<"button">,
  "children" | "value" | "onCopy"
> {
  /** The text to copy, or a function that returns it when pressed, such as from a field. */
  value: string | (() => string | Promise<string>);
  /** What it copies, for assistive tech and the tooltip of a lone icon: "Copy the command". */
  label?: string;
  /**
   * The icon at rest, when the copy icon says too little: an envelope for an address, a link
   * for a URL. The check still takes its place after a copy.
   */
  icon?: React.ReactNode;
  /** Words beside the icon, for a button that says what it copies: "Copy link". */
  children?: React.ReactNode;
  /** The button's look: `ghost` by default, as beside the text it copies. */
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md";
  /** Called with the text once it is on the clipboard. */
  onCopy?: (text: string) => void;
}

/**
 * A button that copies a text: a command, a key, a link. Its icon (a copy icon, or yours) turns
 * into a check on a spring, and its tooltip says "Copied" for a moment, even without the pointer
 * on it. Where the clipboard is refused, it copies the old way, and says so if that fails too.
 *
 * It is a Button, with its tint and its pixels under the pointer.
 */
export function CopyButton({
  value,
  label = "Copy",
  icon: resting = <Copy size={16} />,
  children,
  variant = "ghost",
  size = "md",
  onCopy,
  onClick,
  className,
  ...props
}: CopyButtonProps) {
  const [status, setStatus] = React.useState<Status>("idle");

  React.useEffect(() => {
    if (status === "idle") return;
    const timer = setTimeout(() => setStatus("idle"), CONFIRM_FOR);
    return () => clearTimeout(timer);
  }, [status]);

  const copy = async (event: React.MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (event.defaultPrevented) return;
    const text = typeof value === "function" ? await value() : value;
    const done = await copyText(text);
    setStatus(done ? "copied" : "failed");
    playSound(done ? "success" : "error");
    if (done) onCopy?.(text);
  };

  const copied = status === "copied";
  // The resting icon gives way to a check that springs in, and comes back once it has said so.
  const swap = "col-start-1 row-start-1 transition-[opacity,scale] motion-reduce:scale-100";
  const icon = (
    <span data-slot="copy-button-icon" className="grid">
      <span className={cn(swap, "duration-150 ease-consort-out", copied && "scale-50 opacity-0")}>
        {resting}
      </span>
      <span
        className={cn(
          swap,
          "duration-500 ease-consort-spring",
          !copied && "scale-50 opacity-0 duration-150 ease-consort-out",
        )}
      >
        <Check size={16} />
      </span>
    </span>
  );

  const message = copied ? "Copied" : status === "failed" ? "Couldn't copy" : "";
  // The tooltip is the eye's confirmation; this is the ear's.
  const announcement = (
    <span role="status" className="sr-only">
      {message}
    </span>
  );

  if (children != null) {
    return (
      <>
        <Button
          // The copy says how it went instead: a success, or an error.
          sound={false}
          data-copied={copied ? "" : undefined}
          variant={variant}
          size={size}
          iconStart={icon}
          onClick={copy}
          className={className}
          {...props}
        >
          {children}
        </Button>
        {announcement}
      </>
    );
  }

  return (
    <>
      <Tooltip
        label={copied ? "Copied!" : status === "failed" ? "Couldn't copy" : label}
        forceVisible={status !== "idle"}
      >
        <Button
          // The copy says how it went instead: a success, or an error.
          sound={false}
          data-copied={copied ? "" : undefined}
          variant={variant}
          size={size}
          icon={icon}
          label={label}
          tooltip={false}
          onClick={copy}
          className={className}
          {...props}
        />
      </Tooltip>
      {announcement}
    </>
  );
}
