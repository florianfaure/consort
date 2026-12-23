"use client";

import { FlaskSolid, TentSolid } from "@neume-icons/react";
import { Peek, PeekContent, PeekTrigger } from "@/registry/consort/components/peek";
import { Photo, useReady } from "@/registry/examples/peek-photo";
import type { PlaygroundState } from "@/registry/examples/types";

export function PeekDemo({ state }: { state: PlaygroundState }) {
  const icon = state.icon === "with";
  useReady("/covers/harbor.svg");
  if (state.content === "photo") {
    return (
      <p className="max-w-sm text-base leading-7 text-pretty text-consort-fg-muted">
        Most summers, I{" "}
        <Peek key="photo">
          <PeekTrigger>
            {icon && <TentSolid size={16} className="text-emerald-700 dark:text-emerald-400" />}
            bivouac
          </PeekTrigger>
          <PeekContent bare>
            <Photo src="/covers/harbor.svg" alt="Blue pixel mountains, one behind the other" />
          </PeekContent>
        </Peek>{" "}
        by a river and wake up with the sun.
      </p>
    );
  }
  return (
    <p className="max-w-sm text-base leading-7 text-pretty text-consort-fg-muted">
      Between two colours, the screen fakes a third one with{" "}
      <Peek key="definition">
        <PeekTrigger>
          {icon && <FlaskSolid size={16} className="text-violet-700 dark:text-violet-400" />}
          dithering
        </PeekTrigger>
        <PeekContent>
          <p className="text-pretty">
            Mixing dots of two colours so finely that the eye sees the one in between.
          </p>
        </PeekContent>
      </Peek>{" "}
      and a little patience.
    </p>
  );
}
