import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getStudentPortal } from '../../api/portalApi.js';
import { getApiError } from '../../api/apiClient.js';
import { useAuthStore } from '../../store/authStore.js';
import Spinner from '../../components/common/Spinner.jsx';
import { AttendanceRecords, EvaluationRecords, LearningRecords, PaymentRecords, PortalTabs, ProfileDetails } from '../../components/portal/PortalRecords.jsx';
import { formatDate } from '../../utils/date.js';

const attendanceTone = (status) =>
  status === 'present' ? 'active' : status === 'late' ? 'pending' : 'absent';
const statusLabel = { active: 'Aktiv', inactive: 'Joaktiv', pending: 'Në pritje', present: 'I pranishëm', absent: 'Mungon', late: 'Me vonesë' };

export default function StudentPortalPage() {
  const [tab, setTab] = useState('overview');
  const context = useAuthStore((state) => state.activeContext);
  const query = useQuery({
    queryKey: ['student-portal', context.location_id],
    queryFn: () => getStudentPortal(context.location_id),
  });
  if (query.isLoading) return <div className="state-box"><Spinner /><p>Duke ngarkuar regjistrimin tuaj mësimor…</p></div>;
  if (query.isError) return <div className="state-box error"><strong>We could not load your student profile</strong><p>{getApiError(query.error)}</p></div>;
  const { profile, enrollments, attendance, payments, evaluations } = query.data;
  const present = attendance.filter((item) => ['present', 'late'].includes(item.status)).length;
  const attendanceRate = attendance.length ? Math.round((present / attendance.length) * 100) : 0;
  return (
    <>
      <div className="portal-hero student">
        <div><span className="eyebrow light">My SkyLab journey</span><h1>Hello, {profile.first_name}</h1><p>Everything about your groups, progress, and attendance in one place.</p></div>
        <span className="portal-avatar">{profile.first_name.charAt(0)}{profile.last_name.charAt(0)}</span>
      </div>
      <div className="portal-stats">
        <article><span>{enrollments.filter((item) => item.status === 'active').length}</span><strong>Active programs</strong></article>
        <article><span>{attendanceRate}%</span><strong>Shkalla e vijueshmërisë</strong></article>
        <article><span>{evaluations.core_values.length + evaluations.soft_skills.length}</span><strong>Vlerësimet</strong></article>
      </div>
      <PortalTabs active={tab} onChange={setTab} />
      {tab === 'overview' && <><div className="portal-grid">
        <section className="panel portal-section">
          <header><div><span className="eyebrow">Mësimi</span><h2>My groups</h2></div></header>
          <div className="portal-card-list">{enrollments.map((item) => <article key={item.id}><span className="definition-icon">G</span><div><strong>{item.group_name}</strong><p>{item.program_name} · Generation {item.generation_number}</p><small>{item.schedule || 'Orari do të njoftohet'}</small></div><span className="role-pill">{statusLabel[item.status] || item.status}</span></article>)}{enrollments.length === 0 && <p className="empty-copy">Ende nuk ka regjistrime.</p>}</div>
        </section>
        <section className="panel portal-section">
          <header><div><span className="eyebrow">Aktiviteti i fundit</span><h2>Vijueshmëria</h2></div></header>
          <div className="timeline-list">{attendance.slice(0, 8).map((item) => <div key={item.id}><span className={`status-dot ${attendanceTone(item.status)}`} /><div><strong>{item.subject_name}</strong><small>{item.group_name} · {formatDate(item.date)}</small></div><b>{statusLabel[item.status] || item.status}</b></div>)}{attendance.length === 0 && <p className="empty-copy">Ende nuk ka të dhëna për vijueshmërinë.</p>}</div>
        </section>
      </div>
      <section className="panel portal-section">
        <header><div><span className="eyebrow">Zhvillimi</span><h2>My latest evaluations</h2></div></header>
        <div className="score-grid">{[...evaluations.core_values.map((item) => ({ ...item, kind: 'Vlerë themelore' })), ...evaluations.soft_skills.map((item) => ({ ...item, kind: 'Aftësi e butë' }))].slice(0, 12).map((item, index) => <article key={`${item.kind}-${item.name}-${index}`}><small>{item.kind}</small><strong>{item.name}</strong><span>{item.score}<i>/5</i></span><p>{item.month}/{item.year}</p></article>)}</div>
      </section></>}
      {tab === 'profile' && <ProfileDetails profile={profile} />}
      {tab === 'learning' && <LearningRecords enrollments={enrollments} />}
      {tab === 'attendance' && <AttendanceRecords attendance={attendance} />}
      {tab === 'payments' && <PaymentRecords enrollments={enrollments} payments={payments} />}
      {tab === 'evaluations' && <EvaluationRecords evaluations={evaluations} />}
    </>
  );
}
