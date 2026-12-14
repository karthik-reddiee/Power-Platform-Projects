import { useCallback, useEffect, useMemo, useState } from 'react';
import SubmissionTable from './SubmissionTable';
import type { Submission } from '../services/submissionService';
import { createSubmission, deleteSubmission, getById, getSubmissions, updateSubmission } from '../services/submissionService';
import { enrichSubmissionLookups, invalidateLookupCache } from '../services/lookupService';
import { userFacingDataverseError } from '../services/serviceUtils';
import type { New_submissionses, New_submissionsesBase } from '../generated/models/New_submissionsesModel';
import SubmissionForm from './SubmissionForm';

interface Props { searchTerm: string; onSelectSubmission: (submission: Submission) => void; }
const pageSize = 10;

async function loadDirectorySubmissions(): Promise<Submission[]> { return enrichSubmissionLookups(await getSubmissions()); }

function SubmissionsPage({ searchTerm, onSelectSubmission }: Props) {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [activeFilter, setActiveFilter] = useState('All');
  const [riskFilter, setRiskFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formRecord, setFormRecord] = useState<New_submissionses | null | undefined>(undefined);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      setSubmissions(await loadDirectorySubmissions());
      setPage(1);
    } catch (e) { console.error('Unable to load submissions directory:', e); setError('Submissions could not be loaded. Please try again.'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => {
    let cancelled = false;
    void loadDirectorySubmissions().then((records) => {
      if (!cancelled) {
        setSubmissions(records);
        setPage(1);
      }
    }).catch((loadError: unknown) => {
      console.error('Unable to load submissions directory:', loadError);
      if (!cancelled) setError('Submissions could not be loaded. Please try again.');
    }).finally(() => {
      if (!cancelled) setLoading(false);
    });
    return () => { cancelled = true; };
  }, []);
  const statusFilters = useMemo(() => ['All', ...Array.from(new Set(submissions.map((s) => s.status)))], [submissions]);
  const riskFilters = useMemo(() => ['All', ...Array.from(new Set(submissions.map((s) => s.riskRating)))], [submissions]);
  const priorityFilters = useMemo(() => ['All', ...Array.from(new Set(submissions.map((s) => s.priority)))], [submissions]);
  const filtered = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return submissions.filter((s) => (!term || [s.reference, s.insuredAccount, s.brokerage, s.broker, s.assignedUnderwriter, s.lineOfBusiness, s.status, s.riskRating, s.priority].join(' ').toLowerCase().includes(term)) && (activeFilter === 'All' || s.status === activeFilter) && (riskFilter === 'All' || s.riskRating === riskFilter) && (priorityFilter === 'All' || s.priority === priorityFilter)).sort((a, b) => b.receivedDate.localeCompare(a.receivedDate));
  }, [activeFilter, priorityFilter, riskFilter, searchTerm, submissions]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);
  const setFilter = (setter: (value: string) => void, value: string) => { setter(value); setPage(1); };
  const openEdit = async (submission: Submission) => {
    try { setFormRecord(await getById(submission.id)); } catch (loadError) { console.error('Unable to load submission for editing:', loadError); setError('The submission could not be opened for editing.'); }
  };
  const save = async (fields: Partial<Omit<New_submissionsesBase, 'new_submissionsid'>>) => {
    setSaving(true); setNotice(null);
    try {
      if (formRecord) await updateSubmission(formRecord.new_submissionsid, fields);
      else await createSubmission(fields as Omit<New_submissionsesBase, 'new_submissionsid'>);
      invalidateLookupCache('submission'); setFormRecord(undefined); setNotice(formRecord ? 'Submission updated successfully.' : 'Submission created successfully.'); await load();
    } catch (saveError) { console.error('Unable to save submission:', saveError); setError(userFacingDataverseError(saveError, 'The submission could not be saved.')); }
    finally { setSaving(false); }
  };
  const remove = async (submission: Submission) => {
    if (!window.confirm(`Delete submission ${submission.reference}? This cannot be undone.`)) return;
    try { await deleteSubmission(submission.id); invalidateLookupCache('submission'); setNotice('Submission deleted successfully.'); await load(); } catch (deleteError) { console.error('Unable to delete submission:', deleteError); setError(userFacingDataverseError(deleteError, 'The submission could not be deleted.')); }
  };
  if (loading) return <div className="dashboard-content state-panel" role="status">Loading submissions…</div>;
  if (error) return <div className="dashboard-content state-panel" role="alert"><p>{error}</p><button className="primary-button" onClick={() => void load()} type="button">Retry</button></div>;
  return <div className="dashboard-content"><div className="page-heading"><div><div className="page-eyebrow">WORKSPACE</div><h1>Submissions</h1><p>Review and manage insurance submissions from Dataverse.</p></div><div className="page-heading-actions"><button className="primary-button" type="button" onClick={() => setFormRecord(null)}>New Submission</button><div className="management-count"><strong>{submissions.length}</strong><span>Dataverse records</span></div></div></div>{notice && <div className="form-message success" role="status">{notice}</div>}<div className="panel submissions-panel"><div className="panel-header"><div><h2>Submissions Directory</h2><p>Select a submission to view its details.</p></div><span className="record-count">Showing {paged.length} of {filtered.length}</span></div><div className="submission-filter-row"><div className="filter-tabs management-filters">{statusFilters.map((filter) => <button key={filter} className={`filter-tab ${activeFilter === filter ? 'selected' : ''}`} onClick={() => setFilter(setActiveFilter, filter)} type="button">{filter}</button>)}</div><label>Risk rating<select value={riskFilter} onChange={(event) => setFilter(setRiskFilter, event.target.value)}>{riskFilters.map((filter) => <option key={filter}>{filter}</option>)}</select></label><label>Priority<select value={priorityFilter} onChange={(event) => setFilter(setPriorityFilter, event.target.value)}>{priorityFilters.map((filter) => <option key={filter}>{filter}</option>)}</select></label></div><SubmissionTable submissions={paged} variant="directory" onSelect={onSelectSubmission} onEdit={(submission) => void openEdit(submission)} onDelete={(submission) => void remove(submission)} /><div className="pagination-bar"><span>Page {page} of {pageCount}</span><div><button className="secondary-button" disabled={page <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))} type="button">Previous</button><button className="secondary-button" disabled={page >= pageCount} onClick={() => setPage((current) => Math.min(pageCount, current + 1))} type="button">Next</button></div></div></div><div className="dashboard-footer"><span>IUMS · Insurance Underwriting Management System</span><span>Data loaded from Dataverse</span></div>{formRecord !== undefined && <SubmissionForm record={formRecord ?? undefined} saving={saving} onCancel={() => setFormRecord(undefined)} onSubmit={save} />}</div>;
}
export default SubmissionsPage;
