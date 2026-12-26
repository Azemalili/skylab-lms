import { useQueries } from '@tanstack/react-query';
import { roleLabels } from '../config/navigation.js';
import { useAuthStore } from '../store/authStore.js';
import { listResource } from '../api/resourceApi.js';

export default function OverviewPage() {
  const activeContext = useAuthStore((state) => state.activeContext);
  const locationId = activeContext.location_id;
  const queries = useQueries({
    queries: [
      ['/students', 'students'],
      ['/groups', 'groups'],
      ['/enrollments', 'enrollments'],
      ['/payments', 'payments'],
    ].map(([endpoint, key]) => ({
      queryKey: [endpoint, locationId, 'overview'],
      queryFn: () => listResource(endpoint, locationId),
      enabled: Boolean(locationId),
      meta: { key },
    })),
  });
  const [students, groups, enrollments, payments] = queries.map((query) => query.data || []);
  const cards = [
    { value: students.filter((row) => row.is_active).length, label: 'Nxënës aktivë', tone: 'blue', note: 'Regjistrimet aktuale të nxënësve' },
    { value: groups.filter((row) => row.is_active).length, label: 'Grupe aktive', tone: 'mint', note: 'Aktive në këtë degë' },
    { value: enrollments.filter((row) => row.status === 'active').length, label: 'Regjistrime aktive', tone: 'amber', note: 'Nxënës të regjistruar aktualisht' },
    { value: payments.length, label: 'Regjistrimet e pagesave', tone: 'violet', note: `${payments.reduce((sum, row) => sum + Number(row.amount || 0), 0).toLocaleString()} MKD received` },
  ];
  return (
    <>
      <div className="page-heading">
        <div><span className="eyebrow">Përmbledhja e hapësirës së punës</span><h1>Mirëdita</h1><p>Kjo është pasqyra operative për degën tuaj aktuale.</p></div>
        <span className="role-pill">{roleLabels[activeContext.role]}</span>
      </div>
      <div className="metric-grid">
        {cards.map((card) => <article className={`metric-card ${card.tone}`} key={card.label}><span>{card.value}</span><strong>{card.label}</strong><small>{card.note}</small></article>)}
      </div>
      <section className="panel welcome-panel">
        <div className="welcome-art"><span /><span /><span /></div>
        <div><span className="eyebrow">Operacionet e degës</span><h2>Hapësira juaj SkyLab është e lidhur.</h2><p>Përdorni navigimin për të menaxhuar njerëzit, strukturën akademike, vijueshmërinë, pagesat dhe zhvillimin e nxënësve në këtë degë.</p></div>
      </section>
    </>
  );
}
