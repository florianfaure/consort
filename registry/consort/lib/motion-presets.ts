/**
 * Consort's shared motion. Components import from here so the same gesture means the same
 * thing everywhere.
 *
 * REVEAL is how content appears: it rises a few pixels, unblurs and fades in, quickly at first
 * and settling softly. Content that leaves does the reverse, faster, and keeps rising: the eye
 * follows one direction of travel instead of two.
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
