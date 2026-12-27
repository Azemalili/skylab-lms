import { isFiltered } from '../../utils/tableFilters.js';

/** One dropdown per filter, a button that clears them all with the search, and the number of rows left. */
export default function TableFilters({ defs, filters, options, count, onChange }) {
  return <div className="filter-lists">
    {defs.map(({ key, label, all }) => <select key={key} aria-label={label} className={filters[key] ? 'chosen' : ''} value={filters[key]} onChange={(event) => onChange({ ...filters, [key]: event.target.value })}>
      <option value="">{all}</option>
      {options[key].map((option) => <option key={option} value={option}>{option}</option>)}
    </select>)}
    {isFiltered(filters) && <button type="button" className="secondary-button" onClick={() => onChange(Object.fromEntries(Object.keys(filters).map((key) => [key, ''])))}>Pastro filtrat</button>}
    <span className="result-count">{count} {count === 1 ? 'regjistrim' : 'regjistrime'}</span>
  </div>;
}
