import { formatMonth } from '../../utils/date.js';
import { methodLabel } from '../../utils/labels.js';
import { matchesFilters } from '../../utils/tableFilters.js';

const monthOf = (row) => String(row.payment_date).slice(0, 7);

/** The months come from the payments themselves, newest first. */
export const paymentFilters = (payments) => [
  { key: 'method', label: 'Mënyra', all: 'Çdo mënyrë', values: (row) => [methodLabel(row.method)] },
  { key: 'month', label: 'Muaji', all: 'Çdo muaj', values: (row) => [formatMonth(monthOf(row))], order: [...new Set(payments.map(monthOf))].sort().reverse().map(formatMonth) },
];

export const filterPayments = (payments, filters, defs) => payments.filter((row) =>
  matchesFilters(row, filters, defs)
  && `${row.first_name} ${row.last_name} ${methodLabel(row.method)}`.toLowerCase().includes(filters.search.trim().toLowerCase()));
