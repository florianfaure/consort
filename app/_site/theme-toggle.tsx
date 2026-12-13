"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "@neume-icons/react";
import { Button } from "@/registry/consort/ui/button";

/** Where the choice is kept. Without one, the site follows the system (see the layout's script). */
export const THEME_KEY = "consort-theme";

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}

const isDark = () => document.documentElement.classList.contains("dark");

/**
 * Switches the site between light and dark, and remembers the choice. Shown in development, to
 * check every component in both themes without touching the system's appearance.
 */
export function ThemeToggle() {
  // `null` on the server: the theme is only known once the layout's script has run.
  const dark = useSyncExternalStore(subscribe, isDark, () => null);
  if (dark === null) return <span aria-hidden className="size-8" />;

  return (
    <Button
      variant="ghost"
      size="sm"
      icon={dark ? <Sun /> : <Moon />}
      label={dark ? "Switch to light theme" : "Switch to dark theme"}
      onClick={() => {
        const next = !dark;
        document.documentElement.classList.toggle("dark", next);
        localStorage.setItem(THEME_KEY, next ? "dark" : "light");
      }}
    />
  );
}
