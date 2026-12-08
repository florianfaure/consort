"use client";

import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/registry/consort/components/popover";

export default function PopoverHover() {
  return (
    <p className="text-sm text-consort-fg-muted">
      Designed by{" "}
      <Popover>
        <PopoverTrigger
          openOnHover
          className="cursor-pointer rounded-consort-xs font-medium text-consort-fg underline decoration-consort-border-strong underline-offset-4 outline-2 outline-offset-2 outline-transparent transition-colors hover:decoration-current focus-visible:outline-consort-ring"
        >
          Ada Park
        </PopoverTrigger>
        <PopoverContent side="top" className="w-64">
          <div className="flex items-center gap-3">
            <span
              aria-hidden
              className="grid size-10 shrink-0 place-items-center rounded-full bg-consort-bg-muted font-consort-accent text-consort-fg"
            >
              AP
            </span>
            <div>
              <PopoverTitle className="text-sm leading-5">Ada Park</PopoverTitle>
              <p className="text-xs text-consort-fg-muted">Product designer, Lisbon</p>
            </div>
          </div>
          <PopoverDescription className="mt-3">
            Draws icons and interfaces, and writes about motion.
          </PopoverDescription>
        </PopoverContent>
      </Popover>
      , in the open.
    </p>
  );
}
