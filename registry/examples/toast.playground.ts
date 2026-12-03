import type { Playground } from "@/registry/examples/types";

/** The toast each type shows in the playground, and the call that makes it. */
export const TOAST_TYPES = {
  default: {
    call: "toast",
    title: "Event created",
    description: "Friday, December 4 at 10:00",
  },
  success: {
    call: "toast.success",
    title: "Invite sent",
    description: "Maya will get an email in a minute.",
  },
  warning: {
    call: "toast.warning",
    title: "Storage almost full",
    description: "You have used 92% of your space.",
  },
  error: {
    call: "toast.error",
    title: "Couldn't save changes",
    description: "Check your connection and try again.",
  },
  loading: {
    call: "toast.loading",
    title: "Uploading 3 files…",
    description: "It stays until you update it.",
  },
} as const;

export type ToastType = keyof typeof TOAST_TYPES;

export const toastPlayground: Playground = {
  knobs: [
    {
      key: "type",
      label: "Type",
      options: [
        { value: "default", label: "Default" },
        { value: "success", label: "Success" },
        { value: "warning", label: "Warning" },
        { value: "error", label: "Error" },
        { value: "loading", label: "Loading" },
      ],
    },
    {
      key: "position",
      label: "Position",
      options: [
        { value: "bottom-right", label: "Bottom right" },
        { value: "bottom-center", label: "Bottom center" },
      ],
    },
  ],
  defaults: { type: "default", position: "bottom-right" },
  code(state) {
    const type = TOAST_TYPES[state.type as ToastType];
    const toaster =
      state.position === "bottom-right"
        ? "<Toaster />"
        : `<Toaster position="${state.position}" />`;
    return `import { Toaster, toast } from "@/components/toast";

// Once, near the root of your app
${toaster}

// Anywhere
${type.call}("${type.title}", { description: "${type.description}" });`;
  },
};
