"use client";

import * as React from "react";
import { MessageSquare } from "@neume-icons/react";
import { Button } from "@/registry/consort/ui/button";
import { Textarea } from "@/registry/consort/components/textarea";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/registry/consort/components/popover";

export default function PopoverForm() {
  const [open, setOpen] = React.useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger render={<Button iconStart={<MessageSquare />} />}>Feedback</PopoverTrigger>
      <PopoverContent align="start" className="w-80">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setOpen(false);
          }}
        >
          <PopoverTitle id="popover-feedback-title">Send feedback</PopoverTitle>
          <Textarea
            aria-labelledby="popover-feedback-title"
            placeholder="What could we do better?"
            required
            className="mt-3"
          />
          <div className="mt-3 flex justify-end gap-2">
            <PopoverClose render={<Button size="sm" variant="ghost" />}>Cancel</PopoverClose>
            <Button size="sm" variant="primary" type="submit">
              Send
            </Button>
          </div>
        </form>
      </PopoverContent>
    </Popover>
  );
}
