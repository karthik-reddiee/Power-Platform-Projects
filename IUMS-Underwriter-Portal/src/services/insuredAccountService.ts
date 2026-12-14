import type { IGetAllOptions, IGetOptions } from '../generated/models/CommonModels';
import type { New_insuredaccountses, New_insuredaccountsesBase } from '../generated/models/New_insuredaccountsesModel';
import { New_insuredaccountsesService } from '../generated/services/New_insuredaccountsesService';
import { getAllPages, unwrapResult } from './serviceUtils';

const insuredAccountSelect = [
  'new_insuredaccountsid',
  'new_accountname',
  'new_accountreference',
  'new_accountstatus',
  'new_accounttype',
  'new_industry',
  'new_annualrevenue',
  'new_employeecount',
  'new_legalentityname',
  'new_tradingname',
  'new_primarycontactname',
  'new_headquartersaddress',
  'new_postalcode',
  'new_website',
  'new_taxidentificationnumber',
  'new_yearestablished',
  'new_contactemail',
  'new_contactphone',
  'new_city',
  'new_state',
  'new_country',
  'createdon',
];

/** Retrieves insured accounts from the configured Dataverse data source. */
export async function getAll(options: IGetAllOptions = {}): Promise<New_insuredaccountses[]> {
  return getAllPages((pageOptions) => New_insuredaccountsesService.getAll(pageOptions), {
    ...options,
    select: options.select ?? insuredAccountSelect,
    orderBy: options.orderBy ?? ['new_accountname asc'],
  });
}

export async function getById(id: string, options: IGetOptions = {}): Promise<New_insuredaccountses> {
  const result = await New_insuredaccountsesService.get(id, { ...options, select: options.select ?? insuredAccountSelect });
  return unwrapResult(result, 'Failed to retrieve the insured account.');
}

export async function createInsuredAccount(record: Omit<New_insuredaccountsesBase, 'new_insuredaccountsid'>): Promise<New_insuredaccountses> {
  return unwrapResult(await New_insuredaccountsesService.create(record), 'Failed to create the insured account.');
}
export async function updateInsuredAccount(id: string, changedFields: Partial<Omit<New_insuredaccountsesBase, 'new_insuredaccountsid'>>): Promise<New_insuredaccountses> {
  return unwrapResult(await New_insuredaccountsesService.update(id, changedFields), 'Failed to update the insured account.');
}
export async function deleteInsuredAccount(id: string): Promise<void> {
  unwrapResult(await New_insuredaccountsesService.delete(id), 'Failed to delete the insured account.');
}

export const getInsuredAccounts = getAll;
