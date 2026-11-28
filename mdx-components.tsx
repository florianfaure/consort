import type { MDXComponents } from "mdx/types";

// Required by @next/mdx with the App Router. Docs pages are styled by `.docs-prose`
// (app/globals.css), so the Markdown stays plain and nothing is mapped here yet.
export function useMDXComponents(components: MDXComponents): MDXComponents {
  return components;
}
