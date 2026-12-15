"use client";

import { CodeTabs } from "@/registry/consort/components/code-block";

const PAGE = `import { Greeting } from "./greeting";

export default function Page() {
  return <Greeting name="Ada" />;
}`;

const GREETING = `type Props = { name: string };

export function Greeting({ name }: Props) {
  const hour = new Date().getHours();
  const part = hour < 12 ? "morning" : "afternoon";
  return <h1 className="greeting">Good {part}, {name}.</h1>;
}`;

const STYLES = `.greeting {
  font-size: 2rem;
  letter-spacing: -0.02em;
  color: oklch(0.16 0.005 250);
}`;

/** The files of one piece, numbered, the line that matters marked. */
export default function CodeBlockFiles() {
  return (
    <CodeTabs
      className="w-full max-w-xl"
      lineNumbers
      tabs={[
        { label: "page.tsx", code: PAGE },
        { label: "greeting.tsx", code: GREETING, highlightLines: [5] },
        { label: "greeting.css", code: STYLES, lang: "css" },
      ]}
    />
  );
}
