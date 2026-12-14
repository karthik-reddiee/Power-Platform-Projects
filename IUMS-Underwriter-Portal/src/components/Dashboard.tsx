import { useCallback, useEffect, useState } from 'react';
import StatCard from './StatCard';
import SubmissionTable from './SubmissionTable';
import { getSubmissions } from '../services/submissionService';
import type { Submission } from '../services/submissionService';
import { getPolicies } from '../services/policyService';
import { New_policiesesnew_policystatus } from '../generated/models/New_policiesesModel';
import { choiceLabel } from './managementUtils';
import { enrichSubmissionLookups } from '../services/lookupService';

interface DashboardProps {
  searchTerm: string;
  onSelectSubmission: (submission: Submission) => void;
}

function Dashboard({ searchTerm, onSelectSubmission }: DashboardProps) {
  const [activeFilter, setActiveFilter] = useState('All');
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [activePolicies, setActivePolicies] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSubmissions = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [records, policies] = await Promise.all([getSubmissions(), getPolicies()]);
      setSubmissions(await enrichSubmissionLookups(records));
      setActivePolicies(policies.filter((policy) => choiceLabel(policy.new_policystatus, New_policiesesnew_policystatus) === 'Active').length);
    } catch (loadError) {
      console.error('Unable to load submissions:', loadError);
      setError('Submissions could not be loaded. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    void Promise.all([getSubmissions(), getPolicies()]).then(async ([records, policies]) => {
      const enrichedRecords = await enrichSubmissionLookups(records);
      if (!cancelled) setSubmissions(enrichedRecords);
      if (!cancelled) setActivePolicies(policies.filter((policy) => choiceLabel(policy.new_policystatus, New_policiesesnew_policystatus) === 'Active').length);
    }).catch((loadError: unknown) => {
      console.error('Unable to load submissions:', loadError);
      if (!cancelled) setError('Submissions could not be loaded. Please try again.');
    }).finally(() => {
      if (!cancelled) setIsLoading(false);
    });
    return () => { cancelled = true; };
  }, []);

  if (isLoading) {
    return <div className="dashboard-content state-panel" role="status">Loading submissions…</div>;
  }

  if (error) {
    return <div className="dashboard-content state-panel" role="alert"><p>{error}</p><button className="primary-button" onClick={() => void loadSubmissions()} type="button">Retry</button></div>;
  }

  const total = submissions.length;
  const submitted = submissions.filter((item) => item.status === 'Submitted').length;
  const underReview = submissions.filter((item) => item.status === 'Under Review').length;
  const informationRequired = submissions.filter((item) => item.status === 'Information Required').length;
  const highRisk = submissions.filter((item) => item.riskRating === 'High' || item.riskRating === 'Critical').length;
  const quoted = submissions.filter((item) => item.status === 'Quoted').length;
  const bound = submissions.filter((item) => item.status === 'Bound').length;
  const filteredSubmissions = submissions.filter((submission) => {
    const searchableText = [submission.reference, submission.insuredAccount, submission.broker, submission.lineOfBusiness].join(' ').toLowerCase();
    return searchableText.includes(searchTerm.toLowerCase()) && (activeFilter === 'All' || submission.status === activeFilter);
  });
  const riskCounts = [
    { label: 'Low Risk', count: submissions.filter((s) => s.riskRating === 'Low').length, color: 'risk-bar-low' },
    { label: 'Medium Risk', count: submissions.filter((s) => s.riskRating === 'Medium').length, color: 'risk-bar-medium' },
    { label: 'High / Critical', count: highRisk, color: 'risk-bar-high' },
  ];
  const statusCounts = ['Draft', 'Submitted', 'Under Review', 'Information Required', 'Quoted', 'Bound', 'Declined', 'Withdrawn'].map((label) => ({ label, count: submissions.filter((item) => item.status === label).length }));
  const lineCounts = Array.from(new Set(submissions.map((item) => item.lineOfBusiness).filter((value) => value !== 'Not provided'))).map((label) => ({ label, count: submissions.filter((item) => item.lineOfBusiness === label).length })).sort((a, b) => b.count - a.count);
  const maxLineCount = Math.max(1, ...lineCounts.map((item) => item.count));
  const maxStatusCount = Math.max(1, ...statusCounts.map((item) => item.count));
  const filters = ['All', 'Submitted', 'Under Review', 'Information Required', 'Bound'];

  return <div className="dashboard-content">
    <div className="page-heading"><div><div className="page-eyebrow">OVERVIEW</div><h1>Underwriting Dashboard</h1><p>Monitor submissions, assess risks and manage underwriting activities.</p></div><div className="dashboard-date"><span>◷</span> November 2026</div></div>
    <section className="stats-grid"><StatCard title="Total Submissions" value={String(total)} description="Across all statuses" icon="▤" color="blue" /><StatCard title="Submitted" value={String(submitted)} description="Ready for underwriting" icon="↗" color="blue" /><StatCard title="Under Review" value={String(underReview)} description="Awaiting underwriter review" icon="◷" color="orange" /><StatCard title="Information Required" value={String(informationRequired)} description="Awaiting additional information" icon="!" color="orange" /><StatCard title="High / Critical Risk" value={String(highRisk)} description="Require additional attention" icon="⚠" color="red" /><StatCard title="Quoted" value={String(quoted)} description="Quote issued" icon="◌" color="green" /><StatCard title="Bound Submissions" value={String(bound)} description="Submissions with Bound status" icon="✓" color="green" /><StatCard title="Active Policies" value={String(activePolicies)} description="Policies with Active status" icon="▣" color="green" /></section>
    <section className="dashboard-panels"><div className="panel submissions-panel"><div className="panel-header"><div><h2>Recent Submissions</h2><p>Review and monitor incoming insurance submissions.</p></div><button className="text-button" type="button" onClick={() => setActiveFilter('All')}>View all →</button></div><div className="filter-tabs">{filters.map((filter) => <button key={filter} className={`filter-tab ${activeFilter === filter ? 'selected' : ''}`} onClick={() => setActiveFilter(filter)} type="button">{filter}</button>)}</div><SubmissionTable submissions={filteredSubmissions} onSelect={onSelectSubmission} /></div>
      <div className="panel risk-panel"><div className="panel-header"><div><h2>Risk Distribution</h2><p>Submission breakdown by risk rating.</p></div></div><div className="risk-total"><strong>{total}</strong><span>Total submissions</span></div><div className="risk-bars">{riskCounts.map((risk) => <div className="risk-item" key={risk.label}><div className="risk-label"><span>{risk.label}</span><strong>{risk.count}</strong></div><div className="risk-track"><div className={`risk-fill ${risk.color}`} style={{ width: `${total ? (risk.count / total) * 100 : 0}%` }} /></div></div>)}</div><div className="risk-insight"><span className="insight-icon">✦</span><div><strong>Risk Overview</strong><p>{highRisk} submissions are classified as high or critical risk and may require additional underwriting attention.</p></div></div></div></section>
    <section className="dashboard-analytics-grid"><div className="panel analytics-panel"><div className="panel-header"><div><h2>Status Distribution</h2><p>Current submission pipeline.</p></div></div><div className="horizontal-bars">{statusCounts.map((item) => <div className="horizontal-bar" key={item.label}><div><span>{item.label}</span><strong>{item.count}</strong></div><div className="risk-track"><div className="analytics-fill" style={{ width: `${(item.count / maxStatusCount) * 100}%` }} /></div></div>)}</div></div><div className="panel analytics-panel"><div className="panel-header"><div><h2>Line of Business</h2><p>Distribution across submissions.</p></div></div><div className="horizontal-bars">{lineCounts.length === 0 ? <div className="empty-state">No line-of-business data returned.</div> : lineCounts.map((item) => <div className="horizontal-bar" key={item.label}><div><span>{item.label}</span><strong>{item.count}</strong></div><div className="risk-track"><div className="analytics-fill analytics-fill-navy" style={{ width: `${(item.count / maxLineCount) * 100}%` }} /></div></div>)}</div></div></section>
    <div className="dashboard-footer"><span>IUMS · Insurance Underwriting Management System</span><span>{total === 0 ? 'No submissions returned from Dataverse' : 'Data loaded from Dataverse'}</span></div>
  </div>;
}

export default Dashboard;

