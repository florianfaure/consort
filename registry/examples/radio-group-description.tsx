"use client";

import { Radio, RadioGroup } from "@/registry/consort/components/radio-group";

const SHIPPING = [
  { value: "standard", title: "Standard", description: "4 to 6 business days. Free." },
  { value: "express", title: "Express", description: "1 to 2 business days. $12." },
  {
    value: "pickup",
    title: "Pick up in store",
    description: "No store near you yet.",
    disabled: true,
  },
];

export default function RadioGroupDescription() {
  return (
    <div className="flex w-80 max-w-full flex-col gap-3">
      <p id="radio-shipping-title" className="text-sm font-medium text-consort-fg">
        Shipping
      </p>
      <RadioGroup aria-labelledby="radio-shipping-title" defaultValue="standard">
        {SHIPPING.map((option) => (
          <Radio
            key={option.value}
            value={option.value}
            disabled={option.disabled}
            aria-describedby={`radio-shipping-${option.value}`}
          >
            <span className="flex flex-col gap-0.5">
              <span>{option.title}</span>
              <span
                id={`radio-shipping-${option.value}`}
                className="text-xs text-consort-fg-subtle"
              >
                {option.description}
              </span>
            </span>
          </Radio>
        ))}
      </RadioGroup>
    </div>
  );
}
