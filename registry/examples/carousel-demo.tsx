"use client";

import { Carousel, CarouselSlide } from "@/registry/consort/components/carousel";
import type { PlaygroundState } from "@/registry/examples/types";

const STAYS = [
  { cover: "harbor", name: "The Harbour Room", place: "Saint-Malo, France", price: "€140" },
  { cover: "forest", name: "Cabane des Pins", place: "Vosges, France", price: "€95" },
  { cover: "dune", name: "Casa del Pino", place: "Tarifa, Spain", price: "€120" },
  { cover: "night", name: "Fjellstua", place: "Lofoten, Norway", price: "€180" },
  { cover: "meadow", name: "Maison Lumière", place: "Luberon, France", price: "€160" },
];

/** Stays to browse: one at a time or two side by side, by hand or moving on by themselves. */
export function CarouselDemo({ state }: { state: PlaygroundState }) {
  const two = state.slides === "two";
  return (
    <Carousel
      key={state.autoplay}
      aria-label="Featured stays"
      autoPlay={state.autoplay === "on"}
      className="w-full max-w-md"
    >
      {STAYS.map((stay) => (
        <CarouselSlide key={stay.name} className={two ? "basis-[calc(50%-0.5rem)]" : undefined}>
          <a
            href={`#${stay.cover}`}
            className="group/stay flex flex-col gap-2 rounded-consort-lg outline-none"
          >
            <img
              src={`/covers/${stay.cover}.svg`}
              alt=""
              className="aspect-[4/3] w-full rounded-consort-lg object-cover outline-2 -outline-offset-2 outline-transparent [image-rendering:pixelated] group-focus-visible/stay:outline-consort-ring"
            />
            <span className="flex items-baseline justify-between gap-2 px-0.5">
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-sm font-medium text-consort-fg group-hover/stay:underline">
                  {stay.name}
                </span>
                <span className="truncate text-sm text-consort-fg-muted">{stay.place}</span>
              </span>
              <span className="shrink-0 text-sm text-consort-fg">
                {stay.price} <span className="text-consort-fg-muted">night</span>
              </span>
            </span>
          </a>
        </CarouselSlide>
      ))}
    </Carousel>
  );
}
