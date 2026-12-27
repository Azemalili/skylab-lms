import { statusLabel } from '../../utils/labels.js';

/** Every filter compares the text the table shows, so 'accepted' and 'approved' are one choice. '' means all. */
const valueOf = {
  status: (row) => statusLabel(row.status),
  generation: (row) => `Gjenerata ${row.generation_number}`,
  program: (row) => row.pack_name || 'Pa program',
  group: (row) => row.group_name || 'Pa grup',
};
const keys = Object.keys(valueOf);

export const noFilters = { search: '', status: '', generation: '', program: '', group: '' };
export const isFiltered = (filters) => Object.values(filters).some(Boolean);

const matches = (row, filters, only = keys) => only.every((key) => !filters[key] || valueOf[key](row) === filters[key]);

const searchText = (row) => [
  row.student_first_name, row.student_last_name, row.parent_first_name, row.parent_last_name, row.pack_name, row.group_name, statusLabel(row.status),
].filter(Boolean).join(' ').toLowerCase();

export const filterApplications = (rows, filters) =>
  rows.filter((row) => matches(row, filters) && searchText(row).includes(filters.search.trim().toLowerCase()));

const choices = (rows, key, last) => [...new Set(rows.map(valueOf[key]))]
  .sort((a, b) => (a === last) - (b === last) || a.localeCompare(b, 'sq', { numeric: true }));

/** The choices found in the applications: programs of the chosen generation, groups of the chosen program. */
export const filterOptions = (rows, filters) => ({
  status: [...new Set(['pending', 'approved', 'rejected', ...rows.map((row) => row.status)].map(statusLabel))],
  generation: choices(rows, 'generation').reverse(),
  program: choices(rows.filter((row) => matches(row, filters, ['generation'])), 'program', 'Pa program'),
  group: choices(rows.filter((row) => matches(row, filters, ['generation', 'program'])), 'group', 'Pa grup'),
});

/** Drops a choice that is no longer offered, such as a group of another program. */
export const fitFilters = (rows, filters) => keys.reduce((current, key) => (
  current[key] && !filterOptions(rows, current)[key].includes(current[key]) ? { ...current, [key]: '' } : current
), filters);
