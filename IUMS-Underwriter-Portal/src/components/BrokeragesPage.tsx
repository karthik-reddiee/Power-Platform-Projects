import { useCallback } from 'react';
import ManagementPage, { type ManagementItem, type RelatedSection } from './ManagementPage';
import { choiceLabel, formatCurrency, formatDate, formatValue } from './managementUtils';
import { New_brokeragesesnew_brokeragestatus, New_brokeragesesnew_brokeragetype, New_brokeragesesnew_specialization } from '../generated/models/New_brokeragesesModel';
import { getBrokerages, createBrokerage, updateBrokerage, deleteBrokerage } from '../services/brokerageService';
import type { New_brokeragesesBase } from '../generated/models/New_brokeragesesModel';
import type { CrudValues } from './ManagementCrudDialog';
import { getBrokers } from '../services/brokerService';
import { getRelatedSubmissions } from '../services/submissionService';

interface Props { searchTerm: string; onOpenSubmission?: (submissionId: string) => void; }

function BrokeragesPage({ searchTerm, onOpenSubmission }: Props) {
  void onOpenSubmission;
  const loadItems = useCallback(async (): Promise<ManagementItem[]> => {
    const [records, brokers] = await Promise.all([getBrokerages(), getBrokers()]);
    return records.map((record) => {
      const title = formatValue(record.new_brokeragename);
      const subtitle = record.new_brokeragereference ?? record.new_brokeragesid;
      const status = choiceLabel(record.new_brokeragestatus, New_brokeragesesnew_brokeragestatus);
      const relatedBrokers = brokers.filter((broker) => broker._new_brokerage_value === record.new_brokeragesid).map((broker) => ({ id: broker.new_brokersid, title: formatValue(broker.new_brokername), subtitle: broker.new_brokerreference ?? broker.new_brokersid }));
      return {
        id: record.new_brokeragesid,
        title,
        subtitle,
        status,
        searchableText: [title, subtitle, record.new_contactemail, record.new_city, record.new_state, record.new_specializationname].filter(Boolean).join(' '),
        fields: [
          { label: 'Brokerage Reference', value: subtitle },
          { label: 'Brokerage Type', value: choiceLabel(record.new_brokeragetype, New_brokeragesesnew_brokeragetype) },
          { label: 'Specialization', value: choiceLabel(record.new_specialization, New_brokeragesesnew_specialization) },
          { label: 'Legal Business Name', value: formatValue(record.new_legalbusinessname) },
          { label: 'Primary Contact', value: formatValue(record.new_primarycontactname) },
          { label: 'Email', value: formatValue(record.new_contactemail) },
          { label: 'Phone', value: formatValue(record.new_contactphone) },
          { label: 'Location', value: [record.new_city, record.new_state, record.new_country].filter(Boolean).join(', ') || 'Not provided' },
          { label: 'Office Address', value: formatValue(record.new_officeaddress) },
          { label: 'Annual Business Volume', value: formatCurrency(record.new_annualbusinessvolume) },
          { label: 'Employees', value: formatValue(record.new_numberofemployees) },
          { label: 'License Number', value: formatValue(record.new_licensenumber) },
          { label: 'License Expiry', value: formatDate(record.new_licenseexpirydate) },
          { label: 'Preferred Brokerage', value: formatValue(record.new_preferredbrokerage) },
          { label: 'Created', value: formatDate(record.createdon) },
        ],
        formValues: { name: record.new_brokeragename, reference: record.new_brokeragereference, status: record.new_brokeragestatus, type: record.new_brokeragetype, specialization: record.new_specialization, email: record.new_contactemail, phone: record.new_contactphone, city: record.new_city, state: record.new_state, country: record.new_country, address: record.new_officeaddress, volume: record.new_annualbusinessvolume, employees: record.new_numberofemployees, license: record.new_licensenumber, expiry: record.new_licenseexpirydate },
        loadRelated: async (): Promise<RelatedSection[]> => [{ title: 'Associated Brokers', items: relatedBrokers }, { title: 'Related Submissions', items: await getRelatedSubmissions('brokerage', record.new_brokeragesid) }],
      };
    });
  }, []);

  const fields = [{ key: 'name', label: 'Brokerage Name', required: true }, { key: 'reference', label: 'Brokerage Reference' }, { key: 'status', label: 'Status', type: 'choice' as const, options: Object.entries(New_brokeragesesnew_brokeragestatus).map(([value, label]) => ({ value, label })) }, { key: 'type', label: 'Brokerage Type', type: 'choice' as const, options: Object.entries(New_brokeragesesnew_brokeragetype).map(([value, label]) => ({ value, label })) }, { key: 'specialization', label: 'Specialization', type: 'choice' as const, options: Object.entries(New_brokeragesesnew_specialization).map(([value, label]) => ({ value, label })) }, { key: 'email', label: 'Contact Email', type: 'email' as const }, { key: 'phone', label: 'Contact Phone', type: 'tel' as const }, { key: 'city', label: 'City' }, { key: 'state', label: 'State' }, { key: 'country', label: 'Country' }, { key: 'address', label: 'Office Address', wide: true }, { key: 'volume', label: 'Annual Business Volume', type: 'number' as const }, { key: 'employees', label: 'Number of Employees', type: 'number' as const }, { key: 'license', label: 'License Number' }, { key: 'expiry', label: 'License Expiry', type: 'date' as const }];
  const toRecord = (v: CrudValues) => ({ new_brokeragename: v.name, new_brokeragereference: v.reference, new_brokeragestatus: v.status === undefined || v.status === '' ? undefined : Number(v.status), new_brokeragetype: v.type === undefined || v.type === '' ? undefined : Number(v.type), new_specialization: v.specialization === undefined || v.specialization === '' ? undefined : Number(v.specialization), new_contactemail: v.email, new_contactphone: v.phone, new_city: v.city, new_state: v.state, new_country: v.country, new_officeaddress: v.address, new_annualbusinessvolume: typeof v.volume === 'string' && v.volume ? Number(v.volume) : v.volume, new_numberofemployees: typeof v.employees === 'string' && v.employees ? Number(v.employees) : v.employees, new_licensenumber: v.license, new_licenseexpirydate: v.expiry, statecode: 0 } as unknown as Omit<New_brokeragesesBase, 'new_brokeragesid'>);
  return <ManagementPage eyebrow="WORKSPACE" title="Brokerages" description="Review brokerage partners and their underwriting relationships." searchTerm={searchTerm} loadItems={loadItems} crud={{ fields, create: async (v) => { await createBrokerage(toRecord(v)); }, update: async (id, v) => { await updateBrokerage(id, toRecord(v)); }, delete: deleteBrokerage }} columns={[{ heading: 'TYPE', value: (item) => item.fields.find((field) => field.label === 'Brokerage Type')?.value ?? 'Not provided' }, { heading: 'CONTACT', value: (item) => item.fields.find((field) => field.label === 'Email')?.value ?? 'Not provided' }, { heading: 'LOCATION', value: (item) => item.fields.find((field) => field.label === 'Location')?.value ?? 'Not provided' }]} />;
}

export default BrokeragesPage;
