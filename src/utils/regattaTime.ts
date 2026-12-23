export type ComputedScheduleStatus = 'upcoming' | 'live' | 'completed';

/**
 * Returns current date (YYYY-MM-DD) and minutes since midnight in Asia/Kolkata.
 */
export function getKolkataNow(now: Date = new Date()): { dateISO: string; minutes: number } {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(now);

  const map: Record<string, string> = {};
  for (const p of parts) {
    if (p.type !== 'literal') map[p.type] = p.value;
  }

  const hour = Number(map.hour === '24' ? '0' : map.hour);
  const minute = Number(map.minute);
  return {
    dateISO: `${map.year}-${map.month}-${map.day}`,
    minutes: hour * 60 + minute,
  };
}

function parseTimeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.trim().split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return h * 60 + m;
}

/**
 * Computes schedule item status ('upcoming' | 'live' | 'completed') from
 * the single-source event date (YYYY-MM-DD) and Asia/Kolkata current time.
 */
export function getScheduleItemStatus(
  eventDateISO: string,
  startTime: string,
  endTime?: string,
  now: Date = new Date()
): ComputedScheduleStatus {
  const kolkata = getKolkataNow(now);

  if (kolkata.dateISO < eventDateISO) return 'upcoming';
  if (kolkata.dateISO > eventDateISO) return 'completed';

  const startMin = parseTimeToMinutes(startTime);
  const endMin = endTime ? parseTimeToMinutes(endTime) : startMin + 45;

  if (kolkata.minutes < startMin) return 'upcoming';
  if (kolkata.minutes <= endMin) return 'live';
  return 'completed';
}
