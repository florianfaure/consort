"use client";

import * as React from "react";
import { useHaptic } from "@/registry/consort/hooks/use-haptic";

/** The other common technique: a fresh hidden switch in <head>, clicked, then removed. */
function headSwitchTick() {
  const label = document.createElement("label");
  label.setAttribute("aria-hidden", "true");
  label.style.display = "none";
  const input = document.createElement("input");
  input.type = "checkbox";
  input.setAttribute("switch", "");
  label.appendChild(input);
  document.head.appendChild(label);
  label.click();
  label.remove();
}

const subscribeNothing = () => () => {};

function readEnvironment() {
  const input = document.createElement("input");
  return JSON.stringify({
    "navigator.vibrate": "vibrate" in navigator ? "yes" : "no",
    "input.switch supported": "switch" in input ? "yes" : "no",
    "touch points": String(navigator.maxTouchPoints),
    "user agent": navigator.userAgent,
  });
}

function Row({ title, hint, children }: { title: string; hint: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3 rounded-consort-xl bg-consort-bg-subtle p-5 shadow-[inset_0_0_0_1px_var(--consort-border)]">
      <div>
        <h2 className="font-semibold">{title}</h2>
        <p className="mt-1 text-sm text-consort-fg-muted">{hint}</p>
      </div>
      {children}
    </section>
  );
}

const button =
  "rounded-full bg-consort-bg-inverse px-5 py-3 text-sm font-medium text-consort-fg-inverse active:scale-[0.97] transition-transform";

export function HapticsLab() {
  const tick = useHaptic();
  const [log, setLog] = React.useState<string[]>([]);
  const lastStep = React.useRef<number | null>(null);

  const note = (line: string) =>
    setLog((previous) => [`${new Date().toLocaleTimeString()} · ${line}`, ...previous].slice(0, 8));

  // Read once on the client; a string snapshot stays stable between renders.
  const env = JSON.parse(
    React.useSyncExternalStore(subscribeNothing, readEnvironment, () => "{}"),
  ) as Record<string, string>;

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-4 px-4 py-10">
      <header>
        <p className="font-pixel text-xs text-consort-fg-subtle">Lab</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">Haptics</h1>
        <p className="mt-2 text-sm text-consort-fg-muted">
          Try each row on your phone and note which ones you feel.
        </p>
      </header>

      <Row title="1. A real switch" hint="Tap it with your finger. If you feel nothing here, this device plays no switch haptics at all.">
        <label className="flex items-center gap-3 text-sm">
          {/* @ts-expect-error `switch` is a Safari attribute not yet in React's types. */}
          <input type="checkbox" switch="" className="size-6" />
          Native switch
        </label>
      </Row>

      <Row title="2. Tick on tap" hint="The hook, called from a click: a real user gesture.">
        <button type="button" className={button} onClick={() => (tick(), note("2 · tap"))}>
          Tap me
        </button>
      </Row>

      <Row title="3. Tick on tap, head switch" hint="The other technique, also from a click.">
        <button type="button" className={button} onClick={() => (headSwitchTick(), note("3 · tap"))}>
          Tap me
        </button>
      </Row>

      <Row title="4. Tick while dragging" hint="Slide your finger across the bar: a tick every 40 px, like the Segmented Control does.">
        <div
          className="flex h-16 touch-none items-center justify-center rounded-full bg-consort-bg-muted text-sm text-consort-fg-subtle select-none"
          onPointerDown={(event) => {
            lastStep.current = Math.floor(event.clientX / 40);
          }}
          onPointerMove={(event) => {
            if (lastStep.current === null) return;
            const step = Math.floor(event.clientX / 40);
            if (step !== lastStep.current) {
              lastStep.current = step;
              tick();
              note(`4 · drag step ${step}`);
            }
          }}
          onPointerUp={() => {
            lastStep.current = null;
          }}
          onPointerCancel={() => {
            lastStep.current = null;
          }}
        >
          Slide here
        </div>
      </Row>

      <Row title="5. Tick on release" hint="Press, slide, then lift your finger: one tick when you let go.">
        <div
          className="flex h-16 touch-none items-center justify-center rounded-full bg-consort-bg-muted text-sm text-consort-fg-subtle select-none"
          onPointerUp={() => (tick(), note("5 · release"))}
        >
          Press, slide, release
        </div>
      </Row>

      <Row title="Device" hint="Send me a screenshot of this box along with what you felt.">
        <dl className="grid gap-1 font-mono text-xs break-all">
          {Object.entries(env).map(([key, value]) => (
            <div key={key}>
              <dt className="inline text-consort-fg-subtle">{key}: </dt>
              <dd className="inline">{value}</dd>
            </div>
          ))}
        </dl>
        <ol className="font-mono text-xs text-consort-fg-muted">
          {log.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ol>
      </Row>
    </main>
  );
}
