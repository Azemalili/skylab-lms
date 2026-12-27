import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { getApiError } from '../api/apiClient.js';
import { getOverview } from '../api/overviewApi.js';
import Spinner from '../components/common/Spinner.jsx';
import Notifications from '../components/layout/Notifications.jsx';
import PageHeading from '../components/layout/PageHeading.jsx';
import { useAuthStore } from '../store/authStore.js';
import { formatDay } from '../utils/date.js';

const lessonStates = {
  saved: { label: 'Vijueshmëria u ruajt', className: 'approved' },
  missing: { label: 'Pa vijueshmëri', className: 'rejected' },
};
const groupCount = (count) => `${count} ${count === 1 ? 'grup' : 'grupe'}`;

function Section({ title, note, children }) {
  return (
    <section className="overview-card" aria-label={title}>
      <header><h2>{title}</h2>{note && <span>{note}</span>}</header>
      {children || <p className="overview-empty">Nuk ka të dhëna</p>}
    </section>
  );
}

function Lesson({ lesson }) {
  const state = lessonStates[lesson.state];
  return (
    <li className={`track-${lesson.pack_id % 3}`}>
      <div><strong>{lesson.start_time} · {lesson.pack_name} · {lesson.group_name}</strong><small>{lesson.teachers || 'Pa mësimdhënës'}</small></div>
      {state
        ? <span className={`status ${state.className}`}>{state.label}</span>
        : <span className="status" title="Mësimi nuk ka përfunduar"><span className="sr-only">Mësimi nuk ka përfunduar</span></span>}
    </li>
  );
}

export default function OverviewPage() {
  const { role, location_id: locationId } = useAuthStore((state) => state.activeContext);
  const overview = useQuery({
    queryKey: ['/overview', locationId, role],
    queryFn: () => getOverview(locationId, role),
    enabled: Boolean(locationId),
    staleTime: 0,
  });
  const { stats, lessons = [], date } = overview.data || {};
  const numbers = [
    { label: 'Nxënës aktivë', value: stats?.students, note: stats && groupCount(stats.groups) },
    { label: 'Vende të lira në grupe', value: stats?.free_places, note: stats && `${groupCount(stats.groups_with_places)} me vende` },
    { label: 'Regjistrimet e muajit', value: stats?.month_enrollments },
  ];

  return (
    <>
      <PageHeading title="Përmbledhje"><Notifications /></PageHeading>
      <div className="overview-page">
        <div className="overview-numbers">
          {numbers.map(({ label, value, note }) => <article key={label}><span>{label}</span><strong>{value ?? '–'}</strong>{note && <small>{note}</small>}</article>)}
          {role !== 'teacher' && <Link className="primary-button" to="/applications">Regjistrim i ri</Link>}
        </div>
        {overview.isLoading ? <div className="state-box"><Spinner /></div>
          : overview.isError ? <div className="state-box error">{getApiError(overview.error)}</div>
            : <div className="overview-sections">
              <Section title="Mësimet e sotme" note={date && formatDay(date)}>
                {lessons.length > 0 && <ul className="lesson-list">{lessons.map((lesson) => <Lesson key={`${lesson.group_id}-${lesson.start_time}`} lesson={lesson} />)}</ul>}
              </Section>
              {/* The LMS does not store tasks yet. */}
              <Section title="Detyrat e mia" />
            </div>}
      </div>
    </>
  );
}
