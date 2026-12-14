import type { Playground } from "@/registry/examples/types";

export const SPEEDS: Record<string, number> = { slow: 20, medium: 40, fast: 80 };

export const marqueePlayground: Playground = {
  knobs: [
    {
      key: "speed",
      label: "Speed",
      options: [
        { value: "slow", label: "Slow" },
        { value: "medium", label: "Medium" },
        { value: "fast", label: "Fast" },
      ],
    },
    {
      key: "direction",
      label: "Direction",
      options: [
        { value: "forward", label: "Forward" },
        { value: "reverse", label: "Reverse" },
      ],
    },
  ],
  defaults: { speed: "medium", direction: "forward" },
  code(state) {
    const props = [
      `aria-label="Customers"`,
      state.speed !== "medium" && `speed={${SPEEDS[state.speed]}}`,
      state.direction === "reverse" && `reverse`,
    ].filter(Boolean);
    return `import { Marquee } from "@/components/marquee";

<Marquee ${props.join(" ")}>
  {customers.map((customer) => (
    <span key={customer.name} className="flex items-center gap-2">
      {customer.icon}
      {customer.name}
    </span>
  ))}
</Marquee>`;
  },
};
