import { isFiltered, noFilters } from './applicationFilters.js';

const lists = [
  ['generation', 'Gjenerata', 'Çdo gjeneratë'],
  ['program', 'Programi', 'Çdo program'],
  ['group', 'Grupi', 'Çdo grup'],
];

export default function ApplicationFilters({ filters, options, count, onChange }) {
  const set = (key, value) => onChange({ ...filters, [key]: value });
  return <div className="table-toolbar">
    <label className="search-box"><span>⌕</span><input value={filters.search} onChange={(event) => set('search', event.target.value)} placeholder="Kërko aplikimet" /></label>
    <div className="archive-tabs filter-status" role="group" aria-label="Statusi">
      {['', ...options.status].map((status) => <button key={status} type="button" className={filters.status === status ? 'active' : ''} aria-pressed={filters.status === status} onClick={() => set('status', status)}>{status || 'Të gjitha'}</button>)}
    </div>
    <div className="filter-lists">
      {lists.map(([key, label, all]) => <select key={key} aria-label={label} className={filters[key] ? 'chosen' : ''} value={filters[key]} onChange={(event) => set(key, event.target.value)}>
        <option value="">{all}</option>
        {options[key].map((option) => <option key={option} value={option}>{option}</option>)}
      </select>)}
      {isFiltered(filters) && <button type="button" className="secondary-button" onClick={() => onChange(noFilters)}>Pastro filtrat</button>}
      <span className="result-count">{count} regjistrime</span>
    </div>
  </div>;
}
