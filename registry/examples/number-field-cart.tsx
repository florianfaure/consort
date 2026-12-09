"use client";

import * as React from "react";
import { NumberField } from "@/registry/consort/components/number-field";

const ITEMS = [
  { name: "Notebook", price: 12 },
  { name: "Pencil set", price: 8 },
  { name: "Stickers", price: 4 },
];

/** A cart: small fields in a list, and a total that follows them. */
export default function NumberFieldCart() {
  const [quantities, setQuantities] = React.useState([1, 2, 5]);
  const total = ITEMS.reduce((sum, item, index) => sum + item.price * quantities[index], 0);
  return (
    <div className="flex w-80 max-w-full flex-col gap-3 text-sm">
      {ITEMS.map((item, index) => (
        <div key={item.name} className="flex items-center gap-3">
          <span className="flex-1 truncate text-consort-fg">{item.name}</span>
          <span className="font-consort-accent text-consort-fg-subtle tabular-nums">
            €{item.price}
          </span>
          <NumberField
            size="sm"
            aria-label={`${item.name} quantity`}
            value={quantities[index]}
            onValueChange={(value) =>
              setQuantities((all) => all.map((q, i) => (i === index ? (value ?? 0) : q)))
            }
            min={0}
            max={99}
            className="w-28"
          />
        </div>
      ))}
      <div className="flex items-center justify-between border-t border-consort-border pt-3 font-medium text-consort-fg">
        <span>Total</span>
        <span className="font-consort-accent tabular-nums">€{total}</span>
      </div>
    </div>
  );
}
