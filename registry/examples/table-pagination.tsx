"use client";

import * as React from "react";
import { Pagination } from "@/registry/consort/components/pagination";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/consort/components/table";
import { Badge } from "@/registry/consort/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/registry/consort/ui/card";

const PER_PAGE = 5;
const COUNT = 64;
const STATUSES = [
  { label: "Delivered", tone: "positive" },
  { label: "Shipped", tone: "neutral" },
  { label: "Delayed", tone: "warning" },
] as const;

/**
 * Orders in a Card, five to a page. The table runs edge to edge, its first and last columns lined
 * up with the card's title; the Pagination sits in the footer, with the range beside it.
 */
export default function TablePagination() {
  const [page, setPage] = React.useState(1);
  const first = (page - 1) * PER_PAGE + 1;
  const last = Math.min(page * PER_PAGE, COUNT);
  const orders = Array.from({ length: last - first + 1 }, (_, index) => {
    const number = first + index;
    return {
      id: 2400 + number,
      status: STATUSES[(number * 7) % STATUSES.length],
      items: (number % 4) + 1,
      amount: ((number * 37) % 180) + 20,
    };
  });

  return (
    <Card render={<section />} aria-labelledby="table-orders-title" className="w-full max-w-lg">
      <CardHeader>
        <CardTitle id="table-orders-title">Orders</CardTitle>
        <CardDescription>Everything sold this month.</CardDescription>
      </CardHeader>
      <CardContent className="px-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order</TableHead>
              <TableHead>Status</TableHead>
              <TableHead numeric>Items</TableHead>
              <TableHead numeric>Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map((order) => (
              <TableRow key={order.id}>
                <TableCell className="font-medium">#{order.id}</TableCell>
                <TableCell>
                  <Badge tone={order.status.tone}>{order.status.label}</Badge>
                </TableCell>
                <TableCell numeric>{order.items}</TableCell>
                <TableCell numeric>${order.amount}.00</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
      <CardFooter className="justify-between">
        <p className="text-xs text-consort-fg-muted" aria-live="polite">
          {first}–{last} of {COUNT}
        </p>
        <Pagination total={Math.ceil(COUNT / PER_PAGE)} page={page} onPageChange={setPage} />
      </CardFooter>
    </Card>
  );
}
