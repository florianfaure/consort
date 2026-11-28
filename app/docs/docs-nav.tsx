"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import type { DocMeta } from "@/content/docs";

type Section = { title: string; items: DocMeta[] };

export function DocsNav({ sections, compact }: { sections: Section[]; compact?: boolean }) {
  const pathname = usePathname();

  if (compact) {
    // Below md: one scrollable row instead of a sidebar.
    return (
      <nav aria-label="Docs" className="-mx-4 overflow-x-auto px-4">
        <ul className="flex gap-1">
          {sections.flatMap((section) => section.items).map((doc) => (
            <li key={doc.slug}>
              <NavLink doc={doc} active={pathname === `/docs/${doc.slug}`} />
            </li>
          ))}
        </ul>
      </nav>
    );
  }

  return (
    <nav aria-label="Docs" className="flex flex-col gap-8">
      {sections.map((section) => (
        <div key={section.title}>
          <p className="px-3 font-pixel text-xs text-consort-fg-subtle">{section.title}</p>
          <ul className="mt-3 flex flex-col gap-0.5">
            {section.items.map((doc) => (
              <li key={doc.slug}>
                <NavLink doc={doc} active={pathname === `/docs/${doc.slug}`} />
              </li>
            ))}
          </ul>
        </div>
      ))}
      <div>
        <p className="px-3 font-pixel text-xs text-consort-fg-subtle">Components</p>
        <p className="mt-3 px-3 text-sm text-consort-fg-subtle">The first pieces land soon.</p>
      </div>
    </nav>
  );
}

function NavLink({ doc, active }: { doc: DocMeta; active: boolean }) {
  return (
    <Link
      href={`/docs/${doc.slug}`}
      aria-current={active ? "page" : undefined}
      className={cn(
        "block rounded-full px-3 py-1.5 text-sm whitespace-nowrap transition-colors duration-200",
        active
          ? "bg-consort-bg-subtle font-medium text-consort-fg shadow-[inset_0_0_0_1px_var(--consort-border)]"
          : "text-consort-fg-subtle hover:bg-consort-bg-subtle hover:text-consort-fg",
      )}
    >
      {doc.title}
    </Link>
  );
}
