import { describe, it, expect } from 'vitest';
import { getScheduleItemStatus } from './regattaTime';

describe('getScheduleItemStatus (Asia/Kolkata)', () => {
  const eventDate = '2027-03-20';

  it('returns upcoming before event date', () => {
    const before = new Date('2027-03-19T18:00:00+05:30');
    expect(getScheduleItemStatus(eventDate, '10:00', '15:30', before)).toBe('upcoming');
  });

  it('returns completed after event date', () => {
    const after = new Date('2027-03-21T09:00:00+05:30');
    expect(getScheduleItemStatus(eventDate, '19:15', '20:00', after)).toBe('completed');
  });

  it('computes upcoming, live, and completed on event day in IST', () => {
    const morning = new Date('2027-03-20T09:30:00+05:30');
    const during = new Date('2027-03-20T12:00:00+05:30');
    const evening = new Date('2027-03-20T16:00:00+05:30');

    expect(getScheduleItemStatus(eventDate, '10:00', '15:30', morning)).toBe('upcoming');
    expect(getScheduleItemStatus(eventDate, '10:00', '15:30', during)).toBe('live');
    expect(getScheduleItemStatus(eventDate, '10:00', '15:30', evening)).toBe('completed');
  });
});
