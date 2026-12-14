import { useCallback, useEffect, useState } from 'react';
import ManagementPage, { type ManagementItem, type RelatedSection } from './ManagementPage';
import { choiceLabel, formatDate, formatValue } from './managementUtils';
import { New_brokersesnew_brokerstatus, New_brokersesnew_specialization } from '../generated/models/New_brokersesModel';
import { getBrokers, createBroker, updateBroker, deleteBroker } from '../services/brokerService';
import type { New_brokersesBase } from '../generated/models/New_brokersesModel';
import type { CrudValues } from './ManagementCrudDialog';
import { getBrokerages } from '../services/brokerageService';
import type { New_brokerageses } from '../generated/models/New_brokeragesesModel';
import { getRelatedSubmissions } from '../services/submissionService';

interface Props { searchTerm: string; onOpenSubmission?: (submissionId: string) => void; }

function BrokersPage({ searchTerm, onOpenSubmission }: Props) {
  void onOpenSubmission;
  const [brokerageOptions, setBrokerageOptions] = useState<New_brokerageses[]>([]);
  useEffect(() => { void getBrokerages().then(setBrokerageOptions).catch((error: unknown) => console.error('Unable to load brokerage lookup options:', error)); }, []);
  const loadItems = useCallback(async (): Promise<ManagementItem[]> => {
    const [records, brokerages] = await Promise.all([getBrokers(), getBrokerages()]);
    const brokerageNames = new Map(brokerages.map((brokerage) => [brokerage.new_brokeragesid, formatValue(brokerage.new_brokeragename)]));
    return records.map((record) => {
      const title = formatValue(record.new_brokername);
      const subtitle = record.new_brokerreference ?? record.new_brokersid;
      const status = choiceLabel(record.new_brokerstatus, New_brokersesnew_brokerstatus);
      const brokerage = record._new_brokerage_value ? brokerageNames.get(record._new_brokerage_value) ?? record._new_brokerage_value : 'Not provided';
      return {
        id: record.new_brokersid,
        title,
        subtitle,
        status,
        searchableText: [title, subtitle, record.new_email, record.new_phone, brokerage, record.new_specializationname].filter(Boolean).join(' '),
        fields: [
          { label: 'Broker Reference', value: subtitle },
          { label: 'First Name', value: formatValue(record.new_firstname) },
          { label: 'Last Name', value: formatValue(record.new_lastname) },
          { label: 'Job Title', value: formatValue(record.new_jobtitle) },
          { label: 'Email', value: formatValue(record.new_email) },
          { label: 'Phone', value: formatValue(record.new_phone) },
          { label: 'Mobile Phone', value: formatValue(record.new_mobilephone) },
          { label: 'Brokerage', value: brokerage },
          { label: 'Specialization', value: choiceLabel(record.new_specialization, New_brokersesnew_specialization) },
          { label: 'License Number', value: formatValue(record.new_brokerlicensenumber) },
          { label: 'Years of Experience', value: formatValue(record.new_yearsofexperience) },
          { label: 'Joining Date', value: formatDate(record.new_joiningdate) },
          { label: 'License Expiry', value: formatDate(record.new_licenseexpirydate) },
          { label: 'Primary Contact', value: formatValue(record.new_isprimarycontact) },
          { label: 'Created', value: formatDate(record.createdon) },
        ],
        formValues: { name: record.new_brokername, reference: record.new_brokerreference, status: record.new_brokerstatus, first: record.new_firstname, last: record.new_lastname, job: record.new_jobtitle, email: record.new_email, phone: record.new_phone, mobile: record.new_mobilephone, brokerage: record._new_brokerage_value, specialization: record.new_specialization, license: record.new_brokerlicensenumber, years: record.new_yearsofexperience, joining: record.new_joiningdate, expiry: record.new_licenseexpirydate, primary: record.new_isprimarycontact },
        loadRelated: async (): Promise<RelatedSection[]> => [{ title: 'Related Submissions', items: await getRelatedSubmissions('broker', record.new_brokersid) }],
      };
    });
  }, []);

  const fields = [{ key: 'name', label: 'Broker Name', required: true }, { key: 'reference', label: 'Broker Reference' }, { key: 'status', label: 'Status', type: 'choice' as const, options: Object.entries(New_brokersesnew_brokerstatus).map(([value, label]) => ({ value, label })) }, { key: 'first', label: 'First Name' }, { key: 'last', label: 'Last Name' }, { key: 'job', label: 'Job Title' }, { key: 'email', label: 'Email', type: 'email' as const }, { key: 'phone', label: 'Phone', type: 'tel' as const }, { key: 'mobile', label: 'Mobile Phone', type: 'tel' as const }, { key: 'brokerage', label: 'Brokerage', type: 'choice' as const, options: brokerageOptions.map((b) => ({ value: b.new_brokeragesid, label: formatValue(b.new_brokeragename) })) }, { key: 'specialization', label: 'Specialization', type: 'choice' as const, options: Object.entries(New_brokersesnew_specialization).map(([value, label]) => ({ value, label })) }, { key: 'license', label: 'License Number' }, { key: 'years', label: 'Years of Experience', type: 'number' as const }, { key: 'joining', label: 'Joining Date', type: 'date' as const }, { key: 'expiry', label: 'License Expiry', type: 'date' as const }, { key: 'primary', label: 'Primary Contact', type: 'boolean' as const }];
  const toRecord = (v: CrudValues) => ({ new_brokername: v.name, new_brokerreference: v.reference, new_brokerstatus: v.status === undefined || v.status === '' ? undefined : Number(v.status), new_firstname: v.first, new_lastname: v.last, new_jobtitle: v.job, new_email: v.email, new_phone: v.phone, new_mobilephone: v.mobile, 'new_Brokerage@odata.bind': v.brokerage ? `/new_brokerageses(${v.brokerage})` : undefined, new_specialization: v.specialization === undefined || v.specialization === '' ? undefined : Number(v.specialization), new_brokerlicensenumber: v.license, new_yearsofexperience: typeof v.years === 'string' && v.years ? Number(v.years) : v.years, new_joiningdate: v.joining, new_licenseexpirydate: v.expiry, new_isprimarycontact: v.primary, statecode: 0 } as unknown as Omit<New_brokersesBase, 'new_brokersid'>);
  return <ManagementPage eyebrow="WORKSPACE" title="Brokers" description="Review broker contacts and their assigned brokerage relationships." searchTerm={searchTerm} loadItems={loadItems} crud={{ fields, create: async (v) => { await createBroker(toRecord(v)); }, update: async (id, v) => { await updateBroker(id, toRecord(v)); }, delete: deleteBroker }} columns={[{ heading: 'EMAIL', value: (item) => item.fields.find((field) => field.label === 'Email')?.value ?? 'Not provided' }, { heading: 'PHONE', value: (item) => item.fields.find((field) => field.label === 'Phone')?.value ?? 'Not provided' }, { heading: 'BROKERAGE', value: (item) => item.fields.find((field) => field.label === 'Brokerage')?.value ?? 'Not provided' }]} />;
}

export default BrokersPage;
