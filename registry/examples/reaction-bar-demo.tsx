"use client";

import * as React from "react";
import { ReactionBar, Reactions, type Reaction } from "@/registry/consort/components/reaction-bar";

/** Your reaction toggled: added, or taken back. */
function toggle(reactions: Reaction[], emoji: string): Reaction[] {
  const found = reactions.find((reaction) => reaction.emoji === emoji);
  if (!found) return [...reactions, { emoji, count: 1, mine: true, by: ["you"] }];
  if (found.mine && found.count === 1) return reactions.filter((reaction) => reaction !== found);
  return reactions.map((reaction) =>
    reaction === found
      ? {
          ...reaction,
          count: reaction.count + (found.mine ? -1 : 1),
          mine: !found.mine,
          by: found.mine
            ? reaction.by?.filter((name) => name !== "you")
            : [...(reaction.by ?? []), "you"],
        }
      : reaction,
  );
}

export function ReactionBarDemo() {
  const [reactions, setReactions] = React.useState<Reaction[]>([
    { emoji: "👍", count: 3, by: ["Ada", "Bruno", "Chloé"] },
    { emoji: "❤️", count: 1, by: ["you"], mine: true },
  ]);
  const react = (emoji: string) => setReactions((all) => toggle(all, emoji));
  return (
    <div className="flex flex-col items-start gap-2">
      <ReactionBar
        onSelect={react}
        selected={reactions.filter((reaction) => reaction.mine).map((reaction) => reaction.emoji)}
      />
      <p className="max-w-xs rounded-consort-lg bg-consort-bg-muted px-3 py-2 text-sm text-consort-fg">
        The new tabs are live. The underline stretches like a drop now.
      </p>
      <Reactions reactions={reactions} onToggle={react} className="-mt-3.5 px-2" />
    </div>
  );
}
