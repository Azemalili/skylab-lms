/* A filter is { key, label, all, values(row), last?, order?, newestFirst?, always?, within? }.
   values: the texts of a row it compares; last: the choice listed at the end; order: a fixed order;
   newestFirst: the highest number at the top;
   always: choices offered even when no row has them; within: filters whose choice narrows this one's list. */

export const emptyFilters = (defs) => ({ search: '', ...Object.fromEntries(defs.map(({ key }) => [key, ''])) });
export const isFiltered = (filters) => Object.values(filters).some(Boolean);

export const matchesFilters = (row, filters, defs) =>
  defs.every(({ key, values }) => !filters[key] || values(row).includes(filters[key]));

const optionsOf = ({ values, last, order, newestFirst, always = [], within = [] }, rows, filters, defs) => {
  const narrowing = defs.filter(({ key }) => within.includes(key));
  const found = [...new Set([...always, ...rows.filter((row) => matchesFilters(row, filters, narrowing)).flatMap(values)])].filter(Boolean);
  if (always.length) return found;
  const sorted = found.sort((a, b) => (order
    ? order.indexOf(a) - order.indexOf(b)
    : (a === last) - (b === last) || a.localeCompare(b, 'sq', { numeric: true })));
  return newestFirst ? sorted.reverse() : sorted;
};

/** The choices found in the rows, per filter. */
export const filterOptions = (rows, filters, defs) =>
  Object.fromEntries(defs.map((def) => [def.key, optionsOf(def, rows, filters, defs)]));

/** Drops a choice that is no longer offered, such as a group of another program. */
export const fitFilters = (rows, filters, defs) => defs.reduce((current, def) => (
  current[def.key] && !optionsOf(def, rows, current, defs).includes(current[def.key]) ? { ...current, [def.key]: '' } : current
), filters);
