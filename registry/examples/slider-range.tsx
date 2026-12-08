"use client";

import { Slider } from "@/registry/consort/components/slider";

export default function SliderRange() {
  return (
    <Slider
      className="w-72 max-w-full"
      label="Price"
      defaultValue={[40, 160]}
      max={200}
      step={5}
      minStepsBetweenValues={4}
      format={{ style: "currency", currency: "EUR", maximumFractionDigits: 0 }}
    />
  );
}
