const money = (value) => `${Number(value || 0).toLocaleString()} MKD`;
import { formatDate } from '../../utils/date.js';

const date = (value) => formatDate(value);
const statusLabel = { active: 'Aktiv', inactive: 'Joaktiv', pending: 'Në pritje', accepted: 'Pranuar', rejected: 'Refuzuar', present: 'I pranishëm', absent: 'Mungon', late: 'Me vonesë' };
const tabLabel = { overview: 'Përmbledhje', profile: 'Profili', learning: 'Mësimi', attendance: 'Vijueshmëria', payments: 'Pagesat', evaluations: 'Vlerësimet', applications: 'Aplikimet' };

export function PortalTabs({ active, onChange, tabs = ['overview', 'profile', 'learning', 'attendance', 'payments', 'evaluations'] }) {
  return <nav className="portal-tabs" aria-label="Seksionet e portalit">{tabs.map((tab) =>
    <button key={tab} className={active === tab ? 'active' : ''} onClick={() => onChange(tab)}>{tabLabel[tab] || tab}</button>
  )}</nav>;
}

export function ProfileDetails({ profile, relation }) {
  const fields = [
    ['Emri i plotë', `${profile.first_name} ${profile.last_name}`],
    ['Emaili', profile.email || 'Nuk është dhënë'],
    ['Telefoni', profile.phone || 'Nuk është dhënë'],
    ['Datëlindja', date(profile.birthdate)],
    ['Gjinia', profile.gender || 'Nuk është dhënë'],
    ['Shkolla publike', profile.public_school || 'Nuk është dhënë'],
    ...(relation ? [['Lidhja familjare', relation]] : []),
    ...(profile.scholarship !== undefined ? [['Bursa', profile.scholarship ? 'Po' : 'Jo']] : []),
    ['Statusi', profile.is_active === false ? 'Noaktiv' : 'Aktiv'],
  ];
  return <section className="panel portal-section">
    <header><div><span className="eyebrow">Të dhënat personale</span><h2>Detajet e profilit</h2></div></header>
    <dl className="portal-details">{fields.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    {profile.notes && <div className="portal-note"><strong>Shënime</strong><p>{profile.notes}</p></div>}
  </section>;
}

export function LearningRecords({ enrollments, firstName }) {
  return <section className="panel portal-section">
    <header><div><span className="eyebrow">Mësimi</span><h2>{firstName ? `${firstName}’s programs` : 'Programet e mia'}</h2></div></header>
    <div className="portal-card-list">{enrollments.map((item) => <article key={item.id}>
      <span className="definition-icon">G</span>
      <div><strong>{item.group_name}</strong><p>{item.program_name} · {item.generation_name}</p><small>{item.schedule || 'Orari do të njoftohet'} · Regjistruar më {date(item.enrolled_at)}</small></div>
      <span className="role-pill">{statusLabel[item.status] || item.status}</span>
    </article>)}{enrollments.length === 0 && <p className="empty-copy">Ende nuk ka regjistrime.</p>}</div>
  </section>;
}

export function AttendanceRecords({ attendance }) {
  const counts = ['present', 'late', 'absent'].map((status) => [status, attendance.filter((item) => item.status === status).length]);
  return <section className="panel portal-section">
    <header><div><span className="eyebrow">Pjesëmarrja</span><h2>Historia e vijueshmërisë</h2></div></header>
    <div className="record-summary">{counts.map(([label, value]) => <span key={label}><strong>{value}</strong><small>{statusLabel[label] || label}</small></span>)}</div>
    <div className="timeline-list">{attendance.map((item) => <div key={item.id}>
      <span className={`status-dot ${item.status === 'present' ? 'active' : item.status === 'late' ? 'pending' : 'absent'}`} />
      <div><strong>{item.subject_name}</strong><small>{item.group_name} · {date(item.date)}{item.notes ? ` · ${item.notes}` : ''}</small></div>
      <b>{statusLabel[item.status] || item.status}</b>
    </div>)}{attendance.length === 0 && <p className="empty-copy">Ende nuk ka të dhëna për vijueshmërinë.</p>}</div>
  </section>;
}

export function PaymentRecords({ enrollments, payments }) {
  const due = enrollments.reduce((sum, item) => sum + Number(item.total_amount || 0), 0);
  const paid = payments.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const enrollmentName = (id) => enrollments.find((item) => item.id === id)?.program_name || 'Programi';
  return <section className="panel portal-section">
    <header><div><span className="eyebrow">Financat</span><h2>Pagesat</h2></div></header>
    <div className="record-summary finance"><span><strong>{money(due)}</strong><small>totali i programit</small></span><span><strong>{money(paid)}</strong><small>paguar</small></span><span><strong>{money(Math.max(due - paid, 0))}</strong><small>mbetur</small></span></div>
    <div className="table-wrap"><table><thead><tr><th>Data</th><th>Programi</th><th>Mënyra</th><th>Shënime</th><th>Shuma</th></tr></thead>
      <tbody>{payments.map((item) => <tr key={item.id}><td>{date(item.payment_date)}</td><td>{enrollmentName(item.enrollment_id)}</td><td className="capitalize">{item.method || '—'}</td><td>{item.notes || '—'}</td><td><strong>{money(item.amount)}</strong></td></tr>)}</tbody>
    </table>{payments.length === 0 && <p className="empty-copy">Ende nuk ka pagesa të regjistruara.</p>}</div>
  </section>;
}

export function EvaluationRecords({ evaluations }) {
  const records = [
    ...evaluations.core_values.map((item) => ({ ...item, kind: 'Vlerë themelore' })),
    ...evaluations.soft_skills.map((item) => ({ ...item, kind: 'Aftësi e butë' })),
  ].sort((a, b) => (b.year - a.year) || (b.month - a.month));
  return <section className="panel portal-section">
    <header><div><span className="eyebrow">Zhvillimi</span><h2>Historia e vlerësimeve</h2></div></header>
    <div className="score-grid">{records.map((item, index) => <article key={`${item.kind}-${item.id || item.name}-${index}`}>
      <small>{item.kind}{item.subject_name ? ` · ${item.subject_name}` : ''}</small><strong>{item.name}</strong>
      <span>{item.score}<i>/5</i></span><p>{item.month}/{item.year}</p>
    </article>)}{records.length === 0 && <p className="empty-copy">Ende nuk ka vlerësime të regjistruara.</p>}</div>
  </section>;
}
