"use client";

import { Newsletter } from "@/registry/consort/blocks/newsletter";

/** Sends nothing: it waits a moment, and turns down any address at example.com. */
async function subscribe(email: string) {
  await new Promise((resolve) => setTimeout(resolve, 900));
  if (email.endsWith("@example.com")) throw new Error("That address is already on the list.");
}

export function NewsletterDemo() {
  return <Newsletter onSubscribe={subscribe} />;
}
