"use client";

import {
  Breadcrumb,
  BreadcrumbLink,
  BreadcrumbPage,
} from "@/registry/consort/components/breadcrumb";
import type { PlaygroundState } from "@/registry/examples/types";

export function BreadcrumbDemo({ state }: { state: PlaygroundState }) {
  return (
    <div className={state.space === "narrow" ? "w-60" : "w-full max-w-lg"}>
      <Breadcrumb>
        <BreadcrumbLink href="#home">Home</BreadcrumbLink>
        <BreadcrumbLink href="#docs">Docs</BreadcrumbLink>
        <BreadcrumbLink href="#components">Components</BreadcrumbLink>
        <BreadcrumbLink href="#forms">Forms</BreadcrumbLink>
        <BreadcrumbPage>Number Field</BreadcrumbPage>
      </Breadcrumb>
    </div>
  );
}
