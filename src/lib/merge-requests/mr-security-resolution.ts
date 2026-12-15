import type { GetMngtSecResponse } from '@gitsop/api-sdk';
import {
  normalizeSecurityExecutionList,
  pickLatestSecurityExecutionGroup,
} from '../normalizers/security.ts';
import type { MrDetailSecuritySummary } from './mr-detail-security-summary.ts';
import { resolveMrDetailSecuritySummary } from './mr-detail-security-summary.ts';

export type MrSecurityResolution = {
  summary?: MrDetailSecuritySummary;
  mergeAllowed?: boolean;
};

export const resolveMrSecurityResolutionFromResponse = (
  response: GetMngtSecResponse | undefined,
): MrSecurityResolution => {
  const selection = pickLatestSecurityExecutionGroup(response);
  const normalized = normalizeSecurityExecutionList(response, '', { representativeOnly: true });
  const representative = selection.representative;
  const normalizedRepresentative = normalized[0];

  if (!representative || !normalizedRepresentative) {
    return {
      summary: undefined,
    };
  }
  const resolvedSecurity = resolveMrDetailSecuritySummary({
    scanStatus: representative.status,
    approveCheck: representative.approveCheck,
    severityCounts: normalizedRepresentative.severity,
    scanCompletedAt: normalizedRepresentative.detectedAt,
  });

  return {
    summary: resolvedSecurity.summary,
    mergeAllowed: resolvedSecurity.mergeAllowed,
  };
};
