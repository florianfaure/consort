"use client";

import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/registry/consort/components/accordion";
import type { PlaygroundState } from "@/registry/examples/types";

const questions = [
  {
    value: "what",
    question: "What is Consort?",
    answer:
      "A library of React components with motion, polish and taste. You install each one as source, through the shadcn CLI, and make it yours.",
  },
  {
    value: "shadcn",
    question: "Does it work with shadcn/ui?",
    answer:
      "Yes. Consort reads its own CSS variables, and each one falls back to its shadcn/ui equivalent, so the components pick up your palette.",
  },
  {
    value: "motion",
    question: "What about reduced motion?",
    answer:
      "Every component has a calm version: it keeps the fades and drops the movement, so nothing slides, springs or blurs.",
  },
  {
    value: "price",
    question: "Is it free?",
    answer: "Free and open source, under the MIT license, and built in public.",
  },
];

export function AccordionDemo({ state }: { state: PlaygroundState }) {
  return (
    <Accordion
      key={state.open}
      multiple={state.open === "several"}
      variant={state.variant as "lines" | "framed" | "cards"}
      defaultValue={["what"]}
      className="w-md max-w-full"
    >
      {questions.map(({ value, question, answer }) => (
        <AccordionItem key={value} value={value}>
          <AccordionTrigger>{question}</AccordionTrigger>
          <AccordionPanel>{answer}</AccordionPanel>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
