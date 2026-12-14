import {
  New_submissionsesnew_lineofbusiness,
  New_submissionsesnew_riskrating,
  New_submissionsesnew_submissionstatus,
  New_submissionsesnew_submissiontype,
  New_submissionsesnew_underwritingpriority,
} from '../generated/models/New_submissionsesModel';
import type { IGetAllOptions, IGetOptions } from '../generated/models/CommonModels';
import { New_submissionsesService } from '../generated/services/New_submissionsesService';
import type { New_submissionses, New_submissionsesBase } from '../generated/models/New_submissionsesModel';
import { getAllPages, unwrapResult } from './serviceUtils';

export type SubmissionStatus =
  | (typeof New_submissionsesnew_submissionstatus)[keyof typeof New_submissionsesnew_submissionstatus]
  | 'Not provided';
export type SubmissionRiskRating =
  | (typeof New_submissionsesnew_riskrating)[keyof typeof New_submissionsesnew_riskrating]
  | 'Not provided';

export interface Submission {
  id: string;
  reference: string;
  insuredAccount: string;
  broker: string;
  lineOfBusiness: string;
  premium: number;
  riskRating: SubmissionRiskRating;
  status: SubmissionStatus;
  receivedDate: string;
  brokerageId?: string;
  brokerage?: string;
  brokerId?: string;
  insuredAccountId?: string;
  assignedUnderwriterId?: string;
  assignedUnderwriter?: string;
  priority: string;
  effectiveDate: string;
  expiryDate: string;
  submissionType: string;
  requestedCoverageAmount?: number;
  deductibleAmount?: number;
}

export type SubmissionLookup = 'insuredaccount' | 'brokerage' | 'broker' | 'assignedunderwriter';

export interface RelatedSubmission {
  id: string;
  reference: string;
  name: string;
  status: SubmissionStatus;
  createdOn: string;
}

const unavailableValue = 'Not provided';

export const submissionSelect = [
  'new_submissionsid', 'new_submissionreference', 'new_submissionname', 'new_submissionstatus',
  'new_riskrating', 'new_submissionreceiveddate', 'new_estimatedannualpremium',
  'new_underwritingpriority', 'new_lineofbusiness', '_new_insuredaccount_value',
  '_new_broker_value', '_new_brokerage_value', '_new_assignedunderwriter_value',
  'new_requestedeffectivedate', 'new_requestedexpirydate', 'new_submissiontype',
  'new_requestedcoverageamount', 'new_deductibleamount', 'new_quotedate',
  'new_quotevaliduntil', 'new_businessoperations', 'new_riskdescription',
  'new_submissionnotes', 'new_underwritingdecision', 'new_underwritingnotes',
  'new_declinereason', 'createdon',
];

function getSafeErrorDetails(error: unknown): { name?: string; message: string } {
  if (error instanceof Error) {
    return { name: error.name, message: error.message };
  }

  if (typeof error === 'object' && error !== null && 'message' in error && typeof error.message === 'string') {
    return { message: error.message };
  }

  return { message: 'Unknown SDK error' };
}

function mapRiskRating(value: New_submissionses['new_riskrating']): SubmissionRiskRating {
  return value === undefined || value === null
    ? unavailableValue
    : New_submissionsesnew_riskrating[value] ?? unavailableValue;
}

function mapLineOfBusiness(value: New_submissionses['new_lineofbusiness']): string {
  return value === undefined || value === null
    ? unavailableValue
    : New_submissionsesnew_lineofbusiness[value] ?? unavailableValue;
}

function mapStatus(value: New_submissionses['new_submissionstatus']): SubmissionStatus {
  return value === undefined || value === null
    ? unavailableValue
    : New_submissionsesnew_submissionstatus[value] ?? unavailableValue;
}

function mapRecord(record: New_submissionses): Submission {
  return {
    id: record.new_submissionsid,
    reference: record.new_submissionreference?.trim() || record.new_submissionsid,
    insuredAccount: record.new_submissionname?.trim() || unavailableValue,
    broker: record._new_broker_value ?? unavailableValue,
    lineOfBusiness: mapLineOfBusiness(record.new_lineofbusiness),
    premium: record.new_estimatedannualpremium ?? 0,
    riskRating: mapRiskRating(record.new_riskrating),
    status: mapStatus(record.new_submissionstatus),
    receivedDate: record.new_submissionreceiveddate ?? record.createdon ?? unavailableValue,
    brokerageId: record._new_brokerage_value,
    brokerId: record._new_broker_value,
    insuredAccountId: record._new_insuredaccount_value,
    assignedUnderwriterId: record._new_assignedunderwriter_value,
    priority: record.new_underwritingpriority === undefined ? unavailableValue : New_submissionsesnew_underwritingpriority[record.new_underwritingpriority] ?? unavailableValue,
    effectiveDate: record.new_requestedeffectivedate ?? unavailableValue,
    expiryDate: record.new_requestedexpirydate ?? unavailableValue,
    submissionType: record.new_submissiontype === undefined ? unavailableValue : New_submissionsesnew_submissiontype[record.new_submissiontype] ?? unavailableValue,
    requestedCoverageAmount: record.new_requestedcoverageamount,
    deductibleAmount: record.new_deductibleamount,
  };
}

/** Retrieves raw, typed submission records for application-owned consumers. */
export async function getAll(options: IGetAllOptions = {}): Promise<New_submissionses[]> {
  return getAllPages((pageOptions) => New_submissionsesService.getAll(pageOptions), {
    ...options,
    select: options.select ?? submissionSelect,
    orderBy: options.orderBy ?? ['createdon desc'],
  });
}

/** Retrieves one raw, typed submission record by Dataverse ID. */
export async function getById(id: string, options: IGetOptions = {}): Promise<New_submissionses> {
  const result = await New_submissionsesService.get(id, { ...options, select: options.select ?? submissionSelect });
  return unwrapResult(result, 'Failed to retrieve the submission.');
}

export async function createSubmission(record: Omit<New_submissionsesBase, 'new_submissionsid'>): Promise<New_submissionses> {
  return unwrapResult(await New_submissionsesService.create(record), 'Failed to create the submission.');
}

export async function updateSubmission(id: string, changedFields: Partial<Omit<New_submissionsesBase, 'new_submissionsid'>>): Promise<New_submissionses> {
  return unwrapResult(await New_submissionsesService.update(id, changedFields), 'Failed to update the submission.');
}

export async function deleteSubmission(id: string): Promise<void> {
  unwrapResult(await New_submissionsesService.delete(id), 'Failed to delete the submission.');
}

/** Retrieves and maps submissions from the IUMS Dataverse table. */
export async function getSubmissions(): Promise<Submission[]> {
  try {
    return (await getAll()).map(mapRecord);
  } catch (error) {
    console.error('Dataverse submissions retrieval error:', getSafeErrorDetails(error));
    throw error;
  }
}

/** Retrieves submissions related through a verified Dataverse lookup column. */
export async function getRelatedSubmissions(lookup: SubmissionLookup, id: string): Promise<RelatedSubmission[]> {
  const lookupColumn = `_new_${lookup}_value`;
  const records = await getAllPages((pageOptions) => New_submissionsesService.getAll(pageOptions), {
    select: ['new_submissionsid', 'new_submissionreference', 'new_submissionname', 'new_submissionstatus', 'createdon'],
    filter: `${lookupColumn} eq ${id}`,
    orderBy: ['createdon desc'],
  });
  return records.map((record) => ({
    id: record.new_submissionsid,
    reference: record.new_submissionreference?.trim() || record.new_submissionsid,
    name: record.new_submissionname?.trim() || 'Unnamed submission',
    status: mapStatus(record.new_submissionstatus),
    createdOn: record.createdon ?? unavailableValue,
  }));
}

