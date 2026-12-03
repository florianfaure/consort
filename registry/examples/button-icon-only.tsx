import { Bell, Close, MoreHorizontal, Search } from "@neume-icons/react";
import { Button } from "@/registry/consort/ui/button";

export default function ButtonIconOnly() {
  return (
    <div className="flex items-center gap-1">
      <Button variant="ghost" icon={<Search />} label="Search" shortcut="⌘K" />
      <Button variant="ghost" icon={<Bell />} label="Notifications" />
      <Button variant="ghost" icon={<MoreHorizontal />} label="More actions" />
      {/* A cross reads at a glance: it keeps its label, without a tooltip. */}
      <Button variant="ghost" icon={<Close />} label="Close" tooltip={false} />
    </div>
  );
}
