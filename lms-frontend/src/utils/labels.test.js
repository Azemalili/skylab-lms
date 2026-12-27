import { describe, expect, it } from 'vitest';
import { attendanceLabel, dayLabel, genderLabel, methodLabel, relationLabel, scheduleText, statusLabel } from './labels.js';
import { formatDate } from './date.js';

describe('Albanian labels for stored values', () => {
  it('names the days of a schedule and leaves the times alone', () => {
    expect(scheduleText('Monday 17:00–18:30, Saturday 10:00–11:00')).toBe('E hënë 17:00–18:30, E shtunë 10:00–11:00');
    expect(dayLabel('Wednesday')).toBe('E mërkurë');
    expect(scheduleText(null)).toBe('');
  });

  it('leaves a schedule that is already in Albanian alone', () => {
    expect(scheduleText('E premte 17:00')).toBe('E premte 17:00');
  });

  it('names every stored payment method, relation, gender and status', () => {
    expect(['cash', 'card', 'bank_transfer'].map(methodLabel)).toEqual(['Para në dorë', 'Kartelë', 'Transfertë bankare']);
    expect(['father', 'mother', 'guardian'].map(relationLabel)).toEqual(['Babai', 'Nëna', 'Kujdestari']);
    expect(['M', 'F'].map(genderLabel)).toEqual(['Mashkull', 'Femër']);
    expect(['present', 'absent', 'late'].map(attendanceLabel)).toEqual(['I pranishëm', 'Mungon', 'Me vonesë']);
    expect(['pending', 'approved', 'accepted', 'rejected', 'cancelled'].map(statusLabel)).toEqual(['Në pritje', 'Pranuar', 'Pranuar', 'Refuzuar', 'Anuluar']);
    expect(['active', 'inactive', 'completed', 'dropped'].map(statusLabel)).toEqual(['Aktiv', 'Joaktiv', 'Përfunduar', 'Ndërprerë']);
  });

  it('shows an unknown value as it is', () => {
    expect(methodLabel('voucher')).toBe('voucher');
    expect(statusLabel(undefined)).toBe('');
  });

  it('writes months in Albanian', () => {
    expect(formatDate('2026-12-27')).toBe('27 dhjetor 2026');
  });
});
