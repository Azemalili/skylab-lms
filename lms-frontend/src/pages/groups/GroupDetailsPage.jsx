import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { getApiError } from '../../api/apiClient.js';
import { getResource } from '../../api/resourceApi.js';
import Spinner from '../../components/common/Spinner.jsx';
import PageHeading from '../../components/layout/PageHeading.jsx';
import { useAuthStore } from '../../store/authStore.js';
import { formatDate, formatMonth } from '../../utils/date.js';
import { dayLabel, scheduleText, statusLabel } from '../../utils/labels.js';

const backLink = <Link className="secondary-button" to="/groups" aria-label="Kthehu te grupet"><span aria-hidden="true">←</span> Grupet</Link>;

function Section({ title, note, children }) {
  return <section className="panel detail-section" aria-label={title}><h2>{title}{note && <small>{note}</small>}</h2>{children}</section>;
}

function Facts({ group }) {
  const facts = [
    ['Programi', group.pack_name || 'Nuk është caktuar'],
    ['Statusi', <span key="status" className={`status ${group.is_active ? 'active' : 'inactive'}`}>{group.is_active ? 'Aktiv' : 'Joaktiv'}</span>],
    ['Kapaciteti', `${group.max_students} nxënës`],
    ['Periudha aktive', group.active_from_month && group.active_to_month ? `${formatMonth(group.active_from_month)} – ${formatMonth(group.active_to_month)}` : 'Nuk është caktuar'],
  ];
  return <Section title="Të dhënat e grupit">
    {group.archived_at && <div className="notice">Arkivuar më {formatDate(group.archived_at)}</div>}
    <dl className="detail-facts">{facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
  </Section>;
}

function Schedule({ group }) {
  return <Section title="Orari">
    {group.schedule_days?.length
      ? <ul className="detail-list">{group.schedule_days.map((item) => <li key={item.day}><strong>{dayLabel(item.day)}</strong><span>{item.start_time}{item.end_time && ` – ${item.end_time}`}</span></li>)}</ul>
      : <p className="muted-copy">{scheduleText(group.schedule) || 'Orari nuk është caktuar.'}</p>}
  </Section>;
}

function Subjects({ subjects = [] }) {
  return <Section title="Lëndët dhe mësimdhënësit">
    {subjects.length
      ? <ul className="detail-list">{subjects.map((item) => <li key={item.subject_id}><strong>{item.subject_name}</strong><span>{item.tutor_name || item.tutor_email}{item.tutor_name && <small>{item.tutor_email}</small>}</span></li>)}</ul>
      : <p className="muted-copy">Ende nuk ka lëndë në këtë grup.</p>}
  </Section>;
}

/** Every enrolment of every generation in one list, newest generation first; a student in two generations appears twice. */
function Students({ generations }) {
  const students = generations.flatMap((generation) => generation.students.map((student) => ({ ...student, generation })));
  return <Section title="Nxënësit e regjistruar" note={students.length > 0 && `${students.length} ${students.length === 1 ? 'regjistrim' : 'regjistrime'}`}>
    {students.length
      ? <ul className="detail-list detail-students">{students.map((student) => <li key={`${student.generation.group_id}-${student.id}-${student.enrolled_at}`}>
        <strong>{student.first_name} {student.last_name}</strong>
        <span>{student.generation.name} · Regjistruar më {formatDate(student.enrolled_at)}</span>
        <span className={`status ${student.status}`}>{statusLabel(student.status)}</span>
      </li>)}</ul>
      : <p className="muted-copy">Ende nuk ka nxënës të regjistruar.</p>}
  </Section>;
}

function Generations({ generations }) {
  return <Section title="Gjeneratat">
    {generations.length
      ? <ul className="detail-list detail-generations">{generations.map((generation) => <li key={generation.group_id}>
        <div><strong>{generation.name}</strong><p>Gjenerata {generation.number} · {formatDate(generation.start_date)} – {formatDate(generation.end_date)}</p></div>
        <span>{generation.students.filter((student) => student.status === 'active').length} nga {generation.max_students} vende të zëna</span>
        <span className={`status ${generation.is_active ? 'active' : 'inactive'}`}>{generation.is_active ? 'Aktiv' : 'Joaktiv'}</span>
      </li>)}</ul>
      : <p className="muted-copy">Ky grup nuk përdoret ende në asnjë gjeneratë.</p>}
  </Section>;
}

export default function GroupDetailsPage() {
  const { id } = useParams();
  const locationId = useAuthStore((state) => state.activeContext?.location_id);
  // The key starts like the groups table's, so saving a group there also refreshes this page.
  const query = useQuery({ queryKey: ['/group-templates', locationId, 'details', id], queryFn: () => getResource('/group-templates', id) });
  const group = query.data;

  if (!group) return <>
    <PageHeading title="Grupi">{backLink}</PageHeading>
    {query.isError
      ? <div className="state-box error"><strong>Grupi nuk mund të hapej</strong><p>{getApiError(query.error)}</p></div>
      : <div className="state-box"><Spinner /></div>}
  </>;

  return <>
    <PageHeading title={group.name}>{backLink}</PageHeading>
    <div className="detail-page">
      <Facts group={group} />
      <div className="detail-columns"><Schedule group={group} /><Subjects subjects={group.subjects} /></div>
      {group.generations && <>
        <Students generations={group.generations} />
        <Generations generations={group.generations} />
      </>}
    </div>
  </>;
}
