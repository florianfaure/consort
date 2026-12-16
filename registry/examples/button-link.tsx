import { ArrowUpRight, Github } from "@neume-icons/react";
import { Button } from "@/registry/consort/ui/button";

const REPO = "https://github.com/florianfaure/consort";

export default function ButtonLink() {
  return (
    <div className="flex items-center gap-2">
      <Button href={REPO} iconEnd={<ArrowUpRight />}>
        View on GitHub
      </Button>
      <Button href={REPO} icon={<Github />} label="Consort on GitHub" />
    </div>
  );
}
