"use client";

import { Bell, CreditCard, User } from "@neume-icons/react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/consort/components/tabs";

const SECTIONS = [
  { value: "account", label: "Account", icon: User, text: "Your name, email and avatar." },
  {
    value: "billing",
    label: "Billing",
    icon: CreditCard,
    text: "Plan, invoices and payment method.",
  },
  { value: "alerts", label: "Notifications", icon: Bell, text: "What we tell you, and where." },
];

export default function TabsIcons() {
  return (
    <Tabs defaultValue="account" className="w-full max-w-md">
      <TabsList aria-label="Settings">
        {SECTIONS.map(({ value, label, icon: Icon }) => (
          <TabsTrigger key={value} value={value}>
            <Icon size={16} />
            {label}
          </TabsTrigger>
        ))}
      </TabsList>
      {SECTIONS.map(({ value, text }) => (
        <TabsContent key={value} value={value} className="text-sm text-consort-fg-muted">
          {text}
        </TabsContent>
      ))}
    </Tabs>
  );
}
