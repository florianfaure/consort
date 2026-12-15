"use client";

import { VolumeHigh, VolumeOff } from "@neume-icons/react";
import { Toggle } from "@/registry/consort/components/toggle";
import { playSound, setSounds, useSounds } from "@/registry/consort/lib/sounds";

/** Where the choice is kept. Sounds stay off until someone turns them on. */
const SOUNDS_KEY = "consort-sounds";

// The choice from an earlier visit, read once as the site loads in the browser.
if (typeof window !== "undefined" && localStorage.getItem(SOUNDS_KEY) === "on") {
  setSounds({ enabled: true });
}

/**
 * Turns the components' sounds on and off across the site, and remembers the choice. Turned on,
 * it answers with the sound of a switch turning on, so you hear right away what you chose.
 */
export function SoundToggle() {
  const { enabled } = useSounds();
  return (
    <Toggle
      size="sm"
      icon={<VolumeOff />}
      pressedIcon={<VolumeHigh />}
      label="Sounds"
      pressed={enabled}
      onPressedChange={(on) => {
        setSounds({ enabled: on });
        localStorage.setItem(SOUNDS_KEY, on ? "on" : "off");
        if (on) playSound("toggleOn");
      }}
    />
  );
}
