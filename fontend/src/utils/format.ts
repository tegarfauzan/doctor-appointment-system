const JAKARTA_TZ = "Asia/Jakarta";

const LONG_FORMATTER = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "long",
  year: "numeric",
  timeZone: JAKARTA_TZ,
});

const SHORT_FORMATTER = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: JAKARTA_TZ,
});

const DAY_MONTH_FORMATTER = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  timeZone: JAKARTA_TZ,
});

const WEEKDAY_FORMATTER = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  timeZone: JAKARTA_TZ,
});

export const formatDate = (
  iso: string | null | undefined,
  monthStyle: "long" | "short" = "long"
): string => {
  const trimmed = iso?.trim();
  if (!trimmed) return "-";

  const date = /^\d{4}-\d{2}-\d{2}$/.test(trimmed)
    ? new Date(`${trimmed}T00:00:00+07:00`)
    : new Date(trimmed);

  if (Number.isNaN(date.getTime())) return "-";

  return (monthStyle === "short" ? SHORT_FORMATTER : LONG_FORMATTER).format(
    date
  );
};

export const formatSlotDate = (
  dateStr: string
): { dayMonth: string; weekday: string } => {
  const date = new Date(`${dateStr.trim()}T00:00:00+07:00`);
  if (Number.isNaN(date.getTime())) {
    return { dayMonth: "-", weekday: "-" };
  }

  return {
    dayMonth: DAY_MONTH_FORMATTER.format(date),
    weekday: WEEKDAY_FORMATTER.format(date),
  };
};
