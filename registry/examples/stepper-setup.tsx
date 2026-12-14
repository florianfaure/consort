"use client";

import * as React from "react";
import { Button } from "@/registry/consort/ui/button";
import { Step, Stepper } from "@/registry/consort/components/stepper";

const TASKS = [
  { title: "Create a project", description: "Name it and pick where its data lives." },
  { title: "Invite your team", description: "They get an email and join in one click." },
  { title: "Connect a domain", description: "Point a DNS record at us; it takes a few minutes." },
  { title: "Go live", description: "Publish, and share the link." },
];

/** A setup guide, upright: no going back, only the next task to do. */
export default function StepperSetup() {
  const [step, setStep] = React.useState(1);
  const done = step >= TASKS.length;
  return (
    <div className="flex w-full max-w-80 flex-col gap-6">
      <Stepper aria-label="Set up your workspace" value={step} orientation="vertical">
        {TASKS.map((task) => (
          <Step key={task.title} title={task.title} description={task.description} />
        ))}
      </Stepper>
      <Button
        variant={done ? "secondary" : "primary"}
        className="self-start"
        onClick={() => setStep(done ? 0 : step + 1)}
      >
        {done ? "Start again" : `Mark “${TASKS[step].title}” done`}
      </Button>
    </div>
  );
}
