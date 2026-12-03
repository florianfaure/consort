import { ArrowRight, Download, Plus } from "@neume-icons/react";
import { Button } from "@/registry/consort/ui/button";

export default function ButtonIcons() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Button variant="primary" iconStart={<Plus />}>
        New project
      </Button>
      <Button iconStart={<Download />}>Export</Button>
      <Button iconEnd={<ArrowRight />}>Continue</Button>
    </div>
  );
}
