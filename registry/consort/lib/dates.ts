// First in the file: the shadcn CLI drops a comment that no code precedes.
export type DateRange = {
  // A span of days. Either end can be missing while it is being picked or typed.
  start: Date | null;
  end: Date | null;
};

// Day arithmetic for the Calendar, the Date Field and the Date Picker. A day is a plain `Date` at
// local midnight: no time, no time zone to think about. Every date these helpers return is one.

/**
 * The day at year, month (0 to 11) and day. The month and the day can overflow: day 0 is the last
 * day of the month before. Years under 100 stay as they are, where `new Date` would add 1900.
 */
export function makeDate(year: number, month: number, day: number) {
  const date = new Date(2000, 0, 1);
  date.setFullYear(year, month, day);
  return date;
}

export function startOfDay(date: Date) {
  return makeDate(date.getFullYear(), date.getMonth(), date.getDate());
}

export function startOfMonth(date: Date) {
  return makeDate(date.getFullYear(), date.getMonth(), 1);
}

/** How many days a month has, the month counted from 0. */
export function daysInMonth(year: number, month: number) {
  return makeDate(year, month + 1, 0).getDate();
}

export function addDays(date: Date, days: number) {
  return makeDate(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

/** The same day some months later or earlier, or the last day of that month if it is shorter. */
export function addMonths(date: Date, months: number) {
  const target = makeDate(date.getFullYear(), date.getMonth() + months, 1);
  const last = daysInMonth(target.getFullYear(), target.getMonth());
  return makeDate(target.getFullYear(), target.getMonth(), Math.min(date.getDate(), last));
}

export function isSameDay(a: Date | null | undefined, b: Date | null | undefined) {
  return (
    !!a &&
    !!b &&
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function isSameMonth(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

/** Below zero if `a` is the earlier day, zero on the same day, above zero if it is the later. */
export function compareDays(a: Date, b: Date) {
  return startOfDay(a).getTime() - startOfDay(b).getTime();
}

/** The day, moved inside `min` and `max` if it falls outside. */
export function clampDay(date: Date, min?: Date | null, max?: Date | null) {
  if (min && compareDays(date, min) < 0) return startOfDay(min);
  if (max && compareDays(date, max) > 0) return startOfDay(max);
  return date;
}

export function isOutOfRange(date: Date, min?: Date | null, max?: Date | null) {
  return (!!min && compareDays(date, min) < 0) || (!!max && compareDays(date, max) > 0);
}

const pad = (value: number, length: number) => String(value).padStart(length, "0");

/** "2026-12-09": the form a date input submits, and a stable key for a day. */
export function toISODate(date: Date) {
  return `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1, 2)}-${pad(date.getDate(), 2)}`;
}

/** The day "2026-12-09" names, or null if it names none. */
export function fromISODate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const [year, month, day] = [Number(match[1]), Number(match[2]) - 1, Number(match[3])];
  const date = makeDate(year, month, day);
  return date.getMonth() === month && date.getDate() === day ? date : null;
}

/** Regions whose week starts on Sunday, or Saturday, when the browser can't tell (CLDR). */
const SUNDAY = new Set(
  "AG AS BD BR BS BT BW BZ CA CO DM DO ET GT GU HK HN ID IL IN JM JP KE KH KR LA MH MM MO MT MX MZ NI NP PA PE PH PK PR PT PY SA SG SV TH TT TW UM US VE VI WS YE ZA ZW".split(
    " ",
  ),
);
const SATURDAY = new Set("AE AF BH DJ DZ EG IQ IR JO KW LY OM QA SD SY".split(" "));

type WeekInfo = { firstDay: number };
type LocaleWithWeek = Intl.Locale & { getWeekInfo?: () => WeekInfo; weekInfo?: WeekInfo };

/** The day a week starts on where `locale` is used: 0 for Sunday, 1 for Monday, 6 for Saturday. */
export function firstDayOfWeek(locale: string) {
  try {
    const intl = new Intl.Locale(locale) as LocaleWithWeek;
    const info = intl.getWeekInfo?.() ?? intl.weekInfo;
    // Intl counts from Monday = 1 to Sunday = 7.
    if (info?.firstDay) return info.firstDay % 7;
    const region = intl.maximize().region ?? "";
    if (SUNDAY.has(region)) return 0;
    if (SATURDAY.has(region)) return 6;
  } catch {
    // An unknown locale: the most common week.
  }
  return 1;
}
