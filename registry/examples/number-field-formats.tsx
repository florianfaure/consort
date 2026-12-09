import { NumberField } from "@/registry/consort/components/number-field";

/** The value formatted as a price, a share and a weight: Base UI parses and formats each. */
export default function NumberFieldFormats() {
  return (
    <div className="flex flex-wrap justify-center gap-4">
      <NumberField
        label="Price"
        defaultValue={24.5}
        step={0.5}
        min={0}
        format={{ style: "currency", currency: "EUR" }}
        className="w-36"
      />
      <NumberField
        label="Discount"
        defaultValue={0.15}
        step={0.05}
        min={0}
        max={1}
        format={{ style: "percent" }}
        className="w-36"
      />
      <NumberField
        label="Weight"
        defaultValue={1.2}
        step={0.1}
        min={0}
        format={{ style: "unit", unit: "kilogram", maximumFractionDigits: 1 }}
        className="w-36"
      />
    </div>
  );
}
