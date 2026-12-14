import { useCallback, useMemo, useState } from 'react';
import { getAll as getSubmissions } from '../services/submissionService';
import { getAll as getInsuredAccounts } from '../services/insuredAccountService';
import { getAll as getBrokerages } from '../services/brokerageService';
import { getAll as getBrokers } from '../services/brokerService';
import { getAll as getUnderwriters } from '../services/underwriterService';
import { getAll as getRiskLocations } from '../services/riskLocationService';
import { getAll as getCoverages } from '../services/coverageService';
import { getAll as getSubmissionCoverages } from '../services/submissionCoverageService';
import { getAll as getSubmissionDocuments } from '../services/submissionDocumentService';
import { getAll as getUnderwritingReviews } from '../services/underwritingReviewService';
import { getAll as getSubmissionActivities } from '../services/submissionActivityService';
import { getAll as getPolicies } from '../services/policyService';
import { getAll as getRiskAssessments } from '../services/riskAssessmentService';

type DiagnosticStatus = 'Pending' | 'Testing' | 'Success' | 'Failed';

interface DiagnosticDefinition {
  key: string;
  table: string;
  logicalName: string;
  load: () => Promise<unknown[]>;
}

interface DiagnosticResult extends DiagnosticDefinition {
  status: DiagnosticStatus;
  recordCount: number;
  responseTime: number | null;
  error: string | null;
}

const definitions: DiagnosticDefinition[] = [
  { key: 'submissions', table: 'Submissions', logicalName: 'new_submissions', load: () => getSubmissions() },
  { key: 'insuredAccounts', table: 'Insured Accounts', logicalName: 'new_insuredaccounts', load: () => getInsuredAccounts() },
  { key: 'brokerages', table: 'Brokerages', logicalName: 'new_brokerages', load: () => getBrokerages() },
  { key: 'brokers', table: 'Brokers', logicalName: 'new_brokers', load: () => getBrokers() },
  { key: 'underwriters', table: 'Underwriters', logicalName: 'new_underwriters', load: () => getUnderwriters() },
  { key: 'riskLocations', table: 'Risk Locations', logicalName: 'new_risklocations', load: () => getRiskLocations() },
  { key: 'coverages', table: 'Coverages', logicalName: 'new_coverages', load: () => getCoverages() },
  { key: 'submissionCoverages', table: 'Submission Coverages', logicalName: 'new_submissioncoverages', load: () => getSubmissionCoverages() },
  { key: 'submissionDocuments', table: 'Submission Documents', logicalName: 'new_submissiondocuments', load: () => getSubmissionDocuments() },
  { key: 'underwritingReviews', table: 'Underwriting Reviews', logicalName: 'new_underwritingreviews', load: () => getUnderwritingReviews() },
  { key: 'submissionActivities', table: 'Submission Activities', logicalName: 'new_submissionactivities', load: () => getSubmissionActivities() },
  { key: 'policies', table: 'Policies', logicalName: 'new_policies', load: () => getPolicies() },
  { key: 'riskAssessments', table: 'AI Risk Assessments', logicalName: 'new_airiskassessments', load: () => getRiskAssessments() },
];

const initialResults = (): DiagnosticResult[] => definitions.map((definition) => ({
  ...definition,
  status: 'Pending',
  recordCount: 0,
  responseTime: null,
  error: null,
}));

function getErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === 'object' && error !== null && 'message' in error && typeof error.message === 'string') return error.message;
  return 'The Dataverse request failed with an unknown SDK error.';
}

function IntegrationDiagnosticsPage() {
  const [results, setResults] = useState<DiagnosticResult[]>(initialResults);
  const [isRunning, setIsRunning] = useState(false);

  const testOne = useCallback(async (key: string): Promise<void> => {
    const definition = definitions.find((item) => item.key === key);
    if (!definition) return;

    setResults((current) => current.map((item) => item.key === key
      ? { ...item, status: 'Testing', recordCount: 0, responseTime: null, error: null }
      : item));

    const startedAt = performance.now();
    try {
      const records = await definition.load();
      setResults((current) => current.map((item) => item.key === key
        ? { ...item, status: 'Success', recordCount: records.length, responseTime: Math.round(performance.now() - startedAt), error: null }
        : item));
    } catch (error: unknown) {
      setResults((current) => current.map((item) => item.key === key
        ? { ...item, status: 'Failed', recordCount: 0, responseTime: Math.round(performance.now() - startedAt), error: getErrorMessage(error) }
        : item));
    }
  }, []);

  const testAll = useCallback(async (): Promise<void> => {
    if (isRunning) return;
    setIsRunning(true);
    setResults(initialResults().map((item) => ({ ...item, status: 'Pending' })));
    await Promise.all(definitions.map((definition) => testOne(definition.key)));
    setIsRunning(false);
  }, [isRunning, testOne]);

  const summary = useMemo(() => ({
    success: results.filter((item) => item.status === 'Success').length,
    failed: results.filter((item) => item.status === 'Failed').length,
    pending: results.filter((item) => item.status === 'Pending' || item.status === 'Testing').length,
    records: results.reduce((total, item) => total + item.recordCount, 0),
  }), [results]);

  return <div className="dashboard-content diagnostics-content">
    <div className="page-heading">
      <div><div className="page-eyebrow">DEVELOPER TOOL</div><h1>Integration Diagnostics</h1><p>Test the configured Dataverse service wrappers from the Power Apps runtime.</p></div>
      <button className="primary-button diagnostics-test-all" disabled={isRunning} onClick={() => void testAll()} type="button">{isRunning ? 'Testing…' : 'Test All'}</button>
    </div>
    <div className="diagnostics-summary" aria-label="Integration summary">
      <div className="diagnostic-summary-card"><strong className="diagnostic-success-text">{summary.success}</strong><span>Successful</span></div>
      <div className="diagnostic-summary-card"><strong className="diagnostic-failed-text">{summary.failed}</strong><span>Failed</span></div>
      <div className="diagnostic-summary-card"><strong>{summary.pending}</strong><span>Pending</span></div>
      <div className="diagnostic-summary-card"><strong>{summary.records}</strong><span>Total records</span></div>
    </div>
    <div className="panel diagnostics-panel">
      <div className="management-toolbar"><div><h2>Dataverse Service Checks</h2><p>Requests are read-only and limited to 100 records per table.</p></div><span className="record-count">{summary.success} of {results.length} tested</span></div>
      <div className="table-container diagnostics-table-container"><table className="management-table diagnostics-table"><thead><tr><th>TABLE</th><th>LOGICAL NAME</th><th>STATUS</th><th>RECORD COUNT</th><th>RESPONSE TIME</th><th>ERROR</th><th>ACTION</th></tr></thead><tbody>{results.map((result) => <tr key={result.key}><td><span className="management-primary">{result.table}</span></td><td><code>{result.logicalName}</code></td><td><span className={`diagnostic-status diagnostic-status-${result.status.toLowerCase()}`}>{result.status}</span></td><td>{result.status === 'Testing' ? <span className="diagnostic-spinner" aria-label="Loading" /> : result.status === 'Pending' ? '—' : result.recordCount}</td><td>{result.responseTime === null ? '—' : `${result.responseTime} ms`}</td><td className="diagnostic-error">{result.error ?? '—'}</td><td><button className="secondary-button diagnostics-retry" disabled={isRunning || result.status === 'Testing'} onClick={() => void testOne(result.key)} type="button">{result.status === 'Failed' ? 'Retry' : 'Test'}</button></td></tr>)}</tbody></table></div>
    </div>
    <div className="dashboard-footer"><span>IUMS · Integration Diagnostics</span><span>Read-only Dataverse verification</span></div>
  </div>;
}

export default IntegrationDiagnosticsPage;
