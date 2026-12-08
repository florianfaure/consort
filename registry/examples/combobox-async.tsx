"use client";

import * as React from "react";
import { Search } from "@neume-icons/react";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxStatus,
} from "@/registry/consort/components/combobox";

type Film = { value: string; label: string; year: number };

const FILMS: Film[] = [
  { value: "alien", label: "Alien", year: 1979 },
  { value: "amelie", label: "Amélie", year: 2001 },
  { value: "arrival", label: "Arrival", year: 2016 },
  { value: "blade-runner", label: "Blade Runner", year: 1982 },
  { value: "casablanca", label: "Casablanca", year: 1942 },
  { value: "chungking-express", label: "Chungking Express", year: 1994 },
  { value: "city-of-god", label: "City of God", year: 2002 },
  { value: "her", label: "Her", year: 2013 },
  { value: "in-the-mood-for-love", label: "In the Mood for Love", year: 2000 },
  { value: "jaws", label: "Jaws", year: 1975 },
  { value: "la-haine", label: "La Haine", year: 1995 },
  { value: "moonlight", label: "Moonlight", year: 2016 },
  { value: "parasite", label: "Parasite", year: 2019 },
  { value: "playtime", label: "Playtime", year: 1967 },
  { value: "spirited-away", label: "Spirited Away", year: 2001 },
  { value: "stalker", label: "Stalker", year: 1979 },
  { value: "the-apartment", label: "The Apartment", year: 1960 },
  { value: "vertigo", label: "Vertigo", year: 1958 },
];

/** A stand-in for a request: answers after 600 ms, accents and case aside. */
function searchFilms(query: string, signal: AbortSignal) {
  const fold = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  return new Promise<Film[]>((resolve, reject) => {
    const timer = setTimeout(
      () => resolve(FILMS.filter((film) => fold(film.label).includes(fold(query)))),
      600,
    );
    signal.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });
}

export default function ComboboxAsync() {
  const [query, setQuery] = React.useState("");
  const [films, setFilms] = React.useState<Film[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [value, setValue] = React.useState<Film | null>(null);

  const request = React.useRef<AbortController | null>(null);
  React.useEffect(() => () => request.current?.abort(), []);

  const search = (text: string, details: { reason: string }) => {
    setQuery(text);
    request.current?.abort();
    // The chosen film written back in the field is not a search.
    if (details.reason === "item-press") return;
    if (!text.trim()) {
      setFilms([]);
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    request.current = controller;
    setLoading(true);
    searchFilms(text, controller.signal)
      .then((found) => {
        setFilms(found);
        setLoading(false);
      })
      .catch(() => {});
  };

  return (
    <div className="flex w-72 max-w-full flex-col gap-2">
      <label htmlFor="combobox-async" className="text-sm font-medium text-consort-fg">
        Film
      </label>
      <Combobox
        items={films}
        filter={null}
        value={value}
        onValueChange={setValue}
        onInputValueChange={search}
      >
        <ComboboxInput id="combobox-async" placeholder="Search a film" iconStart={<Search />} />
        <ComboboxContent>
          <ComboboxStatus>{loading ? "Searching…" : null}</ComboboxStatus>
          <ComboboxEmpty>
            {loading ? null : query.trim() ? "No film found." : "Type to search the catalogue."}
          </ComboboxEmpty>
          <ComboboxList>
            {(film: Film) => (
              <ComboboxItem key={film.value} value={film}>
                <span className="truncate">{film.label}</span>
                <span className="font-consort-accent text-xs text-consort-fg-subtle">
                  {film.year}
                </span>
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
}
