import type { Playground } from "@/registry/examples/types";

export const avatarPlayground: Playground = {
  knobs: [
    {
      key: "show",
      label: "Show",
      options: [
        { value: "single", label: "Single" },
        { value: "group", label: "Group" },
      ],
    },
    {
      key: "size",
      label: "Size",
      options: [
        { value: "sm", label: "Small" },
        { value: "md", label: "Medium" },
        { value: "lg", label: "Large" },
      ],
    },
  ],
  defaults: { show: "single", size: "md" },
  code(state) {
    const extra = [state.size !== "md" ? `size="${state.size}"` : null].filter(Boolean);
    const attrs = extra.length ? ` ${extra.join(" ")}` : "";
    if (state.show === "group") {
      return `import { Avatar, AvatarGroup } from "@/components/ui/avatar";

<AvatarGroup${attrs} max={4} aria-label="Shared with">
  {people.map((person) => (
    <Avatar key={person.id} src={person.photo} name={person.name} />
  ))}
</AvatarGroup>`;
    }
    return `import { Avatar } from "@/components/ui/avatar";

<Avatar${attrs} src="/ada.jpg" name="Ada Park" />
<Avatar${attrs} name="Bruno Costa" />
<Avatar${attrs} />`;
  },
};
