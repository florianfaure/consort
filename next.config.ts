import type { NextConfig } from "next";
import createMDX from "@next/mdx";

const nextConfig: NextConfig = {
  // Next.js 16 writes a boilerplate CLAUDE.md / AGENTS.md when `next dev` starts.
  // This repo's CLAUDE.md is hand-written: keep Next from overwriting it.
  agentRules: false,

  // The site is served as static files by Cloudflare (see wrangler.jsonc): no server,
  // no route handlers, no middleware. Everything is generated at build time.
  output: "export",
  images: { unoptimized: true },

  pageExtensions: ["ts", "tsx", "mdx"],
};

// Plugins are passed by name, not imported: Turbopack needs serialisable loader options.
const withMDX = createMDX({
  options: {
    remarkPlugins: [["remark-gfm"]],
  },
});

export default withMDX(nextConfig);
