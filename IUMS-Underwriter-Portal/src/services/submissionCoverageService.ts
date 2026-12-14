import type { IGetAllOptions, IGetOptions } from '../generated/models/CommonModels';
import type { New_submissioncoverageses, New_submissioncoveragesesBase } from '../generated/models/New_submissioncoveragesesModel';
import { New_submissioncoveragesesService } from '../generated/services/New_submissioncoveragesesService';
import { getAllPages, unwrapResult } from './serviceUtils';

export const submissionCoverageSelect = [
  'new_submissioncoveragesid', 'new_submissioncoveragename', 'new_coveragestatus',
  'new_coverageeffectivedate', 'new_coverageexpirydate', 'new_requestedcoverageamount',
  'new_requesteddeductible', 'new_quotedcoverageamount', 'new_quoteddeductible',
  'new_quotedpremium', 'new_iscoverageapproved', 'new_coveragenotes',
  '_new_submission_value', '_new_coverage_value', 'createdon',
];

export async function getAll(options: IGetAllOptions = {}): Promise<New_submissioncoverageses[]> {
  return getAllPages((pageOptions) => New_submissioncoveragesesService.getAll(pageOptions), { ...options, select: options.select ?? submissionCoverageSelect });
}

export async function getById(id: string, options: IGetOptions = {}): Promise<New_submissioncoverageses> {
  const result = await New_submissioncoveragesesService.get(id, { ...options, select: options.select ?? submissionCoverageSelect });
  return unwrapResult(result, 'Failed to retrieve the submission coverage.');
}

export async function createSubmissionCoverage(record: Omit<New_submissioncoveragesesBase, 'new_submissioncoveragesid'>): Promise<New_submissioncoverageses> {
  return unwrapResult(await New_submissioncoveragesesService.create(record), 'Failed to create the submission coverage.');
}
export async function updateSubmissionCoverage(id: string, changedFields: Partial<Omit<New_submissioncoveragesesBase, 'new_submissioncoveragesid'>>): Promise<New_submissioncoverageses> {
  return unwrapResult(await New_submissioncoveragesesService.update(id, changedFields), 'Failed to update the submission coverage.');
}
export async function deleteSubmissionCoverage(id: string): Promise<void> {
  unwrapResult(await New_submissioncoveragesesService.delete(id), 'Failed to delete the submission coverage.');
}

