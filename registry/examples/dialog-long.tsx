"use client";

import { Button } from "@/registry/consort/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from "@/registry/consort/components/dialog";

const RELEASES = [
  {
    version: "2.4",
    notes: [
      "Comments now thread under the line they were left on.",
      "Search finds text inside images and PDFs.",
      "Exports keep their layers when opened in other apps.",
    ],
  },
  {
    version: "2.3",
    notes: [
      "A new command palette, on ⌘K, reaches every action.",
      "Dark mode follows the system, or stays where you set it.",
      "Projects open twice as fast on large teams.",
    ],
  },
  {
    version: "2.2",
    notes: [
      "Share a link that expires after a day, a week or a month.",
      "Guests can comment without an account.",
      "Undo now reaches back across sessions.",
    ],
  },
  {
    version: "2.1",
    notes: [
      "Pin a project to the top of the sidebar.",
      "Drag files from the desktop straight onto the canvas.",
      "Notifications group by project, and mute by thread.",
    ],
  },
];

export default function DialogLong() {
  return (
    <Dialog>
      <DialogTrigger render={<Button />}>What’s new</DialogTrigger>
      <DialogContent>
        <DialogTitle>What’s new</DialogTitle>
        <DialogDescription>The last four releases, newest first.</DialogDescription>
        <div className="mt-6 grid gap-6">
          {RELEASES.map(({ version, notes }) => (
            <section key={version}>
              <h3 className="font-medium">Version {version}</h3>
              <ul className="mt-2 grid list-disc gap-1.5 pl-5 text-consort-fg-muted">
                {notes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <DialogFooter>
          <DialogClose render={<Button variant="primary" />}>Got it</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
