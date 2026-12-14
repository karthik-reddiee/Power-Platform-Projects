import { useCallback, useEffect, useMemo, useState } from 'react';
import type { RelatedSubmission } from '../services/submissionService';
import { toCssToken } from './managementUtils';
import ManagementCrudDialog, { type CrudField, type CrudValues } from './ManagementCrudDialog';
import { invalidateLookupCache, type LookupKind } from '../services/lookupService';
import { userFacingDataverseError } from '../services/serviceUtils';

export interface DetailField {
  label: string;
  value: string;
}

export interface RelatedSection {
  title: string;
  items: RelatedSubmission[] | RelatedItem[];
}

export interface RelatedItem {
  id: string;
  title: string;
  subtitle: string;
}

export interface ManagementItem {
  id: string;
  title: string;
  subtitle: string;
  searchableText: string;
  status?: string;
  filterValues?: Record<string, string | undefined>;
  submissionId?: string;
  fields: DetailField[];
  loadRelated?: () => Promise<RelatedSection[]>;
  formValues?: CrudValues;
}

export interface ManagementFilter { key: string; label: string; }

interface ManagementPageProps {
  eyebrow: string;
  title: string;
  description: string;
  searchTerm: string;
  loadItems: () => Promise<ManagementItem[]>;
  columns: Array<{ heading: string; value: (item: ManagementItem) => string }>;
  filters?: ManagementFilter[];
  pageSize?: number;
  onOpenSubmission?: (submissionId: string) => void;
  crud?: { fields: CrudField[]; create?: (values: CrudValues) => Promise<void>; update: (id: string, values: CrudValues) => Promise<void>; delete?: (id: string) => Promise<void>; download?: (id: string) => Promise<void>; allowCreate?: boolean; allowDelete?: boolean; };
}

const unavailable = 'Not provided';
const lookupKindsByTitle: Partial<Record<string, LookupKind>> = { 'Insured Accounts': 'insuredAccount', Brokerages: 'brokerage', Brokers: 'broker', Underwriters: 'underwriter', Submissions: 'submission', Coverages: 'coverage' };

function ManagementPage({ eyebrow, title, description, searchTerm, loadItems, columns, filters: filterGroups = [], pageSize = 10, onOpenSubmission, crud }: ManagementPageProps) {
  const lookupKind = lookupKindsByTitle[title];
  const [items, setItems] = useState<ManagementItem[]>([]);
  const [selectedItem, setSelectedItem] = useState<ManagementItem | null>(null);
  const [activeFilter, setActiveFilter] = useState('All');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<ManagementItem | null | undefined>(undefined);
  const [saving, setSaving] = useState(false);
  const [crudError, setCrudError] = useState<string | null>(null);
  const [downloadId, setDownloadId] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      setItems(await loadItems());
    } catch (loadError) {
      console.error(`Unable to load ${title}:`, loadError);
      setError(`${title} could not be loaded. Please try again.`);
    } finally {
      setIsLoading(false);
    }
  }, [loadItems, title]);

  useEffect(() => {
    let cancelled = false;
    void loadItems().then((loadedItems) => {
      if (!cancelled) setItems(loadedItems);
    }).catch((loadError: unknown) => {
      console.error(`Unable to load ${title}:`, loadError);
      if (!cancelled) setError(`${title} could not be loaded. Please try again.`);
    }).finally(() => {
      if (!cancelled) setIsLoading(false);
    });
    return () => { cancelled = true; };
  }, [loadItems, title]);

  const filters = useMemo(() => ['All', ...Array.from(new Set(items.map((item) => item.status).filter((value): value is string => Boolean(value))))], [items]);
  const [activeFilters, setActiveFilters] = useState<Record<string, string>>({});
  const filteredItems = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();
    return items.filter((item) => {
      const matchesSearch = !normalizedSearch || item.searchableText.toLowerCase().includes(normalizedSearch);
      const matchesFilter = activeFilter === 'All' || item.status === activeFilter;
      const matchesExtraFilters = filterGroups.every((group) => {
        const selected = activeFilters[group.key] ?? 'All';
        return selected === 'All' || item.filterValues?.[group.key] === selected;
      });
      return matchesSearch && matchesFilter && matchesExtraFilters;
    });
  }, [activeFilter, activeFilters, filterGroups, items, searchTerm]);

  const pageCount = Math.max(1, Math.ceil(filteredItems.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const pagedItems = filteredItems.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const filterOptions = useMemo(() => filterGroups.map((group) => ({ ...group, values: ['All', ...Array.from(new Set(items.map((item) => item.filterValues?.[group.key]).filter((value): value is string => Boolean(value))))] })), [filterGroups, items]);
  const saveCrud = async (values: CrudValues) => { if (!crud) return; setSaving(true); setCrudError(null); try { if (editing) await crud.update(editing.id, values); else if (crud.create) await crud.create(values); invalidateLookupCache(lookupKind); setEditing(undefined); await reload(); } catch (saveError) { console.error(`Unable to save ${title}:`, saveError); setCrudError(userFacingDataverseError(saveError, `The ${title.toLowerCase().slice(0, -1)} could not be saved.`)); } finally { setSaving(false); } };
  const removeCrud = async (item: ManagementItem) => { if (!crud?.delete || crud.allowDelete === false || !window.confirm(`Delete ${item.title}? This cannot be undone.`)) return; try { await crud.delete(item.id); invalidateLookupCache(lookupKind); await reload(); } catch (deleteError) { console.error(`Unable to delete ${title} record:`, deleteError); setError(userFacingDataverseError(deleteError, `The ${title.toLowerCase().slice(0, -1)} could not be deleted.`)); } };

  if (selectedItem) {
    return <ManagementDetail key={selectedItem.id} item={selectedItem} onBack={() => setSelectedItem(null)} onOpenSubmission={onOpenSubmission} />;
  }

  if (isLoading) {
    return <div className="dashboard-content state-panel" role="status">Loading {title.toLowerCase()}…</div>;
  }

  if (error) {
    return <div className="dashboard-content state-panel" role="alert"><p>{error}</p><button className="primary-button" onClick={() => void reload()} type="button">Retry</button></div>;
  }

  return <div className="dashboard-content">
    <div className="page-heading"><div><div className="page-eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div><div className="page-heading-actions">{crud?.create && crud.allowCreate !== false && <button className="primary-button" type="button" onClick={() => { setCrudError(null); setEditing(null); }}>New {title.replace(/s$/, '')}</button>}<div className="management-count"><strong>{items.length}</strong><span>Dataverse records</span></div></div></div>
    {downloadError && <div className="form-message error" role="alert">{downloadError}</div>}<div className="panel management-panel">
      <div className="management-toolbar"><div><h2>{title} Directory</h2><p>Select a record to view its details.</p></div><span className="record-count">Showing {filteredItems.length} of {items.length}</span></div>
      <div className="management-filter-row">{filters.length > 1 && <div className="filter-tabs management-filters">{filters.map((filter) => <button key={filter} className={`filter-tab ${activeFilter === filter ? 'selected' : ''}`} onClick={() => { setActiveFilter(filter); setPage(1); }} type="button">{filter}</button>)}</div>}{filterOptions.map((group) => <label key={group.key}>{group.label}<select value={activeFilters[group.key] ?? 'All'} onChange={(event) => { setActiveFilters((current) => ({ ...current, [group.key]: event.target.value })); setPage(1); }}>{group.values.map((value) => <option key={value}>{value}</option>)}</select></label>)}</div>
      <div className="table-container"><table className="management-table"><thead><tr><th>NAME</th>{columns.map((column) => <th key={column.heading}>{column.heading}</th>)}<th>STATUS</th>{crud && <th>ACTIONS</th>}</tr></thead><tbody>{pagedItems.length > 0 ? pagedItems.map((item) => <tr key={item.id} className="clickable-row" onClick={() => setSelectedItem(item)}><td><span className="management-primary">{item.title}</span><small>{item.subtitle}</small></td>{columns.map((column) => <td key={column.heading}>{column.value(item)}</td>)}<td>{item.status ? <span className={`status-badge status-${toCssToken(item.status)}`}>{item.status}</span> : unavailable}</td>{crud && <td><div className="table-actions"><button className="secondary-button" type="button" onClick={(event) => { event.stopPropagation(); setCrudError(null); setEditing(item); }}>Edit</button>{crud.download && <button className="secondary-button" type="button" disabled={downloadId !== null} onClick={(event) => { event.stopPropagation(); setDownloadError(null); setDownloadId(item.id); void Promise.resolve(crud.download?.(item.id)).catch(() => setDownloadError('The document could not be downloaded. Check permissions, file availability and your network connection.')).finally(() => setDownloadId(null)); }}>{downloadId === item.id ? 'Downloading…' : 'Download'}</button>}{crud.delete && crud.allowDelete !== false && <button className="danger-button" type="button" onClick={(event) => { event.stopPropagation(); void removeCrud(item); }}>Delete</button>}</div></td>}</tr>) : <tr><td colSpan={columns.length + 2 + (crud ? 1 : 0)} className="empty-state">No {title.toLowerCase()} records found.</td></tr>}</tbody></table></div>
      <div className="pagination-bar"><span>Page {currentPage} of {pageCount}</span><div><button className="secondary-button" disabled={currentPage <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))} type="button">Previous</button><button className="secondary-button" disabled={currentPage >= pageCount} onClick={() => setPage((current) => Math.min(pageCount, current + 1))} type="button">Next</button></div></div>
    </div>
    <div className="dashboard-footer"><span>IUMS · Insurance Underwriting Management System</span><span>{items.length === 0 ? `No ${title.toLowerCase()} returned from Dataverse` : 'Data loaded from Dataverse'}</span></div>{crud && editing !== undefined && <ManagementCrudDialog title={editing ? `Edit ${title.replace(/s$/, '')}` : `Create ${title.replace(/s$/, '')}`} fields={crud.fields} initialValues={editing?.formValues} saving={saving} error={crudError} onCancel={() => setEditing(undefined)} onSubmit={saveCrud} />}
  </div>;
}

function ManagementDetail({ item, onBack, onOpenSubmission }: { item: ManagementItem; onBack: () => void; onOpenSubmission?: (submissionId: string) => void }) {
  const [relatedSections, setRelatedSections] = useState<RelatedSection[]>([]);
  const [relatedLoading, setRelatedLoading] = useState(Boolean(item.loadRelated));
  const [relatedError, setRelatedError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    if (!item.loadRelated) {
      return undefined;
    }
    void item.loadRelated().then((sections) => {
      if (!cancelled) setRelatedSections(sections);
    }).catch((loadError: unknown) => {
      console.error('Unable to load related records:', loadError);
      if (!cancelled) setRelatedError('Related records could not be loaded.');
    }).finally(() => {
      if (!cancelled) setRelatedLoading(false);
    });
    return () => { cancelled = true; };
  }, [item]);

  return <div className="dashboard-content"><button className="back-button" onClick={onBack} type="button">← Back to Directory</button><div className="page-heading"><div><div className="page-eyebrow">RECORD DETAILS</div><h1>{item.title}</h1><p>{item.subtitle}</p></div>{item.status && <span className={`status-badge status-${toCssToken(item.status)}`}>{item.status}</span>}</div>{item.submissionId && onOpenSubmission && <button className="secondary-button" onClick={() => onOpenSubmission(item.submissionId as string)} type="button">Open associated submission</button>}<div className="detail-grid"><div className="panel detail-card"><h2>Record Information</h2>{item.fields.map((field) => <div className="detail-row" key={field.label}><span>{field.label}</span><strong>{field.value}</strong></div>)}</div><div className="panel detail-card"><h2>Related Records</h2>{relatedLoading && <div className="related-state" role="status">Loading related records…</div>}{relatedError && <div className="related-state related-error" role="alert">{relatedError}</div>}{!relatedLoading && !relatedError && relatedSections.length === 0 && <div className="related-state">No verified related records are available.</div>}{!relatedLoading && !relatedError && relatedSections.map((section) => <RelatedSectionView key={section.title} section={section} onOpenSubmission={onOpenSubmission} />)}</div></div></div>;
}

function RelatedSectionView({ section, onOpenSubmission }: { section: RelatedSection; onOpenSubmission?: (submissionId: string) => void }) {
  return <div className="related-section"><h3>{section.title}</h3>{section.items.length === 0 ? <p className="related-state">None found.</p> : <ul className="related-list">{section.items.map((related) => 'reference' in related ? <li key={related.id}>{onOpenSubmission ? <button type="button" onClick={() => onOpenSubmission(related.id)}><strong>{related.reference}</strong></button> : <strong>{related.reference}</strong>}<span>{related.name} · {related.status}</span></li> : <li key={related.id}><strong>{related.title}</strong><span>{related.subtitle}</span></li>)}</ul>}</div>;
}

export default ManagementPage;
