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
    {
      key: "autoplay",
      label: "Autoplay",
      options: [
        { value: "off", label: "Off" },
        { value: "on", label: "On" },
      ],
    },
  ],
  defaults: { slides: "one", autoplay: "off" },
  code(state) {
    const basis = state.slides === "two" ? ` className="basis-[calc(50%-0.5rem)]"` : "";
    const auto = state.autoplay === "on" ? " autoPlay" : "";
    return `import { Carousel, CarouselSlide } from "@/components/carousel";

<Carousel aria-label="Featured stays"${auto}>
  {stays.map((stay) => (
    <CarouselSlide key={stay.id}${basis}>
      <StayCard stay={stay} />
    </CarouselSlide>
  ))}
</Carousel>`;
  },
};
