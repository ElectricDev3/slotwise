import { zonedTimeToUtc } from "./timezone";

export interface TimeWindow {
  weekday: number;
  start_time: string;
  end_time: string;
}

export interface BusyRange {
  start_at: string;
  end_at: string;
}

export interface Slot {
  start: Date;
  end: Date;
}

const SLOT_STEP_MINUTES = 15;

export function weekdayOfDate(dateStr: string): number {
  return new Date(`${dateStr}T00:00:00Z`).getUTCDay();
}

export function computeAvailableSlots(
  windowsForDate: TimeWindow[],
  dateStr: string,
  timeZone: string,
  durationMinutes: number,
  busy: BusyRange[],
  now: Date = new Date()
): Slot[] {
  const step = Math.min(SLOT_STEP_MINUTES, durationMinutes);
  const busyRanges = busy.map((b) => ({ start: new Date(b.start_at), end: new Date(b.end_at) }));
  const slots: Slot[] = [];

  for (const window of windowsForDate) {
    const windowStart = zonedTimeToUtc(dateStr, window.start_time, timeZone);
    const windowEnd = zonedTimeToUtc(dateStr, window.end_time, timeZone);

    for (
      let candidateStart = new Date(windowStart);
      candidateStart.getTime() + durationMinutes * 60_000 <= windowEnd.getTime();
      candidateStart = new Date(candidateStart.getTime() + step * 60_000)
    ) {
      const candidateEnd = new Date(candidateStart.getTime() + durationMinutes * 60_000);

      if (candidateStart.getTime() <= now.getTime()) continue;

      const overlaps = busyRanges.some(
        (b) => candidateStart.getTime() < b.end.getTime() && candidateEnd.getTime() > b.start.getTime()
      );
      if (overlaps) continue;

      slots.push({ start: candidateStart, end: candidateEnd });
    }
  }

  return slots.sort((a, b) => a.start.getTime() - b.start.getTime());
}
