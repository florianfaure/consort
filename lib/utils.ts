import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// The same `cn` as shadcn/ui's `utils` item. Registry components import it from
// `@/lib/utils` and declare `utils` in their registryDependencies, so a project that
// does not have it yet gets it on install.
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
