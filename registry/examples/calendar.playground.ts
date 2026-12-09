import type { Playground } from "@/registry/examples/types";

export const calendarPlayground: Playground = {
  knobs: [
    {
      key: "mode",
      label: "Mode",
      options: [
        { value: "single", label: "Single" },
        { value: "range", label: "Range" },
      ],
    },
    {
      key: "locale",
      label: "Locale",
      options: [
        { value: "en-US", label: "English (US)" },
        { value: "fr-FR", label: "French" },
      ],
    },
  ],
  defaults: { mode: "single", locale: "en-US" },
  code(state) {
    const props = [
      state.mode === "range" ? `mode="range"` : null,
      state.locale === "en-US" ? null : `locale="${state.locale}"`,
    ].filter(Boolean);
    return `import { Calendar } from "@/components/calendar";

<Calendar${props.length ? ` ${props.join(" ")}` : ""} />`;
  },
};
