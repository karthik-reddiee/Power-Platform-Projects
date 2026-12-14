import type { IGetAllOptions, IGetOptions } from '../generated/models/CommonModels';
import type { New_brokerageses, New_brokeragesesBase } from '../generated/models/New_brokeragesesModel';
import { New_brokeragesesService } from '../generated/services/New_brokeragesesService';
import { getAllPages, unwrapResult } from './serviceUtils';

const brokerageSelect = [
  'new_brokeragesid',
  'new_brokeragename',
  'new_brokeragereference',
  'new_brokeragestatus',
  'new_brokeragetype',
  'new_specialization',
  'new_preferredbrokerage',
  'new_annualbusinessvolume',
  'new_legalbusinessname',
  'new_primarycontactname',
  'new_officeaddress',
  'new_postalcode',
  'new_website',
  'new_licensenumber',
  'new_licenseexpirydate',
  'new_numberofemployees',
  'new_partnershipstartdate',
  'new_contactemail',
  'new_contactphone',
  'new_city',
  'new_state',
  'new_country',
  'createdon',
];

/** Retrieves brokerages from the configured Dataverse data source. */
export async function getAll(options: IGetAllOptions = {}): Promise<New_brokerageses[]> {
  return getAllPages((pageOptions) => New_brokeragesesService.getAll(pageOptions), {
    ...options,
    select: options.select ?? brokerageSelect,
    orderBy: options.orderBy ?? ['new_brokeragename asc'],
  });
}

export async function getById(id: string, options: IGetOptions = {}): Promise<New_brokerageses> {
  const result = await New_brokeragesesService.get(id, { ...options, select: options.select ?? brokerageSelect });
  return unwrapResult(result, 'Failed to retrieve the brokerage.');
}

export async function createBrokerage(record: Omit<New_brokeragesesBase, 'new_brokeragesid'>): Promise<New_brokerageses> {
  return unwrapResult(await New_brokeragesesService.create(record), 'Failed to create the brokerage.');
}
export async function updateBrokerage(id: string, changedFields: Partial<Omit<New_brokeragesesBase, 'new_brokeragesid'>>): Promise<New_brokerageses> {
  return unwrapResult(await New_brokeragesesService.update(id, changedFields), 'Failed to update the brokerage.');
}
export async function deleteBrokerage(id: string): Promise<void> {
  unwrapResult(await New_brokeragesesService.delete(id), 'Failed to delete the brokerage.');
}

export const getBrokerages = getAll;
