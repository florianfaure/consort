import type { ComponentType } from "react";
import docs from "./docs.json";

export type DocMeta = {
  slug: string;
  section: string;
  title: string;
  description: string;
  /**
   * Built and installable, but kept out of the navigation, the previous and next links, llms.txt
   * and search engines: a component Consort uses for its own sites without showing it to everyone.
   */
  unlisted?: boolean;
};

export const DOCS: DocMeta[] = docs;

/** The pages shown to everyone, in the order of the navigation. */
export const LISTED_DOCS = DOCS.filter((doc) => !doc.unlisted);

// One explicit import per page: bundlers resolve these statically, and a page listed
// in docs.json without a loader here fails the build instead of 404ing in production.
const loaders: Record<string, () => Promise<{ default: ComponentType }>> = {
  introduction: () => import("./introduction.mdx"),
  installation: () => import("./installation.mdx"),
  cli: () => import("./cli.mdx"),
  mcp: () => import("./mcp.mdx"),
  skill: () => import("./skill.mdx"),
  theming: () => import("./theming.mdx"),
  sounds: () => import("./sounds.mdx"),
  breadcrumb: () => import("./breadcrumb.mdx"),
  calendar: () => import("./calendar.mdx"),
  carousel: () => import("./carousel.mdx"),
  checkbox: () => import("./checkbox.mdx"),
  combobox: () => import("./combobox.mdx"),
  "command-menu": () => import("./command-menu.mdx"),
  "context-menu": () => import("./context-menu.mdx"),
  "copy-button": () => import("./copy-button.mdx"),
  "date-field": () => import("./date-field.mdx"),
  "date-picker": () => import("./date-picker.mdx"),
  dialog: () => import("./dialog.mdx"),
  drawer: () => import("./drawer.mdx"),
  "empty-state": () => import("./empty-state.mdx"),
  field: () => import("./field.mdx"),
  "dropdown-menu": () => import("./dropdown-menu.mdx"),
  "image-compare": () => import("./image-compare.mdx"),
  input: () => import("./input.mdx"),
  kanban: () => import("./kanban.mdx"),
  marquee: () => import("./marquee.mdx"),
  "notification-center": () => import("./notification-center.mdx"),
  "number-field": () => import("./number-field.mdx"),
  "number-ticker": () => import("./number-ticker.mdx"),
  "otp-field": () => import("./otp-field.mdx"),
  "navigation-menu": () => import("./navigation-menu.mdx"),
  "scroll-area": () => import("./scroll-area.mdx"),
  pagination: () => import("./pagination.mdx"),
  meter: () => import("./meter.mdx"),
  progress: () => import("./progress.mdx"),
  "radio-group": () => import("./radio-group.mdx"),
  rating: () => import("./rating.mdx"),
  resizable: () => import("./resizable.mdx"),
  "segmented-control": () => import("./segmented-control.mdx"),
  select: () => import("./select.mdx"),
  "file-upload": () => import("./file-upload.mdx"),
  "hover-card": () => import("./hover-card.mdx"),
  peek: () => import("./peek.mdx"),
  popover: () => import("./popover.mdx"),
  slider: () => import("./slider.mdx"),
  "sortable-list": () => import("./sortable-list.mdx"),
  switch: () => import("./switch.mdx"),
  table: () => import("./table.mdx"),
  tabs: () => import("./tabs.mdx"),
  "tag-input": () => import("./tag-input.mdx"),
  textarea: () => import("./textarea.mdx"),
  timeline: () => import("./timeline.mdx"),
  toast: () => import("./toast.mdx"),
  toggle: () => import("./toggle.mdx"),
  "toggle-group": () => import("./toggle-group.mdx"),
  tooltip: () => import("./tooltip.mdx"),
  tour: () => import("./tour.mdx"),
  "time-picker": () => import("./time-picker.mdx"),
  "tree-view": () => import("./tree-view.mdx"),
  toolbar: () => import("./toolbar.mdx"),
  accordion: () => import("./accordion.mdx"),
  alert: () => import("./alert.mdx"),
  "chat-thread": () => import("./chat-thread.mdx"),
  "code-block": () => import("./code-block.mdx"),
  composer: () => import("./composer.mdx"),
  "emoji-picker": () => import("./emoji-picker.mdx"),
  mentions: () => import("./mentions.mdx"),
  "inline-edit": () => import("./inline-edit.mdx"),
  "filter-chip": () => import("./filter-chip.mdx"),
  newsletter: () => import("./newsletter.mdx"),
  features: () => import("./features.mdx"),
  inbox: () => import("./inbox.mdx"),
  assistant: () => import("./assistant.mdx"),
  pricing: () => import("./pricing.mdx"),
  "sign-in": () => import("./sign-in.mdx"),
  preferences: () => import("./preferences.mdx"),
  hero: () => import("./hero.mdx"),
  footer: () => import("./footer.mdx"),
  "site-header": () => import("./site-header.mdx"),
  "table-of-contents": () => import("./table-of-contents.mdx"),
  "subscribe-form": () => import("./subscribe-form.mdx"),
  quote: () => import("./quote.mdx"),
  "skip-link": () => import("./skip-link.mdx"),
  announcement: () => import("./announcement.mdx"),
  reveal: () => import("./reveal.mdx"),
  "reaction-bar": () => import("./reaction-bar.mdx"),
  collapsible: () => import("./collapsible.mdx"),
  "color-picker": () => import("./color-picker.mdx"),
  button: () => import("./button.mdx"),
  card: () => import("./card.mdx"),
  avatar: () => import("./avatar.mdx"),
  badge: () => import("./badge.mdx"),
  chip: () => import("./chip.mdx"),
  kbd: () => import("./kbd.mdx"),
  link: () => import("./link.mdx"),
  separator: () => import("./separator.mdx"),
  sidebar: () => import("./sidebar.mdx"),
  skeleton: () => import("./skeleton.mdx"),
  spinner: () => import("./spinner.mdx"),
  stepper: () => import("./stepper.mdx"),
};

export function getDoc(slug: string) {
  const meta = DOCS.find((doc) => doc.slug === slug);
  const load = loaders[slug];
  if (!meta || !load) return null;
  return { meta, load };
}

export function docSections() {
  const sections = new Map<string, DocMeta[]>();
  for (const doc of LISTED_DOCS) {
    sections.set(doc.section, [...(sections.get(doc.section) ?? []), doc]);
  }
  return [...sections.entries()].map(([title, items]) => ({ title, items }));
}
