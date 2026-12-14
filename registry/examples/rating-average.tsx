import { Rating } from "@/registry/consort/components/rating";

const PLACES = [
  { name: "Maison Lumière", city: "Lyon", average: 4.7, reviews: 312 },
  { name: "The Harbour Room", city: "Lisbon", average: 4.2, reviews: 86 },
  { name: "Casa del Pino", city: "Seville", average: 3.6, reviews: 41 },
];

/** Averages in a list, read-only and small: each is shown to the nearest half star. */
export default function RatingAverage() {
  return (
    <ul className="flex w-full max-w-sm flex-col divide-y divide-consort-border">
      {PLACES.map((place) => (
        <li key={place.name} className="flex items-center justify-between gap-4 py-3">
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-sm font-medium text-consort-fg">{place.name}</span>
            <span className="text-xs text-consort-fg-subtle">{place.city}</span>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Rating readOnly value={place.average} size="sm" />
            <span className="font-consort-accent text-xs text-consort-fg-muted tabular-nums">
              {place.average.toFixed(1)}
              <span className="text-consort-fg-subtle"> ({place.reviews})</span>
            </span>
          </div>
        </li>
      ))}
    </ul>
  );
}
