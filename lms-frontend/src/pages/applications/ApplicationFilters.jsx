import TableFilters from '../../components/common/TableFilters.jsx';
import { listFilters } from './applicationFilters.js';

export default function ApplicationFilters({ filters, options, count, onChange }) {
  const set = (key, value) => onChange({ ...filters, [key]: value });
  return <div className="table-toolbar">
    <label className="search-box"><span>⌕</span><input value={filters.search} onChange={(event) => set('search', event.target.value)} placeholder="Kërko aplikimet" /></label>
    <div className="archive-tabs filter-status" role="group" aria-label="Statusi">
      {['', ...options.status].map((status) => <button key={status} type="button" className={filters.status === status ? 'active' : ''} aria-pressed={filters.status === status} onClick={() => set('status', status)}>{status || 'Të gjitha'}</button>)}
    </div>
    <TableFilters defs={listFilters} filters={filters} options={options} count={count} onChange={onChange} />
  </div>;
}
