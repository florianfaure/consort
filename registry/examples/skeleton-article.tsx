import { Skeleton } from "@/registry/consort/ui/skeleton";

/** An article on its way: a cover, a title, and lines of text of different lengths. */
export default function SkeletonArticle() {
  return (
    <div aria-busy className="flex w-80 max-w-full flex-col gap-4">
      <Skeleton className="aspect-video w-full rounded-consort-lg" />
      <Skeleton className="h-5 w-3/5 rounded-consort-xs" />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-3 w-full rounded-consort-xs" />
        <Skeleton className="h-3 w-full rounded-consort-xs" />
        <Skeleton className="h-3 w-4/5 rounded-consort-xs" />
      </div>
    </div>
  );
}
