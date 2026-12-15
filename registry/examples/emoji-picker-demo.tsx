"use client";

import * as React from "react";
import { EmojiPicker, emojiName } from "@/registry/consort/components/emoji-picker";

export function EmojiPickerDemo() {
  const [picked, setPicked] = React.useState<string | null>(null);
  return (
    <div className="flex flex-col items-center gap-4">
      <EmojiPicker
        onSelect={setPicked}
        className="shadow-[0_0_0_1px_var(--consort-border),var(--consort-shadow-md)]"
      />
      <p className="text-sm text-consort-fg-muted" aria-live="polite">
        {picked ? (
          <>
            Picked <span className="text-base">{picked}</span> {emojiName(picked)}
          </>
        ) : (
          "Nothing picked yet"
        )}
      </p>
    </div>
  );
}
