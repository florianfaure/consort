"use client";

import * as React from "react";
import { CheckCircle, FileImage, FileText, FileZip } from "@neume-icons/react";
import { Progress } from "@/registry/consort/components/progress";

const FILES = [
  { name: "brief.pdf", size: "1.2 MB", icon: FileText, speed: 18 },
  { name: "moodboard.png", size: "4.8 MB", icon: FileImage, speed: 9 },
  { name: "assets.zip", size: "26 MB", icon: FileZip, speed: 4 },
];

/**
 * Each file waits a moment before its upload starts, showing an indeterminate bar, then fills at
 * its own pace. Once all are done, they start again.
 */
export default function ProgressFiles() {
  const [values, setValues] = React.useState<(number | null)[]>(() => FILES.map(() => null));
  const [round, setRound] = React.useState(0);
  React.useEffect(() => {
    if (values.every((v) => v === 100)) {
      const restart = window.setTimeout(() => {
        setValues(FILES.map(() => null));
        setRound((r) => r + 1);
      }, 2400);
      return () => window.clearTimeout(restart);
    }
    const tick = window.setTimeout(() => {
      setValues((current) =>
        current.map((v, i) =>
          v === null
            ? i * 2 <= Math.random() * 6
              ? 0
              : null
            : Math.min(100, v + Math.round(FILES[i].speed * (0.5 + Math.random()))),
        ),
      );
    }, 600);
    return () => window.clearTimeout(tick);
  }, [values]);

  return (
    <ul className="flex w-80 max-w-full flex-col gap-5">
      {FILES.map((file, i) => {
        const value = values[i];
        const done = value === 100;
        const Icon = done ? CheckCircle : file.icon;
        return (
          <li key={`${file.name}-${round}`} className="flex items-start gap-3">
            <Icon
              size={20}
              aria-hidden
              className={done ? "text-consort-fg" : "text-consort-fg-subtle"}
            />
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="truncate font-medium text-consort-fg">{file.name}</span>
                <span className="shrink-0 font-consort-accent text-consort-fg-muted tabular-nums">
                  {value === null ? "Waiting" : done ? file.size : `${value}%`}
                </span>
              </div>
              <Progress aria-label={`Uploading ${file.name}`} value={value} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
