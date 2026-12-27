import { Link } from 'react-router-dom';
import { fullness } from './groupCharts.js';

const RADIUS = 34;
const LENGTH = 2 * Math.PI * RADIUS;

function Ring({ group }) {
  return <Link className="gauge" to={`/groups/${group.id}`} aria-label={`${group.name}: ${group.taken} nga ${group.total} vende të zëna`}>
    <svg viewBox="0 0 80 80" aria-hidden="true">
      <circle className="gauge-track" cx="40" cy="40" r={RADIUS} />
      {group.share > 0 && <circle className="gauge-fill" cx="40" cy="40" r={RADIUS} strokeDasharray={`${group.share * LENGTH} ${LENGTH}`} transform="rotate(-90 40 40)" />}
      <text x="40" y="45">{group.taken}/{group.total}</text>
    </svg>
    <strong>{group.name}</strong>
    <small>{group.free ? `${group.free} të lira` : 'Plot'}</small>
  </Link>;
}

/** How full the groups are that the filters leave in the table. */
export default function GroupCharts({ rows: groups }) {
  const { shown, more, withoutGeneration } = fullness(groups);
  const notes = [
    more > 0 && (more === 1 ? 'Edhe 1 grup tjetër është në tabelë.' : `Edhe ${more} grupe të tjera janë në tabelë.`),
    withoutGeneration > 0 && (withoutGeneration === 1 ? '1 grup nuk është në asnjë gjeneratë aktive.' : `${withoutGeneration} grupe nuk janë në asnjë gjeneratë aktive.`),
  ].filter(Boolean);
  return <section className="chart" aria-label="Sa të mbushura janë grupet">
    <h2>Sa të mbushura janë grupet</h2>
    <p>Nxënësit aktivë ndaj vendeve, në gjeneratat aktive që nuk kanë përfunduar.</p>
    {shown.length > 0 && <div className="gauges">{shown.map((group) => <Ring key={group.id} group={group} />)}</div>}
    {!groups.length && <p className="chart-foot">Asnjë grup në këtë përzgjedhje.</p>}
    {notes.length > 0 && <p className="chart-foot">{notes.join(' ')}</p>}
  </section>;
}
