import { Avatar } from "@/registry/consort/ui/avatar";
import { Separator } from "@/registry/consort/ui/separator";

const stats = [
  { label: "Projects", value: "24" },
  { label: "Followers", value: "1.2k" },
  { label: "Following", value: "180" },
];

/** A profile's figures side by side, parted by vertical lines the height of the row. */
export default function SeparatorStats() {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-col items-center gap-2">
        <Avatar name="Maya Chen" size="lg" />
        <span className="text-sm font-medium text-consort-fg">Maya Chen</span>
      </div>
      <div className="flex items-stretch gap-5">
        {stats.flatMap((stat, index) => [
          index > 0 && <Separator key={`${stat.label}-line`} orientation="vertical" />,
          <div key={stat.label} className="flex flex-col items-center gap-0.5">
            <span className="text-base font-medium text-consort-fg tabular-nums">{stat.value}</span>
            <span className="text-xs text-consort-fg-muted">{stat.label}</span>
          </div>,
        ])}
      </div>
    </div>
  );
}
