"use client";

import { Toaster, toast, type ToasterProps } from "@/registry/consort/components/toast";
import { TOAST_TYPES, type ToastType } from "@/registry/examples/toast.playground";
import type { PlaygroundState } from "@/registry/examples/types";

const SHOW: Record<ToastType, typeof toast.success> = {
  default: toast,
  success: toast.success,
  warning: toast.warning,
  error: toast.error,
  loading: toast.loading,
};

export function ToastDemo({ state }: { state: PlaygroundState }) {
  const type = state.type as ToastType;

  return (
    <>
      <button
        type="button"
        onClick={() => {
          const { title, description } = TOAST_TYPES[type];
          SHOW[type](title, { description });
        }}
        className="h-10 cursor-pointer rounded-full bg-consort-bg-muted px-4 text-sm font-medium text-consort-fg transition-colors hover:bg-consort-border focus-visible:outline-2 focus-visible:outline-consort-ring"
      >
        Show a toast
      </button>
      <Toaster position={state.position as ToasterProps["position"]} />
    </>
  );
}
