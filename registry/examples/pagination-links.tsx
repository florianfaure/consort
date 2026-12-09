"use client";

import { Pagination } from "@/registry/consort/components/pagination";

/** Each page is a link, here to an anchor: an address people can share or open in a new tab. */
export default function PaginationLinks() {
  return <Pagination total={12} defaultPage={6} getHref={(page) => `#page-${page}`} />;
}
