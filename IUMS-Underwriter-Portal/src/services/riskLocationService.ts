import type { IGetAllOptions, IGetOptions } from '../generated/models/CommonModels';
import type { New_risklocationses, New_risklocationsesBase } from '../generated/models/New_risklocationsesModel';
import { New_risklocationsesService } from '../generated/services/New_risklocationsesService';
import { getAllPages, unwrapResult } from './serviceUtils';

export const riskLocationSelect = [
  'new_risklocationsid', 'new_locationname', 'new_locationreference', 'new_locationdescription',
  'new_locationtype', 'new_locationriskrating', 'new_addressline1', 'new_addressline2', 'new_city',
  'new_state', 'new_country', 'new_postalcode', 'new_latitude', 'new_longitude',
  'new_buildingconstructiontype', 'new_floodexposure', 'new_earthquakeexposure',
  'new_fireprotectionavailable', 'new_sprinklersystemavailable', 'new_securitysystemavailable',
  '_new_submission_value', 'createdon',
];

export async function getAll(options: IGetAllOptions = {}): Promise<New_risklocationses[]> {
  return getAllPages((pageOptions) => New_risklocationsesService.getAll(pageOptions), { ...options, select: options.select ?? riskLocationSelect });
}

export async function getById(id: string, options: IGetOptions = {}): Promise<New_risklocationses> {
  const result = await New_risklocationsesService.get(id, { ...options, select: options.select ?? riskLocationSelect });
  return unwrapResult(result, 'Failed to retrieve the risk location.');
}

export async function createRiskLocation(record: Omit<New_risklocationsesBase, 'new_risklocationsid'>): Promise<New_risklocationses> {
  return unwrapResult(await New_risklocationsesService.create(record), 'Failed to create the risk location.');
}
export async function updateRiskLocation(id: string, changedFields: Partial<Omit<New_risklocationsesBase, 'new_risklocationsid'>>): Promise<New_risklocationses> {
  return unwrapResult(await New_risklocationsesService.update(id, changedFields), 'Failed to update the risk location.');
}
export async function deleteRiskLocation(id: string): Promise<void> {
  unwrapResult(await New_risklocationsesService.delete(id), 'Failed to delete the risk location.');
}

