"use client";

import * as React from "react";
import {
  Composer,
  ComposerContextMeter,
  ComposerDictation,
  ComposerModel,
  ComposerRecorder,
  type ComposerMessage,
} from "@/registry/consort/components/composer";
import { DropdownMenuCheckboxItem } from "@/registry/consort/components/dropdown-menu";

const MODELS = [
  { value: "fast", label: "Fast", description: "Quick answers for everyday tasks" },
  { value: "balanced", label: "Balanced", description: "Smart and quick, for most work" },
  { value: "deep", label: "Deep", description: "For the hardest problems" },
];

const LIMIT = 200_000;
const ANSWER =
  "Here is a plan: start from the smallest piece that works, show it to someone today, and let what they say decide the next step. Want me to break it down further?";

type Turn = { role: "you" | "assistant"; text: string };

/** A field for an assistant: a model, dictation, a voice message, the context used, and Stop. */
export default function ComposerAssistant() {
  const [model, setModel] = React.useState("balanced");
  const [thinking, setThinking] = React.useState(false);
  const [turns, setTurns] = React.useState<Turn[]>([]);
  const [busy, setBusy] = React.useState(false);
  const [used, setUsed] = React.useState(48_200);
  const timer = React.useRef(0);

  React.useEffect(() => () => window.clearInterval(timer.current), []);

  const stop = () => {
    window.clearInterval(timer.current);
    setBusy(false);
  };

  // The answer comes a word at a time, until it is done or stopped.
  const send = ({ text, files }: ComposerMessage) => {
    const asked = text || files.map((file) => file.name).join(", ");
    setTurns((all) => [...all, { role: "you", text: asked }, { role: "assistant", text: "" }]);
    setUsed((count) => Math.min(LIMIT, count + 900 + asked.length * 4));
    setBusy(true);
    const words = ANSWER.split(" ");
    let index = 0;
    timer.current = window.setInterval(() => {
      index += 1;
      setTurns((all) => [
        ...all.slice(0, -1),
        { role: "assistant", text: words.slice(0, index).join(" ") },
      ]);
      setUsed((count) => Math.min(LIMIT, count + 1_400));
      if (index >= words.length) stop();
    }, 70);
  };

  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      {turns.map((turn, index) =>
        turn.role === "you" ? (
          <p
            key={index}
            className="self-end rounded-consort-lg bg-consort-bg-muted px-3 py-2 text-sm text-consort-fg"
          >
            {turn.text}
          </p>
        ) : (
          <p key={index} className="px-1 text-sm leading-relaxed text-consort-fg">
            {turn.text || <span className="text-consort-fg-muted">Thinking…</span>}
          </p>
        ),
      )}
      <Composer
        aria-label="Ask the assistant"
        placeholder="Ask anything"
        emoji={false}
        busy={busy}
        onStop={stop}
        onSend={send}
        actions={
          <>
            <ComposerModel models={MODELS} value={model} onValueChange={setModel}>
              <DropdownMenuCheckboxItem
                checked={thinking}
                onCheckedChange={setThinking}
                description="Thinks longer before answering"
              >
                Extended thinking
              </DropdownMenuCheckboxItem>
            </ComposerModel>
            <ComposerContextMeter used={used} limit={LIMIT} />
            <ComposerDictation />
            <ComposerRecorder />
          </>
        }
      />
    </div>
  );
}
