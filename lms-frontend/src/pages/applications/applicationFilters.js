import { statusLabel } from '../../utils/labels.js';
import { matchesFilters } from '../../utils/tableFilters.js';

/** An approved application has become an enrolment, so the page no longer lists it. */
export const openApplications = (rows) => rows.filter((row) => !['approved', 'accepted'].includes(row.status));

/** Every filter compares the text the table shows. */
export const statusFilter = { key: 'status', always: ['pending', 'rejected'].map(statusLabel), values: (row) => [statusLabel(row.status)] };
export const listFilters = [
  { key: 'generation', label: 'Gjenerata', all: 'Çdo gjeneratë', values: (row) => [`Gjenerata ${row.generation_number}`], newestFirst: true },
  { key: 'program', label: 'Programi', all: 'Çdo program', values: (row) => [row.pack_name || 'Pa program'], last: 'Pa program', within: ['generation'] },
  { key: 'group', label: 'Grupi', all: 'Çdo grup', values: (row) => [row.group_name || 'Pa grup'], last: 'Pa grup', within: ['generation', 'program'] },
];
export const applicationFilters = [statusFilter, ...listFilters];

const searchText = (row) => [
  row.student_first_name, row.student_last_name, row.parent_first_name, row.parent_last_name, row.pack_name, row.group_name, statusLabel(row.status),
].filter(Boolean).join(' ').toLowerCase();

export const filterApplications = (rows, filters) =>
  rows.filter((row) => matchesFilters(row, filters, applicationFilters) && searchText(row).includes(filters.search.trim().toLowerCase()));
