import { Github } from "@neume-icons/react";
import { Link } from "@/registry/consort/ui/link";

/** The mark that follows the pointer: 24 px, on a ground of its own so it reads over the text. */
const github = (
  <span className="grid size-6 place-items-center rounded-consort-xs bg-consort-bg-inverse text-consort-fg-inverse shadow-consort-sm">
    <Github size={16} />
  </span>
);

export default function LinkLogo() {
  return (
    <p className="max-w-xs text-sm leading-6 text-consort-fg-muted">
      Consort is built in public: its source is on{" "}
      <Link href="https://github.com/florianfaure/consort" target="_blank" logo={github}>
        GitHub
      </Link>
      , issues and roadmap included.
    </p>
  );
}
