import { useQueries } from '@tanstack/react-query';
import { roleLabels } from '../config/navigation.js';
import PageHeading from '../components/layout/PageHeading.jsx';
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
    { value: students.filter((row) => row.is_active).length, label: 'Nxënës aktivë', note: 'Regjistrimet aktuale të nxënësve' },
    { value: groups.filter((row) => row.is_active).length, label: 'Grupe aktive', note: 'Aktive në këtë degë' },
    { value: enrollments.filter((row) => row.status === 'active').length, label: 'Regjistrime aktive', note: 'Nxënës të regjistruar aktualisht' },
    { value: payments.length, label: 'Regjistrimet e pagesave', note: `${payments.reduce((sum, row) => sum + Number(row.amount || 0), 0).toLocaleString()} MKD të pranuara` },
  ];
  return (
    <>
      <PageHeading eyebrow="Përmbledhja e hapësirës së punës" title="Mirëdita" description="Kjo është pasqyra operative për degën tuaj aktuale."><span className="role-pill">{roleLabels[activeContext.role]}</span></PageHeading>
      <div className="stat-strip">
        {cards.map((card) => <article key={card.label}><span>{card.value}</span><strong>{card.label}</strong><small>{card.note}</small></article>)}
      </div>
      <section className="section-card">
        <span className="eyebrow">Operacionet e degës</span><h2>Hapësira juaj SkyLab është e lidhur.</h2><p>Përdorni navigimin për të menaxhuar njerëzit, strukturën akademike, vijueshmërinë, pagesat dhe zhvillimin e nxënësve në këtë degë.</p>
      </section>
    </>
  );
}
