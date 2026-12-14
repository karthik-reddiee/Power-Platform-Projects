import type { IGetAllOptions, IGetOptions } from '../generated/models/CommonModels';
import type { New_brokerses, New_brokersesBase } from '../generated/models/New_brokersesModel';
import { New_brokersesService } from '../generated/services/New_brokersesService';
import { getAllPages, unwrapResult } from './serviceUtils';

const brokerSelect = [
  'new_brokersid',
  'new_brokername',
  'new_brokerreference',
  'new_brokerstatus',
  'new_specialization',
  'new_firstname',
  'new_lastname',
  'new_jobtitle',
  'new_email',
  'new_phone',
  'new_mobilephone',
  'new_brokerlicensenumber',
  'new_yearsofexperience',
  'new_joiningdate',
  'new_licenseexpirydate',
  'new_isprimarycontact',
  '_new_brokerage_value',
  'createdon',
];

/** Retrieves brokers and their brokerage lookup IDs from the configured Dataverse data source. */
export async function getAll(options: IGetAllOptions = {}): Promise<New_brokerses[]> {
  return getAllPages((pageOptions) => New_brokersesService.getAll(pageOptions), {
    ...options,
    select: options.select ?? brokerSelect,
    orderBy: options.orderBy ?? ['new_brokername asc'],
  });
}

export async function getById(id: string, options: IGetOptions = {}): Promise<New_brokerses> {
  const result = await New_brokersesService.get(id, { ...options, select: options.select ?? brokerSelect });
  return unwrapResult(result, 'Failed to retrieve the broker.');
}

export async function createBroker(record: Omit<New_brokersesBase, 'new_brokersid'>): Promise<New_brokerses> {
  return unwrapResult(await New_brokersesService.create(record), 'Failed to create the broker.');
}
export async function updateBroker(id: string, changedFields: Partial<Omit<New_brokersesBase, 'new_brokersid'>>): Promise<New_brokerses> {
  return unwrapResult(await New_brokersesService.update(id, changedFields), 'Failed to update the broker.');
}
export async function deleteBroker(id: string): Promise<void> {
  unwrapResult(await New_brokersesService.delete(id), 'Failed to delete the broker.');
}

export const getBrokers = getAll;
