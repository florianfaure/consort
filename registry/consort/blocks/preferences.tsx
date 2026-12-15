"use client";

import * as React from "react";
import { Check, Monitor, Moon, Sun } from "@neume-icons/react";
import { cn } from "@/lib/utils";
import { Collapsible, CollapsiblePanel } from "@/registry/consort/components/collapsible";
import { Reveal } from "@/registry/consort/components/reveal";
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/registry/consort/components/segmented-control";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/registry/consort/components/select";
import { Slider } from "@/registry/consort/components/slider";
import { Switch } from "@/registry/consort/components/switch";
import { setSounds, useSounds } from "@/registry/consort/lib/sounds";
import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/registry/consort/ui/card";

const THEMES = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].map((day) => ({
  value: day,
  label: day,
}));

/** Where every setting starts. Wire them to your app's own store instead of this state. */
const DEFAULTS = {
  theme: "system",
  textSize: 15,
  mentions: true,
  digest: true,
  digestDay: "Monday",
  news: false,
};

type Preferences = typeof DEFAULTS;

/**
 * A sliding panel hides what passes its edges: this gives it room, out and back in, so a thumb at
 * the end of its track and a focus ring stay whole while it stays lined up with the rows.
 */
const ROOM: React.CSSProperties = { marginInline: -12, marginTop: -4 };

export type PreferencesProps = React.ComponentProps<"section">;

/**
 * A settings panel, saved as you go: how the app looks, what it tells you, and how it sounds.
 * Each setting is a row, its name and a sentence across from its control. The text size shows
 * on a sample line as it changes; the digest's day and the sounds' volume slide out under the
 * switch that turns them on. Each change says "Saved", with a check that springs in.
 *
 * Its Sounds rows are live: they turn Consort's sounds on and set their volume, so you hear the
 * panel as you use it.
 *
 * A block: its words and settings are written here, to be edited in place.
 */
export function Preferences({ className, ...props }: PreferencesProps) {
  const heading = React.useId();
  const [preferences, setPreferences] = React.useState<Preferences>(DEFAULTS);
  const [saves, setSaves] = React.useState(0);
  const sounds = useSounds();

  const change = <K extends keyof Preferences>(key: K, value: Preferences[K]) => {
    setPreferences((current) => ({ ...current, [key]: value }));
    setSaves((count) => count + 1);
  };

  return (
    <section
      data-slot="preferences"
      aria-labelledby={heading}
      className={cn("@container w-full", className)}
      {...props}
    >
      <Card className="mx-auto w-full max-w-xl gap-2 pb-2">
        <CardHeader>
          <CardTitle id={heading} render={({ children, ...rest }) => <h2 {...rest}>{children}</h2>}>
            Preferences
          </CardTitle>
          <CardDescription>
            How the app looks, what it tells you, and how it sounds.
          </CardDescription>
          <CardAction>
            <Saved saves={saves} />
          </CardAction>
        </CardHeader>

        <Group title="Appearance">
          <Row label="Theme" description="Follows your device unless you pick one." wide>
            {(ids) => (
              <SegmentedControl
                size="sm"
                value={preferences.theme}
                onValueChange={(theme) => change("theme", theme)}
                aria-labelledby={ids.label}
                aria-describedby={ids.description}
              >
                {THEMES.map(({ value, label, icon: Icon }) => (
                  <SegmentedControlItem key={value} value={value}>
                    <Icon size={16} aria-hidden />
                    {label}
                  </SegmentedControlItem>
                ))}
              </SegmentedControl>
            )}
          </Row>
          <div className="flex flex-col gap-3 py-4">
            <Slider
              label="Text size"
              min={13}
              max={19}
              step={1}
              value={preferences.textSize}
              onValueChange={(size) => change("textSize", size as number)}
            />
            {/* The sample line takes the size as it changes, so the number has a meaning. */}
            <p
              aria-hidden
              className="rounded-consort-md bg-consort-bg-muted px-3 py-2 text-pretty text-consort-fg-muted transition-[font-size] duration-200 ease-consort-out motion-reduce:transition-none"
              style={{ fontSize: preferences.textSize }}
            >
              Messages, notes and lists will read like this.
            </p>
          </div>
        </Group>

        <Group title="Notifications">
          <Row label="Mentions and replies" description="When someone names you or answers you.">
            {(ids) => (
              <Switch
                checked={preferences.mentions}
                onCheckedChange={(on) => change("mentions", on)}
                aria-labelledby={ids.label}
                aria-describedby={ids.description}
              />
            )}
          </Row>
          <div>
            <Row
              label="Weekly digest"
              description={`What happened this week, every ${preferences.digestDay} morning.`}
            >
              {(ids) => (
                <Switch
                  checked={preferences.digest}
                  onCheckedChange={(on) => change("digest", on)}
                  aria-labelledby={ids.label}
                  aria-describedby={ids.description}
                />
              )}
            </Row>
            <Collapsible open={preferences.digest}>
              <CollapsiblePanel style={ROOM} className="px-3 pt-1 pb-4">
                <Row label="Day" nested>
                  {(ids) => (
                    <Select
                      items={DAYS}
                      value={preferences.digestDay}
                      onValueChange={(day) => day && change("digestDay", day)}
                    >
                      <SelectTrigger size="sm" aria-labelledby={ids.label} className="w-36">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {DAYS.map((day) => (
                          <SelectItem key={day.value} value={day.value}>
                            {day.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </Row>
              </CollapsiblePanel>
            </Collapsible>
          </div>
          <Row label="Product news" description="New features, never more than once a month.">
            {(ids) => (
              <Switch
                checked={preferences.news}
                onCheckedChange={(on) => change("news", on)}
                aria-labelledby={ids.label}
                aria-describedby={ids.description}
              />
            )}
          </Row>
        </Group>

        <Group title="Sounds">
          <div>
            <Row label="Interface sounds" description="A soft note as you press, switch and drag.">
              {(ids) => (
                <Switch
                  checked={sounds.enabled}
                  onCheckedChange={(on) => {
                    setSounds({ enabled: on });
                    setSaves((count) => count + 1);
                  }}
                  aria-labelledby={ids.label}
                  aria-describedby={ids.description}
                />
              )}
            </Row>
            <Collapsible open={sounds.enabled}>
              <CollapsiblePanel style={ROOM} className="px-3 pt-1 pb-4">
                <Slider
                  label="Volume"
                  min={10}
                  max={100}
                  step={10}
                  value={Math.round(sounds.volume * 100)}
                  onValueChange={(volume) => {
                    setSounds({ volume: (volume as number) / 100 });
                    setSaves((count) => count + 1);
                  }}
                />
              </CollapsiblePanel>
            </Collapsible>
          </div>
        </Group>
      </Card>
    </section>
  );
}

/** A titled set of rows, parted by hairlines. */
function Group({ title, children }: { title: string; children: React.ReactNode }) {
  const id = React.useId();
  return (
    <div role="group" aria-labelledby={id} className="flex flex-col px-4 pt-4">
      <h3 id={id} className="font-consort-accent text-xs text-consort-fg-muted">
        {title}
      </h3>
      <div className="flex flex-col divide-y divide-consort-border">{children}</div>
    </div>
  );
}

interface RowProps {
  label: string;
  description?: string;
  /** For a control too wide to sit beside its words in a narrow box: it goes under them there. */
  wide?: boolean;
  /** A setting that belongs to the row above it: a step in, without a line above. */
  nested?: boolean;
  /** The control, given the ids of the words that name and describe it. */
  children: (ids: { label: string; description: string | undefined }) => React.ReactNode;
}

/** A setting: its name and a sentence on one side, its control across from them. */
function Row({ label, description, wide = false, nested = false, children }: RowProps) {
  const id = React.useId();
  const ids = { label: `${id}-label`, description: description ? `${id}-description` : undefined };
  return (
    <div
      className={cn(
        "flex gap-x-6 gap-y-3 py-4",
        wide ? "flex-col @md:flex-row @md:items-center" : "items-center",
        nested && "ms-4 border-s border-consort-border py-0 ps-4",
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span id={ids.label} className="text-sm font-medium text-consort-fg">
          {label}
        </span>
        {description && (
          <span id={ids.description} className="text-sm text-pretty text-consort-fg-muted">
            {description}
          </span>
        )}
      </div>
      <div className="shrink-0">{children(ids)}</div>
    </div>
  );
}

/**
 * Says the panel saved, after each change: a check springs in with the word, again each time.
 * Before the first change, it says that changes save themselves.
 */
function Saved({ saves }: { saves: number }) {
  return (
    <span role="status" className="flex h-6 items-center text-xs text-consort-fg-muted">
      {saves === 0 ? (
        "Saved as you go"
      ) : (
        <Reveal key={saves} trigger="load" className="flex items-center gap-1 text-consort-fg">
          <Check size={14} aria-hidden />
          Saved
        </Reveal>
      )}
    </span>
  );
}
