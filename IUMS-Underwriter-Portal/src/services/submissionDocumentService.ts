import type { IGetAllOptions, IGetOptions } from '../generated/models/CommonModels';
import type { New_submissiondocumentses, New_submissiondocumentsesBase } from '../generated/models/New_submissiondocumentsesModel';
import { getAllPages, unwrapResult } from './serviceUtils';
import { New_submissiondocumentsesService } from '../generated/services/New_submissiondocumentsesService';

export const submissionDocumentSelect = [
  'new_submissiondocumentsid', 'new_documentname', 'new_documentreference', 'new_documenttype',
  'new_documentstatus', 'new_documentdescription', 'new_documentreceiveddate',
  'new_documentexpirydate', 'new_ismandatory', 'new_reviewcomments', 'new_reviewdate',
  'new_documentfile_name',
  '_new_submission_value', '_new_reviewedby_value', 'createdon',
];

export async function getAll(options: IGetAllOptions = {}): Promise<New_submissiondocumentses[]> {
  return getAllPages((pageOptions) => New_submissiondocumentsesService.getAll(pageOptions), { ...options, select: options.select ?? submissionDocumentSelect });
}

export async function getById(id: string, options: IGetOptions = {}): Promise<New_submissiondocumentses> {
  const result = await New_submissiondocumentsesService.get(id, { ...options, select: options.select ?? submissionDocumentSelect });
  return unwrapResult(result, 'Failed to retrieve the submission document.');
}

export async function createSubmissionDocument(record: Omit<New_submissiondocumentsesBase, 'new_submissiondocumentsid'>): Promise<New_submissiondocumentses> {
  return unwrapResult(await New_submissiondocumentsesService.create(record), 'Failed to create the submission document.');
}
export async function updateSubmissionDocument(id: string, changedFields: Partial<Omit<New_submissiondocumentsesBase, 'new_submissiondocumentsid'>>): Promise<New_submissiondocumentses> {
  return unwrapResult(await New_submissiondocumentsesService.update(id, changedFields), 'Failed to update the submission document.');
}
export async function deleteSubmissionDocument(id: string): Promise<void> {
  unwrapResult(await New_submissiondocumentsesService.delete(id), 'Failed to delete the submission document.');
}

export async function uploadSubmissionDocument(id: string, file: File): Promise<void> {
  unwrapResult(await New_submissiondocumentsesService.upload(id, 'new_documentfile', file, file.name), 'Failed to upload the document file.');
}

export async function downloadSubmissionDocument(id: string): Promise<Uint8Array> {
  return unwrapResult(await New_submissiondocumentsesService.downloadFile(id, 'new_documentfile'), 'Failed to download the document file.');
}

