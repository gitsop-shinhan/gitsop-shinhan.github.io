import type { SecuritySeverityCounts } from '@/lib/normalizers/security';

const EMPTY_SECURITY_SEVERITY_COUNTS: SecuritySeverityCounts = {
  critical: 0,
  veryHigh: 0,
  high: 0,
  medium: 0,
  low: 0,
  veryLow: 0,
};

export type MrDetailSecuritySummary = {
  status: boolean;
  severityCounts: SecuritySeverityCounts;
  scanCompletedAt?: string;
};

export type MrDetailSecurityResolution = {
  summary: MrDetailSecuritySummary;
  mergeAllowed?: boolean;
};

type ResolveMrDetailSecuritySummaryInput = {
  scanStatus: unknown;
  approveCheck?: unknown;
  severityCounts: SecuritySeverityCounts;
  scanCompletedAt?: string;
};

const toBooleanLike = (value: unknown): boolean | undefined => {
  if (typeof value === 'boolean') {
    return value;
  }
  if (typeof value === 'number') {
    if (value === 1) return true;
    if (value === 0) return false;
    return undefined;
  }
  if (typeof value !== 'string') {
    return undefined;
  }

  const normalized = value.trim().toLowerCase();
  if (['true', 't', 'yes', 'y', '1'].includes(normalized)) {
    return true;
  }
  if (['false', 'f', 'no', 'n', '0'].includes(normalized)) {
    return false;
  }
  return undefined;
};

export const resolveMrDetailSecuritySummary = ({
  scanStatus,
  approveCheck,
  severityCounts,
  scanCompletedAt,
}: ResolveMrDetailSecuritySummaryInput): MrDetailSecurityResolution => {
  const normalizedScanStatus = toBooleanLike(scanStatus) ?? false;
  const mergeAllowed = toBooleanLike(approveCheck) ?? false;

  if (!normalizedScanStatus) {
    return {
      summary: {
        status: false,
        severityCounts: EMPTY_SECURITY_SEVERITY_COUNTS,
      },
      mergeAllowed,
    };
  }

  return {
    summary: {
      status: true,
      severityCounts,
      scanCompletedAt,
    },
    mergeAllowed,
  };
};
