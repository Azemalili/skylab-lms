export const monthNames = ['janar', 'shkurt', 'mars', 'prill', 'maj', 'qershor', 'korrik', 'gusht', 'shtator', 'tetor', 'nëntor', 'dhjetor'];

/** "2026-09" becomes "shtator 2026". */
export const formatMonth = (value) => {
  const [year, month] = value.split('-');
  return `${monthNames[Number(month) - 1]} ${year}`;
};

export const formatDate = (value, fallback = 'Nuk është dhënë') => {
  if (!value) return fallback;
  const normalized = typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? `${value}T00:00:00`
    : value;
  const date = new Date(normalized);
  // Chrome has no Albanian dates (it falls back to English), so the month comes from our own list.
  return Number.isNaN(date.getTime()) ? fallback : `${date.getDate()} ${monthNames[date.getMonth()]} ${date.getFullYear()}`;
};

/** "2026-12-14" becomes "14 dhjetor". */
export const formatDay = (value) => formatDate(value, '').replace(/ \d{4}$/, '');
