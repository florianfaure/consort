import {
  AlertTriangleSolid,
  CheckCircleSolid,
  PauseCircleSolid,
  XCircleSolid,
} from "@neume-icons/react";
import { Badge, type BadgeProps } from "@/registry/consort/ui/badge";
import type { PlaygroundState } from "@/registry/examples/types";

type Tone = NonNullable<BadgeProps["tone"]>;

const WORDS: Record<Tone, string> = {
  neutral: "Draft",
  positive: "Paid",
  warning: "Due soon",
  negative: "Overdue",
};

const ICONS: Record<Tone, React.ReactElement> = {
  neutral: <PauseCircleSolid />,
  positive: <CheckCircleSolid />,
  warning: <AlertTriangleSolid />,
  negative: <XCircleSolid />,
};

export function BadgeDemo({ state }: { state: PlaygroundState }) {
  const tone = state.tone as Tone;
  return (
    <Badge tone={tone} icon={state.icon === "on" ? ICONS[tone] : undefined}>
      {WORDS[tone]}
    </Badge>
  );
}
