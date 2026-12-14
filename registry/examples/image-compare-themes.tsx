"use client";

import { ImageCompare } from "@/registry/consort/components/image-compare";
import { Avatar } from "@/registry/consort/ui/avatar";
import { Button } from "@/registry/consort/ui/button";

/** The same card twice: one in the light theme, one in the dark. */
function Profile({ dark }: { dark?: boolean }) {
  return (
    <div
      className={`${dark ? "dark " : ""}grid h-full place-items-center bg-consort-bg-subtle p-6 text-consort-fg`}
    >
      <div className="flex w-64 flex-col items-center gap-3 rounded-consort-lg bg-consort-bg-raised p-5 text-center shadow-[0_0_0_1px_var(--consort-border),var(--consort-shadow-sm)]">
        <Avatar name="Ada Moreau" src="/avatars/ada.svg" size="lg" />
        <div>
          <p className="font-medium">Ada Moreau</p>
          <p className="text-sm text-consort-fg-muted">Design lead at Lumen</p>
        </div>
        <Button size="sm" tabIndex={-1}>
          Follow
        </Button>
      </div>
    </div>
  );
}

/** Not only images: any two layers of the same size, such as a card in both themes. */
export default function ImageCompareThemes() {
  return (
    <ImageCompare
      label="Light and dark themes"
      className="h-72 w-full max-w-xl"
      before={<Profile />}
      after={<Profile dark />}
    />
  );
}
