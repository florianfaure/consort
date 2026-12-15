"use client";

import * as React from "react";
import { animate, motion, useMotionValue, useReducedMotion } from "motion/react";
import type { BundledLanguage } from "shiki";
import { cn } from "@/lib/utils";
import { CopyButton } from "@/registry/consort/components/copy-button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/consort/components/tabs";

type Token = { content: string; color?: string };

/** The band under the pointer glides from line to line on this, and fades in and out quickly. */
const GLIDE = { type: "spring", bounce: 0, duration: 0.25 } as const;
const FADE = { duration: 0.15 };

/**
 * Shiki's CSS-variables theme, read from the Consort theme: each kind of token takes its own
 * `--consort-code-*` colour, and the rest the text's ink. So the colours follow light and dark,
 * and a project can retune them in its CSS.
 */
const TOKENS: Record<string, string> = {
  "token-keyword": "var(--consort-code-keyword)",
  "token-string": "var(--consort-code-string)",
  "token-string-expression": "var(--consort-code-string)",
  "token-link": "var(--consort-code-string)",
  "token-constant": "var(--consort-code-constant)",
  "token-function": "var(--consort-code-function)",
  "token-parameter": "var(--consort-code-parameter)",
  "token-comment": "var(--consort-code-comment)",
  "token-punctuation": "var(--consort-code-punctuation)",
  "token-inserted": "var(--consort-fg-positive)",
  "token-deleted": "var(--consort-fg-negative)",
  "token-changed": "var(--consort-fg-warning)",
  background: "transparent",
};

type Shiki = typeof import("shiki");
let shiki: Promise<{ module: Shiki; theme: ReturnType<Shiki["createCssVariablesTheme"]> }> | null =
  null;

/** Shiki, loaded on first use, with its grammars fetched one language at a time. */
function loadShiki() {
  shiki ??= import("shiki").then((module) => {
    const base = module.createCssVariablesTheme({ name: "consort", variablePrefix: "--code-" });
    const theme = JSON.parse(
      JSON.stringify(base).replace(
        /var\(--code-([a-z-]+)\)/g,
        (_, name: string) => TOKENS[name] ?? "var(--consort-fg)",
      ),
    );
    return { module, theme };
  });
  return shiki;
}

/** The code as plain lines, before the colours arrive: the same text, so nothing moves. */
function plain(code: string): Token[][] {
  return code.split("\n").map((line) => [{ content: line }]);
}

/** The code's tokens, line by line: plain at first, coloured once Shiki has the language. */
function useTokens(code: string, lang: string) {
  const [result, setResult] = React.useState<{ key: string; lines: Token[][] } | null>(null);
  const key = `${lang}\n${code}`;

  React.useEffect(() => {
    let cancelled = false;
    loadShiki()
      .then(({ module, theme }) =>
        module.codeToTokens(code, { lang: lang as BundledLanguage, theme }),
      )
      .then(({ tokens }) => {
        if (!cancelled) setResult({ key, lines: tokens });
      })
      // An unknown language stays plain.
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [code, lang, key]);

  return result?.key === key ? result.lines : plain(code);
}

type BodyProps = {
  code: string;
  lang: string;
  highlightLines?: number[];
  lineNumbers?: boolean;
  /** Room at the end of the first lines for a copy button floating over them. */
  floating?: boolean;
  label: string;
};

/** The code itself: lines that scroll sideways together, some marked, some numbered. */
function CodeBody({ code, lang, highlightLines, lineNumbers, floating, label }: BodyProps) {
  const lines = useTokens(code, lang);
  const marked = new Set(highlightLines);
  const reduceMotion = useReducedMotion() ?? false;

  // The band under the pointer: it lands on the first line at once, then glides to the next.
  const bandY = useMotionValue(0);
  const bandHeight = useMotionValue(0);
  const bandOpacity = useMotionValue(0);
  const onPointerMove = (event: React.PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse") return;
    const line = (event.target as Element).closest<HTMLElement>("[data-slot=code-block-line]");
    if (!line) return;
    const showing = bandOpacity.get() > 0;
    const glide = showing && !reduceMotion ? GLIDE : { duration: 0 };
    animate(bandY, line.offsetTop, glide);
    animate(bandHeight, line.offsetHeight, glide);
    animate(bandOpacity, 1, FADE);
  };
  const onPointerLeave = () => animate(bandOpacity, 0, FADE);

  return (
    <pre
      // It scrolls: a keyboard reaches it to scroll it.
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      aria-label={label}
      data-slot="code-block-code"
      className={cn(
        "overflow-x-auto py-4 font-mono text-[13px] leading-[1.7] text-consort-fg",
        "outline-2 -outline-offset-2 outline-transparent focus-visible:outline-consort-ring",
        "rounded-[inherit]",
      )}
    >
      <code
        className={cn(
          "relative isolate grid w-max min-w-full",
          lineNumbers && "[counter-reset:line]",
        )}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
      >
        {/* The line under the pointer, lit across the block, under the text. */}
        <motion.span
          aria-hidden
          data-slot="code-block-hover"
          style={{ y: bandY, height: bandHeight, opacity: bandOpacity }}
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 bg-consort-fg/5"
        />
        {lines.map((line, index) => {
          const highlighted = marked.has(index + 1);
          return (
            <span
              key={index}
              data-slot="code-block-line"
              data-highlighted={highlighted || undefined}
              className={cn(
                "block px-5",
                // Under the pointer, its number darkens with the band.
                lineNumbers && "hover:before:text-consort-fg-muted",
                floating && index < 2 && "pr-14",
                // A marked line: a faint band across the block, a bar at its start.
                highlighted && "bg-consort-fg/5 shadow-[inset_2px_0_0_var(--consort-fg-subtle)]",
                lineNumbers && [
                  "before:mr-5 before:inline-block before:w-6 before:text-right before:text-consort-fg-subtle",
                  "before:[counter-increment:line] before:content-[counter(line)] before:select-none",
                ],
              )}
            >
              {line.length === 0 || (line.length === 1 && line[0].content === "")
                ? "\n"
                : line.map((token, at) => (
                    <span key={at} style={token.color ? { color: token.color } : undefined}>
                      {token.content}
                    </span>
                  ))}
            </span>
          );
        })}
      </code>
    </pre>
  );
}

/** The frame: a quiet well with a fine inner edge, the Copy Button's, and the site's. */
const FRAME = cn(
  "relative min-w-0 overflow-hidden rounded-consort-lg bg-consort-bg-subtle",
  "shadow-[inset_0_0_0_1px_var(--consort-border)]",
);

/** The bar above the code, holding its name or its tabs, and the copy button. */
const HEADER =
  "flex h-10 items-center gap-2 ps-4 pe-1 shadow-[inset_0_-1px_0_var(--consort-border)]";

export interface CodeBlockProps extends Omit<React.ComponentProps<"figure">, "children" | "title"> {
  /** The code to show. */
  code: string;
  /** Its language, by Shiki's name for it: "tsx", "bash", "css", "json", "python"… */
  lang?: string;
  /** Its file name, or what it is: shown in a bar above it. */
  title?: React.ReactNode;
  /** The lines to mark, counted from 1, such as `[3, 4]`. */
  highlightLines?: number[];
  /** Numbers in front of each line, for long code read alongside prose. */
  lineNumbers?: boolean;
}

/**
 * Code, coloured, in a quiet frame, with a Copy Button. The colours come from Shiki, loaded on
 * first use with only the languages shown; until then the code is plain, with the same lines,
 * so nothing moves when they arrive. With a `title`, a bar above it names it and holds the copy
 * button; without one, the button floats in the corner.
 *
 * The colours are the Consort theme's `--consort-code-*` variables, for light and dark.
 */
export function CodeBlock({
  code,
  lang = "tsx",
  title,
  highlightLines,
  lineNumbers = false,
  className,
  ...props
}: CodeBlockProps) {
  const text = code.trimEnd();
  const label = typeof title === "string" ? title : "Code";
  const copy = (
    <CopyButton
      value={text}
      label="Copy code"
      size="sm"
      className="text-consort-fg-subtle hover:text-consort-fg"
    />
  );

  return (
    <figure data-slot="code-block" className={cn(FRAME, className)} {...props}>
      {title != null && (
        <figcaption className={HEADER}>
          <span className="me-auto truncate font-mono text-xs text-consort-fg-muted">{title}</span>
          {/* Centred in the bar, 4 px from its edges: its tooltip's wrapper would sit it at the top. */}
          <div className="flex self-center">{copy}</div>
        </figcaption>
      )}
      <CodeBody
        code={text}
        lang={lang}
        highlightLines={highlightLines}
        lineNumbers={lineNumbers}
        floating={title == null}
        label={label}
      />
      {/* Placed by a wrapper: its tooltip wraps the button. */}
      {title == null && <div className="absolute end-2 top-2 flex">{copy}</div>}
    </figure>
  );
}

export type CodeTab = {
  /** Its name on the tab: a file, a package manager, a language. */
  label: string;
  code: string;
  lang?: string;
  highlightLines?: number[];
};

export interface CodeTabsProps extends Omit<
  React.ComponentProps<"div">,
  "children" | "defaultValue" | "onChange"
> {
  /** One tab each: its label, its code, and its language. */
  tabs: CodeTab[];
  /** The tab shown, by its label, when you control it: a package manager kept across a page. */
  value?: string;
  /** The tab shown at first, when you don't. The first one by default. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  lineNumbers?: boolean;
}

/**
 * Several pieces of code in one frame, behind tabs: the files of a component, or one command
 * for each package manager. The tabs are Consort's Tabs, underline and all; the code hands over
 * with the reveal, the frame easing to the new height. The copy button copies the tab shown.
 */
export function CodeTabs({
  tabs,
  value: valueProp,
  defaultValue,
  onValueChange,
  lineNumbers = false,
  className,
  ...props
}: CodeTabsProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue ?? tabs[0]?.label);
  const value = valueProp ?? uncontrolled;
  const current = tabs.find((tab) => tab.label === value) ?? tabs[0];

  return (
    <div data-slot="code-tabs" className={cn(FRAME, className)} {...props}>
      <Tabs
        value={current?.label}
        onValueChange={(next) => {
          if (valueProp === undefined) setUncontrolled(next);
          onValueChange?.(next);
        }}
      >
        {/* The tabs' own baseline is the bar's, drawn across it under the copy button too. */}
        <div className={cn(HEADER, "items-end")}>
          <TabsList aria-label="Code" className="min-w-0 flex-1 shadow-none">
            {tabs.map((tab) => (
              <TabsTrigger key={tab.label} value={tab.label} className="font-mono text-xs">
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
          {current && (
            <div className="flex self-center">
              <CopyButton
                value={current.code.trimEnd()}
                label="Copy code"
                size="sm"
                className="text-consort-fg-subtle hover:text-consort-fg"
              />
            </div>
          )}
        </div>
        {tabs.map((tab) => (
          <TabsContent key={tab.label} value={tab.label}>
            <CodeBody
              code={tab.code.trimEnd()}
              lang={tab.lang ?? "tsx"}
              highlightLines={tab.highlightLines}
              lineNumbers={lineNumbers}
              label={tab.label}
            />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
