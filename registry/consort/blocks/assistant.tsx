"use client";

import * as React from "react";
import {
  Calendar,
  Code,
  Lightbulb,
  Pencil,
  Plus,
  RotateCcw,
  ThumbsDown,
  ThumbsDownSolid,
  ThumbsUp,
  ThumbsUpSolid,
  WandSparkles,
} from "@neume-icons/react";
import { cn } from "@/lib/utils";
import {
  ChatBubble,
  ChatGroup,
  ChatThread,
  ChatTyping,
} from "@/registry/consort/components/chat-thread";
import {
  Composer,
  ComposerModel,
  type ComposerMessage,
} from "@/registry/consort/components/composer";
import { CopyButton } from "@/registry/consort/components/copy-button";
import { Reveal } from "@/registry/consort/components/reveal";
import { Toggle } from "@/registry/consort/components/toggle";
import { Button } from "@/registry/consort/ui/button";
import { PixelGlow } from "@/registry/consort/ui/pixel-glow";

/** A turn of the conversation, as `onAsk` reads it. */
export type AssistantMessage = { role: "user" | "assistant"; text: string };

/** What to ask first, on an empty conversation: a press sends it. */
const SUGGESTIONS = [
  { icon: Lightbulb, text: "Plan a launch for next week" },
  { icon: Pencil, text: "Write a friendly reminder to the team" },
  { icon: Code, text: "Explain a React hook simply" },
  { icon: Calendar, text: "Turn my notes into an agenda" },
];

const MODELS = [
  { value: "quick", label: "Quick", description: "Fast answers for everyday asks" },
  { value: "deep", label: "Deep", description: "Takes longer, thinks it through" },
];

type Turn = {
  id: number;
  role: AssistantMessage["role"];
  text: string;
  /** Still arriving. */
  streaming?: boolean;
  /** Stopped before its end. */
  stopped?: boolean;
  /** It couldn't be written. */
  failed?: boolean;
  rating?: "up" | "down";
};

export interface AssistantProps extends Omit<React.ComponentProps<"section">, "children"> {
  /**
   * Answers the conversation, ending with the question just asked, a piece at a time: return an
   * async iterable of text chunks, such as a stream from your model. Stop when `signal` aborts.
   * Throw to show that the answer couldn't be written.
   */
  onAsk: (
    messages: AssistantMessage[],
    options: { model: string; signal: AbortSignal },
  ) => AsyncIterable<string>;
}

/**
 * An assistant in a panel: a greeting with things to ask, then the conversation, and the field
 * to write in. Answers arrive a piece at a time behind a small caret, and the field's button
 * stops them. Each finished answer can be copied, asked again, or rated. The conversation is
 * Consort's Chat Thread: it follows the answer down as it grows, fades at its edges, and offers
 * the way back down when you scroll up.
 *
 * A block: its words, suggestions and models are written here, to be edited in place; wire
 * `onAsk` to your model.
 */
export function Assistant({ onAsk, className, ...props }: AssistantProps) {
  const heading = React.useId();
  const [turns, setTurns] = React.useState<Turn[]>([]);
  const [model, setModel] = React.useState(MODELS[0].value);
  const [busy, setBusy] = React.useState(false);
  const controller = React.useRef<AbortController | null>(null);
  const nextId = React.useRef(1);

  React.useEffect(() => () => controller.current?.abort(), []);

  const update = (id: number, change: Partial<Turn> | ((turn: Turn) => Partial<Turn>)) =>
    setTurns((all) =>
      all.map((turn) =>
        turn.id === id
          ? { ...turn, ...(typeof change === "function" ? change(turn) : change) }
          : turn,
      ),
    );

  /** Writes the answer to `history` into the turn `id`, as it arrives. */
  async function answer(id: number, history: AssistantMessage[]) {
    controller.current?.abort();
    const current = new AbortController();
    controller.current = current;
    setBusy(true);
    try {
      for await (const chunk of onAsk(history, { model, signal: current.signal })) {
        if (current.signal.aborted) break;
        update(id, (turn) => ({ text: turn.text + chunk }));
      }
      update(id, { streaming: false });
    } catch {
      update(
        id,
        current.signal.aborted ? { streaming: false } : { streaming: false, failed: true },
      );
    } finally {
      if (controller.current === current) {
        controller.current = null;
        setBusy(false);
      }
    }
  }

  function ask(text: string) {
    const question = text.trim();
    if (!question || busy) return;
    const history: AssistantMessage[] = [
      ...turns.filter((turn) => !turn.failed).map(({ role, text: said }) => ({ role, text: said })),
      { role: "user", text: question },
    ];
    const id = nextId.current++;
    const answerId = nextId.current++;
    setTurns((all) => [
      ...all,
      { id, role: "user", text: question },
      { id: answerId, role: "assistant", text: "", streaming: true },
    ]);
    void answer(answerId, history);
  }

  function again(id: number) {
    const index = turns.findIndex((turn) => turn.id === id);
    const history = turns
      .slice(0, index)
      .filter((turn) => !turn.failed)
      .map(({ role, text }) => ({ role, text }));
    update(id, { text: "", streaming: true, stopped: false, failed: false, rating: undefined });
    void answer(id, history);
  }

  function stop() {
    const current = controller.current;
    if (!current) return;
    current.abort();
    setTurns((all) =>
      all.map((turn) => (turn.streaming ? { ...turn, streaming: false, stopped: true } : turn)),
    );
  }

  function restart() {
    controller.current?.abort();
    setTurns([]);
  }

  const lastAnswer = [...turns].reverse().find((turn) => turn.role === "assistant")?.id;

  return (
    <section
      data-slot="assistant"
      aria-labelledby={heading}
      className={cn(
        "mx-auto flex h-[36rem] w-full max-w-2xl flex-col overflow-hidden rounded-consort-xl bg-consort-bg shadow-[0_0_0_1px_var(--consort-border)]",
        className,
      )}
      {...props}
    >
      <header className="flex items-center gap-3 px-4 py-3 shadow-[inset_0_-1px_0_var(--consort-border)]">
        <Mark />
        <div className="flex min-w-0 flex-1 flex-col text-sm leading-5">
          <h2 id={heading} className="font-medium text-consort-fg">
            Assistant
          </h2>
          <span className="text-xs text-consort-fg-muted">
            {busy ? "Writing…" : "Answers from your workspace"}
          </span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          icon={<Plus />}
          label="New conversation"
          aria-disabled={turns.length === 0 || undefined}
          onClick={() => turns.length > 0 && restart()}
        />
      </header>

      {turns.length === 0 ? (
        <Greeting onPick={ask} />
      ) : (
        <ChatThread aria-label="Conversation with the assistant" className="flex-1">
          {turns.map((turn) =>
            turn.role === "user" ? (
              <ChatGroup key={turn.id} side="end">
                <ChatBubble>{turn.text}</ChatBubble>
              </ChatGroup>
            ) : (
              <Answer
                key={turn.id}
                turn={turn}
                last={turn.id === lastAnswer}
                onAgain={() => again(turn.id)}
                onRate={(rating) => update(turn.id, { rating })}
              />
            ),
          )}
        </ChatThread>
      )}

      <div className="p-3 pt-0">
        <Composer
          aria-label="Ask the assistant"
          placeholder="Ask anything"
          emoji={false}
          busy={busy}
          onStop={stop}
          onSend={({ text }: ComposerMessage) => ask(text)}
          actions={<ComposerModel models={MODELS} value={model} onValueChange={setModel} />}
        />
      </div>
    </section>
  );
}

/** The assistant's mark: a wand on a soft tile. */
function Mark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-consort-md bg-consort-bg-muted text-consort-fg",
        className,
      )}
    >
      <WandSparkles size={16} />
    </span>
  );
}

/** The empty conversation: a word of welcome, and things to ask, a press away. */
function Greeting({ onPick }: { onPick: (text: string) => void }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 overflow-y-auto p-6">
      <Reveal trigger="load" className="flex flex-col items-center gap-3 text-center">
        <Mark className="size-10 rounded-consort-lg [&_svg]:size-5" />
        <p className="text-xl font-semibold tracking-tight text-consort-fg">
          What are we working on?
        </p>
        <p className="max-w-xs text-sm text-pretty text-consort-fg-muted">
          Ask about your projects and notes, or start from one of these.
        </p>
      </Reveal>
      <ul className="grid w-full max-w-md gap-2 sm:grid-cols-2">
        {SUGGESTIONS.map(({ icon: Icon, text }, index) => (
          <Reveal key={text} trigger="load" order={index + 1} render={<li />} className="flex">
            {/*
              Hand-drawn rather than a Button: a suggestion is a card of words that wraps, with
              its icon above, not a single line.
            */}
            <button
              type="button"
              data-sound="tap"
              onClick={() => onPick(text)}
              className={cn(
                "relative isolate flex flex-1 cursor-consort-pointer flex-col items-start gap-2 rounded-consort-lg p-3 text-start text-sm text-consort-fg",
                "shadow-[0_0_0_1px_var(--consort-border)] transition-[background-color,scale] duration-150 ease-consort-out",
                "hover:bg-consort-bg-subtle active:scale-[0.98] motion-reduce:active:scale-100",
                "outline-2 outline-offset-2 outline-transparent focus-visible:outline-consort-ring",
              )}
            >
              <PixelGlow strength={0.11} />
              <Icon size={16} aria-hidden className="text-consort-fg-muted" />
              {text}
            </button>
          </Reveal>
        ))}
      </ul>
    </div>
  );
}

interface AnswerProps {
  turn: Turn;
  /** The latest answer keeps its actions in view; the earlier ones show them on hover. */
  last: boolean;
  onAgain: () => void;
  onRate: (rating: Turn["rating"]) => void;
}

/** An answer: the mark, the words as they arrive, and what can be done with them once done. */
function Answer({ turn, last, onAgain, onRate }: AnswerProps) {
  const waiting = turn.streaming && !turn.text;
  const done = !turn.streaming && !turn.failed && turn.text !== "";
  return (
    <div data-slot="assistant-answer" className="group/answer flex items-start gap-3">
      <Mark className="mt-0.5 size-7" />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        {waiting ? (
          <ChatTyping />
        ) : (
          <p className="pt-1 text-sm leading-relaxed text-pretty whitespace-pre-wrap text-consort-fg">
            {turn.text}
            {/* A caret, a pixel wide, at the end of what has arrived. */}
            {turn.streaming && (
              <span
                aria-hidden
                className="ms-0.5 inline-block h-[1.1em] w-[0.45em] translate-y-[0.2em] animate-pulse bg-consort-fg motion-reduce:animate-none"
              />
            )}
          </p>
        )}
        {turn.stopped && <p className="text-xs text-consort-fg-muted">Stopped</p>}
        {turn.failed && (
          <p className="text-sm text-consort-fg-negative">
            That answer couldn’t be written. Ask again in a moment.
          </p>
        )}
        {(done || turn.failed) && (
          <div
            className={cn(
              "-ms-2 flex items-center gap-0.5 transition-opacity duration-150",
              !last &&
                "opacity-0 group-hover/answer:opacity-100 focus-within:opacity-100 [@media(hover:none)]:opacity-100",
            )}
          >
            {done && <CopyButton value={turn.text} label="Copy the answer" size="sm" />}
            <Button
              variant="ghost"
              size="sm"
              icon={<RotateCcw />}
              label="Ask again"
              onClick={onAgain}
            />
            {done && (
              <>
                <Toggle
                  size="sm"
                  icon={<ThumbsUp />}
                  pressedIcon={<ThumbsUpSolid />}
                  label="Good answer"
                  pressed={turn.rating === "up"}
                  onPressedChange={(on) => onRate(on ? "up" : undefined)}
                />
                <Toggle
                  size="sm"
                  icon={<ThumbsDown />}
                  pressedIcon={<ThumbsDownSolid />}
                  label="Bad answer"
                  pressed={turn.rating === "down"}
                  onPressedChange={(on) => onRate(on ? "down" : undefined)}
                />
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
