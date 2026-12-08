import type { Playground } from "@/registry/examples/types";

export const drawerPlayground: Playground = {
  knobs: [
    {
      key: "side",
      label: "Side",
      options: [
        { value: "right", label: "Right" },
        { value: "left", label: "Left" },
        { value: "bottom", label: "Bottom" },
      ],
    },
    {
      key: "modal",
      label: "Page",
      options: [
        { value: "covered", label: "Covered" },
        { value: "beside", label: "Usable" },
      ],
    },
  ],
  defaults: { side: "right", modal: "covered" },
  code(state) {
    const props = [
      state.side === "right" ? null : `side="${state.side}"`,
      state.modal === "beside" ? "modal={false}" : null,
    ].filter(Boolean);
    const root = props.length ? `<Drawer ${props.join(" ")}>` : "<Drawer>";
    return `import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/drawer";
import { Button } from "@/components/ui/button";

${root}
  <DrawerTrigger render={<Button iconStart={<Bell />} />}>Notifications</DrawerTrigger>
  <DrawerContent>
    <DrawerTitle>Notifications</DrawerTitle>
    <DrawerDescription>Choose what reaches you by email.</DrawerDescription>
    {/* … */}
    <DrawerFooter>
      <DrawerClose render={<Button variant="primary" />}>Done</DrawerClose>
    </DrawerFooter>
  </DrawerContent>
</Drawer>`;
  },
};
