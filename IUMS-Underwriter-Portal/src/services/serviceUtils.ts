import type { IGetAllOptions } from '../generated/models/CommonModels';
import type { IOperationResult } from '@microsoft/power-apps/data';

export function unwrapResult<T>(result: IOperationResult<T>, message: string): T {
  if (!result.success) {
    throw result.error ?? new Error(message);
  }

  return result.data;
}

export function userFacingDataverseError(error: unknown, fallback: string): string {
  const raw = error instanceof Error ? error.message : typeof error === 'object' && error !== null && 'message' in error && typeof error.message === 'string' ? error.message : '';
  const message = raw.toLowerCase();
  if (message.includes('401') || message.includes('403') || message.includes('permission') || message.includes('forbidden') || message.includes('unauthorized')) return 'You do not have permission to complete this operation.';
  if (message.includes('404') || message.includes('not found') || message.includes('does not exist')) return 'The record could not be found. It may have been removed or you may no longer have access.';
  if (message.includes('relationship') || message.includes('depend') || message.includes('cannot delete')) return 'This record cannot be changed because it has related records or dependencies.';
  if (message.includes('400') || message.includes('invalid') || message.includes('required') || message.includes('validation')) return 'The supplied values are invalid. Check the required fields and try again.';
  if (message.includes('network') || message.includes('timeout') || message.includes('connect') || message.includes('offline')) return 'The Dataverse request could not reach the server. Check your connection and try again.';
  return fallback;
}

/** Retrieves every page using the SDK-provided Dataverse continuation token. */
export async function getAllPages<T>(
  getPage: (options: IGetAllOptions) => Promise<IOperationResult<T[]>>,
  options: IGetAllOptions = {},
): Promise<T[]> {
  const records: T[] = [];
  let skipToken: string | undefined;
  const hasExplicitTop = options.top !== undefined;
  do {
    const result = await getPage({
      ...options,
      maxPageSize: options.maxPageSize ?? 500,
      ...(skipToken ? { skipToken } : {}),
    });
    records.push(...unwrapResult(result, 'Failed to retrieve Dataverse records.'));
    skipToken = hasExplicitTop ? undefined : result.skipToken;
  } while (skipToken);
  return records;
}

