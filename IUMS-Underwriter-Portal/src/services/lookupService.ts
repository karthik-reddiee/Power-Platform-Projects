import { getById as getInsuredAccount } from './insuredAccountService';
import { getById as getBrokerage } from './brokerageService';
import { getById as getBroker } from './brokerService';
import { getById as getUnderwriter } from './underwriterService';
import { getById as getSubmission } from './submissionService';
import type { Submission } from './submissionService';
import { getById as getCoverage } from './coverageService';

export type LookupKind = 'insuredAccount' | 'brokerage' | 'broker' | 'underwriter' | 'submission' | 'coverage';

const cache: Record<LookupKind, Map<string, string>> = {
  insuredAccount: new Map(), brokerage: new Map(), broker: new Map(), underwriter: new Map(), submission: new Map(), coverage: new Map(),
};

export function invalidateLookupCache(kind?: LookupKind): void {
  if (kind) {
    cache[kind].clear();
    return;
  }
  Object.values(cache).forEach((entries) => entries.clear());
}

async function resolveOne(kind: LookupKind, id: string): Promise<string | undefined> {
  if (cache[kind].has(id)) return cache[kind].get(id);
  try {
    let name: string | undefined;
    switch (kind) {
      case 'insuredAccount': { const record = await getInsuredAccount(id); name = record.new_accountname ?? record.new_accountreference; break; }
      case 'brokerage': { const record = await getBrokerage(id); name = record.new_brokeragename ?? record.new_brokeragereference; break; }
      case 'broker': { const record = await getBroker(id); name = record.new_brokername ?? record.new_brokerreference; break; }
      case 'underwriter': { const record = await getUnderwriter(id); name = record.new_underwritername ?? record.new_underwriterreference; break; }
      case 'submission': { const record = await getSubmission(id); name = record.new_submissionreference ?? record.new_submissionname; break; }
      case 'coverage': { const record = await getCoverage(id); name = record.new_coveragename ?? record.new_coveragereference; break; }
    }
    if (name) cache[kind].set(id, name);
    return name;
  } catch (error) {
    console.warn(`Unable to resolve ${kind} lookup ${id}:`, error instanceof Error ? error.message : 'lookup failed');
    return undefined;
  }
}

export async function resolveLookupNames(kind: LookupKind, ids: Array<string | undefined | null>): Promise<Map<string, string>> {
  const uniqueIds = Array.from(new Set(ids.filter((id): id is string => Boolean(id))));
  await Promise.all(uniqueIds.map((id) => resolveOne(kind, id)));
  return new Map(uniqueIds.map((id) => [id, cache[kind].get(id) ?? id]));
}

export async function enrichSubmissionLookups(records: Submission[]): Promise<Submission[]> {
  const [insuredAccounts, brokerages, brokers, underwriters] = await Promise.all([
    resolveLookupNames('insuredAccount', records.map((record) => record.insuredAccountId)),
    resolveLookupNames('brokerage', records.map((record) => record.brokerageId)),
    resolveLookupNames('broker', records.map((record) => record.brokerId)),
    resolveLookupNames('underwriter', records.map((record) => record.assignedUnderwriterId)),
  ]);
  return records.map((record) => ({
    ...record,
    insuredAccount: insuredAccounts.get(record.insuredAccountId ?? '') ?? record.insuredAccount,
    brokerage: brokerages.get(record.brokerageId ?? '') ?? record.brokerage ?? 'Not provided',
    broker: brokers.get(record.brokerId ?? '') ?? record.broker,
    assignedUnderwriter: underwriters.get(record.assignedUnderwriterId ?? '') ?? record.assignedUnderwriter ?? 'Not provided',
  }));
}
