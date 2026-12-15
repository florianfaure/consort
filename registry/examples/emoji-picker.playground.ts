import type { Playground } from "@/registry/examples/types";

export const emojiPickerPlayground: Playground = {
  knobs: [],
  defaults: {},
  code() {
    return `import { EmojiPicker } from "@/components/emoji-picker";

<EmojiPicker onSelect={(emoji) => insert(emoji)} />`;
  },
};
