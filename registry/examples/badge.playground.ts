import type { Playground } from "@/registry/examples/types";

const WORDS: Record<string, string> = {
  neutral: "Draft",
  positive: "Paid",
  warning: "Due soon",
  negative: "Overdue",
};

const ICONS: Record<string, string> = {
  neutral: "PauseCircleSolid",
  positive: "CheckCircleSolid",
  warning: "AlertTriangleSolid",
  negative: "XCircleSolid",
};

export const badgePlayground: Playground = {
  knobs: [
    {
      key: "tone",
      label: "Tone",
      options: [
        { value: "neutral", label: "Neutral" },
        { value: "positive", label: "Positive" },
        { value: "warning", label: "Warning" },
        { value: "negative", label: "Negative" },
      ],
    },
    {
      key: "icon",
      label: "Icon",
      options: [
        { value: "on", label: "On" },
        { value: "off", label: "Off" },
      ],
    },
  ],
  defaults: { tone: "positive", icon: "on" },
  code(state) {
    const icon = ICONS[state.tone];
    const props = [
      state.tone !== "neutral" && `tone="${state.tone}"`,
      state.icon === "on" && `icon={<${icon} />}`,
    ].filter(Boolean);
    const imports = state.icon === "on" ? `import { ${icon} } from "@neume-icons/react";\n` : "";
    return `${imports}import { Badge } from "@/components/ui/badge";

<Badge${props.length ? ` ${props.join(" ")}` : ""}>${WORDS[state.tone]}</Badge>`;
  },
};
