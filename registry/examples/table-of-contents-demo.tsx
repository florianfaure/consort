import { TableOfContents } from "@/registry/consort/components/table-of-contents";

const SECTIONS = [
  { id: "toc-demo-brief", label: "The brief", level: 2 },
  { id: "toc-demo-research", label: "Research", level: 2 },
  { id: "toc-demo-interviews", label: "Interviews", level: 3 },
  { id: "toc-demo-survey", label: "The survey", level: 3 },
  { id: "toc-demo-design", label: "Design", level: 2 },
  { id: "toc-demo-outcome", label: "Outcome", level: 2 },
] as const;

export function TableOfContentsDemo() {
  return (
    <div className="grid h-80 w-full max-w-xl grid-cols-[auto_1fr] gap-2 overflow-hidden rounded-consort-lg border border-consort-border bg-consort-bg">
      {/* At the side of the text, the panel opens over it. */}
      <TableOfContents items={[...SECTIONS]} className="ms-5 mt-5" />
      <article className="flex flex-col gap-3 overflow-y-auto py-5 pe-5 text-sm text-consort-fg-muted">
        {SECTIONS.map((section) => {
          const Heading = section.level === 2 ? "h2" : "h3";
          return (
            <section key={section.id} className="flex flex-col gap-2 pb-4">
              <Heading
                id={section.id}
                className={
                  section.level === 2
                    ? "scroll-mt-4 text-base font-semibold text-consort-fg"
                    : "scroll-mt-4 text-sm font-medium text-consort-fg"
                }
              >
                {section.label}
              </Heading>
              <p>
                A few lines about {section.label.toLowerCase()}: what we set out to learn, what we
                tried, and what we kept. Enough words to scroll past, and see the list follow.
              </p>
              <p>And a second paragraph, so each section takes a little room on the page.</p>
            </section>
          );
        })}
      </article>
    </div>
  );
}
