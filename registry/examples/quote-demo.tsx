import { Quote } from "@/registry/consort/components/quote";
import { PEOPLE } from "@/registry/examples/people";

export function QuoteDemo() {
  return (
    <Quote
      className="max-w-md"
      author={PEOPLE[0].name}
      source="Design engineer"
      avatar={PEOPLE[0].src}
    >
      We swapped our popovers for Consort&apos;s in an afternoon, and nobody asked why they suddenly
      felt better.
    </Quote>
  );
}
