import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query';
import { archiveResource, createResource, deleteResource, getSubjectTutors, linkStudentToParent, listResource, restoreResource, saveSubjectTutors, updateResource } from '../../api/resourceApi.js';
import { getApiError } from '../../api/apiClient.js';
import { useAuthStore } from '../../store/authStore.js';
import Modal from '../common/Modal.jsx';
import ConfirmDialog from '../common/ConfirmDialog.jsx';
import Spinner from '../common/Spinner.jsx';
import GenerationWizard from './GenerationWizard.jsx';
import GenerationRoster from './GenerationRoster.jsx';
import RowActions from '../common/RowActions.jsx';
import TableFilters from '../common/TableFilters.jsx';
import PageHeading from '../layout/PageHeading.jsx';
import ResourceForm from './ResourceForm.jsx';
import SubjectTutorsForm from './SubjectTutorsForm.jsx';
import GroupTemplateForm from './GroupTemplateForm.jsx';
import { formatDate } from '../../utils/date.js';
import { scheduleText } from '../../utils/labels.js';
import { emptyFilters, filterOptions, fitFilters, isFiltered, matchesFilters } from '../../utils/tableFilters.js';

const noFilters = [];

const valueAt = (row, column) => {
  const value = column.render ? column.render(row) : row[column.key];
  if (column.type === 'date' && value) return formatDate(value);
  if (column.type === 'money' && value !== null && value !== undefined) {
    return `${Number(value).toLocaleString()} MKD`;
  }
  if (column.type === 'boolean') return <span className={`status ${value ? 'active' : 'inactive'}`}>{value ? 'Aktiv' : 'Joaktiv'}</span>;
  return value ?? '—';
};

export default function ResourcePage({ config, Charts }) {
  const defs = config.filters || noFilters;
  const [chosenFilters, setFilters] = useState(() => emptyFilters(defs));
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [linking, setLinking] = useState(null);
  const [managingTutors, setManagingTutors] = useState(null);
  const [archiving, setArchiving] = useState(null);
  const [showArchived, setShowArchived] = useState(false);
  const [readingText, setReadingText] = useState(null);
  const [parentLink, setParentLink] = useState({ parentId: '', relation: 'guardian' });
  const [toast, setToast] = useState('');
  const context = useAuthStore((state) => state.activeContext);
  const locationId = context?.location_id;
  const isGeneration = config.endpoint === '/generation';
  const [generationFilter, setGenerationFilter] = useState(null);
  const queryClient = useQueryClient();
  const canWrite = config.writeRoles.includes(context?.role);
  const canDelete = config.allowDelete !== false &&
    (config.deleteRoles || ['admin']).includes(context?.role);
  const canLinkParent = (config.linkParentRoles || []).includes(context?.role);
  const canManageTutors = (config.tutorRoles || []).includes(context?.role);
  const canArchive = (config.archiveRoles || []).includes(context?.role);
  const canAct = canWrite || canDelete || canLinkParent || canManageTutors || canArchive;
  const key = [config.endpoint, locationId];

  const listQuery = useQuery({
    queryKey: key,
    queryFn: () => listResource(config.endpoint, locationId, canArchive ? { include_archived: 1 } : {}),
    enabled: Boolean(locationId),
  });

  const referenceQueries = useQueries({
    queries: (config.references || []).map((reference) => ({
      queryKey: [reference.endpoint, locationId, 'options'],
      queryFn: () => listResource(reference.endpoint, locationId),
      enabled: Boolean(locationId),
    })),
  });
  const references = Object.fromEntries(
    (config.references || []).map((reference, index) => [
      reference.key,
      (referenceQueries[index]?.data || []).filter(reference.filter || (() => true)).map((row) => ({
        id: row.id,
        value: row.id,
        name: reference.label(row),
        label: reference.label(row),
        raw: row,
      })),
    ])
  );

  const finish = (message) => {
    queryClient.invalidateQueries({ queryKey: key });
    setShowForm(false);
    setEditing(null);
    setDeleting(null);
    setToast(message);
    window.setTimeout(() => setToast(''), 2500);
  };
  const saveMutation = useMutation({
    mutationFn: (payload) =>
      editing
        ? updateResource(config.endpoint, editing.id, payload)
        : createResource(config.endpoint, payload),
    onSuccess: () => {
      if (isGeneration && !editing) {
        queryClient.invalidateQueries({ queryKey: ['/groups', locationId] });
        setGenerationFilter(null);
      }
      finish(editing ? `${config.singular} u përditësua.` : `${config.singular} u krijua.`);
    },
  });
  const deleteMutation = useMutation({
    mutationFn: () => deleteResource(config.endpoint, deleting.id),
    onSuccess: () => finish(`${config.singular} u hoq.`),
  });
  const archiveMutation = useMutation({
    mutationFn: () => archiving.archived_at
      ? restoreResource(config.endpoint, archiving.id)
      : archiveResource(config.endpoint, archiving.id),
    onSuccess: () => {
      const restored = Boolean(archiving.archived_at);
      setArchiving(null);
      queryClient.invalidateQueries({ queryKey: key });
      setToast(`${config.singular} ${restored ? 'u rikthye nga arkivi' : 'u arkivua'}.`);
      window.setTimeout(() => setToast(''), 2500);
    },
  });
  const linkParentMutation = useMutation({
    mutationFn: () => linkStudentToParent({
      parentId: Number(parentLink.parentId),
      studentId: linking.id,
      relation: parentLink.relation,
    }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['parent-portal'] });
      setLinking(null);
      setParentLink({ parentId: '', relation: 'guardian' });
      setToast('Nxënësi u lidh me prindin.');
      window.setTimeout(() => setToast(''), 2500);
    },
  });
  const tutorsQuery = useQuery({ queryKey: ['subject-tutors', managingTutors?.id], queryFn: () => getSubjectTutors(managingTutors.id), enabled: Boolean(managingTutors) });
  const tutorsMutation = useMutation({
    mutationFn: (ids) => saveSubjectTutors(managingTutors.id, ids),
    onSuccess: (data) => {
      const subjectId = managingTutors.id;
      const tutors = data.tutors || [];
      queryClient.setQueryData(['subject-tutors', subjectId], tutors);
      queryClient.setQueryData(key, (current = []) => current.map((row) =>
        Number(row.id) === Number(subjectId) ? { ...row, tutors } : row
      ));
      queryClient.invalidateQueries({ queryKey: ['subject-tutors', subjectId] });
      queryClient.invalidateQueries({ queryKey: key });
      setManagingTutors(null);
      setToast('Mësimdhënësit e kualifikuar u ruajtën.');
    },
  });

  const listed = useMemo(
    () => (listQuery.data || []).filter((row) => !canArchive || Boolean(row.archived_at) === showArchived),
    [listQuery.data, canArchive, showArchived]
  );
  const filters = useMemo(() => fitFilters(listed, chosenFilters, defs), [listed, chosenFilters, defs]);
  const generations = useMemo(() => {
    if (!isGeneration) return [];
    return [...(listQuery.data || [])].sort((a, b) =>
      String(b.created_at ?? '').localeCompare(String(a.created_at ?? '')) || b.id - a.id
    );
  }, [isGeneration, listQuery.data]);
  const selection = generationFilter?.locationId === locationId ? generationFilter.id : null;
  const generationId = selection === 'all' || generations.some(row => String(row.id) === selection)
    ? selection : String(generations[0]?.id ?? '');

  const rows = useMemo(() => {
    const term = filters.search.toLowerCase();
    return listed.filter((row) => matchesFilters(row, filters, defs) && config.searchKeys.some((keyName) =>
      (keyName === 'schedule' ? scheduleText(row.schedule) : String(row[keyName] ?? '')).toLowerCase().includes(term)
    ));
  }, [listed, filters, defs, config.searchKeys]);

  const openCreate = () => { setEditing(null); setShowForm(true); saveMutation.reset(); };
  const openEdit = (row) => { setEditing(row); setShowForm(true); saveMutation.reset(); };
  const openDelete = (row) => { setDeleting(row); deleteMutation.reset(); };
  const openLinkParent = (row) => {
    setLinking(row);
    setParentLink({ parentId: '', relation: 'guardian' });
    linkParentMutation.reset();
  };

  return (
    <>
      <PageHeading eyebrow={config.eyebrow} title={config.title} description={config.description}>
        {canWrite && <button className="primary-button" onClick={openCreate}>{isGeneration ? '+ Krijo gjeneratë' : `+ Shto ${config.addName}`}</button>}
      </PageHeading>
      {toast && <div className="toast">{toast}</div>}
      {Charts && !showArchived && listed.length > 0 && <Charts rows={rows} />}
      {isGeneration && generations.length > 0 ? (
        <GenerationRoster key={locationId} generations={generations} generationId={generationId}
          locationId={locationId} onGeneration={id => setGenerationFilter({ locationId, id })}
          onEdit={canWrite ? openEdit : null} onDelete={canDelete ? openDelete : null} />
      ) : (
      <section className="panel">
        {!isGeneration && <div className="table-toolbar">
          <label className="search-box"><span>⌕</span><input value={filters.search} onChange={(event) => setFilters({ ...filters, search: event.target.value })} placeholder={`Kërko te ${config.title.toLowerCase()}`} /></label>
          {canArchive && <div className="archive-tabs"><button type="button" className={!showArchived ? 'active' : ''} onClick={() => setShowArchived(false)}>Aktuale</button><button type="button" className={showArchived ? 'active' : ''} onClick={() => setShowArchived(true)}>Arkivo</button></div>}
          {defs.length > 0
            ? <TableFilters defs={defs} filters={filters} options={filterOptions(listed, filters, defs)} count={rows.length} onChange={(next) => setFilters(fitFilters(listed, next, defs))} />
            : <span className="result-count">{rows.length} {rows.length === 1 ? 'regjistrim' : 'regjistrime'}</span>}
        </div>}
        {listQuery.isLoading ? (
          <div className="state-box"><Spinner /><p>Duke ngarkuar {config.title.toLowerCase()}…</p></div>
        ) : listQuery.isError ? (
          <div className="state-box error"><strong>Nuk mund të ngarkoheshin {config.title.toLowerCase()}</strong><p>{getApiError(listQuery.error)}</p><button onClick={() => listQuery.refetch()}>Provo përsëri</button></div>
        ) : isGeneration ? (
          <div className="state-box">Ende nuk ka gjenerata për këtë degë.</div>
        ) : (
          <div className="table-wrap">
            <table className={config.columns.length > 5 ? 'as-cards dense' : 'as-cards'}>
              <thead><tr>{config.columns.map((column) => <th key={column.key}>{column.label}</th>)}{canAct && <th />}</tr></thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id}>
                    {config.columns.map((column, index) => {
                      const value = valueAt(row, column);
                      if (column.type === 'long-text' && String(value).length > (column.maxLength || 80)) {
                        return <td key={column.key} data-label={column.label}><span className="long-text-preview">{String(value).slice(0, column.maxLength || 80).trimEnd()}… <button type="button" onClick={() => setReadingText({ title: column.label, text: String(value) })}>Lexo më shumë</button></span></td>;
                      }
                      return <td key={column.key} data-label={column.label} className={column.wrap ? 'wrap-cell' : undefined}>{config.detailsPath && index === 0 ? <Link className="details-link" to={`${config.detailsPath}/${row.id}`}>{value}</Link> : value}</td>;
                    })}
                    {canAct && <td><RowActions name={config.displayName(row)} actions={[
                      canManageTutors && !row.archived_at && { label: 'Mësimdhënësit', onClick: () => setManagingTutors(row) },
                      canLinkParent && !row.archived_at && { label: 'Lidh me prindin', onClick: () => openLinkParent(row) },
                      canWrite && !row.archived_at && { label: 'Ndrysho', onClick: () => openEdit(row), primary: true },
                      canArchive && { label: row.archived_at ? 'Rikthe nga arkivi' : 'Arkivo', onClick: () => { setArchiving(row); archiveMutation.reset(); } },
                      canDelete && (!canArchive || row.archived_at) && { label: 'Hiq', onClick: () => openDelete(row), danger: true },
                    ]} /></td>}
                  </tr>
                ))}
              </tbody>
            </table>
            {rows.length === 0 && isFiltered(filters) && <div className="state-box"><strong>Nuk u gjet asgjë</strong><p>Provoni një kërkim ose filtër tjetër.</p></div>}
            {rows.length === 0 && !isFiltered(filters) && <div className="state-box"><strong>Ende nuk ka {config.title.toLowerCase()}</strong><p>{canWrite ? `Shtoni të parin: ${config.singular.toLowerCase()} për këtë degë.` : 'Nuk ka regjistrime për këtë degë.'}</p></div>}
          </div>
        )}
      </section>
      )}

      {showForm && (
        <Modal title={isGeneration && !editing ? 'Krijo gjeneratë' : editing ? `Ndrysho ${config.editName}` : `Shto ${config.addName}`} subtitle={config.formSubtitle} onClose={() => setShowForm(false)} wide={isGeneration || config.customForm === 'group-template'} side>
          {isGeneration && !editing ? <GenerationWizard key={locationId} locationId={locationId}
            mutation={saveMutation} onClose={() => setShowForm(false)} />
            : config.customForm === 'group-template' ? <GroupTemplateForm
            record={editing}
            locationId={locationId}
            mutation={saveMutation}
            subjects={references.subjects || []}
            programs={references.programs || []}
            onClose={() => setShowForm(false)}
          /> : <ResourceForm
            fields={config.fields}
            record={editing}
            locationId={locationId}
            mutation={saveMutation}
            references={references}
            onClose={() => setShowForm(false)}
          />}
        </Modal>
      )}
      {deleting && (
        <ConfirmDialog
          title={`Të hiqet ${config.singular.toLowerCase()}?`}
          message={`Kjo do të heqë “${config.displayName(deleting)}”. Nëse është ende në përdorim, sistemi nuk do ta lejojë heqjen.`}
          error={deleteMutation.isError ? getApiError(deleteMutation.error) : ''}
          busy={deleteMutation.isPending}
          onConfirm={() => deleteMutation.mutate()}
          onClose={() => setDeleting(null)}
        />
      )}
      {archiving && <ConfirmDialog
        title={archiving.archived_at ? `Të rikthehet ${config.singular.toLowerCase()} nga arkivi?` : `Të arkivohet ${config.singular.toLowerCase()}?`}
        message={archiving.archived_at ? `“${config.displayName(archiving)}” do të bëhet përsëri aktiv dhe do të kthehet te lista aktuale.` : `“${config.displayName(archiving)}” do të arkivohet dhe do të bëhet joaktiv. Të dhënat nuk fshihen.`}
        error={archiveMutation.isError ? getApiError(archiveMutation.error) : ''}
        busy={archiveMutation.isPending}
        confirmLabel={archiving.archived_at ? 'Rikthe nga arkivi' : 'Arkivo'}
        busyLabel={archiving.archived_at ? 'Duke rikthyer…' : 'Duke arkivuar…'}
        confirmClassName={archiving.archived_at ? 'primary-button' : 'danger-button'}
        onConfirm={() => archiveMutation.mutate()}
        onClose={() => setArchiving(null)}
      />}
      {readingText && <Modal title={readingText.title} onClose={() => setReadingText(null)}>
        <p className="full-text-content">{readingText.text}</p>
        <div className="modal-actions"><button type="button" className="primary-button" onClick={() => setReadingText(null)}>Mbyll</button></div>
      </Modal>}
      {linking && (
        <Modal title="Lidh me prindin" subtitle={`Lidheni ${config.displayName(linking)} me një llogari ekzistuese të prindit.`} onClose={() => setLinking(null)} side>
          <form className="resource-form" onSubmit={(event) => { event.preventDefault(); linkParentMutation.mutate(); }}>
            {linkParentMutation.isError && <div className="form-error">{getApiError(linkParentMutation.error)}</div>}
            {(references.parents || []).length === 0 ? (
              <div className="notice">Nuk ka prindër në këtë degë. Fillimisht ftoni ose krijoni një prind.</div>
            ) : (
              <div className="form-grid">
                <label className="full">Prindi
                  <select value={parentLink.parentId} onChange={(event) => setParentLink({ ...parentLink, parentId: event.target.value })} required>
                    <option value="">Zgjidhni prindin</option>
                    {(references.parents || []).map((parent) => <option key={parent.id} value={parent.id}>{parent.label}</option>)}
                  </select>
                </label>
                <label className="full">Lidhja familjare
                  <select value={parentLink.relation} onChange={(event) => setParentLink({ ...parentLink, relation: event.target.value })} required>
                    <option value="father">Babai</option>
                    <option value="mother">Nëna</option>
                    <option value="guardian">Kujdestari</option>
                  </select>
                </label>
              </div>
            )}
            <div className="modal-actions">
              <button type="button" className="secondary-button" onClick={() => setLinking(null)}>Anulo</button>
              <button className="primary-button" disabled={!parentLink.parentId || linkParentMutation.isPending}>{linkParentMutation.isPending ? 'Duke lidhur…' : 'Lidh me prindin'}</button>
            </div>
          </form>
        </Modal>
      )}
      {managingTutors && <Modal title="Mësimdhënësit e lëndës" subtitle="Zgjidhni çdo mësimdhënës të kualifikuar për këtë lëndë." onClose={() => setManagingTutors(null)} side><SubjectTutorsForm subject={managingTutors} teachers={references.teachers || []} query={tutorsQuery} mutation={tutorsMutation} onClose={() => setManagingTutors(null)} /></Modal>}
    </>
  );
}
