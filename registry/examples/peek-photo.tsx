"use client";

import * as React from "react";
import { TentSolid } from "@neume-icons/react";
import { motion, useReducedMotion } from "motion/react";
import { Peek, PeekContent, PeekTrigger } from "@/registry/consort/components/peek";

/** Two photos a few words apart, each in its own frame: the word alone, or after an icon. */
export default function PeekPhoto() {
  useReady("/covers/forest.svg", "/covers/harbor.svg");
  return (
    <p className="max-w-sm text-base leading-7 text-pretty text-consort-fg-muted">
      I learned to climb on the boulders of{" "}
      {/* A line can break between a button and the full stop after it: this holds them together. */}
      <span className="whitespace-nowrap">
        <Peek>
          <PeekTrigger>Fontainebleau</PeekTrigger>
          <PeekContent bare>
            <Photo src="/covers/forest.svg" alt="A pixel forest under a pale green sky" />
          </PeekContent>
        </Peek>
        .
      </span>{" "}
      The rest of the summer, I{" "}
      <Peek>
        <PeekTrigger>
          <TentSolid size={16} className="text-emerald-700 dark:text-emerald-400" />
          bivouac
        </PeekTrigger>
        <PeekContent bare>
          <Photo
            src="/covers/harbor.svg"
            alt="Blue pixel mountains, one behind the other"
            tilt={2}
          />
        </PeekContent>
      </Peek>{" "}
      by a river and wake up with the sun.
    </p>
  );
}

/** Fetches the photos with the page: they open at once, and would open empty otherwise. */
export function useReady(...photos: string[]) {
  const list = photos.join(" ");
  React.useEffect(() => {
    for (const src of list.split(" ")) new Image().src = src;
  }, [list]);
}

/** A print dropped on the page: it springs out of the word and settles a little tilted. */
export function Photo({ src, alt, tilt = -3 }: { src: string; alt: string; tilt?: number }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      initial={
        reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.6, rotate: tilt < 0 ? 10 : -10 }
      }
      animate={reduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1, rotate: 0 }}
      exit={{ opacity: 0, scale: reduceMotion ? 1 : 0.9, transition: { duration: 0.12 } }}
      transition={
        reduceMotion
          ? { duration: 0.15 }
          : { type: "spring", stiffness: 520, damping: 26, mass: 0.7, opacity: { duration: 0.1 } }
      }
      className="origin-(--transform-origin)"
    >
      {/* On a layer of its own, so its tilt leaves no seams between the pixels of the picture. */}
      <img
        src={src}
        alt={alt}
        style={{ rotate: `${tilt}deg` }}
        className="aspect-3/4 w-36 rounded-consort-sm border-4 border-consort-bg-muted bg-consort-bg-muted object-cover shadow-consort-md will-change-transform"
      />
    </motion.div>
  );
}
