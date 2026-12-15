import type { GetMngtSecResponse, GetMngtSecSecIdResponse } from '@gitsop/api-sdk';
import { toNumber, toRecord, toRecordArray, toText, type RawRecord } from './primitive';
import { resolveSecurityExecutionDeployCode } from './security-summary';

export type SecuritySeverityLevel =
  | 'critical'
  | 'veryHigh'
  | 'high'
  | 'medium'
  | 'low'
  | 'veryLow';

export type SecuritySeverityCounts = Record<SecuritySeverityLevel, number>;

export type SecurityExecutionSummary = {
  secId: string;
  projectId: string;
  executionId: string;
  deployCode: string;
  detectedAt: string;
  projectName: string;
  vulnType: string;
  status: 'passed' | 'failed';
  severity: SecuritySeverityCounts;
  branchName: string;
  systemEnv?: string;
  jenkinsId?: string;
};

export type SecurityRawSeverityEntry = {
  label: string;
  count: number;
};

export type SecurityExecutionSelection = {
  latestGroup: RawRecord[];
  representative: RawRecord | null;
};

export type SecurityVulnerabilityItem = {
  vulnDataId: string;
  detectedAt: string;
  severityText: string;
  title: string;
  checkerType: string;
  fileName: string;
  functionName: string;
  language: string;
  line: string;
  tool: string;
  raw: Record<string, string>;
};

export type SecurityExecutionDetail = {
  secId: string;
  vulnId?: string;
  executionId: string;
  deployCode: string;
  detectedAt: string;
  projectName: string;
  vulnType: string;
  approveCheck?: boolean;
  status: 'passed' | 'failed';
  severity: SecuritySeverityCounts;
  vulnerabilities: SecurityVulnerabilityItem[];
  checkerSummary: string;
  branchName: string;
  systemEnv?: string;
  jenkinsId?: string;
  commentText?: string;
  commentAuthorUserId?: string;
  commentAuthorName?: string;
  commentAuthorProfile?: string;
};

const EMPTY_SEVERITY: SecuritySeverityCounts = {
  critical: 0,
  veryHigh: 0,
  high: 0,
  medium: 0,
  low: 0,
  veryLow: 0,
};

const RAW_SEVERITY_PRIORITY = [
  '치명적',
  '매우위험',
  '매우 위험',
  '위험',
  '높음',
  '보통',
  '중간',
  '낮음',
  '매우낮음',
  '매우 낮음',
  '기타',
] as const;

const toNonEmptyText = (value: unknown, fallback = '-'): string => (
  toText(value) ?? fallback
);

const toSafeString = (value: unknown): string => {
  if (typeof value === 'string') {
    return value;
  }
  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }
  return '';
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

const sumNumericValues = (...values: unknown[]) => (
  values.reduce<number>((sum, value) => sum + (toNumber(value) ?? 0), 0)
);

const totalSeverityCount = (severity: SecuritySeverityCounts) => (
  severity.critical
  + severity.veryHigh
  + severity.high
  + severity.medium
  + severity.low
  + severity.veryLow
);

const normalizeRawSeverityLabel = (label: string) => label.replace(/\s+/g, '');

const getRawSeverityPriority = (label: string) => {
  const normalizedLabel = normalizeRawSeverityLabel(label);
  const index = RAW_SEVERITY_PRIORITY.findIndex(
    (candidate) => normalizeRawSeverityLabel(candidate) === normalizedLabel,
  );
  return index >= 0 ? index : RAW_SEVERITY_PRIORITY.length;
};

export const toSeverityCounts = (value: unknown): SecuritySeverityCounts => {
  const record = toRecord(value);
  if (!record) {
    return { ...EMPTY_SEVERITY };
  }

  const critical = sumNumericValues(record.치명적);
  const veryHigh = sumNumericValues(record['매우위험'], record['매우 위험']);
  const high = sumNumericValues(record.높음, record.위험);
  const medium = sumNumericValues(record.Medium, record.보통, record.중간);
  const low = sumNumericValues(record.낮음);
  const veryLow = sumNumericValues(record['매우낮음'], record['매우 낮음']);

  return {
    critical: Math.max(0, Math.floor(critical)),
    veryHigh: Math.max(0, Math.floor(veryHigh)),
    high: Math.max(0, Math.floor(high)),
    medium: Math.max(0, Math.floor(medium)),
    low: Math.max(0, Math.floor(low)),
    veryLow: Math.max(0, Math.floor(veryLow)),
  };
};

const toExecutionStatus = (
  approveCheck: unknown,
  severity: SecuritySeverityCounts,
): 'passed' | 'failed' => {
  const normalizedApproveCheck = toBooleanLike(approveCheck);
  if (typeof normalizedApproveCheck === 'boolean') {
    return normalizedApproveCheck ? 'passed' : 'failed';
  }
  return totalSeverityCount(severity) === 0 ? 'passed' : 'failed';
};

const resolveDetectedAtFromVuln = (vulnItems: RawRecord[]): string => {
  const firstDetected = vulnItems
    .map((item) => toText(item['Detected at'] ?? item['검출 시간']))
    .find(Boolean);
  return firstDetected ?? '-';
};

const resolveSecurityVulnId = (value: unknown): string | undefined => {
  const numeric = toNumber(value);
  if (typeof numeric === 'number') {
    return String(numeric);
  }
  return toText(value) ?? undefined;
};

const resolveBranchName = (record: RawRecord | undefined, fallbackBranchName: string): string => {
  if (!record) {
    return fallbackBranchName || 'branch-name';
  }

  const branchName = toText(
    record.branchName
    ?? record.branchNm
    ?? record.sourceBranch
    ?? record.sourceBranchNm
    ?? record.targetBranch
    ?? record.targetBranchNm,
  );

  return (branchName ?? fallbackBranchName) || 'branch-name';
};

const resolveSystemEnv = (record: RawRecord | undefined): string | undefined => (
  toText(record?.systemEnv) ?? undefined
);

const resolveCommentAuthorUserId = (record: RawRecord | undefined): string | undefined => (
  toText(
    record?.createUserId
    ?? record?.commentCreateUserId
    ?? record?.commentUserId,
  ) ?? undefined
);

const resolveCommentAuthorName = (record: RawRecord | undefined): string | undefined => (
  toText(
    record?.createUserNm
    ?? record?.createUserName
    ?? record?.commentCreateUserNm
    ?? record?.commentUserNm,
  ) ?? undefined
);

const resolveCommentAuthorProfile = (record: RawRecord | undefined): string | undefined => (
  toText(
    record?.createUserProfile
    ?? record?.createUserAvatar
    ?? record?.commentCreateUserProfile,
  ) ?? undefined
);

const toSortedSecurityExecutionRecords = (items: RawRecord[]): RawRecord[] => (
  [...items].sort((left, right) => {
    const createAtDiff = Date.parse(toText(right.createAt) ?? '') - Date.parse(toText(left.createAt) ?? '');
    if (Number.isFinite(createAtDiff) && createAtDiff !== 0) {
      return createAtDiff;
    }

    const idDiff = (toNumber(right.id) ?? 0) - (toNumber(left.id) ?? 0);
    if (idDiff !== 0) {
      return idDiff;
    }

    return (toText(right.bankCode) ?? '').localeCompare(toText(left.bankCode) ?? '');
  })
);

const toSecurityExecutionSummary = (
  item: RawRecord,
  fallbackBranchName: string,
): SecurityExecutionSummary => {
  const secId = String(toNumber(item.id) ?? toText(item.id) ?? '');
  const projectId = String(toNumber(item.prjId) ?? toText(item.prjId) ?? '');
  const severity = toSeverityCounts(
    toRecord(item.secInfoData)?.vulnDataSeverity,
  );
  const executionId = secId || toNonEmptyText(item.comment, '-');

  return {
    secId,
    projectId,
    executionId,
    deployCode: resolveSecurityExecutionDeployCode(item.bankCode),
    detectedAt: toNonEmptyText(item.createAt, '-'),
    projectName: toNonEmptyText(item.prjNm, '-'),
    vulnType: toNonEmptyText(item.vulnType, 'sast'),
    status: toExecutionStatus(item.approveCheck, severity),
    severity,
    branchName: resolveBranchName(item, fallbackBranchName),
    systemEnv: resolveSystemEnv(item),
    jenkinsId: toText(item.jenkinsId) ?? undefined,
  };
};

export const normalizeRawSecuritySeverityEntries = (
  value: unknown,
): SecurityRawSeverityEntry[] => {
  const record = toRecord(value);
  if (!record) {
    return [];
  }

  return Object.entries(record)
    .map(([label, rawCount]) => ({
      label,
      count: Math.max(0, Math.floor(toNumber(rawCount) ?? 0)),
    }))
    .filter((entry) => entry.count > 0)
    .sort((left, right) => {
      const priorityDiff = getRawSeverityPriority(left.label) - getRawSeverityPriority(right.label);
      if (priorityDiff !== 0) {
        return priorityDiff;
      }
      return left.label.localeCompare(right.label, 'ko');
    });
};

export const pickLatestSecurityExecutionGroup = (
  response: GetMngtSecResponse | undefined,
): SecurityExecutionSelection => {
  const root = toRecord(response?.result);
  const secList = toSortedSecurityExecutionRecords(toRecordArray(root?.secList));
  if (secList.length === 0) {
    return {
      latestGroup: [],
      representative: null,
    };
  }

  const latestBankCode = toText(secList[0].bankCode)?.trim();
  const latestGroup = latestBankCode
    ? secList.filter((item) => (toText(item.bankCode)?.trim() ?? '') === latestBankCode)
    : secList;

  return {
    latestGroup,
    representative: latestGroup[0] ?? null,
  };
};

export const normalizeSecurityExecutionList = (
  response: GetMngtSecResponse | undefined,
  fallbackBranchName: string,
  options?: {
    latestGroupOnly?: boolean;
    representativeOnly?: boolean;
  },
): SecurityExecutionSummary[] => {
  const root = toRecord(response?.result);
  const secList = toSortedSecurityExecutionRecords(toRecordArray(root?.secList));

  let sourceList = secList;
  if (options?.latestGroupOnly || options?.representativeOnly) {
    const selection = pickLatestSecurityExecutionGroup(response);
    if (options.representativeOnly) {
      sourceList = selection.representative ? [selection.representative] : [];
    } else {
      sourceList = selection.latestGroup;
    }
  }

  return sourceList.map((item) => toSecurityExecutionSummary(item, fallbackBranchName));
};

export const normalizeSecurityExecutionDetail = (
  secId: string,
  response: GetMngtSecSecIdResponse | undefined,
): SecurityExecutionDetail => {
  const result = toRecord(response?.result);
  const secInfoRoot = toRecord(result?.secInfoData);
  const nestedSecInfo = toRecord(secInfoRoot?.secInfoData) ?? {};

  const severity = toSeverityCounts(nestedSecInfo.vulnDataSeverity);
  const vulnDataRecords = toRecordArray(nestedSecInfo.vulnData);
  const vulnType = toNonEmptyText(secInfoRoot?.vulnType, 'sast');
  const detectedAtFallback = resolveDetectedAtFromVuln(vulnDataRecords);

  const vulnerabilities: SecurityVulnerabilityItem[] = vulnDataRecords.map((item, index) => {
    const vulnDataId = toNonEmptyText(item.ID, String(index + 1));
    const raw = Object.fromEntries(
      Object.entries(item).map(([key, value]) => [key, toSafeString(value)]),
    );

    return {
      vulnDataId,
      detectedAt: toNonEmptyText(item['Detected at'] ?? item['검출 시간'], detectedAtFallback),
      severityText: toNonEmptyText(item['Severity'] ?? item['위험도'], '-'),
      title: toNonEmptyText(item['Type'] ?? item['유형'], '-'),
      checkerType: toNonEmptyText(item['체커 타입'], toNonEmptyText(item['Checker'] ?? item['체커명'], '-')),
      fileName: toNonEmptyText(item['File'] ?? item['파일명'], '-'),
      functionName: toNonEmptyText(item['함수'], '-'),
      language: toNonEmptyText(item['Language'] ?? item['언어'], '-'),
      line: toNonEmptyText(item['Line'] ?? item['라인'], '-'),
      tool: toNonEmptyText(secInfoRoot?.vulnType, vulnType).toUpperCase(),
      raw,
    };
  });

  return {
    secId,
    vulnId: resolveSecurityVulnId(nestedSecInfo?.vulnId),
    executionId: toNonEmptyText(secInfoRoot?.id, secId || '-'),
    deployCode: resolveSecurityExecutionDeployCode(secInfoRoot?.bankCode),
    detectedAt: toNonEmptyText(secInfoRoot?.createAt, detectedAtFallback),
    projectName: toNonEmptyText(secInfoRoot?.prjNm, '-'),
    vulnType,
    approveCheck: toBooleanLike(secInfoRoot?.approveCheck) ?? undefined,
    status: toExecutionStatus(secInfoRoot?.approveCheck, severity),
    severity,
    vulnerabilities,
    checkerSummary: toNonEmptyText(secInfoRoot?.comment, '-'),
    branchName: toText(secInfoRoot?.branch) ?? '',
    systemEnv: resolveSystemEnv(secInfoRoot),
    jenkinsId: toText(secInfoRoot?.jenkinsId) ?? undefined,
    commentText: toText(secInfoRoot?.comment) ?? undefined,
    commentAuthorUserId: resolveCommentAuthorUserId(secInfoRoot),
    commentAuthorName: resolveCommentAuthorName(secInfoRoot),
    commentAuthorProfile: resolveCommentAuthorProfile(secInfoRoot),
  };
};

export const pickSecurityVulnerability = (
  detail: SecurityExecutionDetail,
  vulnDataId?: string | null,
): SecurityVulnerabilityItem | null => {
  const target = (vulnDataId ?? '').trim();
  if (!target) {
    return null;
  }

  return detail.vulnerabilities.find((item) => item.vulnDataId === target) ?? null;
};
