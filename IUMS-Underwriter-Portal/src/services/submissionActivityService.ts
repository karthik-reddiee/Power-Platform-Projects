import type { IGetAllOptions, IGetOptions } from '../generated/models/CommonModels';
import type { New_submissionactivitieses, New_submissionactivitiesesBase } from '../generated/models/New_submissionactivitiesesModel';
import { New_submissionactivitiesesService } from '../generated/services/New_submissionactivitiesesService';
import { getAllPages, unwrapResult } from './serviceUtils';

export const submissionActivitySelect = [
  'new_submissionactivitiesid', 'new_activityname', 'new_activityreference', 'new_activitysubject',
  'new_activitydescription', 'new_activitytype', 'new_activitystatus', 'new_activitypriority',
  'new_activitydate', 'new_duedate', 'new_completeddate', 'new_activityoutcome',
  'new_followuprequired', '_new_submission_value', '_new_assignedunderwriter_value',
  '_new_relatedbroker_value', 'createdon',
];

export async function getAll(options: IGetAllOptions = {}): Promise<New_submissionactivitieses[]> {
  return getAllPages((pageOptions) => New_submissionactivitiesesService.getAll(pageOptions), { ...options, select: options.select ?? submissionActivitySelect });
}

export async function getById(id: string, options: IGetOptions = {}): Promise<New_submissionactivitieses> {
  const result = await New_submissionactivitiesesService.get(id, { ...options, select: options.select ?? submissionActivitySelect });
  return unwrapResult(result, 'Failed to retrieve the submission activity.');
}

export async function createSubmissionActivity(record: Omit<New_submissionactivitiesesBase, 'new_submissionactivitiesid'>): Promise<New_submissionactivitieses> {
  return unwrapResult(await New_submissionactivitiesesService.create(record), 'Failed to create the submission activity.');
}
export async function updateSubmissionActivity(id: string, changedFields: Partial<Omit<New_submissionactivitiesesBase, 'new_submissionactivitiesid'>>): Promise<New_submissionactivitieses> {
  return unwrapResult(await New_submissionactivitiesesService.update(id, changedFields), 'Failed to update the submission activity.');
}
export async function deleteSubmissionActivity(id: string): Promise<void> {
  unwrapResult(await New_submissionactivitiesesService.delete(id), 'Failed to delete the submission activity.');
}

