import Link from "next/link";
import { GITHUB_URL } from "@/app/_site/site-header";

const PRINCIPLES = [
  {
    title: "Own the source",
    body: "Each component installs as plain files through the shadcn CLI. No package to update, nothing to fight.",
  },
  {
    title: "Motion with intent",
    body: "Interruptible springs, gestures for fingers and cursors, and a calm fallback for reduced motion.",
  },
  {
    title: "Ready for agents",
    body: "Every page as Markdown, an llms.txt index, and notes on when to use each piece and when not to.",
  },
];

export default function Home() {
  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-6">
      <section className="flex flex-col items-start pt-20 pb-16 sm:pt-32 sm:pb-24">
        <p className="inline-flex items-center gap-2 rounded-full bg-consort-bg-subtle px-3 py-1 font-pixel text-xs text-consort-fg-subtle shadow-[inset_0_0_0_1px_var(--consort-border)]">
          <span aria-hidden className="size-1.5 rounded-full bg-consort-positive" />
          Building in public
        </p>
        <h1 className="mt-6 max-w-2xl text-4xl leading-[1.1] font-semibold tracking-tight text-balance sm:text-6xl">
          Components that play well together.
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-pretty text-consort-fg-muted">
          Open-source React components with motion, polish and taste. Copy the source, make it
          yours, and hand your agents something that already feels finished.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/docs/introduction"
            className="rounded-consort-lg bg-consort-bg-inverse px-5 py-2.5 text-sm font-medium text-consort-fg-inverse transition-transform duration-200 ease-consort-out active:scale-[0.97]"
          >
            Read the docs
          </Link>
          <a
            href={GITHUB_URL}
            className="rounded-consort-lg px-5 py-2.5 text-sm font-medium text-consort-fg shadow-[inset_0_0_0_1px_var(--consort-border)] transition-[background-color,transform] duration-200 ease-consort-out hover:bg-consort-bg-subtle active:scale-[0.97]"
          >
            Star on GitHub
          </a>
        </div>
      </section>

      <section aria-label="Principles" className="grid gap-3 pb-24 sm:grid-cols-3">
        {PRINCIPLES.map((item, index) => (
          <article
            key={item.title}
            className="rounded-consort-xl bg-consort-bg-subtle p-6 shadow-[inset_0_0_0_1px_var(--consort-border)]"
          >
            <p className="font-pixel text-xs text-consort-fg-subtle">0{index + 1}</p>
            <h2 className="mt-6 font-semibold">{item.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-consort-fg-muted">{item.body}</p>
          </article>
        ))}
      </section>

      <footer className="flex flex-col gap-2 border-t border-consort-border py-8 text-sm text-consort-fg-subtle sm:flex-row sm:justify-between">
        <p>Free and MIT-licensed.</p>
        <p>
          Icons by{" "}
          <a href="https://neume.dev" className="text-consort-fg underline-offset-4 hover:underline">
            Neume
          </a>
          .
        </p>
      </footer>
    </main>
  );
}
