"use client";

import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/registry/consort/components/popover";
import { Avatar } from "@/registry/consort/ui/avatar";
import { Link } from "@/registry/consort/ui/link";

export default function PopoverHover() {
  return (
    <p className="text-sm text-consort-fg-muted">
      Designed by{" "}
      <Popover>
        {/* A Consort Link, drawn on a button: it opens a popover rather than a page. */}
        <PopoverTrigger openOnHover render={<Link render={<button type="button" />} />}>
          Ada Park
        </PopoverTrigger>
        <PopoverContent side="top" className="w-64">
          <div className="flex items-center gap-3">
            <Avatar name="Ada Park" size="lg" aria-hidden />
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
