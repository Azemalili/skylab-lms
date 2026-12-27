import { describe, expect, it } from 'vitest';
import { debtsFrom } from './debts.js';

const enrollment = (id, total_amount, extra = {}) => ({ id, student_id: id, total_amount, ...extra });

describe('debtsFrom', () => {
  it('subtracts only the payments of the same enrolment', () => {
    const [first, second] = debtsFrom(
      [enrollment(1, '11500.00'), enrollment(2, '9000.00')],
      [{ enrollment_id: 1, amount: '4500.00' }, { enrollment_id: 1, amount: '1000.00' }, { enrollment_id: 2, amount: '9000.00' }],
    );
    expect(first).toMatchObject({ id: 1, price: 11500, paid: 5500, left: 6000 });
    expect(second).toMatchObject({ id: 2, price: 9000, paid: 9000, left: 0 });
  });

  it('puts the largest debt first', () => {
    expect(debtsFrom([enrollment(1, '100.00'), enrollment(2, '900.00'), enrollment(3, '500.00')], []).map((row) => row.id)).toEqual([2, 3, 1]);
  });

  it('never shows a negative debt and leaves no rounding remainder', () => {
    expect(debtsFrom([enrollment(1, '100.00')], [{ enrollment_id: 1, amount: '150.00' }])[0].left).toBe(0);
    expect(debtsFrom([enrollment(1, '0.30')], [{ enrollment_id: 1, amount: '0.10' }, { enrollment_id: 1, amount: '0.20' }])[0].left).toBe(0);
  });
});
