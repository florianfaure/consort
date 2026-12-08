/**
 * Consort's shared motion. Components import from here so the same gesture means the same
 * thing everywhere.
 *
 * REVEAL is how content appears: it rises a few pixels, unblurs and fades in, quickly at first
 * and settling softly. Content that leaves does the reverse, faster, and keeps rising: the eye
 * follows one direction of travel instead of two.
 *
 * Content anchored to a trigger (a popover, a menu, a list) moves away from it instead: below
 * its trigger it travels down, above it travels up, beside it travels outwards. It leaves the
 * same way back, towards its trigger, half as far.
 */
export const REVEAL = {
  /** How far content rises as it appears, in px. */
  lift: 8,
  /** How blurred it starts, in px. */
  blur: 4,
  enter: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  exit: { duration: 0.15, ease: [0.4, 0, 1, 1] as [number, number, number, number] },
};

/** Motion values for content about to appear, already on screen, and leaving. */
export const reveal = {
  hidden: { opacity: 0, y: REVEAL.lift, filter: `blur(${REVEAL.blur}px)` },
  shown: { opacity: 1, y: 0, filter: "blur(0px)" },
  gone: { opacity: 0, y: -REVEAL.lift / 2, filter: `blur(${REVEAL.blur}px)` },
};

/**
 * The reveal of content anchored to a trigger. `--reveal` runs from 1 (one lift back towards the
 * trigger) to 0 (in place), and back to 0.5 as it leaves; `ANCHORED_REVEAL` turns it into a
 * shift along the side the content sits on, read from its `data-side`. The side is read live,
 * so content that flips to the other side of its trigger moves the right way.
 */
export const anchoredReveal = {
  hidden: { opacity: 0, "--reveal": 1, filter: `blur(${REVEAL.blur}px)` },
  shown: { opacity: 1, "--reveal": 0, filter: "blur(0px)" },
  gone: { opacity: 0, "--reveal": 0.5, filter: `blur(${REVEAL.blur}px)` },
};

/** The classes that turn `--reveal` into a shift away from the trigger. 8 px is REVEAL.lift. */
export const ANCHORED_REVEAL = [
  "data-[side=bottom]:translate-y-[calc(var(--reveal,0)*-8px)]",
  "data-[side=top]:translate-y-[calc(var(--reveal,0)*8px)]",
  "data-[side=right]:translate-x-[calc(var(--reveal,0)*-8px)]",
  "data-[side=left]:translate-x-[calc(var(--reveal,0)*8px)]",
  "data-[side=inline-end]:translate-x-[calc(var(--reveal,0)*-8px)]",
  "data-[side=inline-start]:translate-x-[calc(var(--reveal,0)*8px)]",
  "rtl:data-[side=inline-end]:translate-x-[calc(var(--reveal,0)*8px)]",
  "rtl:data-[side=inline-start]:translate-x-[calc(var(--reveal,0)*-8px)]",
].join(" ");
