import { ScrollArea } from "@/registry/consort/components/scroll-area";

const RELEASES = Array.from({ length: 24 }, (_, index) => ({
  version: `v0.${24 - index}.0`,
  date: index === 0 ? "This week" : index === 1 ? "Last week" : `${index} weeks ago`,
}));

export function ScrollAreaDemo() {
  return (
    <ScrollArea className="h-72 w-56 rounded-consort-lg border border-consort-border">
      <div className="p-4">
        <h4 className="mb-3 text-sm font-medium text-consort-fg">Releases</h4>
        <ul className="text-sm">
          {RELEASES.map((release) => (
            <li
              key={release.version}
              className="flex items-center justify-between border-t border-consort-border py-2"
            >
              <span className="font-consort-accent text-consort-fg">{release.version}</span>
              <span className="text-consort-fg-muted tabular-nums">{release.date}</span>
            </li>
          ))}
        </ul>
      </div>
    </ScrollArea>
  );
}
