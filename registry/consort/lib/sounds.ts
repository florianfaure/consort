import * as React from "react";

/**
 * Consort's sounds: one short sound per kind of gesture, so the same gesture sounds the same
 * everywhere. They are drawn in Web Audio, not played from files: nothing to download. They are
 * one family: a single round note each, that rises, falls or settles, soft and short.
 *
 * They are off until the app turns them on, with `setSounds({ enabled: true })`, usually from a
 * switch its people control. Components call `playSound` on each gesture; while sounds are off,
 * it does nothing.
 *
 * One gesture, one sound: when a press also opens a panel or turns something on, only the sound
 * that says more plays. A tap gives way to any other sound of the same gesture.
 */

export type SoundName =
  | "tap"
  | "toggleOn"
  | "toggleOff"
  | "tick"
  | "pickUp"
  | "drop"
  | "open"
  | "close"
  | "success"
  | "error"
  | "scratch";

/** What each sound is for, in the words a component would use. */
export const SOUNDS: Record<SoundName, string> = {
  tap: "A press: a button, a menu item, a tab.",
  toggleOn: "Something turned on: a switch, a checkbox, a filter.",
  toggleOff: "Something turned off.",
  tick: "One step of a value: a slider, a stepper, a wheel.",
  pickUp: "Something lifted to be dragged.",
  drop: "Something set down where it was dragged.",
  open: "A panel coming in: a dialog, a popover, a drawer.",
  close: "A panel leaving.",
  success: "Done: copied, sent, saved.",
  error: "It didn't go through.",
  scratch: "Something rubbed away: one stroke on a scratch card.",
};

export interface SoundSettings {
  /** Whether sounds play. Off until the app turns them on. */
  enabled: boolean;
  /** From 0 to 1. */
  volume: number;
}

let settings: SoundSettings = { enabled: false, volume: 1 };
const listeners = new Set<() => void>();

/** Turns sounds on or off, or sets their volume, for the whole app. */
export function setSounds(next: Partial<SoundSettings>) {
  settings = { ...settings, ...next };
  if (settings.enabled) listenForPresses();
  for (const listener of listeners) listener();
}

let listening = false;

/**
 * Presses are heard through one listener on the document, not one per button: an element with a
 * `data-sound` plays that sound when it is clicked, or pressed with Enter or Space. So a Button
 * needs no handler and stays a server component. `data-sound="off"` keeps it quiet, and so does
 * a trigger of a menu, a dialog or a section, whose panel makes the sound.
 */
/** The element whose `data-sound` answers a press on `target`, and its sound, if it has one. */
function soundFor(target: EventTarget | null) {
  const element = target instanceof Element ? target.closest<HTMLElement>("[data-sound]") : null;
  const name = element?.dataset.sound;
  if (!element || !name || name === "off" || !(name in SOUNDS)) return null;
  if (element.getAttribute("aria-disabled") === "true") return null;
  // A trigger leaves its sound to what it opens: the panel says "open", a beat later.
  if (element.hasAttribute("aria-haspopup") || element.hasAttribute("aria-expanded")) return null;
  return { element, name: name as SoundName };
}

/** A link that takes this tab to another page, where a sound played on its click is cut short. */
function leavesPage(element: Element) {
  if (!(element instanceof HTMLAnchorElement) || !element.href) return false;
  if (element.target && element.target !== "_self") return false;
  const next = new URL(element.href, location.href);
  return next.origin !== location.origin || next.pathname !== location.pathname;
}

function listenForPresses() {
  if (listening || typeof document === "undefined") return;
  listening = true;
  // A link that leaves the page sounds on the press: by its click, the page is already going,
  // and its sound with it.
  let pressed: Element | null = null;
  document.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    const sound = soundFor(event.target);
    if (!sound || !leavesPage(sound.element)) return;
    pressed = sound.element;
    playSound(sound.name);
  });
  document.addEventListener("click", (event) => {
    const sound = soundFor(event.target);
    if (sound && sound.element === pressed) {
      pressed = null;
      return;
    }
    pressed = null;
    if (sound) playSound(sound.name);
  });
}

export function getSounds(): SoundSettings {
  return settings;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const SERVER: SoundSettings = { enabled: false, volume: 1 };

/** The settings, kept in step: for the switch that turns sounds on and off. */
export function useSounds(): SoundSettings {
  return React.useSyncExternalStore(subscribe, getSounds, () => SERVER);
}

/** How loud everything is, before the app's volume: quiet, under the interface, never over it. */
const MASTER = 0.5;
/**
 * Sounds that answer the same control share one rhythm: a switch flicked on and off is one
 * gesture repeated, whichever way it goes.
 */
const FAMILY: Partial<Record<SoundName, string>> = {
  toggleOn: "toggle",
  toggleOff: "toggle",
  open: "panel",
  close: "panel",
  pickUp: "drag",
  drop: "drag",
};
const familyOf = (name: SoundName) => FAMILY[name] ?? name;
/** The shortest wait between two sounds of a family, in ms: a fast slide ticks, it doesn't buzz. */
const GAP: Record<string, number> = { tick: 45, toggle: 90, scratch: 70 };
const DEFAULT_GAP = 30;
/**
 * Pressed again and again, a sound fades instead of hammering: each one that comes within this
 * many ms of the last plays a little quieter, down to a murmur, and a pause brings it back.
 */
const STREAK_WITHIN = 400;
const STREAK_FADE = 0.75;
const STREAK_FLOOR = 0.25;
/** Ticks come in runs by nature: a slide is one gesture, not a repeat. */
const NO_STREAK = new Set<SoundName>(["tick", "scratch"]);

let context: AudioContext | null = null;
const last = new Map<string, number>();
const streak = new Map<string, number>();

/** How long after another sound a tap stays quiet, in ms: a menu opens on the press, then clicks. */
const TAP_YIELDS_FOR = 300;
let lastMeaningful = -Infinity;
/** The sound chosen for the gesture under way: the one that says the most wins. */
let pending: SoundName | null = null;
/**
 * How much a sound says, when one gesture asks for several: a tap least, then what goes away
 * (a panel closing as another opens, a filter turned off as another turns on), then the rest.
 */
const WEIGHT: Partial<Record<SoundName, number>> = { tap: 0, close: 1, toggleOff: 1 };
const weight = (name: SoundName) => WEIGHT[name] ?? 2;

/**
 * Plays a sound, if sounds are on and the page is in view. Sounds asked for by the same gesture
 * are weighed together and only the one that says the most plays: a tap gives way to the others,
 * a close to an open.
 * `force` plays it even while sounds are off: for a sound you play on purpose, like a preview of
 * the sound itself.
 */
export function playSound(name: SoundName, { force = false }: { force?: boolean } = {}) {
  if (typeof window === "undefined" || (!settings.enabled && !force)) return;
  if (document.visibilityState !== "visible" || settings.volume <= 0) return;
  if (pending) {
    if (weight(name) > weight(pending)) pending = name;
    return;
  }
  pending = name;
  // What else this gesture asks for arrives before the next microtask.
  queueMicrotask(flush);
}

function flush() {
  const name = pending;
  pending = null;
  if (!name) return;
  const now = performance.now();
  if (name === "tap" && now - lastMeaningful < TAP_YIELDS_FOR) return;
  const family = familyOf(name);
  const since = now - (last.get(family) ?? -Infinity);
  if (since < (GAP[family] ?? DEFAULT_GAP)) return;
  last.set(family, now);
  const repeats = since < STREAK_WITHIN && !NO_STREAK.has(name) ? (streak.get(family) ?? 0) + 1 : 0;
  streak.set(family, repeats);
  const fade = Math.max(STREAK_FLOOR, STREAK_FADE ** repeats);
  if (name !== "tap") lastMeaningful = now;

  try {
    context ??= new AudioContext();
  } catch {
    return;
  }
  // A browser starts audio suspended until a gesture: a sound always follows one.
  if (context.state === "suspended") void context.resume();
  renderSound(context, context.destination, name, settings.volume * fade);
}

/**
 * Draws a sound into any audio graph, from now: the live one, or an offline one to measure it.
 * Every sound passes through a soft low-pass, so none of them is sharp.
 */
export function renderSound(
  ctx: BaseAudioContext,
  destination: AudioNode,
  name: SoundName,
  volume = 1,
) {
  const out = ctx.createGain();
  out.gain.value = MASTER * volume;
  const soften = ctx.createBiquadFilter();
  soften.type = "lowpass";
  soften.frequency.value = 6000;
  out.connect(soften).connect(destination);
  RECIPES[name](ctx, out, ctx.currentTime + 0.005);
}

interface ToneOptions {
  /** Where it starts, after the sound's start, in s. */
  at?: number;
  type?: OscillatorType;
  from: number;
  /** Where its pitch glides to, over `glide` s. */
  to?: number;
  glide?: number;
  attack?: number;
  /** How long it takes to die away, in s. */
  decay: number;
  gain: number;
}

/** One note: a pitch, a quick rise, and a fall to silence. */
function tone(ctx: BaseAudioContext, out: AudioNode, t: number, options: ToneOptions) {
  const {
    at = 0,
    type = "triangle",
    from,
    to = from,
    glide,
    attack = 0.003,
    decay,
    gain,
  } = options;
  const start = t + at;
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(from, start);
  if (to !== from) osc.frequency.exponentialRampToValueAtTime(to, start + (glide ?? decay));
  const envelope = ctx.createGain();
  envelope.gain.setValueAtTime(0, start);
  envelope.gain.linearRampToValueAtTime(gain, start + attack);
  envelope.gain.exponentialRampToValueAtTime(0.0001, start + attack + decay);
  osc.connect(envelope).connect(out);
  osc.start(start);
  osc.stop(start + attack + decay + 0.02);
}

/** A little drift, so a sound played twice in a row isn't the same twice. */
const drift = (frequency: number, amount = 0.03) =>
  frequency * (1 + (Math.random() * 2 - 1) * amount);

type Recipe = (ctx: BaseAudioContext, out: AudioNode, t: number) => void;

const RECIPES: Record<SoundName, Recipe> = {
  // A light, calm tap: one round note that settles a little as it fades. Nothing else, so
  // it stays smooth.
  tap(ctx, out, t) {
    tone(ctx, out, t, {
      type: "sine",
      from: drift(580, 0.02),
      to: 440,
      glide: 0.04,
      attack: 0.005,
      decay: 0.06,
      gain: 0.3,
    });
  },
  // One round note that lifts as it sounds: the tap's family, turned up.
  toggleOn(ctx, out, t) {
    tone(ctx, out, t, {
      type: "sine",
      from: 520,
      to: 760,
      glide: 0.05,
      attack: 0.005,
      decay: 0.08,
      gain: 0.28,
    });
  },
  // The same note, sinking lower and a little quieter: a let-go, not an alarm.
  toggleOff(ctx, out, t) {
    tone(ctx, out, t, {
      type: "sine",
      from: 560,
      to: 340,
      glide: 0.06,
      attack: 0.005,
      decay: 0.08,
      gain: 0.24,
    });
  },
  // A small, soft tick: one short round note, higher than the tap so steps read apart from
  // presses, a hair different each time.
  tick(ctx, out, t) {
    tone(ctx, out, t, {
      type: "sine",
      from: drift(1500, 0.03),
      to: 1300,
      glide: 0.02,
      attack: 0.003,
      decay: 0.028,
      gain: 0.15,
    });
  },
  // A soft rise, as if lifted: one round note that swells in a little slower than a tap and
  // floats up.
  pickUp(ctx, out, t) {
    tone(ctx, out, t, {
      type: "sine",
      from: 380,
      to: 560,
      glide: 0.08,
      attack: 0.012,
      decay: 0.09,
      gain: 0.24,
    });
  },
  // Set down softly: the pick-up's note, coming back down and settling, without the thud.
  drop(ctx, out, t) {
    tone(ctx, out, t, {
      type: "sine",
      from: 520,
      to: 300,
      glide: 0.06,
      attack: 0.006,
      decay: 0.1,
      gain: 0.26,
    });
  },
  // Something unfolding: a round note that swells in slowly and rises wide, with a faint
  // octave above it, like light coming in. No air: the same family as the tap.
  open(ctx, out, t) {
    tone(ctx, out, t, {
      type: "sine",
      from: 420,
      to: 700,
      glide: 0.1,
      attack: 0.02,
      decay: 0.14,
      gain: 0.24,
    });
    tone(ctx, out, t, {
      type: "sine",
      from: 840,
      to: 1400,
      glide: 0.1,
      attack: 0.03,
      decay: 0.12,
      gain: 0.04,
    });
  },
  // The open, folding back: the same round note gliding down and closing in, a little quicker
  // and quieter, its octave fainter still.
  close(ctx, out, t) {
    tone(ctx, out, t, {
      type: "sine",
      from: 680,
      to: 420,
      glide: 0.08,
      attack: 0.012,
      decay: 0.11,
      gain: 0.22,
    });
    tone(ctx, out, t, {
      type: "sine",
      from: 1360,
      to: 840,
      glide: 0.08,
      attack: 0.015,
      decay: 0.08,
      gain: 0.03,
    });
  },
  // Done: one round note that blooms upwards and rings a little. Like the toggle's rise, but
  // higher, slower and longer, so it reads as an outcome, not a switch.
  success(ctx, out, t) {
    tone(ctx, out, t, {
      type: "sine",
      from: 660,
      to: 990,
      glide: 0.12,
      attack: 0.02,
      decay: 0.26,
      gain: 0.2,
    });
  },
  // Not through: one low round note that sinks slowly. Lower and longer than a toggle going
  // off, never sharp: a shake of the head, not an alarm.
  error(ctx, out, t) {
    tone(ctx, out, t, {
      type: "sine",
      from: 360,
      to: 230,
      glide: 0.14,
      attack: 0.015,
      decay: 0.22,
      gain: 0.26,
    });
  },
  // A soft scrape: a short breath of filtered noise, low and muffled, a little brighter or duller
  // each time, so a run of strokes sounds like grain under a coin, not like a hiss. The only sound
  // that isn't a note: rubbing has no pitch. It swells in rather than strikes, and stays under the
  // taps, since a stroke repeats many times a second.
  scratch(ctx, out, t) {
    const length = 0.07;
    const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * length), ctx.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const band = ctx.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = drift(1300, 0.15);
    band.Q.value = 0.7;
    const muffle = ctx.createBiquadFilter();
    muffle.type = "lowpass";
    muffle.frequency.value = 2200;
    const envelope = ctx.createGain();
    envelope.gain.setValueAtTime(0, t);
    envelope.gain.linearRampToValueAtTime(0.09, t + 0.018);
    envelope.gain.exponentialRampToValueAtTime(0.0001, t + length);
    noise.connect(band).connect(muffle).connect(envelope).connect(out);
    noise.start(t);
    noise.stop(t + length + 0.01);
  },
};
