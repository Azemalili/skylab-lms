import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { listResource } from '../../api/resourceApi.js';
import { dayNames, dayLabel, scheduleText } from '../../utils/labels.js';
import RowActions from '../common/RowActions.jsx';
import Spinner from '../common/Spinner.jsx';

const columns = ['Nxënësi', 'Grupi', 'Statusi', 'Bursa', 'Niveli'];
const defaults = { status: 'active', group: [], grant: [], level: [] };
const statuses = { active: 'Aktiv', completed: 'Përfunduar', inactive: 'Joaktiv', dropped: 'Tërhequr' };
const renderStatus = ({ status }) => <span className={`status ${status}`}>{statuses[status]}</span>;

const title = g => g.name || `Gjenerata ${g.number}`;
const name = r => [r.first_name, r.last_name].join(' ').trim();
const count = rows => new Set(rows.map(r => String(r.student_id))).size;
const level = r => r.current_level == null ? 'Pa nivel' : 'Niveli ' + r.current_level;
const scholarship = r => Number(r.has_scholarship ?? r.scholarship) > 0 ? 'Me bursë' : 'Pa bursë';

function useBranchList(endpoint, locationId) {
  return useQuery({
    queryKey: [endpoint, locationId],
    queryFn: () => listResource(endpoint, locationId),
    enabled: Boolean(locationId),
  });
}

export default function GenerationRoster(props) {
  const groups = useBranchList('/groups', props.locationId);
  const enrollments = useBranchList('/enrollments', props.locationId);
  if (groups.isError || enrollments.isError) return (
    <div className="panel state-box error">
      <strong>Grupet ose regjistrimet nuk u ngarkuan.</strong>
      <button onClick={() => { groups.refetch(); enrollments.refetch(); }}>Provo përsëri</button>
    </div>
  );
  if (!groups.data || !enrollments.data) return <div className="state-box"><Spinner /> Duke ngarkuar grupet…</div>;
  return <Roster {...props} groups={groups.data} enrollments={enrollments.data} />;
}

function WeeklySchedule({ groups, generations, showGeneration }) {
  const days = dayNames.map(dayLabel);
  const slots = new Map([...days, 'Orar tjetër'].map(day => [day, []]));
  for (const group of groups) {
    const schedule = scheduleText(group.schedule).trim();
    if (!schedule) continue;
    for (const entry of schedule.split(/,\s*/)) {
      const day = days.find(label => entry.startsWith(label + ' '));
      const time = day ? entry.slice(day.length).trim() : entry;
      slots.get(day || 'Orar tjetër').push({ group, time });
    }
  }
  const names = new Map(generations.map(g => [String(g.id), title(g)]));
  return <section className="generation-roster roster-grid" aria-label="Orari javor">
    {[...slots].map(([day, items]) => items.length > 0 && (
      <article className="panel roster-card" key={day}>
        <header><h3>{day}</h3></header>
        <ul>{items.sort((a,b) => a.time.localeCompare(b.time, 'sq', { numeric: true })).map(({group, time}, index) =>
          <li key={index}>
            <div><strong>{group.name}</strong>
              <p>{[group.pack_name, showGeneration && names.get(String(group.gjenerata_id))].filter(Boolean).join(' · ')}</p>
            </div>
            <strong>{time}</strong>
          </li>
        )}</ul>
      </article>
    ))}
  </section>;
}

function Roster({ generations, generationId, onGeneration, groups, enrollments, onEdit, onDelete }) {
  const [menu, setMenu] = useState(null);
  const open = menu === 'filters';
  const picking = menu === 'generations';
  const picker = useRef(null);
  const trigger = useRef(null);
  const dropdown = useRef(null);
  useEffect(() => {
    if (!menu) return;
    const anchor = picking ? picker : trigger;
    if (picking) dropdown.current?.querySelector('[aria-checked="true"]')?.focus();
    const dismiss = event => {
      if (!dropdown.current?.contains(event.target) && !anchor.current?.contains(event.target)) setMenu(null);
    };
    const escape = event => {
      if (event.key === 'Escape') {
        setMenu(null);
        anchor.current?.focus();
      }
    };
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
      document.removeEventListener('keydown', escape);
    };
  }, [menu, picking]);
  const [view, setView] = useState('groups');
  const [filters, setFilters] = useState(defaults);
  const [search, setSearch] = useState('');
  const term = search.trim().toLowerCase();
  const selected = generations.filter(g => generationId === 'all' || String(g.id) === generationId);
  const groupMap = new Map(groups.map(g => [String(g.id), g]));
  const scoped = groups.filter(g => selected.some(s => String(s.id) === String(g.gjenerata_id)));
  const records = enrollments.filter(r => {
    const group = groupMap.get(String(r.group_id));
    return group && String(group.gjenerata_id) === String(r.gjenerata_id);
  });
  const matchesGroup = g => [g.name, g.pack_name].join(' ').toLowerCase().includes(term);
  const rows = records.filter(r => (generationId === 'all' || String(r.gjenerata_id) === generationId)
    && (matchesGroup(groupMap.get(String(r.group_id))) || name(r).toLowerCase().includes(term)));
  const levels = [...new Set(rows.map(level))].sort((a,b) => a.localeCompare(b, 'sq', { numeric: true }));
  const facets = [
    ['group', 'Grupet', scoped.map(g => [String(g.id), generationId === 'all' ? g.name + ' · ' + g.gjenerata_number : g.name]), r => String(r.group_id)],
    ['status', 'Statusi', [['active', 'Aktivë'], ['inactive', 'Joaktivë']], r => r.status === 'active' ? 'active' : 'inactive'],
    ['grant', 'Bursa', [['Me bursë'], ['Pa bursë']], scholarship],
    ['level', 'Nivelet', (levels.length ? levels : ['Pa nivel']).map(l => [l]), level],
  ];
  // Store exceptions so newly loaded groups and levels start selected too.
  function selectedOption(key, value) {
    return key === 'status' ? filters.status === value : !filters[key].includes(value);
  }
  function toggle(key, value) {
    setFilters(previous => {
      if (key === 'status') return { ...previous, status: value };
      const excluded = previous[key];
      return { ...previous, [key]: excluded.includes(value)
        ? excluded.filter(item => item !== value) : [...excluded, value] };
    });
  }
  function apply(except) {
    return rows.filter(r => facets.every(([key,,, read]) =>
      key === except || selectedOption(key, read(r))));
  }
  const results = apply();
  const byStudent = new Map();
  const byGroup = new Map();
  for (const row of results) {
    const id = String(row.student_id);
    if (!byStudent.has(id)) byStudent.set(id, []);
    byStudent.get(id).push(row);
    const group = String(row.group_id);
    if (!byGroup.has(group)) byGroup.set(group, []);
    byGroup.get(group).push(row);
  }
  const filtered = filters.status !== defaults.status || ['group', 'grant', 'level'].some(key => filters[key].length > 0);
  const visible = scoped.filter(g => byGroup.has(String(g.id)) || (!filtered && matchesGroup(g)));
  const currentTitle = generationId === 'all' ? 'Të gjitha gjeneratat' : title(selected[0]);
  const scheduled = visible.filter(g => g.schedule?.trim());
  const showStudents = view === 'students' && byStudent.size > 0;
  const showSchedule = view === 'schedule' && scheduled.length > 0;
  const showGroups = !showStudents && !showSchedule;
  function clear() { setFilters(defaults); setSearch(''); }

  return <>
    <div className="generation-heading">
        <button ref={picker} aria-label={`Gjenerata: ${currentTitle}`} className="generation-picker" aria-haspopup="menu" aria-expanded={picking}
          onClick={() => setMenu(picking ? null : 'generations')}
          onKeyDown={event => {
            if (['ArrowDown', 'ArrowUp'].includes(event.key)) {
              event.preventDefault();
              setMenu('generations');
            }
          }}>
          <span>{currentTitle}</span>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            <path d="m4 6 4 4 4-4" />
          </svg>
        </button>
        {picking && <div ref={dropdown} className="roster-options generation-menu" role="menu" aria-label="Gjeneratat"
          onKeyDown={event => {
            const items = Array.from(event.currentTarget.children);
            const index = items.indexOf(event.target);
            const next = { ArrowDown: (index + 1) % items.length, ArrowUp: (index + items.length - 1) % items.length,
              Home: 0, End: items.length - 1 }[event.key];
            if (typeof next === 'number') {
              event.preventDefault();
              items[next].focus();
            }
          }}>
          {[...generations, { id: 'all', name: 'Të gjitha gjeneratat' }].map((g, i) => {
            const id = String(g.id);
            const total = count(id === 'all' ? records : records.filter(r => String(r.gjenerata_id) === id));
            return <button key={id} role="menuitemradio" aria-checked={generationId === id} tabIndex={-1}
              onClick={() => {
                if (generationId !== id) { clear(); onGeneration(id); }
                setMenu(null);
                picker.current?.focus();
              }}>
              <span>{title(g)}<small>{i === 0 && id !== 'all' && 'Më e fundit · '}{total} nxënës</small></span>
              {generationId === id && <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="m3 9 4 4 8-8" />
              </svg>}
            </button>;
          })}
        </div>}
      {onEdit && generationId !== 'all' && <button className="secondary-button" onClick={() => onEdit(selected[0])}>Ndrysho gjeneratën</button>}
      {onDelete && generationId !== 'all' && <button className="danger-button" onClick={() => onDelete(selected[0])}>Fshi gjeneratën</button>}
    </div>
    <div className="roster-nav">
      <nav className="tab-list" aria-label="Pamja e gjeneratës">
        <button className={showGroups ? 'active' : undefined} aria-pressed={showGroups} onClick={() => setView('groups')}>Grupet <b>{visible.length}</b></button>
        <button className={showStudents ? 'active' : undefined} aria-pressed={showStudents} disabled={!byStudent.size} onClick={() => setView('students')}>Nxënësit <b>{byStudent.size}</b></button>
        <button className={showSchedule ? 'active' : undefined} aria-pressed={showSchedule} disabled={!scheduled.length} onClick={() => setView('schedule')}>Orari</button>
      </nav>
      <label className="search-box"><span aria-hidden="true" /><input aria-label="Kërko" type="search" placeholder="Grup, program ose nxënës" value={search} onChange={e => setSearch(e.target.value)} /></label>
      <button ref={trigger} aria-controls={open ? "roster-options" : undefined} className="filter-toggle" aria-label="Filtrat" title="Filtrat" aria-expanded={open}
          data-active={filtered || !!term} onClick={() => setMenu(open ? null : 'filters')}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            <path d="M3 6h4m4 0h10M3 12h10m4 0h4M3 18h2m4 0h12"/>
            <circle cx="9" cy="6" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="7" cy="18" r="2"/>
          </svg>
        </button>
      {open && <div ref={dropdown} id="roster-options" className="roster-options" role="group" aria-label="Filtrat e gjeneratës">
        <div className="roster-tools">
          <button disabled={!filtered && !search} onClick={clear}>Pastro filtrat</button>
        </div>
        {facets.map(([key, label, choices, read]) => {
          const base = apply(key);
          return <fieldset key={key}><legend>{label}</legend>
            {choices.map(([value, text = value]) => {
              const total = count(base.filter(r => read(r) === value));
              const active = selectedOption(key, value);
              return <button key={value} disabled={!total && (active || key === 'status')} aria-pressed={active}
                onClick={() => toggle(key, value)}>
                {text} <b>{total}</b>
              </button>;
            })}
            {!choices.length && <span>Nuk ka grupe</span>}
          </fieldset>;
        })}
      </div>}
    </div>
    {!visible.length && <div className="state-box">{filtered || term ? 'Nuk u gjet asnjë rezultat.' : 'Kjo gjeneratë ende nuk ka grupe.'}</div>}
    {showSchedule ? <WeeklySchedule groups={scheduled} generations={selected} showGeneration={generationId === 'all'} />
      : showStudents ? <section className="generation-roster">
      <div className="panel table-wrap"><table className="as-cards">
        <thead><tr>{columns.map(col => <th key={col}>{col}</th>)}</tr></thead>
        <tbody>{[...byStudent].map(([id, entries]) => <tr key={id}><td data-label={columns[0]}>{name(entries[0])}</td>
          {[r => groupMap.get(String(r.group_id)).name, renderStatus, scholarship, level].map((read,i) =>
            <td key={i} data-label={columns[i+1]}><div>{entries.map(r => <div key={r.id}>{read(r)}</div>)}</div></td>)}
        </tr>)}</tbody>
      </table></div>
    </section> : selected.map(g => {
      const cards = visible.filter(group => String(group.gjenerata_id) === String(g.id));
      if (!cards.length && (filtered || term)) return null;
      return <section className="generation-roster" key={g.id}>
        {generationId === 'all' && <header>
          <h2>{title(g)}</h2>
          <RowActions name={title(g)} actions={[
            onEdit && { label: 'Ndrysho', onClick: () => onEdit(g) },
            onDelete && { label: 'Hiq', danger: true, onClick: () => onDelete(g) },
          ]} />
        </header>}
        <div className="roster-grid">{cards.map(group => {
          const members = byGroup.get(String(group.id)) || [];
          return <article className="panel roster-card" key={group.id}>
            <header><div><h3>{group.name}</h3><p>{group.pack_name}</p></div>
              <span>{count(members)} nxënës{group.max_students ? ' · Kapaciteti ' + group.max_students : ''}</span></header>
            {members.length ? <ul>{members.map(r => <li key={r.id}><strong>{name(r)}</strong>{renderStatus(r)}</li>)}</ul>
              : <p className="roster-empty">{records.some(r => String(r.group_id) === String(group.id)) ? 'Nuk ka nxënës aktivë.' : 'Ende nuk ka nxënës të regjistruar.'}</p>}
          </article>;
        })}</div>
      </section>;
    })}
  </>;
}
