import type { IGetAllOptions, IGetOptions } from '../generated/models/CommonModels';
import type { New_airiskassessmentses, New_airiskassessmentsesBase } from '../generated/models/New_airiskassessmentsesModel';
import { New_airiskassessmentsesService } from '../generated/services/New_airiskassessmentsesService';
import { getAllPages, unwrapResult } from './serviceUtils';

const riskAssessmentSelect = [
  'new_airiskassessmentsid', 'new_assessmentname', 'new_assessmentdate',
  'new_reviewstatus', 'new_riskclassification', 'new_aiassessmentsummary',
  'new_riskfactors', 'new_underwriterrecommendations', 'new_missinginformation',
  '_new_submission_value', 'createdon',
];

export async function getAll(options: IGetAllOptions = {}): Promise<New_airiskassessmentses[]> {
  return getAllPages((pageOptions) => New_airiskassessmentsesService.getAll(pageOptions), {
    ...options,
    select: options.select ?? riskAssessmentSelect,
    orderBy: options.orderBy ?? ['createdon desc'],
  });
}

export async function getById(id: string, options: IGetOptions = {}): Promise<New_airiskassessmentses> {
  const result = await New_airiskassessmentsesService.get(id, { ...options, select: options.select ?? riskAssessmentSelect });
  return unwrapResult(result, 'Failed to retrieve the risk assessment.');
}

export async function createRiskAssessment(record: Omit<New_airiskassessmentsesBase, 'new_airiskassessmentsid'>): Promise<New_airiskassessmentses> {
  return unwrapResult(await New_airiskassessmentsesService.create(record), 'Failed to create the risk assessment.');
}
export async function updateRiskAssessment(id: string, changedFields: Partial<Omit<New_airiskassessmentsesBase, 'new_airiskassessmentsid'>>): Promise<New_airiskassessmentses> {
  return unwrapResult(await New_airiskassessmentsesService.update(id, changedFields), 'Failed to update the risk assessment.');
}
export async function deleteRiskAssessment(id: string): Promise<void> {
  unwrapResult(await New_airiskassessmentsesService.delete(id), 'Failed to delete the risk assessment.');
}

export const getRiskAssessments = getAll;
