/** One row per enrolment with its price, the amount paid and the amount left, largest debt first. */
export const debtsFrom = (enrollments, payments) => {
  const cents = {}; // Whole cents, so that sums leave no rounding remainder.
  payments.forEach((payment) => { cents[payment.enrollment_id] = (cents[payment.enrollment_id] || 0) + Math.round(Number(payment.amount) * 100); });
  return enrollments.map((row) => {
    const price = Math.round(Number(row.total_amount) * 100);
    const paid = cents[row.id] || 0;
    return { ...row, price: price / 100, paid: paid / 100, left: Math.max(price - paid, 0) / 100 };
  }).sort((a, b) => b.left - a.left);
};
