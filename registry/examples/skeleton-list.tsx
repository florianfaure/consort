import { Skeleton } from "@/registry/consort/ui/skeleton";

/** A list on its way, in plain blocks: one light crosses every row at once. */
export default function SkeletonList() {
  return (
    <ul aria-busy className="flex w-72 max-w-full flex-col gap-4">
      {["w-32", "w-40", "w-28"].map((width) => (
        <li key={width} className="flex items-center gap-3">
          <Skeleton className="size-8 shrink-0 rounded-full" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className={`h-3 rounded-consort-xs ${width}`} />
            <Skeleton className="h-3 w-20 rounded-consort-xs" />
          </div>
        </li>
      ))}
    </ul>
  );
}
