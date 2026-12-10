import {
  AlertTriangleSolid,
  CheckCircleSolid,
  DiscordSolid,
  FigmaSolid,
  GithubSolid,
  NotionSolid,
  PauseCircleSolid,
  XCircleSolid,
} from "@neume-icons/react";
import { Badge, type BadgeProps } from "@/registry/consort/ui/badge";

const integrations: {
  name: string;
  logo: React.ReactElement;
  detail: string;
  status: string;
  tone: BadgeProps["tone"];
  icon: React.ReactElement;
}[] = [
  {
    name: "GitHub",
    logo: <GithubSolid size={16} />,
    detail: "Synced 2 minutes ago",
    status: "Connected",
    tone: "positive",
    icon: <CheckCircleSolid />,
  },
  {
    name: "Figma",
    logo: <FigmaSolid size={16} />,
    detail: "Token expires in 3 days",
    status: "Expiring",
    tone: "warning",
    icon: <AlertTriangleSolid />,
  },
  {
    name: "Notion",
    logo: <NotionSolid size={16} />,
    detail: "Last sync failed",
    status: "Error",
    tone: "negative",
    icon: <XCircleSolid />,
  },
  {
    name: "Discord",
    logo: <DiscordSolid size={16} />,
    detail: "Paused by Ada",
    status: "Paused",
    tone: "neutral",
    icon: <PauseCircleSolid />,
  },
];

/** Integrations with their status: a filled icon before the words tells them apart at a glance. */
export default function BadgeIntegrations() {
  return (
    <ul className="w-full max-w-sm divide-y divide-consort-border text-sm">
      {integrations.map((integration) => (
        <li key={integration.name} className="flex items-center gap-3 py-2.5">
          <span
            aria-hidden
            className="grid size-8 shrink-0 place-items-center rounded-consort-sm bg-consort-bg-muted text-consort-fg"
          >
            {integration.logo}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium text-consort-fg">{integration.name}</p>
            <p className="truncate text-xs text-consort-fg-subtle">{integration.detail}</p>
          </div>
          <Badge tone={integration.tone} icon={integration.icon}>
            {integration.status}
          </Badge>
        </li>
      ))}
    </ul>
  );
}
