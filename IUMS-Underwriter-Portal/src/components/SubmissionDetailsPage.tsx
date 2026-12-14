import { useEffect, useState } from 'react';
import type { New_airiskassessmentses } from '../generated/models/New_airiskassessmentsesModel';
import { New_airiskassessmentsesnew_reviewstatus, New_airiskassessmentsesnew_riskclassification } from '../generated/models/New_airiskassessmentsesModel';
import type { New_brokerses } from '../generated/models/New_brokersesModel';
import type { New_brokerageses } from '../generated/models/New_brokeragesesModel';
import type { New_coverageses } from '../generated/models/New_coveragesesModel';
import { New_coveragesesnew_coveragetype } from '../generated/models/New_coveragesesModel';
import type { New_insuredaccountses } from '../generated/models/New_insuredaccountsesModel';
import { New_insuredaccountsesnew_industry } from '../generated/models/New_insuredaccountsesModel';
import type { New_risklocationses } from '../generated/models/New_risklocationsesModel';
import { New_risklocationsesnew_buildingconstructiontype, New_risklocationsesnew_earthquakeexposure, New_risklocationsesnew_floodexposure, New_risklocationsesnew_locationriskrating, New_risklocationsesnew_locationtype, New_risklocationsesnew_securitysystemavailable } from '../generated/models/New_risklocationsesModel';
import type { New_submissionactivitieses } from '../generated/models/New_submissionactivitiesesModel';
import { New_submissionactivitiesesnew_activitypriority, New_submissionactivitiesesnew_activitystatus, New_submissionactivitiesesnew_activitytype } from '../generated/models/New_submissionactivitiesesModel';
import type { New_submissioncoverageses } from '../generated/models/New_submissioncoveragesesModel';
import { New_submissioncoveragesesnew_coveragestatus } from '../generated/models/New_submissioncoveragesesModel';
import type { New_submissiondocumentses } from '../generated/models/New_submissiondocumentsesModel';
import { New_submissiondocumentsesnew_documentstatus, New_submissiondocumentsesnew_documenttype } from '../generated/models/New_submissiondocumentsesModel';
import type { New_submissionses } from '../generated/models/New_submissionsesModel';
import { New_submissionsesnew_lineofbusiness, New_submissionsesnew_riskrating, New_submissionsesnew_submissionstatus, New_submissionsesnew_submissiontype, New_submissionsesnew_underwritingdecision, New_submissionsesnew_underwritingpriority } from '../generated/models/New_submissionsesModel';
import type { New_underwriterses } from '../generated/models/New_underwritersesModel';
import { New_underwritersesnew_department, New_underwritersesnew_specialization } from '../generated/models/New_underwritersesModel';
import type { New_underwritingreviewses } from '../generated/models/New_underwritingreviewsesModel';
import { New_underwritingreviewsesnew_overallriskrating, New_underwritingreviewsesnew_recommendation, New_underwritingreviewsesnew_reviewstatus } from '../generated/models/New_underwritingreviewsesModel';
import { getAll as getAssessments } from '../services/riskAssessmentService';
import { getById as getBroker } from '../services/brokerService';
import { getById as getBrokerage } from '../services/brokerageService';
import { getById as getCoverage } from '../services/coverageService';
import { getById as getInsuredAccount } from '../services/insuredAccountService';
import { getAll as getRiskLocations } from '../services/riskLocationService';
import { getAll as getActivities } from '../services/submissionActivityService';
import { getAll as getSubmissionCoverages } from '../services/submissionCoverageService';
import { getAll as getDocuments } from '../services/submissionDocumentService';
import { getById as getSubmission } from '../services/submissionService';
import { getById as getUnderwriter } from '../services/underwriterService';
import { getAll as getReviews } from '../services/underwritingReviewService';
import { choiceLabel, formatCurrency, formatDate, formatValue, toCssToken } from './managementUtils';
interface Props { submissionId: string; onBack: () => void; }
type Tab = 'Overview' | 'Risk & Coverages' | 'Documents' | 'Reviews & Activities' | 'AI Assessment';
const tabs: Tab[] = ['Overview', 'Risk & Coverages', 'Documents', 'Reviews & Activities', 'AI Assessment'];

interface DetailsData {
  submission: New_submissionses;
  account?: New_insuredaccountses;
  brokerage?: New_brokerageses;
  broker?: New_brokerses;
  underwriter?: New_underwriterses;
  riskLocations: New_risklocationses[];
  submissionCoverages: New_submissioncoverageses[];
  coverages: Map<string, New_coverageses>;
  documents: New_submissiondocumentses[];
  reviews: New_underwritingreviewses[];
  activities: New_submissionactivitieses[];
  assessments: New_airiskassessmentses[];
  errors: string[];
}

const unavailable = 'Not provided';

function errorMessage(error: unknown): string {
  return error instanceof Error && error.message ? error.message : 'Related Dataverse records could not be loaded.';
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return <div className="detail-row"><span>{label}</span><strong>{value}</strong></div>;
}

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return <div className="panel detail-card submission-section-card"><h2>{title}</h2>{children}</div>;
}

function SubmissionDetailsPage({ submissionId, onBack }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>('Overview');
  const [data, setData] = useState<DetailsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true); setError(null); setData(null);
      try {
        const record = await getSubmission(submissionId);
        const recordId = record.new_submissionsid;
        const relationTasks = await Promise.allSettled([
          record._new_insuredaccount_value ? getInsuredAccount(record._new_insuredaccount_value) : Promise.resolve(undefined),
          record._new_brokerage_value ? getBrokerage(record._new_brokerage_value) : Promise.resolve(undefined),
          record._new_broker_value ? getBroker(record._new_broker_value) : Promise.resolve(undefined),
          record._new_assignedunderwriter_value ? getUnderwriter(record._new_assignedunderwriter_value) : Promise.resolve(undefined),
          getRiskLocations({ filter: `_new_submission_value eq ${recordId}` }),
          getSubmissionCoverages({ filter: `_new_submission_value eq ${recordId}` }),
          getDocuments({ filter: `_new_submission_value eq ${recordId}` }),
          getReviews({ filter: `_new_submission_value eq ${recordId}` }),
          getActivities({ filter: `_new_submission_value eq ${recordId}` }),
          getAssessments({ filter: `_new_submission_value eq ${recordId}` }),
        ]);
        const errors: string[] = [];
        const valueAt = <T,>(index: number, fallback: T): T => {
          const result = relationTasks[index];
          if (result.status === 'fulfilled') return result.value as T;
          errors.push(errorMessage(result.reason));
          return fallback;
        };
        const submissionCoverages = valueAt(5, [] as New_submissioncoverageses[]);
        const coverageIds = Array.from(new Set(submissionCoverages.map((item) => item._new_coverage_value).filter((value): value is string => Boolean(value))));
        const coverageResults = await Promise.allSettled(coverageIds.map((id) => getCoverage(id)));
        const coverages = new Map<string, New_coverageses>();
        coverageResults.forEach((result, index) => {
          if (result.status === 'fulfilled') coverages.set(coverageIds[index], result.value);
          else errors.push(errorMessage(result.reason));
        });
        const nextData: DetailsData = {
          submission: record,
          account: valueAt(0, undefined), brokerage: valueAt(1, undefined), broker: valueAt(2, undefined), underwriter: valueAt(3, undefined),
          riskLocations: valueAt(4, []), submissionCoverages, coverages,
          documents: valueAt(6, []), reviews: valueAt(7, []), activities: valueAt(8, []), assessments: valueAt(9, []), errors: Array.from(new Set(errors)),
        };
        if (!cancelled) setData(nextData);
      } catch (loadError: unknown) {
        if (!cancelled) setError(errorMessage(loadError));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void load();
    return () => { cancelled = true; };
  }, [submissionId]);

  if (loading) return <div className="dashboard-content state-panel" role="status">Loading submission workspace…</div>;
  if (error || !data) return <div className="dashboard-content state-panel" role="alert"><p>{error ?? 'Submission details are unavailable.'}</p><button className="primary-button" onClick={onBack} type="button">Back to Submissions</button></div>;

  const record = data.submission;
  const status = choiceLabel(record.new_submissionstatus, New_submissionsesnew_submissionstatus);
  const risk = choiceLabel(record.new_riskrating, New_submissionsesnew_riskrating);
  const priority = choiceLabel(record.new_underwritingpriority, New_submissionsesnew_underwritingpriority);
  return <div className="dashboard-content submission-details-content"><button className="back-button" onClick={onBack} type="button">← Back to Submissions</button><div className="page-heading"><div><div className="page-eyebrow">SUBMISSION WORKSPACE</div><h1>{formatValue(record.new_submissionreference) === unavailable ? record.new_submissionsid : record.new_submissionreference}</h1><p>{formatValue(record.new_submissionname)}</p></div><span className={`status-badge status-${toCssToken(status)}`}>{status}</span></div><div className="submission-detail-tabs" role="tablist">{tabs.map((tab) => <button key={tab} className={activeTab === tab ? 'active' : ''} onClick={() => setActiveTab(tab)} role="tab" aria-selected={activeTab === tab} type="button">{tab}</button>)}</div>{data.errors.length > 0 && <div className="related-state related-error" role="status">Some related sections could not be loaded: {data.errors[0]}</div>}{activeTab === 'Overview' && <Overview data={data} status={status} risk={risk} priority={priority} />}{activeTab === 'Risk & Coverages' && <RiskAndCoverages data={data} />}{activeTab === 'Documents' && <Documents documents={data.documents} />}{activeTab === 'Reviews & Activities' && <ReviewsActivities data={data} />}{activeTab === 'AI Assessment' && <AiAssessment assessments={data.assessments} />}</div>;
}

function Overview({ data, status, risk, priority }: { data: DetailsData; status: string; risk: string; priority: string }) {
  const { submission: record } = data;
  return <div className="submission-detail-grid"><SectionCard title="Submission Overview"><DetailRow label="Submission Reference" value={formatValue(record.new_submissionreference)} /><DetailRow label="Status" value={status} /><DetailRow label="Risk Rating" value={risk} /><DetailRow label="Underwriting Priority" value={priority} /><DetailRow label="Line of Business" value={choiceLabel(record.new_lineofbusiness, New_submissionsesnew_lineofbusiness)} /><DetailRow label="Submission Type" value={choiceLabel(record.new_submissiontype, New_submissionsesnew_submissiontype)} /><DetailRow label="Received Date" value={formatDate(record.new_submissionreceiveddate)} /><DetailRow label="Effective Date" value={formatDate(record.new_requestedeffectivedate)} /><DetailRow label="Expiry Date" value={formatDate(record.new_requestedexpirydate)} /><DetailRow label="Estimated Premium" value={formatCurrency(record.new_estimatedannualpremium)} /><DetailRow label="Requested Coverage" value={formatCurrency(record.new_requestedcoverageamount)} /><DetailRow label="Deductible" value={formatCurrency(record.new_deductibleamount)} /><DetailRow label="Underwriting Decision" value={choiceLabel(record.new_underwritingdecision, New_submissionsesnew_underwritingdecision)} /></SectionCard><SectionCard title="Insured Account"><LookupDetails account={data.account} /></SectionCard><SectionCard title="Brokerage"><BrokerageDetails brokerage={data.brokerage} /></SectionCard><SectionCard title="Broker"><BrokerDetails broker={data.broker} /></SectionCard><SectionCard title="Assigned Underwriter"><UnderwriterDetails underwriter={data.underwriter} /></SectionCard><SectionCard title="Additional Information"><DetailRow label="Business Operations" value={formatValue(record.new_businessoperations)} /><DetailRow label="Risk Description" value={formatValue(record.new_riskdescription)} /><DetailRow label="Submission Notes" value={formatValue(record.new_submissionnotes)} /><DetailRow label="Underwriting Notes" value={formatValue(record.new_underwritingnotes)} /><DetailRow label="Decline Reason" value={formatValue(record.new_declinereason)} /></SectionCard><SectionCard title="Policies"><p className="related-state">No direct Submission → Policy lookup is exposed by the generated Dataverse model. Policies are related to Insured Accounts only.</p></SectionCard></div>;
}

function LookupDetails({ account }: { account?: New_insuredaccountses }) { return account ? <><DetailRow label="Account Name" value={formatValue(account.new_accountname)} /><DetailRow label="Reference" value={formatValue(account.new_accountreference)} /><DetailRow label="Industry" value={choiceLabel(account.new_industry, New_insuredaccountsesnew_industry)} /><DetailRow label="Primary Contact" value={formatValue(account.new_primarycontactname)} /><DetailRow label="Email" value={formatValue(account.new_contactemail)} /><DetailRow label="Phone" value={formatValue(account.new_contactphone)} /><DetailRow label="Address" value={formatValue(account.new_headquartersaddress)} /><DetailRow label="Location" value={[account.new_city, account.new_state, account.new_country, account.new_postalcode].filter(Boolean).join(', ') || unavailable} /></> : <p className="related-state">Insured Account lookup is not available.</p>; }
function BrokerageDetails({ brokerage }: { brokerage?: New_brokerageses }) { return brokerage ? <><DetailRow label="Brokerage Name" value={formatValue(brokerage.new_brokeragename)} /><DetailRow label="Reference" value={formatValue(brokerage.new_brokeragereference)} /><DetailRow label="Primary Contact" value={formatValue(brokerage.new_primarycontactname)} /><DetailRow label="Email" value={formatValue(brokerage.new_contactemail)} /><DetailRow label="Phone" value={formatValue(brokerage.new_contactphone)} /><DetailRow label="Address" value={formatValue(brokerage.new_officeaddress)} /><DetailRow label="Location" value={[brokerage.new_city, brokerage.new_state, brokerage.new_country, brokerage.new_postalcode].filter(Boolean).join(', ') || unavailable} /></> : <p className="related-state">Brokerage lookup is not available.</p>; }
function BrokerDetails({ broker }: { broker?: New_brokerses }) { return broker ? <><DetailRow label="Broker Name" value={formatValue(broker.new_brokername)} /><DetailRow label="Email" value={formatValue(broker.new_email)} /><DetailRow label="Phone" value={formatValue(broker.new_phone)} /><DetailRow label="Mobile" value={formatValue(broker.new_mobilephone)} /><DetailRow label="Job Title" value={formatValue(broker.new_jobtitle)} /><DetailRow label="License Number" value={formatValue(broker.new_brokerlicensenumber)} /></> : <p className="related-state">Broker lookup is not available.</p>; }
function UnderwriterDetails({ underwriter }: { underwriter?: New_underwriterses }) { return underwriter ? <><DetailRow label="Underwriter Name" value={formatValue(underwriter.new_underwritername)} /><DetailRow label="Employee ID" value={formatValue(underwriter.new_employeeid)} /><DetailRow label="Email" value={formatValue(underwriter.new_email)} /><DetailRow label="Phone" value={formatValue(underwriter.new_phone)} /><DetailRow label="Department" value={choiceLabel(underwriter.new_department, New_underwritersesnew_department)} /><DetailRow label="Specialization" value={choiceLabel(underwriter.new_specialization, New_underwritersesnew_specialization)} /></> : <p className="related-state">Assigned Underwriter lookup is not available.</p>; }

function RiskAndCoverages({ data }: { data: DetailsData }) { return <div className="submission-detail-grid"><SectionCard title="Risk Locations">{data.riskLocations.length === 0 ? <p className="related-state">No risk locations found for this submission.</p> : <div className="related-record-list">{data.riskLocations.map((item) => <div className="related-record" key={item.new_risklocationsid}><strong>{formatValue(item.new_locationname)}</strong><span>{[item.new_addressline1, item.new_city, item.new_state, item.new_country].filter(Boolean).join(', ') || unavailable}</span><small>{choiceLabel(item.new_locationtype, New_risklocationsesnew_locationtype)} · {choiceLabel(item.new_locationriskrating, New_risklocationsesnew_locationriskrating)} · {choiceLabel(item.new_buildingconstructiontype, New_risklocationsesnew_buildingconstructiontype)}</small><small>Flood: {choiceLabel(item.new_floodexposure, New_risklocationsesnew_floodexposure)} · Earthquake: {choiceLabel(item.new_earthquakeexposure, New_risklocationsesnew_earthquakeexposure)} · Security: {choiceLabel(item.new_securitysystemavailable, New_risklocationsesnew_securitysystemavailable)}</small></div>)}</div>}</SectionCard><SectionCard title="Submission Coverages">{data.submissionCoverages.length === 0 ? <p className="related-state">No submission coverages found.</p> : <div className="related-record-list">{data.submissionCoverages.map((item) => { const coverage = item._new_coverage_value ? data.coverages.get(item._new_coverage_value) : undefined; return <div className="related-record" key={item.new_submissioncoveragesid}><strong>{coverage?.new_coveragename ?? formatValue(item.new_submissioncoveragename)}</strong><span>{choiceLabel(coverage?.new_coveragetype, New_coveragesesnew_coveragetype)} · {choiceLabel(item.new_coveragestatus, New_submissioncoveragesesnew_coveragestatus)}</span><small>Requested: {formatCurrency(item.new_requestedcoverageamount)} · Quoted: {formatCurrency(item.new_quotedcoverageamount)} · Deductible: {formatCurrency(item.new_quoteddeductible)}</small><small>{formatDate(item.new_coverageeffectivedate)} to {formatDate(item.new_coverageexpirydate)}</small></div>; })}</div>}</SectionCard></div>; }

function Documents({ documents }: { documents: New_submissiondocumentses[] }) { return <SectionCard title="Submission Documents">{documents.length === 0 ? <p className="related-state">No submission documents found.</p> : <div className="related-record-list">{documents.map((item) => <div className="related-record" key={item.new_submissiondocumentsid}><strong>{formatValue(item.new_documentname)}</strong><span>{choiceLabel(item.new_documenttype, New_submissiondocumentsesnew_documenttype)} · {choiceLabel(item.new_documentstatus, New_submissiondocumentsesnew_documentstatus)}</span><small>Received: {formatDate(item.new_documentreceiveddate)} · Review: {formatDate(item.new_reviewdate)}</small><small>{formatValue(item.new_documentdescription)}</small></div>)}</div>}</SectionCard>; }

function ReviewsActivities({ data }: { data: DetailsData }) { return <div className="submission-detail-grid"><SectionCard title="Underwriting Reviews">{data.reviews.length === 0 ? <p className="related-state">No underwriting reviews found.</p> : <div className="related-record-list">{data.reviews.map((item) => <div className="related-record" key={item.new_underwritingreviewsid}><strong>{formatValue(item.new_reviewname)}</strong><span>{choiceLabel(item.new_reviewstatus, New_underwritingreviewsesnew_reviewstatus)} · {choiceLabel(item.new_recommendation, New_underwritingreviewsesnew_recommendation)} · Risk: {choiceLabel(item.new_overallriskrating, New_underwritingreviewsesnew_overallriskrating)}</span><small>Review date: {formatDate(item.new_reviewdate ?? item.new_reviewdatee)}</small><small>{formatValue(item.new_underwritercomments)}</small></div>)}</div>}</SectionCard><SectionCard title="Submission Activities"><div className="activity-timeline">{data.activities.length === 0 ? <p className="related-state">No submission activities found.</p> : data.activities.map((item) => <div className="activity-item" key={item.new_submissionactivitiesid}><span className="activity-dot" /><div><strong>{formatValue(item.new_activitysubject ?? item.new_activityname)}</strong><small>{choiceLabel(item.new_activitytype, New_submissionactivitiesesnew_activitytype)} · {choiceLabel(item.new_activitystatus, New_submissionactivitiesesnew_activitystatus)} · {choiceLabel(item.new_activitypriority, New_submissionactivitiesesnew_activitypriority)}</small><p>{formatValue(item.new_activitydescription)}</p><small>Due: {formatDate(item.new_duedate)} · Completed: {formatDate(item.new_completeddate)}</small></div></div>)}</div></SectionCard></div>; }

function AiAssessment({ assessments }: { assessments: New_airiskassessmentses[] }) { const assessment = assessments[0]; return <SectionCard title="AI Risk Assessment">{!assessment ? <p className="related-state">No AI Risk Assessment was found for this submission.</p> : <><DetailRow label="Risk Classification" value={choiceLabel(assessment.new_riskclassification, New_airiskassessmentsesnew_riskclassification)} /><DetailRow label="Review Status" value={choiceLabel(assessment.new_reviewstatus, New_airiskassessmentsesnew_reviewstatus)} /><DetailRow label="Assessment Date" value={formatDate(assessment.new_assessmentdate)} /><DetailRow label="Risk Summary" value={formatValue(assessment.new_aiassessmentsummary)} /><DetailRow label="Risk Factors" value={formatValue(assessment.new_riskfactors)} /><DetailRow label="Missing Information" value={formatValue(assessment.new_missinginformation)} /><DetailRow label="Broker Questions" value={formatValue(assessment.new_brokerquestions)} /><DetailRow label="Recommendations" value={formatValue(assessment.new_underwriterrecommendations)} /></>}</SectionCard>; }

export default SubmissionDetailsPage;
