import type { IGetAllOptions, IGetOptions } from '../generated/models/CommonModels';
import type { New_coverageses, New_coveragesesBase } from '../generated/models/New_coveragesesModel';
import { New_coveragesesService } from '../generated/services/New_coveragesesService';
import { getAllPages, unwrapResult } from './serviceUtils';

export const coverageSelect = [
  'new_coveragesid', 'new_coveragename', 'new_coveragereference', 'new_coveragecode',
  'new_coveragedescription', 'new_coveragestatus', 'new_coveragetype', 'new_lineofbusiness',
  'new_effectivefrom', 'new_effectiveuntil', 'new_minimumcoverageamount',
  'new_maximumcoverageamount', 'new_defaultdeductible', 'new_coveragedurationmonths',
  'new_requiresriskassessment', 'new_coveragenotes', 'createdon',
];

export async function getAll(options: IGetAllOptions = {}): Promise<New_coverageses[]> {
  return getAllPages((pageOptions) => New_coveragesesService.getAll(pageOptions), { ...options, select: options.select ?? coverageSelect });
}

export async function getById(id: string, options: IGetOptions = {}): Promise<New_coverageses> {
  const result = await New_coveragesesService.get(id, { ...options, select: options.select ?? coverageSelect });
  return unwrapResult(result, 'Failed to retrieve the coverage.');
}

export async function createCoverage(record: Omit<New_coveragesesBase, 'new_coveragesid'>): Promise<New_coverageses> {
  return unwrapResult(await New_coveragesesService.create(record), 'Failed to create the coverage.');
}
export async function updateCoverage(id: string, changedFields: Partial<Omit<New_coveragesesBase, 'new_coveragesid'>>): Promise<New_coverageses> {
  return unwrapResult(await New_coveragesesService.update(id, changedFields), 'Failed to update the coverage.');
}
export async function deleteCoverage(id: string): Promise<void> {
  unwrapResult(await New_coveragesesService.delete(id), 'Failed to delete the coverage.');
}

