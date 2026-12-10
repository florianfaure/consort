import { Card, CardContent, CardHeader, CardTitle } from "@/registry/consort/ui/card";
import { Separator } from "@/registry/consort/ui/separator";
import { Spinner } from "@/registry/consort/ui/spinner";

/** A panel that waits for its content: a larger spinner, and a line that says what is coming. */
export default function SpinnerPanel() {
  return (
    <Card render={<section />} aria-labelledby="activity-title" className="h-52 w-80 max-w-full">
      <CardHeader>
        <CardTitle id="activity-title">Activity</CardTitle>
      </CardHeader>
      <Separator />
      <CardContent
        role="status"
        className="flex flex-1 flex-col items-center justify-center gap-3 text-consort-fg-muted"
      >
        <Spinner size={24} aria-hidden />
        Loading the last 30 days…
      </CardContent>
    </Card>
  );
}
