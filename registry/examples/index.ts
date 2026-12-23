// Server-safe registry of playgrounds, looked up by component name. The matching demo
// components (client) are listed in demos.ts.
import type { Playground } from "@/registry/examples/types";
import { accordionPlayground } from "@/registry/examples/accordion.playground";
import { buttonPlayground } from "@/registry/examples/button.playground";
import { collapsiblePlayground } from "@/registry/examples/collapsible.playground";
import { colorPickerPlayground } from "@/registry/examples/color-picker.playground";
import { cardPlayground } from "@/registry/examples/card.playground";
import { checkboxPlayground } from "@/registry/examples/checkbox.playground";
import { comboboxPlayground } from "@/registry/examples/combobox.playground";
import { commandMenuPlayground } from "@/registry/examples/command-menu.playground";
import { dialogPlayground } from "@/registry/examples/dialog.playground";
import { drawerPlayground } from "@/registry/examples/drawer.playground";
import { emptyStatePlayground } from "@/registry/examples/empty-state.playground";
import { fieldPlayground } from "@/registry/examples/field.playground";
import { dropdownMenuPlayground } from "@/registry/examples/dropdown-menu.playground";
import { imageComparePlayground } from "@/registry/examples/image-compare.playground";
import { inputPlayground } from "@/registry/examples/input.playground";
import { kanbanPlayground } from "@/registry/examples/kanban.playground";
import { marqueePlayground } from "@/registry/examples/marquee.playground";
import { avatarPlayground } from "@/registry/examples/avatar.playground";
import { otpFieldPlayground } from "@/registry/examples/otp-field.playground";
import { breadcrumbPlayground } from "@/registry/examples/breadcrumb.playground";
import { calendarPlayground } from "@/registry/examples/calendar.playground";
import { carouselPlayground } from "@/registry/examples/carousel.playground";
import { dateFieldPlayground } from "@/registry/examples/date-field.playground";
import { datePickerPlayground } from "@/registry/examples/date-picker.playground";
import { composerPlayground } from "@/registry/examples/composer.playground";
import { emojiPickerPlayground } from "@/registry/examples/emoji-picker.playground";
import { mentionsPlayground } from "@/registry/examples/mentions.playground";
import { inlineEditPlayground } from "@/registry/examples/inline-edit.playground";
import { filterChipPlayground } from "@/registry/examples/filter-chip.playground";
import { soundsPlayground } from "@/registry/examples/sounds.playground";
import { newsletterPlayground } from "@/registry/examples/newsletter.playground";
import { featuresPlayground } from "@/registry/examples/features.playground";
import { inboxPlayground } from "@/registry/examples/inbox.playground";
import { assistantPlayground } from "@/registry/examples/assistant.playground";
import { pricingPlayground } from "@/registry/examples/pricing.playground";
import { signInPlayground } from "@/registry/examples/sign-in.playground";
import { preferencesPlayground } from "@/registry/examples/preferences.playground";
import { heroPlayground } from "@/registry/examples/hero.playground";
import { footerPlayground } from "@/registry/examples/footer.playground";
import { siteHeaderPlayground } from "@/registry/examples/site-header.playground";
import { tableOfContentsPlayground } from "@/registry/examples/table-of-contents.playground";
import { subscribeFormPlayground } from "@/registry/examples/subscribe-form.playground";
import { quotePlayground } from "@/registry/examples/quote.playground";
import { skipLinkPlayground } from "@/registry/examples/skip-link.playground";
import { announcementPlayground } from "@/registry/examples/announcement.playground";
import { revealPlayground } from "@/registry/examples/reveal.playground";
import { reactionBarPlayground } from "@/registry/examples/reaction-bar.playground";
import { chatThreadPlayground } from "@/registry/examples/chat-thread.playground";
import { codeBlockPlayground } from "@/registry/examples/code-block.playground";
import { timePickerPlayground } from "@/registry/examples/time-picker.playground";
import { scrollAreaPlayground } from "@/registry/examples/scroll-area.playground";
import { navigationMenuPlayground } from "@/registry/examples/navigation-menu.playground";
import { paginationPlayground } from "@/registry/examples/pagination.playground";
import { notificationCenterPlayground } from "@/registry/examples/notification-center.playground";
import { numberFieldPlayground } from "@/registry/examples/number-field.playground";
import { numberTickerPlayground } from "@/registry/examples/number-ticker.playground";
import { contextMenuPlayground } from "@/registry/examples/context-menu.playground";
import { copyButtonPlayground } from "@/registry/examples/copy-button.playground";
import { separatorPlayground } from "@/registry/examples/separator.playground";
import { sidebarPlayground } from "@/registry/examples/sidebar.playground";
import { skeletonPlayground } from "@/registry/examples/skeleton.playground";
import { spinnerPlayground } from "@/registry/examples/spinner.playground";
import { stepperPlayground } from "@/registry/examples/stepper.playground";
import { chipPlayground } from "@/registry/examples/chip.playground";
import { kbdPlayground } from "@/registry/examples/kbd.playground";
import { badgePlayground } from "@/registry/examples/badge.playground";
import { alertPlayground } from "@/registry/examples/alert.playground";
import { linkPlayground } from "@/registry/examples/link.playground";
import { fileUploadPlayground } from "@/registry/examples/file-upload.playground";
import { hoverCardPlayground } from "@/registry/examples/hover-card.playground";
import { peekPlayground } from "@/registry/examples/peek.playground";
import { popoverPlayground } from "@/registry/examples/popover.playground";
import { meterPlayground } from "@/registry/examples/meter.playground";
import { progressPlayground } from "@/registry/examples/progress.playground";
import { radioGroupPlayground } from "@/registry/examples/radio-group.playground";
import { ratingPlayground } from "@/registry/examples/rating.playground";
import { resizablePlayground } from "@/registry/examples/resizable.playground";
import { segmentedControlPlayground } from "@/registry/examples/segmented-control.playground";
import { selectPlayground } from "@/registry/examples/select.playground";
import { switchPlayground } from "@/registry/examples/switch.playground";
import { tablePlayground } from "@/registry/examples/table.playground";
import { tabsPlayground } from "@/registry/examples/tabs.playground";
import { sliderPlayground } from "@/registry/examples/slider.playground";
import { sortableListPlayground } from "@/registry/examples/sortable-list.playground";
import { tagInputPlayground } from "@/registry/examples/tag-input.playground";
import { textareaPlayground } from "@/registry/examples/textarea.playground";
import { timelinePlayground } from "@/registry/examples/timeline.playground";
import { toastPlayground } from "@/registry/examples/toast.playground";
import { togglePlayground } from "@/registry/examples/toggle.playground";
import { toggleGroupPlayground } from "@/registry/examples/toggle-group.playground";
import { tooltipPlayground } from "@/registry/examples/tooltip.playground";
import { tourPlayground } from "@/registry/examples/tour.playground";
import { treeViewPlayground } from "@/registry/examples/tree-view.playground";
import { toolbarPlayground } from "@/registry/examples/toolbar.playground";

export const PLAYGROUNDS: Record<string, Playground> = {
  accordion: accordionPlayground,
  button: buttonPlayground,
  collapsible: collapsiblePlayground,
  "color-picker": colorPickerPlayground,
  card: cardPlayground,
  checkbox: checkboxPlayground,
  combobox: comboboxPlayground,
  "command-menu": commandMenuPlayground,
  dialog: dialogPlayground,
  drawer: drawerPlayground,
  "empty-state": emptyStatePlayground,
  field: fieldPlayground,
  "dropdown-menu": dropdownMenuPlayground,
  "image-compare": imageComparePlayground,
  input: inputPlayground,
  kanban: kanbanPlayground,
  marquee: marqueePlayground,
  avatar: avatarPlayground,
  "otp-field": otpFieldPlayground,
  breadcrumb: breadcrumbPlayground,
  calendar: calendarPlayground,
  carousel: carouselPlayground,
  "date-field": dateFieldPlayground,
  "date-picker": datePickerPlayground,
  "time-picker": timePickerPlayground,
  "code-block": codeBlockPlayground,
  "chat-thread": chatThreadPlayground,
  composer: composerPlayground,
  "emoji-picker": emojiPickerPlayground,
  mentions: mentionsPlayground,
  "inline-edit": inlineEditPlayground,
  "filter-chip": filterChipPlayground,
  sounds: soundsPlayground,
  newsletter: newsletterPlayground,
  features: featuresPlayground,
  inbox: inboxPlayground,
  assistant: assistantPlayground,
  pricing: pricingPlayground,
  "sign-in": signInPlayground,
  preferences: preferencesPlayground,
  hero: heroPlayground,
  footer: footerPlayground,
  "site-header": siteHeaderPlayground,
  "table-of-contents": tableOfContentsPlayground,
  "subscribe-form": subscribeFormPlayground,
  quote: quotePlayground,
  "skip-link": skipLinkPlayground,
  announcement: announcementPlayground,
  reveal: revealPlayground,
  "reaction-bar": reactionBarPlayground,
  "navigation-menu": navigationMenuPlayground,
  "scroll-area": scrollAreaPlayground,
  pagination: paginationPlayground,
  "notification-center": notificationCenterPlayground,
  "number-field": numberFieldPlayground,
  "number-ticker": numberTickerPlayground,
  "context-menu": contextMenuPlayground,
  "copy-button": copyButtonPlayground,
  separator: separatorPlayground,
  sidebar: sidebarPlayground,
  skeleton: skeletonPlayground,
  spinner: spinnerPlayground,
  stepper: stepperPlayground,
  chip: chipPlayground,
  kbd: kbdPlayground,
  badge: badgePlayground,
  alert: alertPlayground,
  link: linkPlayground,
  "file-upload": fileUploadPlayground,
  "hover-card": hoverCardPlayground,
  peek: peekPlayground,
  popover: popoverPlayground,
  meter: meterPlayground,
  progress: progressPlayground,
  "radio-group": radioGroupPlayground,
  rating: ratingPlayground,
  resizable: resizablePlayground,
  "segmented-control": segmentedControlPlayground,
  select: selectPlayground,
  switch: switchPlayground,
  table: tablePlayground,
  tabs: tabsPlayground,
  slider: sliderPlayground,
  "sortable-list": sortableListPlayground,
  "tag-input": tagInputPlayground,
  textarea: textareaPlayground,
  timeline: timelinePlayground,
  toast: toastPlayground,
  toggle: togglePlayground,
  "toggle-group": toggleGroupPlayground,
  tooltip: tooltipPlayground,
  tour: tourPlayground,
  "tree-view": treeViewPlayground,
  toolbar: toolbarPlayground,
};
