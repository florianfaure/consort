"use client";

import { Slider } from "@/registry/consort/components/slider";

export default function SliderSteps() {
  return (
    <Slider
      className="w-72 max-w-full"
      label="Tip"
      defaultValue={15}
      max={30}
      step={5}
      format={{ style: "unit", unit: "percent" }}
    />
  );
}
