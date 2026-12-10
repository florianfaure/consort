"use client";

import { Hand, HandSolid, Mic, MicOffSolid, Video, VideoOffSolid } from "@neume-icons/react";
import { Toggle } from "@/registry/consort/components/toggle";

/**
 * A call's controls, in the inverse variant: a pressed control stands out, and its icon turns
 * into what it now means, a crossed-out microphone, a raised hand.
 */
export default function ToggleCall() {
  return (
    <div className="flex items-center gap-2 rounded-consort-xl border border-consort-border bg-consort-bg p-2">
      <Toggle
        variant="inverse"
        icon={<Mic />}
        pressedIcon={<MicOffSolid />}
        label="Mute"
        shortcut="⌘D"
      />
      <Toggle
        variant="inverse"
        icon={<Video />}
        pressedIcon={<VideoOffSolid />}
        label="Turn off camera"
        shortcut="⌘E"
      />
      <Toggle variant="inverse" icon={<Hand />} pressedIcon={<HandSolid />} label="Raise hand" />
    </div>
  );
}
