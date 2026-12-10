"use client";

import * as React from "react";
import { ToggleGroup as BaseToggleGroup } from "@base-ui/react/toggle-group";
import { cn } from "@/lib/utils";
import {
  ToggleGroupContext,
  type ToggleSize,
  type ToggleVariant,
} from "@/registry/consort/components/toggle";

// The toggles of a group are Toggles: import them from here or from the Toggle.
export { Toggle, type ToggleProps } from "@/registry/consort/components/toggle";

type Size = ToggleSize;
type Variant = ToggleVariant;

export interface ToggleGroupProps<Value extends string = string> extends Omit<
  BaseToggleGroup.Props<Value>,
  "className" | "render"
> {
  /** The size of every toggle in the group. */
  size?: Size;
  /** How every toggle in the group shows it is pressed. */
  variant?: Variant;
  /** Classes for the group. */
  className?: string;
}

/**
 * Toggles side by side, for related options in a toolbar: text styles, an alignment, a view. One
 * is pressed at a time, or several with `multiple`. Two pressed toggles side by side join into one
 * shape. The arrow keys move between them, and `Tab` leaves the group. Give it an `aria-label`.
 *
 * Built on Base UI's Toggle Group.
 */
export function ToggleGroup<Value extends string = string>({
  size = "md",
  variant = "muted",
  className,
  ...props
}: ToggleGroupProps<Value>) {
  const context = React.useMemo(() => ({ size, variant }), [size, variant]);
  return (
    <ToggleGroupContext.Provider value={context}>
      <BaseToggleGroup
        data-slot="toggle-group"
        className={cn("inline-flex items-center", className)}
        {...props}
      />
    </ToggleGroupContext.Provider>
  );
}
