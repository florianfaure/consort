import { Kbd } from "@/registry/consort/ui/kbd";

const SHORTCUTS = [
  { label: "Search", keys: ["⌘", "K"] },
  { label: "New file", keys: ["⌘", "N"] },
  { label: "Command palette", keys: ["⇧", "⌘", "P"] },
  { label: "Close", keys: ["Esc"] },
];

export default function KbdShortcuts() {
  return (
    <dl className="grid w-64 gap-2 text-sm">
      {SHORTCUTS.map(({ label, keys }) => (
        <div key={label} className="flex items-center justify-between gap-4">
          <dt className="text-consort-fg">{label}</dt>
          <dd className="flex gap-1">
            {keys.map((key) => (
              <Kbd key={key}>{key}</Kbd>
            ))}
          </dd>
        </div>
      ))}
    </dl>
  );
}
