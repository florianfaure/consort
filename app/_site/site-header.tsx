import Link from "next/link";
import { SoundToggle } from "@/app/_site/sound-toggle";
import { ThemeToggle } from "@/app/_site/theme-toggle";

export const GITHUB_URL = "https://github.com/florianfaure/consort";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 bg-consort-bg/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="rounded-consort-sm font-pixel text-lg leading-none tracking-tight text-consort-fg"
        >
          Consort
        </Link>
        <nav aria-label="Main" className="flex items-center gap-1 text-sm">
          <Link
            href="/docs/introduction"
            className="rounded-consort-md px-3 py-1.5 text-consort-fg-subtle transition-colors duration-200 hover:bg-consort-bg-subtle hover:text-consort-fg"
          >
            Docs
          </Link>
          <a
            href={GITHUB_URL}
            className="rounded-consort-md px-3 py-1.5 text-consort-fg-subtle transition-colors duration-200 hover:bg-consort-bg-subtle hover:text-consort-fg"
          >
            GitHub
          </a>
          <SoundToggle />
          {process.env.NODE_ENV === "development" && <ThemeToggle />}
        </nav>
      </div>
    </header>
  );
}
