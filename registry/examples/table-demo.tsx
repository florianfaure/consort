"use client";

import * as React from "react";
import { Checkbox } from "@/registry/consort/components/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
  nextSort,
  type SortDirection,
} from "@/registry/consort/components/table";
import { Badge } from "@/registry/consort/ui/badge";
import type { PlaygroundState } from "@/registry/examples/types";

type Status = "Paid" | "Pending" | "Overdue";

const INVOICES: { id: string; customer: string; status: Status; due: string; amount: number }[] = [
  { id: "INV-1042", customer: "Northwind", status: "Paid", due: "2026-11-02", amount: 1250 },
  { id: "INV-1043", customer: "Globex", status: "Pending", due: "2026-11-18", amount: 480 },
  { id: "INV-1044", customer: "Initech", status: "Overdue", due: "2026-10-27", amount: 2300 },
  { id: "INV-1045", customer: "Umbrella", status: "Paid", due: "2026-11-09", amount: 760 },
  { id: "INV-1046", customer: "Hooli", status: "Pending", due: "2026-12-01", amount: 1890 },
];

const TONES = { Paid: "positive", Pending: "warning", Overdue: "negative" } as const;

type Key = "customer" | "due" | "amount";

const money = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
const day = (iso: string) =>
  new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(new Date(iso));

export function TableDemo({ state }: { state: PlaygroundState }) {
  const sortable = state.sort === "on";
  const selectable = state.selection === "on";
  const [sort, setSort] = React.useState<{ key: Key; direction: SortDirection }>({
    key: "due",
    direction: "ascending",
  });
  const [selected, setSelected] = React.useState<string[]>(["INV-1044", "INV-1045", "INV-1043"]);

  // Sorted by none, the rows keep their own order.
  const rows =
    sortable && sort.direction !== "none"
      ? [...INVOICES].sort((a, b) => {
          const order = a[sort.key] < b[sort.key] ? -1 : a[sort.key] > b[sort.key] ? 1 : 0;
          return sort.direction === "ascending" ? order : -order;
        })
      : INVOICES;

  const head = (key: Key) =>
    sortable
      ? {
          sort: sort.key === key ? sort.direction : ("none" as const),
          // Ascending, descending, then back to the rows' own order.
          onSort: () =>
            setSort((current) => ({
              key,
              direction: nextSort(current.key === key ? current.direction : "none"),
            })),
        }
      : {};

  const all = selected.length === INVOICES.length;
  const total = INVOICES.reduce((sum, invoice) => sum + invoice.amount, 0);

  return (
    <Table containerClassName="max-w-xl">
      <TableHeader>
        <TableRow>
          {selectable && (
            <TableHead className="w-0">
              <Checkbox
                aria-label="Select all invoices"
                checked={all}
                indeterminate={!all && selected.length > 0}
                onCheckedChange={(checked) =>
                  setSelected(checked ? INVOICES.map((invoice) => invoice.id) : [])
                }
              />
            </TableHead>
          )}
          <TableHead>Invoice</TableHead>
          <TableHead {...head("customer")}>Customer</TableHead>
          <TableHead>Status</TableHead>
          <TableHead {...head("due")}>Due</TableHead>
          <TableHead numeric {...head("amount")}>
            Amount
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((invoice) => {
          const chosen = selectable && selected.includes(invoice.id);
          return (
            <TableRow key={invoice.id} selected={chosen}>
              {selectable && (
                <TableCell>
                  <Checkbox
                    aria-label={`Select ${invoice.id}`}
                    checked={chosen}
                    onCheckedChange={(checked) =>
                      setSelected((current) =>
                        checked
                          ? [...current, invoice.id]
                          : current.filter((id) => id !== invoice.id),
                      )
                    }
                  />
                </TableCell>
              )}
              <TableCell className="font-medium">{invoice.id}</TableCell>
              <TableCell className="text-consort-fg-muted">{invoice.customer}</TableCell>
              <TableCell>
                <Badge tone={TONES[invoice.status]}>{invoice.status}</Badge>
              </TableCell>
              <TableCell className="text-consort-fg-muted">{day(invoice.due)}</TableCell>
              <TableCell numeric>{money(invoice.amount)}</TableCell>
            </TableRow>
          );
        })}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={selectable ? 5 : 4}>Total</TableCell>
          <TableCell numeric>{money(total)}</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
}
