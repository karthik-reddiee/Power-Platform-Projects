import type { IGetAllOptions, IGetOptions } from '../generated/models/CommonModels';
import type { New_policieses, New_policiesesBase } from '../generated/models/New_policiesesModel';
import { New_policiesesService } from '../generated/services/New_policiesesService';
import { getAllPages, unwrapResult } from './serviceUtils';

const policySelect = [
  'new_policiesid', 'new_policyname', 'new_policyreference', 'new_policystatus',
  'new_policytype', 'new_policyeffectivedate', 'new_policyexpirydate',
  'new_totalpremium', 'new_totalpayableamount', 'new_totalinsuredvalue',
  'new_paymentfrequency', 'new_isrenewable', '_new_insuredaccount_value', 'createdon',
];

export async function getAll(options: IGetAllOptions = {}): Promise<New_policieses[]> {
  return getAllPages((pageOptions) => New_policiesesService.getAll(pageOptions), {
    ...options,
    select: options.select ?? policySelect,
    orderBy: options.orderBy ?? ['createdon desc'],
  });
}

export async function getById(id: string, options: IGetOptions = {}): Promise<New_policieses> {
  const result = await New_policiesesService.get(id, { ...options, select: options.select ?? policySelect });
  return unwrapResult(result, 'Failed to retrieve the policy.');
}

export async function createPolicy(record: Omit<New_policiesesBase, 'new_policiesid'>): Promise<New_policieses> {
  return unwrapResult(await New_policiesesService.create(record), 'Failed to create the policy.');
}
export async function updatePolicy(id: string, changedFields: Partial<Omit<New_policiesesBase, 'new_policiesid'>>): Promise<New_policieses> {
  return unwrapResult(await New_policiesesService.update(id, changedFields), 'Failed to update the policy.');
}
export async function deletePolicy(id: string): Promise<void> {
  unwrapResult(await New_policiesesService.delete(id), 'Failed to delete the policy.');
}

export const getPolicies = getAll;
