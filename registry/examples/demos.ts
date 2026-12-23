"use client";

import type { ComponentType } from "react";
import type { PlaygroundState } from "@/registry/examples/types";
import { ComposerDemo } from "@/registry/examples/composer-demo";
import { EmojiPickerDemo } from "@/registry/examples/emoji-picker-demo";
import { MentionsDemo } from "@/registry/examples/mentions-demo";
import { ReactionBarDemo } from "@/registry/examples/reaction-bar-demo";
import { ChatThreadDemo } from "@/registry/examples/chat-thread-demo";
import { CodeBlockDemo } from "@/registry/examples/code-block-demo";
import { AccordionDemo } from "@/registry/examples/accordion-demo";
import AccordionIcons from "@/registry/examples/accordion-icons";
import { ColorPickerDemo } from "@/registry/examples/color-picker-demo";
import { CollapsibleDemo } from "@/registry/examples/collapsible-demo";
import CollapsibleList from "@/registry/examples/collapsible-list";
import { ButtonDemo } from "@/registry/examples/button-demo";
import ButtonIconOnly from "@/registry/examples/button-icon-only";
import ButtonIcons from "@/registry/examples/button-icons";
import ButtonLink from "@/registry/examples/button-link";
import LinkLogo from "@/registry/examples/link-logo";
import CopyButtonIcon from "@/registry/examples/copy-button-icon";
import { CheckboxDemo } from "@/registry/examples/checkbox-demo";
import CheckboxDescription from "@/registry/examples/checkbox-description";
import CheckboxGroupExample from "@/registry/examples/checkbox-group";
import { CommandMenuDemo } from "@/registry/examples/command-menu-demo";
import CommandMenuSettings from "@/registry/examples/command-menu-settings";
import { DialogDemo } from "@/registry/examples/dialog-demo";
import DialogLong from "@/registry/examples/dialog-long";
import { DrawerDemo } from "@/registry/examples/drawer-demo";
import DrawerNavigation from "@/registry/examples/drawer-navigation";
import { EmptyStateDemo } from "@/registry/examples/empty-state-demo";
import EmptyStateInbox from "@/registry/examples/empty-state-inbox";
import EmptyStateSearch from "@/registry/examples/empty-state-search";
import FieldControls from "@/registry/examples/field-controls";
import { FieldDemo } from "@/registry/examples/field-demo";
import FieldValidation from "@/registry/examples/field-validation";
import { DropdownMenuDemo } from "@/registry/examples/dropdown-menu-demo";
import DropdownMenuOptions from "@/registry/examples/dropdown-menu-options";
import DropdownMenuShare from "@/registry/examples/dropdown-menu-share";
import { ImageCompareDemo } from "@/registry/examples/image-compare-demo";
import { InlineEditDemo } from "@/registry/examples/inline-edit-demo";
import { FilterChipDemo } from "@/registry/examples/filter-chip-demo";
import { SoundsDemo } from "@/registry/examples/sounds-demo";
import { NewsletterDemo } from "@/registry/examples/newsletter-demo";
import { FeaturesDemo } from "@/registry/examples/features-demo";
import { InboxDemo } from "@/registry/examples/inbox-demo";
import { AssistantDemo } from "@/registry/examples/assistant-demo";
import { PricingDemo } from "@/registry/examples/pricing-demo";
import { SignInDemo } from "@/registry/examples/sign-in-demo";
import { PreferencesDemo } from "@/registry/examples/preferences-demo";
import { HeroDemo } from "@/registry/examples/hero-demo";
import { FooterDemo } from "@/registry/examples/footer-demo";
import { SiteHeaderDemo } from "@/registry/examples/site-header-demo";
import { TableOfContentsDemo } from "@/registry/examples/table-of-contents-demo";
import { SubscribeFormDemo } from "@/registry/examples/subscribe-form-demo";
import { QuoteDemo } from "@/registry/examples/quote-demo";
import { SkipLinkDemo } from "@/registry/examples/skip-link-demo";
import { AnnouncementDemo } from "@/registry/examples/announcement-demo";
import { RevealDemo } from "@/registry/examples/reveal-demo";
import ImageCompareThemes from "@/registry/examples/image-compare-themes";
import InputAffix from "@/registry/examples/input-affix";
import { InputDemo } from "@/registry/examples/input-demo";
import { KanbanDemo } from "@/registry/examples/kanban-demo";
import { MarqueeDemo } from "@/registry/examples/marquee-demo";
import MarqueeTestimonials from "@/registry/examples/marquee-testimonials";
import InputCopy from "@/registry/examples/input-copy";
import InputInvalid from "@/registry/examples/input-invalid";
import InputPassword from "@/registry/examples/input-password";
import InputSearch from "@/registry/examples/input-search";
import { AvatarDemo } from "@/registry/examples/avatar-demo";
import { OTPFieldDemo } from "@/registry/examples/otp-field-demo";
import OTPFieldVerify from "@/registry/examples/otp-field-verify";
import { NotificationCenterDemo } from "@/registry/examples/notification-center-demo";
import NotificationCenterSystem from "@/registry/examples/notification-center-system";
import { NumberFieldDemo } from "@/registry/examples/number-field-demo";
import NumberFieldFormats from "@/registry/examples/number-field-formats";
import NumberFieldCart from "@/registry/examples/number-field-cart";
import { NumberTickerDemo } from "@/registry/examples/number-ticker-demo";
import NumberTickerStats from "@/registry/examples/number-ticker-stats";
import { ContextMenuDemo } from "@/registry/examples/context-menu-demo";
import { CopyButtonDemo } from "@/registry/examples/copy-button-demo";
import ContextMenuFiles from "@/registry/examples/context-menu-files";
import AvatarList from "@/registry/examples/avatar-list";
import { SeparatorDemo } from "@/registry/examples/separator-demo";
import SeparatorSignIn from "@/registry/examples/separator-sign-in";
import SeparatorStats from "@/registry/examples/separator-stats";
import { SidebarDemo } from "@/registry/examples/sidebar-demo";
import { SkeletonDemo } from "@/registry/examples/skeleton-demo";
import SkeletonList from "@/registry/examples/skeleton-list";
import SkeletonArticle from "@/registry/examples/skeleton-article";
import { SpinnerDemo } from "@/registry/examples/spinner-demo";
import { StepperDemo } from "@/registry/examples/stepper-demo";
import StepperSetup from "@/registry/examples/stepper-setup";
import SpinnerButton from "@/registry/examples/spinner-button";
import SpinnerPanel from "@/registry/examples/spinner-panel";
import { ChipDemo } from "@/registry/examples/chip-demo";
import { KbdDemo } from "@/registry/examples/kbd-demo";
import { AlertDemo } from "@/registry/examples/alert-demo";
import AlertActionsExample from "@/registry/examples/alert-actions";
import AlertForm from "@/registry/examples/alert-form";
import { BadgeDemo } from "@/registry/examples/badge-demo";
import BadgeInvoices from "@/registry/examples/badge-invoices";
import BadgeIntegrations from "@/registry/examples/badge-integrations";
import { LinkDemo } from "@/registry/examples/link-demo";
import KbdShortcuts from "@/registry/examples/kbd-shortcuts";
import { MeterDemo } from "@/registry/examples/meter-demo";
import MeterPassword from "@/registry/examples/meter-password";
import { ProgressDemo } from "@/registry/examples/progress-demo";
import ProgressFiles from "@/registry/examples/progress-files";
import { RadioGroupDemo } from "@/registry/examples/radio-group-demo";
import { RatingDemo } from "@/registry/examples/rating-demo";
import RatingAverage from "@/registry/examples/rating-average";
import { ResizableDemo } from "@/registry/examples/resizable-demo";
import RadioGroupDescription from "@/registry/examples/radio-group-description";
import { SegmentedControlDemo } from "@/registry/examples/segmented-control-demo";
import SegmentedControlFullWidth from "@/registry/examples/segmented-control-full-width";
import SegmentedControlIcons from "@/registry/examples/segmented-control-icons";
import { SelectDemo } from "@/registry/examples/select-demo";
import SelectGroups from "@/registry/examples/select-groups";
import { SwitchDemo } from "@/registry/examples/switch-demo";
import SwitchDisabled from "@/registry/examples/switch-disabled";
import SwitchSettings from "@/registry/examples/switch-settings";
import { TableDemo } from "@/registry/examples/table-demo";
import TablePagination from "@/registry/examples/table-pagination";
import TableScroll from "@/registry/examples/table-scroll";
import { TabsDemo } from "@/registry/examples/tabs-demo";
import TabsIcons from "@/registry/examples/tabs-icons";
import TabsOverflow from "@/registry/examples/tabs-overflow";
import { SliderDemo } from "@/registry/examples/slider-demo";
import SliderIcons from "@/registry/examples/slider-icons";
import SliderRange from "@/registry/examples/slider-range";
import SliderSteps from "@/registry/examples/slider-steps";
import { SortableListDemo } from "@/registry/examples/sortable-list-demo";
import SortableListPlaylist from "@/registry/examples/sortable-list-playlist";
import { ComboboxDemo } from "@/registry/examples/combobox-demo";
import ComboboxAsync from "@/registry/examples/combobox-async";
import ComboboxGroups from "@/registry/examples/combobox-groups";
import ComboboxMultiple from "@/registry/examples/combobox-multiple";
import ComboboxPeople from "@/registry/examples/combobox-people";
import FileUploadCard from "@/registry/examples/file-upload-card";
import { FileUploadDemo } from "@/registry/examples/file-upload-demo";
import FileUploadStates from "@/registry/examples/file-upload-states";
import { HoverCardDemo } from "@/registry/examples/hover-card-demo";
import HoverCardLinks from "@/registry/examples/hover-card-links";
import { PeekDemo } from "@/registry/examples/peek-demo";
import PeekCard from "@/registry/examples/peek-card";
import PeekPhoto from "@/registry/examples/peek-photo";
import { BreadcrumbDemo } from "@/registry/examples/breadcrumb-demo";
import { CalendarDemo } from "@/registry/examples/calendar-demo";
import { CarouselDemo } from "@/registry/examples/carousel-demo";
import { CardDemo } from "@/registry/examples/card-demo";
import CardArticle from "@/registry/examples/card-article";
import CardLink from "@/registry/examples/card-link";
import CardPricing from "@/registry/examples/card-pricing";
import CardSettings from "@/registry/examples/card-settings";
import CalendarWeekdays from "@/registry/examples/calendar-weekdays";
import { DateFieldDemo } from "@/registry/examples/date-field-demo";
import DateFieldRange from "@/registry/examples/date-field-range";
import { DatePickerDemo } from "@/registry/examples/date-picker-demo";
import { TimePickerDemo } from "@/registry/examples/time-picker-demo";
import DatePickerBooking from "@/registry/examples/date-picker-booking";
import ChatThreadSupport from "@/registry/examples/chat-thread-support";
import ComposerAssistant from "@/registry/examples/composer-assistant";
import MentionsTextarea from "@/registry/examples/mentions-textarea";
import InlineEditSave from "@/registry/examples/inline-edit-save";
import FilterChipIcons from "@/registry/examples/filter-chip-icons";
import FilterChipRow from "@/registry/examples/filter-chip-row";
import FilterChipSingle from "@/registry/examples/filter-chip-single";
import QuoteSmall from "@/registry/examples/quote-small";
import CodeBlockTabs from "@/registry/examples/code-block-tabs";
import CodeBlockFiles from "@/registry/examples/code-block-files";
import TimePickerMeeting from "@/registry/examples/time-picker-meeting";
import TimePickerField from "@/registry/examples/time-picker-field";
import BreadcrumbResize from "@/registry/examples/breadcrumb-resize";
import { ScrollAreaDemo } from "@/registry/examples/scroll-area-demo";
import ScrollAreaHorizontal from "@/registry/examples/scroll-area-horizontal";
import { NavigationMenuDemo } from "@/registry/examples/navigation-menu-demo";
import NavigationMenuIcons from "@/registry/examples/navigation-menu-icons";
import { PaginationDemo } from "@/registry/examples/pagination-demo";
import PaginationLinks from "@/registry/examples/pagination-links";
import PaginationResults from "@/registry/examples/pagination-results";
import { PopoverDemo } from "@/registry/examples/popover-demo";
import PopoverForm from "@/registry/examples/popover-form";
import PopoverHover from "@/registry/examples/popover-hover";
import { TagInputDemo } from "@/registry/examples/tag-input-demo";
import TagInputInvite from "@/registry/examples/tag-input-invite";
import { TextareaDemo } from "@/registry/examples/textarea-demo";
import { TimelineDemo } from "@/registry/examples/timeline-demo";
import TextareaComposer from "@/registry/examples/textarea-composer";
import TextareaCopy from "@/registry/examples/textarea-copy";
import TextareaGrow from "@/registry/examples/textarea-grow";
import TextareaInvalid from "@/registry/examples/textarea-invalid";
import { ToastDemo } from "@/registry/examples/toast-demo";
import ToastAction from "@/registry/examples/toast-action";
import ToastUpdate from "@/registry/examples/toast-update";
import { ToggleDemo } from "@/registry/examples/toggle-demo";
import ToggleCall from "@/registry/examples/toggle-call";
import TogglePost from "@/registry/examples/toggle-post";
import { ToggleGroupDemo } from "@/registry/examples/toggle-group-demo";
import ToggleGroupToolbar from "@/registry/examples/toggle-group-toolbar";
import ToggleGroupWords from "@/registry/examples/toggle-group-words";
import { TooltipDemo } from "@/registry/examples/tooltip-demo";
import { TourDemo } from "@/registry/examples/tour-demo";
import { TreeViewDemo } from "@/registry/examples/tree-view-demo";
import TreeViewOutline from "@/registry/examples/tree-view-outline";
import { ToolbarDemo } from "@/registry/examples/toolbar-demo";
import ToolbarEditor from "@/registry/examples/toolbar-editor";
import TooltipSides from "@/registry/examples/tooltip-sides";
import TooltipCopy from "@/registry/examples/tooltip-copy";
import TooltipDescription from "@/registry/examples/tooltip-description";

/** The playground demo of each component, driven by its knobs. */
export const DEMOS: Record<string, ComponentType<{ state: PlaygroundState }>> = {
  accordion: AccordionDemo,
  button: ButtonDemo,
  checkbox: CheckboxDemo,
  collapsible: CollapsibleDemo,
  "color-picker": ColorPickerDemo,
  combobox: ComboboxDemo,
  "command-menu": CommandMenuDemo,
  "context-menu": ContextMenuDemo,
  "copy-button": CopyButtonDemo,
  calendar: CalendarDemo,
  carousel: CarouselDemo,
  card: CardDemo,
  "date-field": DateFieldDemo,
  "date-picker": DatePickerDemo,
  "time-picker": TimePickerDemo,
  "code-block": CodeBlockDemo,
  "chat-thread": ChatThreadDemo,
  composer: ComposerDemo,
  "emoji-picker": EmojiPickerDemo,
  mentions: MentionsDemo,
  "reaction-bar": ReactionBarDemo,
  dialog: DialogDemo,
  drawer: DrawerDemo,
  "empty-state": EmptyStateDemo,
  field: FieldDemo,
  "dropdown-menu": DropdownMenuDemo,
  "image-compare": ImageCompareDemo,
  "inline-edit": InlineEditDemo,
  "filter-chip": FilterChipDemo,
  sounds: SoundsDemo,
  newsletter: NewsletterDemo,
  features: FeaturesDemo,
  inbox: InboxDemo,
  assistant: AssistantDemo,
  pricing: PricingDemo,
  "sign-in": SignInDemo,
  preferences: PreferencesDemo,
  hero: HeroDemo,
  footer: FooterDemo,
  "site-header": SiteHeaderDemo,
  "table-of-contents": TableOfContentsDemo,
  "subscribe-form": SubscribeFormDemo,
  quote: QuoteDemo,
  "skip-link": SkipLinkDemo,
  announcement: AnnouncementDemo,
  reveal: RevealDemo,
  input: InputDemo,
  kanban: KanbanDemo,
  marquee: MarqueeDemo,
  "notification-center": NotificationCenterDemo,
  "number-field": NumberFieldDemo,
  "number-ticker": NumberTickerDemo,
  "otp-field": OTPFieldDemo,
  breadcrumb: BreadcrumbDemo,
  "navigation-menu": NavigationMenuDemo,
  "scroll-area": ScrollAreaDemo,
  pagination: PaginationDemo,
  avatar: AvatarDemo,
  badge: BadgeDemo,
  alert: AlertDemo,
  chip: ChipDemo,
  kbd: KbdDemo,
  link: LinkDemo,
  "file-upload": FileUploadDemo,
  "hover-card": HoverCardDemo,
  peek: PeekDemo,
  popover: PopoverDemo,
  meter: MeterDemo,
  progress: ProgressDemo,
  "radio-group": RadioGroupDemo,
  rating: RatingDemo,
  resizable: ResizableDemo,
  "segmented-control": SegmentedControlDemo,
  select: SelectDemo,
  separator: SeparatorDemo,
  sidebar: SidebarDemo,
  skeleton: SkeletonDemo,
  spinner: SpinnerDemo,
  stepper: StepperDemo,
  switch: SwitchDemo,
  table: TableDemo,
  tabs: TabsDemo,
  slider: SliderDemo,
  "sortable-list": SortableListDemo,
  "tag-input": TagInputDemo,
  textarea: TextareaDemo,
  timeline: TimelineDemo,
  toast: ToastDemo,
  toggle: ToggleDemo,
  "toggle-group": ToggleGroupDemo,
  tooltip: TooltipDemo,
  tour: TourDemo,
  "tree-view": TreeViewDemo,
  toolbar: ToolbarDemo,
};

/** Standalone examples, shown with their own source (registry/examples/<name>.tsx). */
export const EXAMPLES: Record<string, ComponentType> = {
  "accordion-icons": AccordionIcons,
  "collapsible-list": CollapsibleList,
  "button-icons": ButtonIcons,
  "button-icon-only": ButtonIconOnly,
  "button-link": ButtonLink,
  "link-logo": LinkLogo,
  "copy-button-icon": CopyButtonIcon,
  "checkbox-group": CheckboxGroupExample,
  "checkbox-description": CheckboxDescription,
  "combobox-multiple": ComboboxMultiple,
  "combobox-groups": ComboboxGroups,
  "combobox-async": ComboboxAsync,
  "combobox-people": ComboboxPeople,
  "avatar-list": AvatarList,
  "separator-sign-in": SeparatorSignIn,
  "separator-stats": SeparatorStats,
  "skeleton-list": SkeletonList,
  "skeleton-article": SkeletonArticle,
  "spinner-button": SpinnerButton,
  "spinner-panel": SpinnerPanel,
  "command-menu-settings": CommandMenuSettings,
  "context-menu-files": ContextMenuFiles,
  "calendar-weekdays": CalendarWeekdays,
  "card-pricing": CardPricing,
  "card-article": CardArticle,
  "card-link": CardLink,
  "card-settings": CardSettings,
  "date-field-range": DateFieldRange,
  "date-picker-booking": DatePickerBooking,
  "time-picker-meeting": TimePickerMeeting,
  "code-block-tabs": CodeBlockTabs,
  "chat-thread-support": ChatThreadSupport,
  "composer-assistant": ComposerAssistant,
  "mentions-textarea": MentionsTextarea,
  "inline-edit-save": InlineEditSave,
  "filter-chip-icons": FilterChipIcons,
  "filter-chip-row": FilterChipRow,
  "filter-chip-single": FilterChipSingle,
  "quote-small": QuoteSmall,
  "code-block-files": CodeBlockFiles,
  "time-picker-field": TimePickerField,
  "dialog-long": DialogLong,
  "drawer-navigation": DrawerNavigation,
  "empty-state-search": EmptyStateSearch,
  "empty-state-inbox": EmptyStateInbox,
  "field-validation": FieldValidation,
  "field-controls": FieldControls,
  "dropdown-menu-options": DropdownMenuOptions,
  "dropdown-menu-share": DropdownMenuShare,
  "input-search": InputSearch,
  "image-compare-themes": ImageCompareThemes,
  "notification-center-system": NotificationCenterSystem,
  "input-affix": InputAffix,
  "input-password": InputPassword,
  "input-copy": InputCopy,
  "input-invalid": InputInvalid,
  "number-field-formats": NumberFieldFormats,
  "number-field-cart": NumberFieldCart,
  "number-ticker-stats": NumberTickerStats,
  "marquee-testimonials": MarqueeTestimonials,
  "otp-field-verify": OTPFieldVerify,
  "breadcrumb-resize": BreadcrumbResize,
  "navigation-menu-icons": NavigationMenuIcons,
  "scroll-area-horizontal": ScrollAreaHorizontal,
  "pagination-results": PaginationResults,
  "pagination-links": PaginationLinks,
  "kbd-shortcuts": KbdShortcuts,
  "badge-invoices": BadgeInvoices,
  "alert-actions": AlertActionsExample,
  "alert-form": AlertForm,
  "badge-integrations": BadgeIntegrations,
  "file-upload-card": FileUploadCard,
  "file-upload-states": FileUploadStates,
  "hover-card-links": HoverCardLinks,
  "peek-card": PeekCard,
  "peek-photo": PeekPhoto,
  "popover-form": PopoverForm,
  "popover-hover": PopoverHover,
  "meter-password": MeterPassword,
  "stepper-setup": StepperSetup,
  "progress-files": ProgressFiles,
  "radio-group-description": RadioGroupDescription,
  "segmented-control-icons": SegmentedControlIcons,
  "segmented-control-full-width": SegmentedControlFullWidth,
  "select-groups": SelectGroups,
  "switch-settings": SwitchSettings,
  "switch-disabled": SwitchDisabled,
  "table-pagination": TablePagination,
  "table-scroll": TableScroll,
  "tabs-icons": TabsIcons,
  "tabs-overflow": TabsOverflow,
  "tag-input-invite": TagInputInvite,
  "slider-range": SliderRange,
  "slider-steps": SliderSteps,
  "slider-icons": SliderIcons,
  "sortable-list-playlist": SortableListPlaylist,
  "textarea-grow": TextareaGrow,
  "textarea-composer": TextareaComposer,
  "textarea-copy": TextareaCopy,
  "textarea-invalid": TextareaInvalid,
  "toast-action": ToastAction,
  "toast-update": ToastUpdate,
  "toggle-call": ToggleCall,
  "toggle-post": TogglePost,
  "toggle-group-toolbar": ToggleGroupToolbar,
  "toggle-group-words": ToggleGroupWords,
  "tooltip-sides": TooltipSides,
  "tree-view-outline": TreeViewOutline,
  "rating-average": RatingAverage,
  "tooltip-copy": TooltipCopy,
  "tooltip-description": TooltipDescription,
  "toolbar-editor": ToolbarEditor,
};
