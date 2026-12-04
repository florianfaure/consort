import type { Playground } from "@/registry/examples/types";

const DIALOG = `import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/dialog";
import { Button } from "@/components/ui/button";

<Dialog>
  <DialogTrigger render={<Button iconStart={<Keyboard />} />}>
    Keyboard shortcuts
  </DialogTrigger>
  <DialogContent>
    <DialogTitle>Keyboard shortcuts</DialogTitle>
    <DialogDescription>Work faster without leaving the keyboard.</DialogDescription>
    {/* … */}
  </DialogContent>
</Dialog>`;

const ALERT = `import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from "@/components/dialog";
import { Button } from "@/components/ui/button";

<Dialog alert>
  <DialogTrigger render={<Button iconStart={<Trash />} />}>Delete project</DialogTrigger>
  <DialogContent>
    <DialogTitle>Delete this project?</DialogTitle>
    <DialogDescription>
      Its files, history and settings go with it, for everyone on the team. This can’t be undone.
    </DialogDescription>
    <DialogFooter>
      <DialogClose render={<Button />}>Cancel</DialogClose>
      <DialogClose render={<Button variant="destructive" />} onClick={deleteProject}>
        Delete
      </DialogClose>
    </DialogFooter>
  </DialogContent>
</Dialog>`;

export const dialogPlayground: Playground = {
  knobs: [
    {
      key: "kind",
      label: "Kind",
      options: [
        { value: "dialog", label: "Dialog" },
        { value: "alert", label: "Alert" },
      ],
    },
  ],
  defaults: { kind: "dialog" },
  code: (state) => (state.kind === "alert" ? ALERT : DIALOG),
};
