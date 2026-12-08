import type { Playground } from "@/registry/examples/types";

export const accordionPlayground: Playground = {
  knobs: [
    {
      key: "variant",
      label: "Style",
      options: [
        { value: "lines", label: "Lines" },
        { value: "framed", label: "Framed" },
        { value: "cards", label: "Cards" },
      ],
    },
    {
      key: "open",
      label: "Open",
      options: [
        { value: "one", label: "One at a time" },
        { value: "several", label: "Several" },
      ],
    },
  ],
  defaults: { variant: "lines", open: "one" },
  code(state) {
    const extra = [
      state.variant !== "lines" ? `variant="${state.variant}"` : null,
      state.open === "several" ? "multiple" : null,
    ].filter(Boolean);
    const root = `<Accordion ${[...extra, `defaultValue={["what"]}`].join(" ")}>`;
    return `import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/components/accordion";

${root}
  <AccordionItem value="what">
    <AccordionTrigger>What is Consort?</AccordionTrigger>
    <AccordionPanel>
      A library of React components with motion, polish and taste.
    </AccordionPanel>
  </AccordionItem>
  <AccordionItem value="shadcn">
    <AccordionTrigger>Does it work with shadcn/ui?</AccordionTrigger>
    <AccordionPanel>
      Yes. Each variable falls back to its shadcn/ui equivalent.
    </AccordionPanel>
  </AccordionItem>
  <AccordionItem value="price">
    <AccordionTrigger>Is it free?</AccordionTrigger>
    <AccordionPanel>Free and open source, under the MIT license.</AccordionPanel>
  </AccordionItem>
</Accordion>`;
  },
};
