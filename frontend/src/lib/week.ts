import type { HeatmapDay } from "@/types";

export interface WeekDay extends HeatmapDay {
  when: "past" | "today" | "future";
}

const dateKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/**
 * The current Persian week, شنبه to جمعه, from a daily series that ends on
 * today's study day. Days still to come carry no count.
 */
export function persianWeek(days: HeatmapDay[]): WeekDay[] {
  const today = days[days.length - 1]?.date;
  if (!today) return [];
  const counts = new Map(days.map((d) => [d.date, d.count]));
  // Noon keeps the date stable across daylight-saving changes.
  const cursor = new Date(`${today}T12:00:00`);
  // getDay(): Sunday is 0 and Saturday 6, so Saturday must map to 0.
  cursor.setDate(cursor.getDate() - ((cursor.getDay() + 1) % 7));
  return Array.from({ length: 7 }, () => {
    const date = dateKey(cursor);
    cursor.setDate(cursor.getDate() + 1);
    return {
      date,
      count: counts.get(date) ?? 0,
      when: date === today ? "today" : date < today ? "past" : "future",
    };
  });
}
