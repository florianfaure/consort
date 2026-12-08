"use client";

import { Share } from "@neume-icons/react";
import { Button } from "@/registry/consort/ui/button";
import { Input } from "@/registry/consort/components/input";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
  type PopoverContentProps,
} from "@/registry/consort/components/popover";
import type { PlaygroundState } from "@/registry/examples/types";

export function PopoverDemo({ state }: { state: PlaygroundState }) {
  return (
    <Popover>
      <PopoverTrigger render={<Button iconStart={<Share />} />}>Share</PopoverTrigger>
      <PopoverContent
        side={state.side as PopoverContentProps["side"]}
        align={state.align as PopoverContentProps["align"]}
      >
        <PopoverTitle>Share this page</PopoverTitle>
        <PopoverDescription>Anyone with the link can view it.</PopoverDescription>
        <Input
          aria-label="Link"
          defaultValue="https://example.com/s/7f3k"
          readOnly
          copyable
          className="mt-4"
        />
      </PopoverContent>
    </Popover>
  );
}
