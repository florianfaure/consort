"use client";

import { Switch } from "@/registry/consort/components/switch";
import { Button } from "@/registry/consort/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/registry/consort/ui/card";

const SETTINGS = [
  { id: "mentions", title: "Mentions", description: "When someone mentions you.", on: true },
  { id: "digest", title: "Weekly digest", description: "A summary, every Monday.", on: false },
  { id: "releases", title: "Product updates", description: "New features.", on: true },
];

/** A group of settings in a card: a title, the switches, and the button that saves them. */
export default function CardSettings() {
  return (
    <Card
      render={<form onSubmit={(event) => event.preventDefault()} />}
      aria-labelledby="card-settings-title"
      className="w-80 max-w-full"
    >
      <CardHeader>
        <CardTitle id="card-settings-title">Notifications</CardTitle>
        <CardDescription>Choose what we email you about.</CardDescription>
      </CardHeader>
      <CardContent className="divide-y divide-consort-border">
        {SETTINGS.map((setting) => (
          <Switch
            key={setting.id}
            defaultChecked={setting.on}
            aria-describedby={`card-${setting.id}-description`}
            className="w-full flex-row-reverse justify-between py-3"
          >
            <span className="flex flex-col gap-0.5">
              <span>{setting.title}</span>
              <span
                id={`card-${setting.id}-description`}
                className="text-xs text-consort-fg-subtle"
              >
                {setting.description}
              </span>
            </span>
          </Switch>
        ))}
      </CardContent>
      <CardFooter className="justify-end">
        <Button type="submit" variant="primary" size="sm">
          Save
        </Button>
      </CardFooter>
    </Card>
  );
}
