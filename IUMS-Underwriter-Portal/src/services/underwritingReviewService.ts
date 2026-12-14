import type { IGetAllOptions, IGetOptions } from '../generated/models/CommonModels';
import type { New_underwritingreviewses, New_underwritingreviewsesBase } from '../generated/models/New_underwritingreviewsesModel';
import { New_underwritingreviewsesService } from '../generated/services/New_underwritingreviewsesService';
import { getAllPages, unwrapResult } from './serviceUtils';

export const underwritingReviewSelect = [
  'new_underwritingreviewsid', 'new_reviewname', 'new_reviewreference', 'new_reviewstatus',
  'new_reviewtype', 'new_reviewdate', 'new_reviewdatee', 'new_recommendation',
  'new_overallriskrating', 'new_financialriskrating', 'new_fireriskrating',
  'new_floodriskrating', 'new_structuralriskrating', 'new_riskassessmentsummary',
  'new_underwritercomments', 'new_declinereason', 'new_recommendedcoverageamount',
  'new_recommendeddeductible', 'new_recommendedpremium', '_new_submission_value',
  '_new_underwriter_value', 'createdon',
];

export async function getAll(options: IGetAllOptions = {}): Promise<New_underwritingreviewses[]> {
  return getAllPages((pageOptions) => New_underwritingreviewsesService.getAll(pageOptions), { ...options, select: options.select ?? underwritingReviewSelect });
}

export async function getById(id: string, options: IGetOptions = {}): Promise<New_underwritingreviewses> {
  const result = await New_underwritingreviewsesService.get(id, { ...options, select: options.select ?? underwritingReviewSelect });
  return unwrapResult(result, 'Failed to retrieve the underwriting review.');
}

export async function createUnderwritingReview(record: Omit<New_underwritingreviewsesBase, 'new_underwritingreviewsid'>): Promise<New_underwritingreviewses> {
  return unwrapResult(await New_underwritingreviewsesService.create(record), 'Failed to create the underwriting review.');
}
export async function updateUnderwritingReview(id: string, changedFields: Partial<Omit<New_underwritingreviewsesBase, 'new_underwritingreviewsid'>>): Promise<New_underwritingreviewses> {
  return unwrapResult(await New_underwritingreviewsesService.update(id, changedFields), 'Failed to update the underwriting review.');
}
export async function deleteUnderwritingReview(id: string): Promise<void> {
  unwrapResult(await New_underwritingreviewsesService.delete(id), 'Failed to delete the underwriting review.');
}

