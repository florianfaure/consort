"use client";

import * as React from "react";
import { CodeFrame } from "@/app/_site/code-frame";
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/registry/consort/components/segmented-control";

type Command = { manager: string; code: string; html: string };

// The reader's package manager, remembered across pages and shared by every install block on
// the page. Storage can throw (private mode, blocked site data): it then falls back to npm.
const STORAGE_KEY = "consort:package-manager";
const CHANGE_EVENT = "consort:package-manager-change";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

function readManager() {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeManager(manager: string) {
  try {
    localStorage.setItem(STORAGE_KEY, manager);
  } catch {}
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function PackageManagerTabs({ commands }: { commands: Command[] }) {
  const saved = React.useSyncExternalStore(subscribe, readManager, () => null);
  const current = commands.find((command) => command.manager === saved) ?? commands[0];

  return (
    <div className="not-prose flex flex-col gap-2">
      <SegmentedControl
        aria-label="Package manager"
        variant="ghost"
        size="sm"
        value={current.manager}
        onValueChange={writeManager}
        className="self-start"
      >
        {commands.map((command) => (
          <SegmentedControlItem key={command.manager} value={command.manager}>
            {command.manager}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
      <CodeFrame html={current.html} code={current.code} />
    </div>
  );
}
