import { GithubSolid } from "@neume-icons/react";
import { Input } from "@/registry/consort/components/input";
import { Button } from "@/registry/consort/ui/button";
import { Separator } from "@/registry/consort/ui/separator";

/** Two ways to sign in, parted by a line with "or" in the middle. */
export default function SeparatorSignIn() {
  return (
    <form className="flex w-72 flex-col gap-4" onSubmit={(event) => event.preventDefault()}>
      <Button type="button" iconStart={<GithubSolid />}>
        Continue with GitHub
      </Button>
      <Separator>or</Separator>
      <div className="flex flex-col gap-3">
        <Input type="email" aria-label="Email" placeholder="you@example.com" />
        <Button type="submit" variant="primary">
          Continue with email
        </Button>
      </div>
    </form>
  );
}
