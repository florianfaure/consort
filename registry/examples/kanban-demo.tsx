"use client";

import * as React from "react";
import {
  AlertCircleSolid,
  CheckCircleSolid,
  ChevronDown,
  ChevronsUp,
  CircleDashed,
  Equal,
  MoreHorizontal,
  Progress,
  Tag,
  UserCircle,
} from "@neume-icons/react";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/registry/consort/components/dropdown-menu";
import { Kanban, KanbanCard, KanbanColumn } from "@/registry/consort/components/kanban";
import { Tooltip } from "@/registry/consort/components/tooltip";
import { Avatar } from "@/registry/consort/ui/avatar";
import { Badge } from "@/registry/consort/ui/badge";
import { FieldButton } from "@/registry/consort/ui/field-button";

// ── The workspace ──────────────────────────────────────────────────────────────────────────────

const STATUSES = [
  { id: "backlog", title: "Backlog", icon: <CircleDashed className="text-consort-fg-subtle" /> },
  { id: "doing", title: "In progress", icon: <Progress className="text-consort-fg-warning" /> },
  { id: "done", title: "Done", icon: <CheckCircleSolid className="text-consort-fg-positive" /> },
] as const;
type Status = (typeof STATUSES)[number]["id"];

const PRIORITIES = [
  { id: "none", title: "No priority", icon: <MoreHorizontal className="text-consort-fg-subtle" /> },
  {
    id: "urgent",
    title: "Urgent",
    icon: <AlertCircleSolid className="text-consort-fg-negative" />,
  },
  { id: "high", title: "High", icon: <ChevronsUp className="text-consort-fg-muted" /> },
  { id: "medium", title: "Medium", icon: <Equal className="text-consort-fg-muted" /> },
  { id: "low", title: "Low", icon: <ChevronDown className="text-consort-fg-muted" /> },
] as const;
type Priority = (typeof PRIORITIES)[number]["id"];

const LABELS = [
  { id: "bug", title: "Bug", tone: "negative" },
  { id: "feature", title: "Feature", tone: "positive" },
  { id: "polish", title: "Polish", tone: "warning" },
  { id: "docs", title: "Docs", tone: "neutral" },
] as const;
type Label = (typeof LABELS)[number]["id"];

const PEOPLE = ["Ada", "Bruno", "Chloe", "Dev", "Elena", "Felix"];

type Issue = {
  id: string;
  title: string;
  priority: Priority;
  labels: Label[];
  assignee: string | null;
};

const ISSUES: Record<Status, Issue[]> = {
  backlog: [
    {
      id: "CON-52",
      title: "Kanban: drag between boards",
      priority: "low",
      labels: ["feature"],
      assignee: null,
    },
    {
      id: "CON-49",
      title: "Draw the pipette icon in Neume",
      priority: "none",
      labels: ["polish"],
      assignee: "Chloe",
    },
    {
      id: "CON-46",
      title: "Write the Kanban docs",
      priority: "medium",
      labels: ["docs"],
      assignee: "Ada",
    },
    {
      id: "CON-47",
      title: "Theming guide for dark brands",
      priority: "medium",
      labels: ["docs"],
      assignee: null,
    },
  ],
  doing: [
    {
      id: "CON-44",
      title: "Carousel stalls on a hidden tab",
      priority: "urgent",
      labels: ["bug"],
      assignee: "Felix",
    },
    {
      id: "CON-38",
      title: "Color Picker: swatch inks",
      priority: "high",
      labels: ["polish", "feature"],
      assignee: "Elena",
    },
    { id: "CON-39", title: "Marquee prototype", priority: "low", labels: [], assignee: "Bruno" },
  ],
  done: [
    {
      id: "CON-35",
      title: "Ship the Rating",
      priority: "medium",
      labels: ["feature"],
      assignee: "Dev",
    },
  ],
};

// ── A field of a card ──────────────────────────────────────────────────────────────────────────

type Field = "status" | "priority" | "assignee" | "labels";

/** The key that opens each field's menu while its card has the focus, as in Linear. */
const SHORTCUTS: Record<string, Field> = { s: "status", p: "priority", a: "assignee", l: "labels" };
const KEY_OF = (field: Field) =>
  Object.keys(SHORTCUTS)
    .find((key) => SHORTCUTS[key] === field)
    ?.toUpperCase();

/**
 * A field of a card and its menu. The trigger is a component that shows the value: a Field
 * Button for an icon or an avatar, a Badge rendered as a button for a label. Each answers the
 * pointer in its own way, so no ground is laid over the value.
 */
function FieldMenu({
  id,
  field,
  open,
  onOpen,
  card,
  label,
  tooltip,
  trigger,
  children,
}: {
  /** Which trigger this is: a field may have several, one per label. */
  id: string;
  field: Field;
  open: string | null;
  onOpen: (id: string | null) => void;
  /** The card, to give it the focus back when its menu was opened from it. */
  card: () => HTMLElement | null;
  label: string;
  tooltip: string;
  trigger: React.ReactElement;
  children: React.ReactNode;
}) {
  return (
    <DropdownMenu open={open === id} onOpenChange={(next) => onOpen(next ? id : null)}>
      <Tooltip label={tooltip} shortcut={KEY_OF(field)}>
        <DropdownMenuTrigger aria-label={label} render={trigger} />
      </Tooltip>
      <DropdownMenuContent className="min-w-48" finalFocus={() => card() ?? true}>
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// ── A card ─────────────────────────────────────────────────────────────────────────────────────

function IssueCard({
  issue,
  status,
  onChange,
  onMove,
}: {
  issue: Issue;
  status: Status;
  onChange: (issue: Issue) => void;
  onMove: (status: Status) => void;
}) {
  const [open, setOpen] = React.useState<string | null>(null);
  // Opened from the card with a key, a menu gives the focus back to the card; from its field,
  // to its field.
  const fromCard = React.useRef(false);
  const card = () =>
    fromCard.current
      ? document.querySelector<HTMLElement>(`[data-kanban-card="${issue.id}"]`)
      : null;
  const onOpen = (id: string | null, viaCard = false) => {
    if (id) fromCard.current = viaCard;
    setOpen(id);
  };

  const current = STATUSES.find((each) => each.id === status)!;
  const priority = PRIORITIES.find((each) => each.id === issue.priority)!;
  const labels = LABELS.filter((each) => issue.labels.includes(each.id));
  const shared = { open, onOpen, card };

  const labelItems = (
    <DropdownMenuGroup>
      <DropdownMenuLabel>Labels</DropdownMenuLabel>
      {LABELS.map((each) => (
        <DropdownMenuCheckboxItem
          key={each.id}
          checked={issue.labels.includes(each.id)}
          onCheckedChange={(checked) =>
            onChange({
              ...issue,
              labels: checked
                ? LABELS.map((label) => label.id).filter(
                    (id) => id === each.id || issue.labels.includes(id),
                  )
                : issue.labels.filter((id) => id !== each.id),
            })
          }
        >
          {each.title}
        </DropdownMenuCheckboxItem>
      ))}
    </DropdownMenuGroup>
  );

  return (
    <KanbanCard
      id={issue.id}
      label={issue.title}
      className="flex flex-col gap-1.5 p-2.5"
      onKeyDown={(event) => {
        const field = SHORTCUTS[event.key.toLowerCase()];
        const lifted = event.currentTarget.hasAttribute("data-lifted");
        if (!field || lifted || event.target !== event.currentTarget) return;
        if (event.metaKey || event.ctrlKey || event.altKey) return;
        event.preventDefault();
        // The labels open from the first one, or from the button that adds one.
        const id = field === "labels" ? `labels:${labels[0]?.id ?? "add"}` : field;
        onOpen(id, true);
      }}
    >
      <div className="flex h-6 items-center justify-between gap-2">
        <span className="font-mono text-xs text-consort-fg-muted">{issue.id}</span>
        <FieldMenu
          {...shared}
          id="assignee"
          field="assignee"
          label={issue.assignee ? `Assignee: ${issue.assignee}` : "Assign"}
          tooltip={issue.assignee ? `Assigned to ${issue.assignee}` : "Assign"}
          // The avatar sits in a round button: under the pointer, a ring of tint around it.
          trigger={
            <FieldButton size="sm" className="-me-1 rounded-full">
              {issue.assignee ? (
                <span className="flex">
                  <Avatar
                    src={`/avatars/${issue.assignee.toLowerCase()}.svg`}
                    name={issue.assignee}
                    size="sm"
                    className="size-5"
                  />
                </span>
              ) : (
                <UserCircle />
              )}
            </FieldButton>
          }
        >
          <DropdownMenuRadioGroup
            value={issue.assignee ?? ""}
            onValueChange={(assignee: string) => onChange({ ...issue, assignee: assignee || null })}
          >
            <DropdownMenuRadioItem value="" closeOnClick icon={<UserCircle />}>
              No assignee
            </DropdownMenuRadioItem>
            <DropdownMenuSeparator />
            {PEOPLE.map((person) => (
              <DropdownMenuRadioItem
                key={person}
                value={person}
                closeOnClick
                icon={
                  <span className="flex">
                    <Avatar
                      src={`/avatars/${person.toLowerCase()}.svg`}
                      name={person}
                      size="sm"
                      className="size-4"
                    />
                  </span>
                }
              >
                {person}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </FieldMenu>
      </div>

      <div className="flex items-start gap-1">
        <FieldMenu
          {...shared}
          id="status"
          field="status"
          label={`Status: ${current.title}`}
          tooltip="Change status"
          trigger={
            <FieldButton size="sm" className="-ms-1">
              {current.icon}
            </FieldButton>
          }
        >
          <DropdownMenuGroup>
            <DropdownMenuLabel>Status</DropdownMenuLabel>
            <DropdownMenuRadioGroup value={status} onValueChange={(next: Status) => onMove(next)}>
              {STATUSES.map((each) => (
                <DropdownMenuRadioItem key={each.id} value={each.id} closeOnClick icon={each.icon}>
                  {each.title}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuGroup>
        </FieldMenu>
        <span className="py-0.5 leading-5 font-medium">{issue.title}</span>
      </div>

      <div className="flex flex-wrap items-center gap-1">
        <FieldMenu
          {...shared}
          id="priority"
          field="priority"
          label={`Priority: ${priority.title}`}
          tooltip="Change priority"
          trigger={
            <FieldButton size="sm" className="-ms-1">
              {priority.icon}
            </FieldButton>
          }
        >
          <DropdownMenuGroup>
            <DropdownMenuLabel>Priority</DropdownMenuLabel>
            <DropdownMenuRadioGroup
              value={issue.priority}
              onValueChange={(next: Priority) => onChange({ ...issue, priority: next })}
            >
              {PRIORITIES.map((each) => (
                <DropdownMenuRadioItem key={each.id} value={each.id} closeOnClick icon={each.icon}>
                  {each.title}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuGroup>
        </FieldMenu>
        {labels.length > 0 ? (
          // Each label is a badge that opens the labels' menu, under itself.
          labels.map((each) => (
            <FieldMenu
              {...shared}
              key={each.id}
              id={`labels:${each.id}`}
              field="labels"
              label={`Label: ${each.title}. Change labels`}
              tooltip="Change labels"
              trigger={
                <Badge tone={each.tone} render={<button type="button" />}>
                  {each.title}
                </Badge>
              }
            >
              {labelItems}
            </FieldMenu>
          ))
        ) : (
          <FieldMenu
            {...shared}
            id="labels:add"
            field="labels"
            label="Add labels"
            tooltip="Add labels"
            trigger={
              <FieldButton size="sm">
                <Tag />
              </FieldButton>
            }
          >
            {labelItems}
          </FieldMenu>
        )}
      </div>
    </KanbanCard>
  );
}

// ── The board ──────────────────────────────────────────────────────────────────────────────────

/**
 * A sprint board in the manner of Linear: issues to move between three statuses by mouse, finger
 * or keyboard, and fields to change on the card itself, from their menus or with S, P, A and L.
 */
export function KanbanDemo() {
  const [columns, setColumns] = React.useState(ISSUES);
  // A card moved by its status menu is a new element in its new column: it takes the focus.
  const refocus = React.useRef<string | null>(null);

  React.useEffect(() => {
    if (!refocus.current) return;
    document.querySelector<HTMLElement>(`[data-kanban-card="${refocus.current}"]`)?.focus();
    refocus.current = null;
  });

  const update = (status: Status, issue: Issue) =>
    setColumns((all) => ({
      ...all,
      [status]: all[status].map((each) => (each.id === issue.id ? issue : each)),
    }));

  const move = (from: Status, issue: Issue, to: Status) => {
    if (from === to) return;
    setColumns((all) => ({
      ...all,
      [from]: all[from].filter((each) => each.id !== issue.id),
      [to]: [issue, ...all[to]],
    }));
    refocus.current = issue.id;
  };

  return (
    <Kanban
      aria-label="Sprint board"
      value={columns}
      onValueChange={(next) => setColumns(next as Record<Status, Issue[]>)}
      getItemId={(issue) => issue.id}
      className="h-[27rem] w-full"
    >
      {STATUSES.map((status) => (
        <KanbanColumn
          key={status.id}
          id={status.id}
          className="w-auto min-w-48 flex-1"
          title={
            <span className="flex items-center gap-2">
              {React.cloneElement(status.icon, { size: 16 })}
              {status.title}
            </span>
          }
        >
          {columns[status.id].map((issue) => (
            <IssueCard
              key={issue.id}
              issue={issue}
              status={status.id}
              onChange={(next) => update(status.id, next)}
              onMove={(to) => move(status.id, issue, to)}
            />
          ))}
        </KanbanColumn>
      ))}
    </Kanban>
  );
}
