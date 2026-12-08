"use client";

import { VolumeHigh, VolumeLow } from "@neume-icons/react";
import { Slider } from "@/registry/consort/components/slider";

export default function SliderIcons() {
  return (
    <div className="flex w-72 max-w-full items-center gap-3 text-consort-fg-subtle">
      <VolumeLow size={16} aria-hidden />
      <Slider aria-label="Volume" defaultValue={60} />
      <VolumeHigh size={16} aria-hidden />
    </div>
  );
}
