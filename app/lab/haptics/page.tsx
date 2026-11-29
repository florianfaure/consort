import type { Metadata } from "next";
import { HapticsLab } from "@/app/lab/haptics/haptics-lab";

// A diagnostic page, not part of the docs: which haptic techniques fire on which device and
// at which moment of a gesture. Unlisted and kept out of search engines.
export const metadata: Metadata = {
  title: "Haptics lab",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <HapticsLab />;
}
