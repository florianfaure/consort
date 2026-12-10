"use client";

import { MoreHorizontal } from "@neume-icons/react";
import { Progress } from "@/registry/consort/components/progress";
import { Badge } from "@/registry/consort/ui/badge";
import { Button } from "@/registry/consort/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardMedia,
  CardTitle,
  type CardProps,
} from "@/registry/consort/ui/card";
import type { PlaygroundState } from "@/registry/examples/types";

export function CardDemo({ state }: { state: PlaygroundState }) {
  return (
    <Card
      render={<section />}
      variant={state.variant as CardProps["variant"]}
      aria-labelledby="card-demo-title"
      className="w-80 max-w-full"
    >
      {state.media === "on" && (
        <CardMedia className="aspect-video">
          <img src="/covers/harbor.svg" alt="" />
        </CardMedia>
      )}
      <CardHeader>
        <CardTitle id="card-demo-title">Harbor redesign</CardTitle>
        <CardDescription>The new booking flow, from search to payment.</CardDescription>
        {state.action === "menu" && (
          <CardAction>
            <Button variant="ghost" size="sm" icon={<MoreHorizontal />} label="More actions" />
          </CardAction>
        )}
        {state.action === "badge" && (
          <CardAction>
            <Badge tone="positive">On track</Badge>
          </CardAction>
        )}
      </CardHeader>
      <CardContent>
        <Progress value={60} label="12 of 20 tasks" />
      </CardContent>
      {state.footer === "on" && (
        <CardFooter>
          <Button variant="primary" size="sm">
            Open
          </Button>
          <Button variant="ghost" size="sm">
            Share
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
