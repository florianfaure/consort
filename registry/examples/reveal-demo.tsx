"use client";

import * as React from "react";
import { Accessibility, Keyboard, Layers, Moon, Package, Palette } from "@neume-icons/react";
import { Reveal } from "@/registry/consort/components/reveal";
import { Button } from "@/registry/consort/ui/button";

const FEATURES = [
  { icon: Layers, title: "Source you own", text: "Installed as files, not a package." },
  { icon: Accessibility, title: "Accessible", text: "Built on Base UI's primitives." },
  { icon: Keyboard, title: "Keyboard first", text: "Every part reachable by keys." },
  { icon: Moon, title: "Light and dark", text: "Both tuned, both AA." },
  { icon: Palette, title: "Themeable", text: "A handful of CSS variables." },
  { icon: Package, title: "shadcn CLI", text: "One command per component." },
];

export function RevealDemo() {
  const [round, setRound] = React.useState(0);
  return (
    <div className="flex w-full max-w-lg flex-col items-center gap-6">
      <div key={round} className="grid w-full grid-cols-2 gap-3 sm:grid-cols-3">
        {FEATURES.map(({ icon: Icon, title, text }) => (
          <Reveal
            key={title}
            className="flex flex-col gap-2 rounded-consort-lg border border-consort-border bg-consort-bg p-4"
          >
            <Icon size={20} className="text-consort-fg-muted" />
            <p className="text-sm font-medium text-consort-fg">{title}</p>
            <p className="text-xs text-consort-fg-muted">{text}</p>
          </Reveal>
        ))}
      </div>
      <Button variant="ghost" size="sm" onClick={() => setRound((r) => r + 1)}>
        Replay
      </Button>
    </div>
  );
}
