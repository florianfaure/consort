import { Mail } from "@neume-icons/react";
import { CopyButton } from "@/registry/consort/components/copy-button";

export default function CopyButtonIcon() {
  return (
    <CopyButton value="hello@example.com" label="Copy email" icon={<Mail />} variant="secondary" />
  );
}
