"use client";

import { Bell, CreditCard, Lock, User } from "@neume-icons/react";
import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/registry/consort/components/accordion";

const sections = [
  {
    value: "profile",
    icon: <User size={16} />,
    title: "Profile",
    body: "Your name, photo and the email address people see when you share a project.",
  },
  {
    value: "notifications",
    icon: <Bell size={16} />,
    title: "Notifications",
    body: "Choose what reaches you by email, and what waits in the app until you come back.",
  },
  {
    value: "security",
    icon: <Lock size={16} />,
    title: "Security",
    body: "Your password, two-step sign-in, and the devices signed in to your account.",
  },
  {
    value: "billing",
    icon: <CreditCard size={16} />,
    title: "Billing",
    body: "Only the workspace owner can change the plan.",
    disabled: true,
  },
];

export default function AccordionIcons() {
  return (
    <Accordion multiple className="w-md max-w-full">
      {sections.map(({ value, icon, title, body, disabled }) => (
        <AccordionItem key={value} value={value} disabled={disabled}>
          <AccordionTrigger>
            {icon}
            {title}
          </AccordionTrigger>
          <AccordionPanel className="pl-10">{body}</AccordionPanel>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
