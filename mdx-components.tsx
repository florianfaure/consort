import type { MDXComponents } from "mdx/types";
import { isValidElement, type ReactElement, type ReactNode } from "react";
import { CodeBlock } from "@/app/_site/code-block";
import { ComponentExample } from "@/app/_site/component-example";
import { ComponentPreview } from "@/app/_site/component-preview";
import { ComponentSource } from "@/app/_site/component-source";
import { InstallCommand } from "@/app/_site/install-command";

/** A fenced block arrives as <pre><code className="language-x">text</code></pre>. */
function Pre({ children }: { children?: ReactNode }) {
  if (!isValidElement(children)) return <pre>{children}</pre>;
  const code = children as ReactElement<{ className?: string; children?: ReactNode }>;
  const lang = code.props.className?.replace("language-", "") ?? "text";
  return <CodeBlock code={String(code.props.children ?? "")} lang={lang} />;
}

// Required by @next/mdx with the App Router. Docs pages use these without importing them;
// scripts/build-llms.mjs turns the same tags into plain Markdown for the .md twins.
export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    pre: Pre,
    ComponentExample,
    ComponentPreview,
    ComponentSource,
    InstallCommand,
    ...components,
  };
}
