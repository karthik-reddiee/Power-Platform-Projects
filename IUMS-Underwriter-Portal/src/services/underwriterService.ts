import type { IGetAllOptions, IGetOptions } from '../generated/models/CommonModels';
import type { New_underwriterses, New_underwritersesBase } from '../generated/models/New_underwritersesModel';
import { New_underwritersesService } from '../generated/services/New_underwritersesService';
import { getAllPages, unwrapResult } from './serviceUtils';

export const underwriterSelect = [
  'new_underwritersid', 'new_underwritername', 'new_underwriterreference', 'new_underwriterstatus',
  'new_firstname', 'new_lastname', 'new_email', 'new_phone', 'new_jobtitle', 'new_employeeid',
  'new_department', 'new_senioritylevel', 'new_specialization', 'new_currentworkload',
  'new_maximumactivesubmissions', 'new_yearsofexperience', 'new_joiningdate', 'new_underwriternotes',
  'createdon',
];

export async function getAll(options: IGetAllOptions = {}): Promise<New_underwriterses[]> {
  return getAllPages((pageOptions) => New_underwritersesService.getAll(pageOptions), { ...options, select: options.select ?? underwriterSelect });
}

export async function getById(id: string, options: IGetOptions = {}): Promise<New_underwriterses> {
  const result = await New_underwritersesService.get(id, { ...options, select: options.select ?? underwriterSelect });
  return unwrapResult(result, 'Failed to retrieve the underwriter.');
}

export async function createUnderwriter(record: Omit<New_underwritersesBase, 'new_underwritersid'>): Promise<New_underwriterses> {
  return unwrapResult(await New_underwritersesService.create(record), 'Failed to create the underwriter.');
}
export async function updateUnderwriter(id: string, changedFields: Partial<Omit<New_underwritersesBase, 'new_underwritersid'>>): Promise<New_underwriterses> {
  return unwrapResult(await New_underwritersesService.update(id, changedFields), 'Failed to update the underwriter.');
}
export async function deleteUnderwriter(id: string): Promise<void> {
  unwrapResult(await New_underwritersesService.delete(id), 'Failed to delete the underwriter.');
}

