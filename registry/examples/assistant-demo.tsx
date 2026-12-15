"use client";

import { Assistant, type AssistantMessage } from "@/registry/consort/blocks/assistant";

const ANSWERS: Record<string, string> = {
  "Plan a launch for next week":
    "Here's a week that keeps it calm:\n\nMonday: freeze the scope and write the one-line announcement.\nTuesday: a dry run with two people who haven't seen it.\nWednesday: fix only what they tripped on.\nThursday: ship in the morning, watch it in the afternoon.\nFriday: thank the team, and write down what to keep.\n\nWant me to turn this into tasks?",
  "Write a friendly reminder to the team":
    "Hi all, a gentle nudge: notes for Thursday's review are due tomorrow at noon. A few lines is plenty, and links are welcome. Thanks, everyone!",
  "Explain a React hook simply":
    "A hook is a function that lets a component remember something or react to something. useState keeps a value between renders; useEffect runs code after the screen updates, like fetching data. Call them at the top of your component, in the same order every time, and React keeps track of the rest.",
  "Turn my notes into an agenda":
    "Paste your notes and I'll group them into an agenda: a goal for the meeting, three to five topics with an owner and a time each, and the decisions you want to leave with.",
};

const FALLBACK =
  "Good question. I'd start with the smallest version that works, show it to someone today, and let what they say decide the next step. Want me to break it down further?";

const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(new DOMException("Stopped", "AbortError"));
    });
  });

/** A pretend model: a moment to think, then its answer a word or two at a time. */
async function* ask(messages: AssistantMessage[], { signal }: { signal: AbortSignal }) {
  const question = messages[messages.length - 1].text;
  const text = ANSWERS[question] ?? FALLBACK;
  await wait(700, signal);
  for (const piece of text.match(/\S+\s*/g) ?? []) {
    await wait(35 + Math.random() * 45, signal);
    yield piece;
  }
}

export function AssistantDemo() {
  return <Assistant onAsk={ask} />;
}
