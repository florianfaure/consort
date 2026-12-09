// Shapes shared by the docs playgrounds. Examples are rendered on the site and never installed.

export type Knob = {
  key: string;
  label: string;
  options: { value: string; label: string }[];
};

export type PlaygroundState = Record<string, string>;

/** Server-safe description of a playground: its knobs, their defaults, and the code they produce. */
export type Playground = {
  knobs: Knob[];
  defaults: PlaygroundState;
  code: (state: PlaygroundState) => string;
};

/** A stable key for one combination of knob values, in knob order. */
export function stateKey(knobs: Knob[], state: PlaygroundState) {
  return knobs.map((knob) => state[knob.key]).join("|");
}

/** Every combination of knob values, so each snippet can be highlighted at build time. */
export function allStates(knobs: Knob[]): PlaygroundState[] {
  return knobs.reduce<PlaygroundState[]>(
    (states, knob) =>
      states.flatMap((state) =>
        knob.options.map((option) => ({ ...state, [knob.key]: option.value })),
      ),
    [{}],
  );
}
