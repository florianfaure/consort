"use client";

import * as React from "react";
import { Pagination } from "@/registry/consort/components/pagination";

const PER_PAGE = 4;
const COUNT = 94;
const STATUSES = ["Paid", "Pending", "Refunded"];

/** A list of orders, four to a page, with the range shown above the pages. */
export default function PaginationResults() {
  const [page, setPage] = React.useState(1);
  const total = Math.ceil(COUNT / PER_PAGE);
  const first = (page - 1) * PER_PAGE + 1;
  const last = Math.min(page * PER_PAGE, COUNT);
  const orders = Array.from({ length: last - first + 1 }, (_, index) => {
    const number = first + index;
    return {
      id: 1000 + number,
      status: STATUSES[(number * 7) % STATUSES.length],
      amount: ((number * 37) % 180) + 20,
    };
  });

  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <ul className="divide-y divide-consort-border rounded-consort-lg border border-consort-border text-sm">
        {orders.map((order) => (
          <li key={order.id} className="flex items-center justify-between px-4 py-2.5">
            <span className="font-medium text-consort-fg">Order #{order.id}</span>
            <span className="flex items-center gap-4 text-consort-fg-muted">
              {order.status}
              <span className="w-12 text-right text-consort-fg tabular-nums">${order.amount}</span>
            </span>
          </li>
        ))}
      </ul>
      <div className="flex flex-col items-center gap-2">
        <Pagination total={total} page={page} onPageChange={setPage} />
        <p className="text-xs text-consort-fg-muted" aria-live="polite">
          Showing {first}–{last} of {COUNT} orders
        </p>
      </div>
    </div>
  );
}
