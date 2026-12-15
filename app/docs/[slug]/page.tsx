import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DOCS, LISTED_DOCS, getDoc } from "@/content/docs";

export const dynamicParams = false;

export function generateStaticParams() {
  return DOCS.map((doc) => ({ slug: doc.slug }));
}

export async function generateMetadata({ params }: PageProps<"/docs/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const doc = getDoc(slug);
  if (!doc) return {};
  return {
    title: doc.meta.title,
    description: doc.meta.description,
    alternates: { types: { "text/markdown": `/docs/${slug}.md` } },
    ...(doc.meta.unlisted && { robots: { index: false, follow: false } }),
  };
}

export default async function DocPage({ params }: PageProps<"/docs/[slug]">) {
  const { slug } = await params;
  const doc = getDoc(slug);
  if (!doc) notFound();

  const { default: Content } = await doc.load();
  // An unlisted page leads nowhere: it isn't in the sequence.
  const index = LISTED_DOCS.findIndex((item) => item.slug === slug);
  const previous = index === -1 ? undefined : LISTED_DOCS[index - 1];
  const next = index === -1 ? undefined : LISTED_DOCS[index + 1];

  return (
    <article className="max-w-[688px]">
      <header>
        <p className="font-pixel text-xs text-consort-fg-subtle">{doc.meta.section}</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">{doc.meta.title}</h1>
        <p className="mt-3 text-lg text-pretty text-consort-fg-muted">{doc.meta.description}</p>
        <a
          href={`/docs/${slug}.md`}
          className="mt-5 inline-flex rounded-consort-sm px-3 py-1 text-xs text-consort-fg-subtle shadow-[inset_0_0_0_1px_var(--consort-border)] transition-colors duration-200 hover:bg-consort-bg-subtle hover:text-consort-fg"
        >
          View as Markdown
        </a>
      </header>

      <div className="docs-prose mt-10">
        <Content />
      </div>

      <nav
        aria-label="Pagination"
        className="mt-16 grid grid-cols-2 gap-3 border-t border-consort-border pt-6 text-sm"
      >
        {previous ? (
          <Link
            href={`/docs/${previous.slug}`}
            className="rounded-consort-lg p-3 transition-colors duration-200 hover:bg-consort-bg-subtle"
          >
            <span className="block text-consort-fg-subtle">Previous</span>
            <span className="font-medium">{previous.title}</span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            href={`/docs/${next.slug}`}
            className="rounded-consort-lg p-3 text-right transition-colors duration-200 hover:bg-consort-bg-subtle"
          >
            <span className="block text-consort-fg-subtle">Next</span>
            <span className="font-medium">{next.title}</span>
          </Link>
        ) : null}
      </nav>
    </article>
  );
}
