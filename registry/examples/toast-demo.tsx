"use client";

import { Button } from "@/registry/consort/ui/button";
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
      <Button
        onClick={() => {
          const { title, description } = TOAST_TYPES[type];
          SHOW[type](title, { description });
        }}
      >
        Show a toast
      </Button>
      <Toaster position={state.position as ToasterProps["position"]} />
    </>
  );
}
