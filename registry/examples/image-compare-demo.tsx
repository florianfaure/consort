"use client";

import { ImageCompare } from "@/registry/consort/components/image-compare";
import { Badge } from "@/registry/consort/ui/badge";

/** On a picture, a badge needs its own ground: the scene behind it changes from one to the next. */
const ON_IMAGE = "absolute top-3 bg-consort-bg-raised/90 shadow-consort-sm backdrop-blur-sm";

/** A scene before and after its colour grade. */
export function ImageCompareDemo() {
  return (
    <ImageCompare
      label="Colour grade"
      className="aspect-video w-full max-w-xl"
      before={
        <>
          <img
            src="/covers/meadow.svg"
            alt="A pixel meadow at dusk, flat and washed out, as shot"
            className="brightness-110 contrast-75 grayscale-[0.65]"
          />
          <Badge className={`${ON_IMAGE} start-3`}>As shot</Badge>
        </>
      }
      after={
        <>
          <img src="/covers/meadow.svg" alt="The same meadow, graded: warm and saturated" />
          <Badge className={`${ON_IMAGE} end-3`}>Graded</Badge>
        </>
      }
    />
  );
}
