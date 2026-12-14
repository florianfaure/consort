import type { Playground } from "@/registry/examples/types";

export const carouselPlayground: Playground = {
  knobs: [
    {
      key: "slides",
      label: "Slides",
      options: [
        { value: "one", label: "One" },
        { value: "two", label: "Two" },
      ],
    },
  ],
  defaults: { slides: "one" },
  code(state) {
    const basis = state.slides === "two" ? ` className="basis-[calc(50%-0.5rem)]"` : "";
    return `import { Carousel, CarouselSlide } from "@/components/carousel";

<Carousel aria-label="Featured stays">
  {stays.map((stay) => (
    <CarouselSlide key={stay.id}${basis}>
      <StayCard stay={stay} />
    </CarouselSlide>
  ))}
</Carousel>`;
  },
};
