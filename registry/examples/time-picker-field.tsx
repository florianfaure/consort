"use client";

import { TimeField } from "@/registry/consort/components/time-picker";

/** The field alone, typed, on a 24-hour clock: the French one. */
export default function TimePickerField() {
  return (
    <div className="flex w-40 flex-col gap-2">
      <span id="time-field-label" className="text-sm font-medium text-consort-fg">
        Heure d’arrivée
      </span>
      <TimeField aria-labelledby="time-field-label" locale="fr-FR" name="arrival" />
    </div>
  );
}
