"use client";

import * as React from "react";
import { Calendar as CalendarIcon } from "@neume-icons/react";
import { Calendar } from "@/registry/consort/components/calendar";
import {
  DateField,
  DateRangeField,
  type DateFieldProps,
  type DateRangeFieldProps,
} from "@/registry/consort/components/date-field";
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/consort/components/popover";
import { Tooltip } from "@/registry/consort/components/tooltip";
import type { DateRange } from "@/registry/consort/lib/dates";
import { FieldButton } from "@/registry/consort/ui/field-button";

/** The day the focus lands on as the calendar opens: the chosen one, today, or the 1st. */
function useDayToFocus() {
  const calendar = React.useRef<HTMLDivElement>(null);
  const dayToFocus = React.useCallback(
    () =>
      calendar.current?.querySelector<HTMLElement>('[data-slot=calendar-day][tabindex="0"]') ??
      true,
    [],
  );
  return [calendar, dayToFocus] as const;
}

/** The button at the end of the field that opens the calendar, named in its tooltip. */
function CalendarButton({
  size,
  disabled,
  label,
}: {
  size: "sm" | "md";
  disabled?: boolean;
  label: string;
}) {
  return (
    <Tooltip label={label}>
      <PopoverTrigger
        render={<FieldButton size={size} />}
        aria-label={label}
        data-slot="date-picker-trigger"
        disabled={disabled}
      >
        <CalendarIcon size={16} />
      </PopoverTrigger>
    </Tooltip>
  );
}

export type DatePickerProps = Omit<DateFieldProps, "children">;

/**
 * A date, typed or picked: a Date Field with a calendar button at its end. The calendar comes out
 * under the field, on the chosen day, and closes once a day is picked; typing a date moves the
 * calendar to it.
 */
export function DatePicker({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  min,
  max,
  isDateDisabled,
  locale,
  size = "md",
  disabled,
  readOnly,
  ...props
}: DatePickerProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue);
  const value = valueProp !== undefined ? valueProp : uncontrolled;
  const [open, setOpen] = React.useState(false);
  const field = React.useRef<HTMLDivElement>(null);
  const [calendar, dayToFocus] = useDayToFocus();

  const change = (next: Date | null) => {
    if (valueProp === undefined) setUncontrolled(next);
    onValueChange?.(next);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <DateField
        ref={field}
        data-slot="date-picker"
        value={value}
        onValueChange={change}
        min={min}
        max={max}
        isDateDisabled={isDateDisabled}
        locale={locale}
        size={size}
        disabled={disabled}
        readOnly={readOnly}
        {...props}
      >
        <CalendarButton size={size} disabled={disabled || readOnly} label="Choose date" />
      </DateField>
      <PopoverContent
        anchor={field}
        // Centred under the field, and at least as wide: the calendar sits in the middle.
        className="w-auto min-w-(--anchor-width) p-3"
        initialFocus={dayToFocus}
      >
        <Calendar
          ref={calendar}
          value={value}
          className="mx-auto"
          onValueChange={(next) => {
            change(next);
            setOpen(false);
          }}
          min={min}
          max={max}
          isDateDisabled={isDateDisabled}
          locale={locale}
        />
      </PopoverContent>
    </Popover>
  );
}

export type DateRangePickerProps = Omit<DateRangeFieldProps, "children">;

/**
 * A span of days, typed or picked: a Date Range Field with a calendar button at its end. On the
 * calendar, a first press sets the first day and the band follows the pointer; a second sets the
 * last and closes it.
 */
export function DateRangePicker({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  min,
  max,
  isDateDisabled,
  locale,
  size = "md",
  disabled,
  readOnly,
  ...props
}: DateRangePickerProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue);
  const value = valueProp !== undefined ? valueProp : uncontrolled;
  const [open, setOpen] = React.useState(false);
  const field = React.useRef<HTMLDivElement>(null);
  const [calendar, dayToFocus] = useDayToFocus();

  const change = (next: DateRange | null) => {
    if (valueProp === undefined) setUncontrolled(next);
    onValueChange?.(next);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <DateRangeField
        ref={field}
        data-slot="date-range-picker"
        value={value}
        onValueChange={change}
        min={min}
        max={max}
        isDateDisabled={isDateDisabled}
        locale={locale}
        size={size}
        disabled={disabled}
        readOnly={readOnly}
        {...props}
      >
        <CalendarButton size={size} disabled={disabled || readOnly} label="Choose dates" />
      </DateRangeField>
      <PopoverContent
        anchor={field}
        // Centred under the field, and at least as wide: the calendar sits in the middle.
        className="w-auto min-w-(--anchor-width) p-3"
        initialFocus={dayToFocus}
      >
        <Calendar
          ref={calendar}
          mode="range"
          className="mx-auto"
          value={value}
          onValueChange={(next) => {
            change(next);
            if (next?.start && next.end) setOpen(false);
          }}
          min={min}
          max={max}
          isDateDisabled={isDateDisabled}
          locale={locale}
        />
      </PopoverContent>
    </Popover>
  );
}
