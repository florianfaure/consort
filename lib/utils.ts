import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// Consort's `cn`: clsx, then tailwind-merge. Every Consort component imports it from
// `@/lib/utils`; a project that already has its own keeps it.
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
