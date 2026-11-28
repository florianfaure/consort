import { docSections } from "@/content/docs";
import { DocsNav } from "@/app/docs/docs-nav";

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  const sections = docSections();
  return (
    <div className="mx-auto flex max-w-6xl gap-12 px-4 sm:px-6">
      <aside className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-52 shrink-0 overflow-y-auto py-10 md:block">
        <DocsNav sections={sections} />
      </aside>
      <div className="min-w-0 flex-1 py-10">
        <div className="mb-8 md:hidden">
          <DocsNav sections={sections} compact />
        </div>
        {children}
      </div>
    </div>
  );
}
