"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/consort/components/tabs";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export default function TabsOverflow() {
  return (
    <Tabs defaultValue="March" className="w-72 max-w-full">
      <TabsList aria-label="Month">
        {MONTHS.map((month) => (
          <TabsTrigger key={month} value={month}>
            {month}
          </TabsTrigger>
        ))}
      </TabsList>
      {MONTHS.map((month) => (
        <TabsContent key={month} value={month} className="text-sm text-consort-fg-muted">
          Reports for {month}.
        </TabsContent>
      ))}
    </Tabs>
  );
}
