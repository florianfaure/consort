import { ArrowUpRight } from "@neume-icons/react";
import { buttonVariants } from "@/registry/consort/ui/button";

export default function ButtonLink() {
  return (
    <a href="https://github.com/florianfaure/consort" className={buttonVariants()}>
      View on GitHub <ArrowUpRight size={16} />
    </a>
  );
}
