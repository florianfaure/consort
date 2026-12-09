"use client";

import {
  Breadcrumb,
  BreadcrumbLink,
  BreadcrumbPage,
} from "@/registry/consort/components/breadcrumb";

/** A box to resize from its corner: the path folds and unfolds as its width changes. */
export default function BreadcrumbResize() {
  return (
    <div className="w-[26rem] max-w-full min-w-40 resize-x overflow-hidden rounded-consort-lg border border-dashed border-consort-border-strong p-4">
      <Breadcrumb>
        <BreadcrumbLink href="#acme">Acme</BreadcrumbLink>
        <BreadcrumbLink href="#projects">Projects</BreadcrumbLink>
        <BreadcrumbLink href="#website">Website redesign</BreadcrumbLink>
        <BreadcrumbLink href="#design">Design</BreadcrumbLink>
        <BreadcrumbLink href="#components">Components</BreadcrumbLink>
        <BreadcrumbPage>Navigation bar, final version</BreadcrumbPage>
      </Breadcrumb>
    </div>
  );
}
