import { useCallback } from 'react';
import ManagementPage, { type ManagementItem, type RelatedSection } from './ManagementPage';
import { choiceLabel, formatCurrency, formatDate, formatValue } from './managementUtils';
import { New_insuredaccountsesnew_accountstatus, New_insuredaccountsesnew_accounttype, New_insuredaccountsesnew_industry } from '../generated/models/New_insuredaccountsesModel';
import { getInsuredAccounts } from '../services/insuredAccountService';
import { createInsuredAccount, updateInsuredAccount, deleteInsuredAccount } from '../services/insuredAccountService';
import type { New_insuredaccountsesBase } from '../generated/models/New_insuredaccountsesModel';
import type { CrudValues } from './ManagementCrudDialog';
import { getRelatedSubmissions } from '../services/submissionService';

interface Props { searchTerm: string; onOpenSubmission?: (submissionId: string) => void; }

function InsuredAccountsPage({ searchTerm, onOpenSubmission }: Props) {
  void onOpenSubmission;
  const loadItems = useCallback(async (): Promise<ManagementItem[]> => {
    const records = await getInsuredAccounts();
    return records.map((record) => {
      const title = formatValue(record.new_accountname);
      const subtitle = record.new_accountreference ?? record.new_insuredaccountsid;
      const status = choiceLabel(record.new_accountstatus, New_insuredaccountsesnew_accountstatus);
      return {
        id: record.new_insuredaccountsid,
        title,
        subtitle,
        status,
        searchableText: [title, subtitle, record.new_industryname, record.new_city, record.new_state, record.new_contactemail].filter(Boolean).join(' '),
        fields: [
          { label: 'Account Reference', value: subtitle },
          { label: 'Account Type', value: choiceLabel(record.new_accounttype, New_insuredaccountsesnew_accounttype) },
          { label: 'Industry', value: choiceLabel(record.new_industry, New_insuredaccountsesnew_industry) },
          { label: 'Legal Entity', value: formatValue(record.new_legalentityname) },
          { label: 'Trading Name', value: formatValue(record.new_tradingname) },
          { label: 'Primary Contact', value: formatValue(record.new_primarycontactname) },
          { label: 'Email', value: formatValue(record.new_contactemail) },
          { label: 'Phone', value: formatValue(record.new_contactphone) },
          { label: 'Location', value: [record.new_city, record.new_state, record.new_country].filter(Boolean).join(', ') || 'Not provided' },
          { label: 'Address', value: formatValue(record.new_headquartersaddress) },
          { label: 'Annual Revenue', value: formatCurrency(record.new_annualrevenue) },
          { label: 'Employees', value: formatValue(record.new_employeecount) },
          { label: 'Website', value: formatValue(record.new_website) },
          { label: 'Year Established', value: formatValue(record.new_yearestablished) },
          { label: 'Created', value: formatDate(record.createdon) },
        ],
        formValues: { name: record.new_accountname, reference: record.new_accountreference, status: record.new_accountstatus, type: record.new_accounttype, industry: record.new_industry, email: record.new_contactemail, phone: record.new_contactphone, city: record.new_city, state: record.new_state, country: record.new_country, address: record.new_headquartersaddress, revenue: record.new_annualrevenue, employees: record.new_employeecount, website: record.new_website, year: record.new_yearestablished },
        loadRelated: async (): Promise<RelatedSection[]> => [{ title: 'Related Submissions', items: await getRelatedSubmissions('insuredaccount', record.new_insuredaccountsid) }],
      };
    });
  }, []);

  const fields = [{ key: 'name', label: 'Account Name', required: true }, { key: 'reference', label: 'Account Reference' }, { key: 'status', label: 'Status', type: 'choice' as const, options: Object.entries(New_insuredaccountsesnew_accountstatus).map(([value, label]) => ({ value, label })) }, { key: 'type', label: 'Account Type', type: 'choice' as const, options: Object.entries(New_insuredaccountsesnew_accounttype).map(([value, label]) => ({ value, label })) }, { key: 'industry', label: 'Industry', type: 'choice' as const, options: Object.entries(New_insuredaccountsesnew_industry).map(([value, label]) => ({ value, label })) }, { key: 'email', label: 'Contact Email', type: 'email' as const }, { key: 'phone', label: 'Contact Phone', type: 'tel' as const }, { key: 'city', label: 'City' }, { key: 'state', label: 'State' }, { key: 'country', label: 'Country' }, { key: 'address', label: 'Headquarters Address', wide: true }, { key: 'revenue', label: 'Annual Revenue', type: 'number' as const }, { key: 'employees', label: 'Employee Count', type: 'number' as const }, { key: 'website', label: 'Website' }, { key: 'year', label: 'Year Established', type: 'number' as const }];
  const toRecord = (v: CrudValues) => ({ new_accountname: v.name, new_accountreference: v.reference, new_accountstatus: v.status === undefined || v.status === '' ? undefined : Number(v.status), new_accounttype: v.type === undefined || v.type === '' ? undefined : Number(v.type), new_industry: v.industry === undefined || v.industry === '' ? undefined : Number(v.industry), new_contactemail: v.email, new_contactphone: v.phone, new_city: v.city, new_state: v.state, new_country: v.country, new_headquartersaddress: v.address, new_annualrevenue: typeof v.revenue === 'string' && v.revenue ? Number(v.revenue) : v.revenue, new_employeecount: typeof v.employees === 'string' && v.employees ? Number(v.employees) : v.employees, new_website: v.website, new_yearestablished: typeof v.year === 'string' && v.year ? Number(v.year) : v.year, statecode: 0 } as unknown as Omit<New_insuredaccountsesBase, 'new_insuredaccountsid'>);
  return <ManagementPage eyebrow="WORKSPACE" title="Insured Accounts" description="Review insured organizations associated with underwriting submissions." searchTerm={searchTerm} loadItems={loadItems} crud={{ fields, create: async (v) => { await createInsuredAccount(toRecord(v)); }, update: async (id, v) => { await updateInsuredAccount(id, toRecord(v)); }, delete: deleteInsuredAccount }} columns={[{ heading: 'INDUSTRY', value: (item) => item.fields.find((field) => field.label === 'Industry')?.value ?? 'Not provided' }, { heading: 'CONTACT', value: (item) => item.fields.find((field) => field.label === 'Email')?.value ?? 'Not provided' }, { heading: 'LOCATION', value: (item) => item.fields.find((field) => field.label === 'Location')?.value ?? 'Not provided' }]} />;
}

export default InsuredAccountsPage;
