import { Badge, type BadgeProps } from "@/registry/consort/ui/badge";

const invoices: {
  number: string;
  client: string;
  amount: string;
  status: string;
  tone: BadgeProps["tone"];
}[] = [
  { number: "INV-0142", client: "Northwind", amount: "$4,200", status: "Paid", tone: "positive" },
  {
    number: "INV-0143",
    client: "Lumen Studio",
    amount: "$980",
    status: "Due soon",
    tone: "warning",
  },
  {
    number: "INV-0139",
    client: "Atlas & Co",
    amount: "$2,750",
    status: "Overdue",
    tone: "negative",
  },
  { number: "INV-0144", client: "Fieldnote", amount: "$1,320", status: "Draft", tone: "neutral" },
];

/** Invoices with their status: the tone says at a glance which ones need a look. */
export default function BadgeInvoices() {
  return (
    <ul className="w-full max-w-sm divide-y divide-consort-border text-sm">
      {invoices.map((invoice) => (
        <li key={invoice.number} className="flex items-center gap-3 py-2.5">
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium text-consort-fg">{invoice.client}</p>
            <p className="text-xs text-consort-fg-subtle tabular-nums">{invoice.number}</p>
          </div>
          <span className="text-consort-fg tabular-nums">{invoice.amount}</span>
          <Badge tone={invoice.tone} className="w-20 justify-center">
            {invoice.status}
          </Badge>
        </li>
      ))}
    </ul>
  );
}
