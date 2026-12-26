const months = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const parts = (value) => {
  const [year = '', month = ''] = (value || '').split('-');
  return { year, month };
};

export default function MonthPicker({ value, onChange, minValue, label }) {
  const selected = parts(value);
  const minimum = parts(minValue);
  const currentYear = new Date().getFullYear();
  const firstYear = Math.min(currentYear - 2, Number(selected.year) || currentYear, Number(minimum.year) || currentYear);
  const lastYear = Math.max(currentYear + 12, Number(selected.year) || currentYear);
  const years = Array.from({ length: lastYear - firstYear + 1 }, (_, index) => String(firstYear + index));

  const update = (year, month) => {
    if (!year || !month) return onChange('');
    const next = `${year}-${month}`;
    onChange(minValue && next < minValue ? minValue : next);
  };

  return <div className="brand-month-picker">
    <span className="month-picker-icon" aria-hidden="true"><i /> <b>▦</b></span>
    <select aria-label={`${label} month`} required value={selected.month} onChange={(event) => update(selected.year || String(currentYear), event.target.value)}>
      <option value="">Muaji</option>
      {months.map((month, index) => {
        const number = String(index + 1).padStart(2, '0');
        const candidate = `${selected.year || minimum.year || currentYear}-${number}`;
        return <option key={month} value={number} disabled={Boolean(minValue && candidate < minValue)}>{month}</option>;
      })}
    </select>
    <select aria-label={`${label} year`} required value={selected.year} onChange={(event) => update(event.target.value, selected.month || '01')}>
      <option value="">Viti</option>
      {years.map((year) => <option key={year} value={year} disabled={Boolean(minimum.year && year < minimum.year)}>{year}</option>)}
    </select>
  </div>;
}
