import { useEffect, useState } from 'react';
import type { New_submissionses, New_submissionsesBase } from '../generated/models/New_submissionsesModel';
import { New_submissionsesnew_lineofbusiness, New_submissionsesnew_riskrating, New_submissionsesnew_submissionstatus, New_submissionsesnew_submissiontype, New_submissionsesnew_underwritingpriority } from '../generated/models/New_submissionsesModel';
import type { New_insuredaccountses } from '../generated/models/New_insuredaccountsesModel';
import type { New_brokerageses } from '../generated/models/New_brokeragesesModel';
import type { New_brokerses } from '../generated/models/New_brokersesModel';
import type { New_underwriterses } from '../generated/models/New_underwritersesModel';
import { getAll as getAccounts } from '../services/insuredAccountService';
import { getAll as getBrokerages } from '../services/brokerageService';
import { getAll as getBrokers } from '../services/brokerService';
import { getAll as getUnderwriters } from '../services/underwriterService';
import { formatValue } from './managementUtils';

type FormState = Record<string, string>;
type Props = { record?: New_submissionses; saving: boolean; onCancel: () => void; onSubmit: (fields: Partial<Omit<New_submissionsesBase, 'new_submissionsid'>>) => Promise<void> };

const choices = (values: Record<number, string>) => Object.entries(values).map(([value, label]) => ({ value, label }));
const initial = (record?: New_submissionses): FormState => ({
  reference: record?.new_submissionreference ?? '', name: record?.new_submissionname ?? '', status: String(record?.new_submissionstatus ?? 100000000), risk: String(record?.new_riskrating ?? 100000000), priority: String(record?.new_underwritingpriority ?? 100000001), line: String(record?.new_lineofbusiness ?? 100000000), type: String(record?.new_submissiontype ?? 100000000), received: record?.new_submissionreceiveddate?.slice(0, 10) ?? '', effective: record?.new_requestedeffectivedate?.slice(0, 10) ?? '', expiry: record?.new_requestedexpirydate?.slice(0, 10) ?? '', premium: record?.new_estimatedannualpremium?.toString() ?? '', coverage: record?.new_requestedcoverageamount?.toString() ?? '', deductible: record?.new_deductibleamount?.toString() ?? '', notes: record?.new_submissionnotes ?? '', account: record?._new_insuredaccount_value ?? '', brokerage: record?._new_brokerage_value ?? '', broker: record?._new_broker_value ?? '', underwriter: record?._new_assignedunderwriter_value ?? '',
});

function SubmissionForm({ record, saving, onCancel, onSubmit }: Props) {
  const [form, setForm] = useState<FormState>(() => initial(record));
  const [accounts, setAccounts] = useState<New_insuredaccountses[]>([]);
  const [brokerages, setBrokerages] = useState<New_brokerageses[]>([]);
  const [brokers, setBrokers] = useState<New_brokerses[]>([]);
  const [underwriters, setUnderwriters] = useState<New_underwriterses[]>([]);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void Promise.all([getAccounts(), getBrokerages(), getBrokers(), getUnderwriters()]).then(([a, ba, b, u]) => {
      if (!cancelled) { setAccounts(a); setBrokerages(ba); setBrokers(b); setUnderwriters(u); }
    }).catch(() => { if (!cancelled) setLookupError('Lookup options could not be loaded.'); });
    return () => { cancelled = true; };
  }, []);

  const update = (key: string, value: string) => setForm((current) => ({ ...current, [key]: value }));
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.reference.trim() || !form.name.trim()) { setValidationError('Submission reference and name are required.'); return; }
    setValidationError(null);
    const fields: Partial<Omit<New_submissionsesBase, 'new_submissionsid'>> = {
      new_submissionreference: form.reference.trim(), new_submissionname: form.name.trim(), new_submissionstatus: Number(form.status) as New_submissionsesBase['new_submissionstatus'], new_riskrating: Number(form.risk) as New_submissionsesBase['new_riskrating'], new_underwritingpriority: Number(form.priority) as New_submissionsesBase['new_underwritingpriority'], new_lineofbusiness: Number(form.line) as New_submissionsesBase['new_lineofbusiness'], new_submissiontype: Number(form.type) as New_submissionsesBase['new_submissiontype'], new_submissionreceiveddate: form.received || undefined, new_requestedeffectivedate: form.effective || undefined, new_requestedexpirydate: form.expiry || undefined, new_estimatedannualpremium: form.premium ? Number(form.premium) : undefined, new_requestedcoverageamount: form.coverage ? Number(form.coverage) : undefined, new_deductibleamount: form.deductible ? Number(form.deductible) : undefined, new_submissionnotes: form.notes || undefined, statecode: 0,
      'new_InsuredAccount@odata.bind': form.account ? `/new_insuredaccountses(${form.account})` : undefined, 'new_Brokerage@odata.bind': form.brokerage ? `/new_brokerageses(${form.brokerage})` : undefined, 'new_Broker@odata.bind': form.broker ? `/new_brokerses(${form.broker})` : undefined, 'new_AssignedUnderwriter@odata.bind': form.underwriter ? `/new_underwriterses(${form.underwriter})` : undefined,
    };
    await onSubmit(fields);
  };
  const select = (label: string, key: string, values: Array<{ value: string; label: string }>) => <label className="form-field">{label}<select value={form[key]} onChange={(event) => update(key, event.target.value)}>{values.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>;
  return <div className="modal-backdrop" role="presentation"><form className="form-dialog" onSubmit={(event) => void submit(event)}><div className="form-dialog-header"><div><div className="page-eyebrow">SUBMISSION WORKSPACE</div><h2>{record ? 'Edit Submission' : 'Create Submission'}</h2></div><button className="icon-button" type="button" onClick={onCancel} aria-label="Close">×</button></div>{lookupError && <div className="form-message error" role="alert">{lookupError}</div>}{validationError && <div className="form-message error" role="alert">{validationError}</div>}<div className="form-grid"><label className="form-field"><span>Reference *</span><input value={form.reference} onChange={(e) => update('reference', e.target.value)} required /></label><label className="form-field"><span>Name *</span><input value={form.name} onChange={(e) => update('name', e.target.value)} required /></label>{select('Status', 'status', choices(New_submissionsesnew_submissionstatus))}{select('Risk Rating', 'risk', choices(New_submissionsesnew_riskrating))}{select('Priority', 'priority', choices(New_submissionsesnew_underwritingpriority))}{select('Line of Business', 'line', choices(New_submissionsesnew_lineofbusiness))}{select('Submission Type', 'type', choices(New_submissionsesnew_submissiontype))}<label className="form-field"><span>Received Date</span><input type="date" value={form.received} onChange={(e) => update('received', e.target.value)} /></label><label className="form-field"><span>Effective Date</span><input type="date" value={form.effective} onChange={(e) => update('effective', e.target.value)} /></label><label className="form-field"><span>Expiry Date</span><input type="date" value={form.expiry} onChange={(e) => update('expiry', e.target.value)} /></label><label className="form-field"><span>Estimated Premium</span><input type="number" min="0" step="0.01" value={form.premium} onChange={(e) => update('premium', e.target.value)} /></label><label className="form-field"><span>Requested Coverage</span><input type="number" min="0" step="0.01" value={form.coverage} onChange={(e) => update('coverage', e.target.value)} /></label><label className="form-field"><span>Deductible</span><input type="number" min="0" step="0.01" value={form.deductible} onChange={(e) => update('deductible', e.target.value)} /></label><label className="form-field"><span>Insured Account</span><select value={form.account} onChange={(e) => update('account', e.target.value)}><option value="">Not selected</option>{accounts.map((item) => <option key={item.new_insuredaccountsid} value={item.new_insuredaccountsid}>{formatValue(item.new_accountname)}</option>)}</select></label><label className="form-field"><span>Brokerage</span><select value={form.brokerage} onChange={(e) => update('brokerage', e.target.value)}><option value="">Not selected</option>{brokerages.map((item) => <option key={item.new_brokeragesid} value={item.new_brokeragesid}>{formatValue(item.new_brokeragename)}</option>)}</select></label><label className="form-field"><span>Broker</span><select value={form.broker} onChange={(e) => update('broker', e.target.value)}><option value="">Not selected</option>{brokers.map((item) => <option key={item.new_brokersid} value={item.new_brokersid}>{formatValue(item.new_brokername)}</option>)}</select></label><label className="form-field"><span>Assigned Underwriter</span><select value={form.underwriter} onChange={(e) => update('underwriter', e.target.value)}><option value="">Not selected</option>{underwriters.map((item) => <option key={item.new_underwritersid} value={item.new_underwritersid}>{formatValue(item.new_underwritername)}</option>)}</select></label><label className="form-field form-field-wide"><span>Submission Notes</span><textarea rows={3} value={form.notes} onChange={(e) => update('notes', e.target.value)} /></label></div><div className="form-dialog-actions"><button className="secondary-button" type="button" onClick={onCancel} disabled={saving}>Cancel</button><button className="primary-button" type="submit" disabled={saving}>{saving ? 'Saving…' : record ? 'Save Changes' : 'Create Submission'}</button></div></form></div>;
}

export default SubmissionForm;
