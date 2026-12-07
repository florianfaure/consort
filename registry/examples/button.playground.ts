import type { Playground } from "@/registry/examples/types";

export const buttonPlayground: Playground = {
  knobs: [
    {
      key: "variant",
      label: "Variant",
      options: [
        { value: "primary", label: "Primary" },
        { value: "secondary", label: "Secondary" },
        { value: "ghost", label: "Ghost" },
        { value: "destructive", label: "Destructive" },
      ],
    },
    {
      key: "size",
      label: "Size",
      options: [
        { value: "md", label: "Medium" },
        { value: "sm", label: "Small" },
      ],
    },
    {
      key: "icon",
      label: "Icon",
      options: [
        { value: "none", label: "None" },
        { value: "start", label: "Start" },
        { value: "end", label: "End" },
        { value: "only", label: "Only" },
      ],
    },
  ],
  defaults: { variant: "primary", size: "md", icon: "none" },
  code(state) {
    const props = [
      state.variant === "secondary" ? null : `variant="${state.variant}"`,
      state.size === "md" ? null : `size="${state.size}"`,
    ].filter(Boolean);
    const attrs = props.length ? " " + props.join(" ") : "";
    const imports = {
      none: "",
      start: 'import { Check } from "@neume-icons/react";\n',
      end: 'import { ArrowRight } from "@neume-icons/react";\n',
      only: 'import { Settings } from "@neume-icons/react";\n',
    }[state.icon];
    const button = {
      none: `<Button${attrs}>Save changes</Button>`,
      start: `<Button${attrs} iconStart={<Check />}>\n  Save changes\n</Button>`,
      end: `<Button${attrs} iconEnd={<ArrowRight />}>\n  Continue\n</Button>`,
      only: `<Button${attrs} icon={<Settings />} label="Settings" />`,
    }[state.icon];
    return `${imports}import { Button } from "@/components/ui/button";

${button}`;
  },
};
