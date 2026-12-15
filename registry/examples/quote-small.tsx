import { Quote } from "@/registry/consort/components/quote";
import { PEOPLE } from "@/registry/examples/people";

const QUOTES = [
  {
    person: PEOPLE[1],
    source: "Front-end lead",
    text: "The motion is the part we never had time for. Now it's just there.",
  },
  { person: PEOPLE[2], source: "Product designer", text: "It feels designed, not assembled." },
];

/** Small quotes, side by side: a row of testimonials. */
export default function QuoteSmall() {
  return (
    <div className="grid w-full max-w-lg gap-3 sm:grid-cols-2">
      {QUOTES.map(({ person, source, text }) => (
        <Quote key={person.name} size="sm" author={person.name} source={source} avatar={person.src}>
          {text}
        </Quote>
      ))}
    </div>
  );
}
