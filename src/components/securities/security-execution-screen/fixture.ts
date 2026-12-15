import type {
  SecurityExecutionScreenData,
  SecurityExecutionVulnerabilityDetail,
  SecurityExecutionVulnerabilityRow,
} from './types';

const severityMeta = [
  { level: 'critical', label: '치명적', count: 3, color: '#F5222D', shape: 'triangle' },
  { level: 'veryHigh', label: '매우 위험', count: 4, color: '#FA541C', shape: 'triangle' },
  { level: 'high', label: '위험', count: 6, color: '#FA8C16', shape: 'triangle' },
  { level: 'medium', label: '중간', count: 8, color: '#FAAD14', shape: 'triangle' },
  { level: 'low', label: '낮음', count: 0, color: '#FADB14', shape: 'circle' },
  { level: 'veryLow', label: '매우 낮음', count: 0, color: '#A0D911', shape: 'circle' },
] as const;

const createVulnerabilityRow = (index: number): SecurityExecutionVulnerabilityRow => ({
  vulnDataId: `99450${index}`,
  detectedAt: '2025-12-22 17:47:19',
  severityText: index % 3 === 0 ? '치명적' : '낮음',
  title: index % 2 === 0 ? '남은 디버그 코드' : '부적절한 예외 처리',
  checkerType: index % 2 === 0 ? '보안' : '품질',
  fileName: 'ApuserApplication.java',
  functionName: index % 2 === 0 ? 'main' : 'userPhoto',
  language: 'Java/JSP',
  line: index % 2 === 0 ? '128' : '239',
  tool: 'SAST',
});

const selectedVulnerability: SecurityExecutionVulnerabilityDetail = {
  vulnDataId: '9945013',
  title: '남은 디버그 코드',
  detectedAt: '2025-12-22 17:47:19',
  severityText: '매우 위험',
  id: '9945013',
  type: '기존',
  language: 'Java/JSP',
  reference: '06.02. 제거되지 않고 남은 디버그 코드',
  checkerType: '보안',
  checkerKey: 'IMPROPER_CHECK_FOR_UNUSUAL_OR_EXCEPTIONAL_CONDITION',
  checkerDescription: '남겨둔 디버그 코드 체커는 삭제되지 않고 남아 있는 디버그 코드를 검출합니다.',
  line: '26',
  fileName: 'ApuserApplication.java',
  functionName: 'main',
  path: '/var/lib/jenkins/workspace/bap/idp/asc-sec-all/src/main/java/com/bdp/apuser/ApuserApplication.java',
  sourceCode: [
    '23. //TimeZone.setDefault(TimeZone.getTimeZone("UTC+09"));',
    '24. }',
    '25.',
    '26. public static void main(String[] args) {',
    '27. SpringApplication.run(ApuserApplication.class, args);',
    '28. }',
  ].join('\n'),
  asFlag: 'Y',
  issueComment: '-',
  issueStatus: '미확인',
  assignee: '없음',
};

const vulnerabilities = Array.from({ length: 12 }, (_, index) => createVulnerabilityRow(index + 1));

export const mockSecurityExecutionScreenData: SecurityExecutionScreenData = {
  summary: {
    secId: '7366',
    executionId: '7366',
    deployCode: '202602260115',
    detectedAt: '2026년 02월 18일 12:03:24',
    status: 'passed',
    approveCheck: false,
    branchName: 'branch-name',
    pipelineBuildId: '1024',
    pipelineStatus: 'success',
    severityCounts: {
      critical: 3,
      veryHigh: 4,
      high: 6,
      medium: 8,
      low: 0,
      veryLow: 0,
    },
    severityMeta: [...severityMeta],
    commentText: undefined,
    commentAuthorUserId: undefined,
    commentAuthorName: undefined,
    commentAuthorProfile: undefined,
  },
  vulnerabilities: [],
  visibleVulnerabilities: [],
  selectedVulnerability: null,
  hasMore: false,
  emptyDescription: '발견된 취약점이 없습니다.',
};

export const mockSecurityExecutionScreenHappyData: SecurityExecutionScreenData = {
  ...mockSecurityExecutionScreenData,
  vulnerabilities,
  visibleVulnerabilities: vulnerabilities.slice(0, 8),
  hasMore: true,
};

export const mockSecurityExecutionScreenDetailData: SecurityExecutionScreenData = {
  ...mockSecurityExecutionScreenData,
  vulnerabilities,
  visibleVulnerabilities: vulnerabilities.slice(0, 8),
  selectedVulnerability,
  hasMore: false,
};

export const mockSecurityExecutionScreenErrorData: SecurityExecutionScreenData = {
  ...mockSecurityExecutionScreenData,
  errorMessage: '취약점 상세 정보를 불러오지 못했습니다.',
};

export const mockSecurityExecutionScreenNoPipelineData: SecurityExecutionScreenData = {
  ...mockSecurityExecutionScreenData,
  summary: {
    ...mockSecurityExecutionScreenData.summary,
    pipelineBuildId: undefined,
    pipelineStatus: undefined,
  },
};

export const mockSecurityExecutionScreenApprovedData: SecurityExecutionScreenData = {
  ...mockSecurityExecutionScreenHappyData,
  summary: {
    ...mockSecurityExecutionScreenHappyData.summary,
    approveCheck: true,
  },
};

export const mockSecurityExecutionScreenReadonlyCommentData: SecurityExecutionScreenData = {
  ...mockSecurityExecutionScreenApprovedData,
  summary: {
    ...mockSecurityExecutionScreenApprovedData.summary,
    approveCheck: true,
    commentText: '보안 점검 의견을 작성합니다.',
    commentAuthorUserId: 'author-1',
    commentAuthorName: '김신한',
    commentAuthorProfile: '',
  },
};

export const mockSecurityExecutionScreenDraftCommentData: SecurityExecutionScreenData = {
  ...mockSecurityExecutionScreenHappyData,
  summary: {
    ...mockSecurityExecutionScreenHappyData.summary,
    approveCheck: false,
    commentText: '보안 점검 의견을 작성합니다.',
    commentAuthorUserId: 'me-1',
    commentAuthorName: '나',
    commentAuthorProfile: '',
  },
};

// Legacy export aliases for compatibility with existing imports.
export const mockSecurityExecutionScreenNonAuthorCommentData = mockSecurityExecutionScreenReadonlyCommentData;
export const mockSecurityExecutionScreenAuthorCommentData = mockSecurityExecutionScreenDraftCommentData;
