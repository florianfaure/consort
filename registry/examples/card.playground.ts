import type { Playground } from "@/registry/examples/types";

const onOff = [
  { value: "on", label: "On" },
  { value: "off", label: "Off" },
];

export const cardPlayground: Playground = {
  knobs: [
    {
      key: "variant",
      label: "Variant",
      options: [
        { value: "outline", label: "Outline" },
        { value: "elevated", label: "Elevated" },
        { value: "filled", label: "Filled" },
      ],
    },
    { key: "media", label: "Media", options: onOff },
    {
      key: "action",
      label: "Action",
      options: [
        { value: "menu", label: "Menu" },
        { value: "badge", label: "Badge" },
        { value: "none", label: "None" },
      ],
    },
    { key: "footer", label: "Footer", options: onOff },
  ],
  defaults: { variant: "outline", media: "off", action: "menu", footer: "on" },
  code(state) {
    const variant = state.variant === "outline" ? "" : ` variant="${state.variant}"`;
    const media =
      state.media === "on"
        ? `
  <CardMedia className="aspect-video">
    <img src="/covers/harbor.svg" alt="" />
  </CardMedia>`
        : "";
    const action =
      state.action === "menu"
        ? `
    <CardAction>
      <Button variant="ghost" size="sm" icon={<MoreHorizontal />} label="More actions" />
    </CardAction>`
        : state.action === "badge"
          ? `
    <CardAction>
      <Badge tone="positive">On track</Badge>
    </CardAction>`
          : "";
    const footer =
      state.footer === "on"
        ? `
  <CardFooter>
    <Button variant="primary" size="sm">
      Open
    </Button>
    <Button variant="ghost" size="sm">
      Share
    </Button>
  </CardFooter>`
        : "";
    const parts = [
      "Card",
      state.action !== "none" && "CardAction",
      "CardContent",
      "CardDescription",
      state.footer === "on" && "CardFooter",
      "CardHeader",
      state.media === "on" && "CardMedia",
      "CardTitle",
    ].filter(Boolean);
    return `import {
${parts.map((name) => `  ${name},`).join("\n")}
} from "@/components/ui/card";

<Card${variant} className="w-80">${media}
  <CardHeader>
    <CardTitle>Harbor redesign</CardTitle>
    <CardDescription>The new booking flow, from search to payment.</CardDescription>${action}
  </CardHeader>
  <CardContent>
    <Progress value={60} label="12 of 20 tasks" />
  </CardContent>${footer}
</Card>`;
  },
};
