/**
 * Activity domain types extracted from `tmp/[GITSOP] Activity.xlsx`.
 *
 * TODO(activity-contract-finalize): revisit after backend activity API schema is fixed.
 * Reference: docs/activity-temporary-design.md
 *
 * The workbook currently has two event-code namespaces:
 * - "Type 목록" sheet: lowercase snake_case codes (display/event taxonomy).
 * - "초안" sheet: uppercase snake_case codes (draft system event codes).
 *
 * Keep both namespaces during the migration phase so MR detail and dashboard
 * can adopt activity APIs incrementally.
 */

export const ACTIVITY_PRIMARY_TYPES = [
  'System_Event',
  'User_Comment',
  'Diff_Comment',
] as const;

export type ActivityPrimaryType = typeof ACTIVITY_PRIMARY_TYPES[number];

export const ACTIVITY_SYSTEM_SUBTYPES = [
  'Simple',
  'Link',
] as const;

export type ActivitySystemSubtype = typeof ACTIVITY_SYSTEM_SUBTYPES[number];

export const ACTIVITY_EVENT_GROUPS = [
  'Simple',
  'Review',
  'System',
] as const;

export type ActivityEventGroup = typeof ACTIVITY_EVENT_GROUPS[number];

export const ACTIVITY_EVENT_CODES = [
  'comment_added',
  'comment_edited',
  'comment_deleted',
  'commit_comment_added',
  'commit_comment_deleted',
  'ai_review_generated',
  'code_analysis_performed',
  'code_analysis_issue_found',
  'code_analysis_issue_resolved',
  'issue_comment_added',
  'issue_comment_edited',
  'issue_comment_deleted',
  'issue_mentioned',
  'approval_given',
  'approval_removed',
  'review_requested',
  'review_request_removed',
  'review_submitted',
  'review_changes_requested',
  'review_commented',
  'review_dismissed',
  'review_thread_started',
  'review_thread_replied',
  'review_thread_reopened',
  'assigned',
  'unassigned',
  'milestoned',
  'demilestoned',
  'milestone_closed',
  'milestone_reopened',
  'mr_opened',
  'mr_closed',
  'mr_reopened',
  'mr_merged',
  'mr_merge_blocked',
  'mr_merge_unblocked',
  'merge_queue_added',
  'merge_queue_removed',
  'merge_queue_merged',
  'branch_created',
  'branch_deleted',
  'branch_synchronized',
  'commit_pushed',
  'commit_reverted',
  'tag_created',
  'tag_deleted',
  'pipeline_passed',
  'pipeline_failed',
  'pipeline_canceled',
  'job_started',
  'job_succeeded',
  'job_failed',
  'deployment_created',
  'deployment_succeeded',
  'deployment_failed',
  'deployment_rolled_back',
  'environment_protected',
  'environment_unprotected',
  'repository_created',
  'repository_deleted',
  'repository_renamed',
  'group_added',
  'group_removed',
  'security_alert_created',
  'security_alert_resolved',
  'project_created',
  'project_deleted',
  'project_card_moved',
  'issue_opened',
  'issue_closed',
  'issue_reopened',
  'issue_assigned',
  'issue_unassigned',
  'issue_milestoned',
  'issue_demilestoned',
  'issue_linked_to_mr',
  'issue_unlinked_from_mr',
] as const;

export type ActivityEventCode = typeof ACTIVITY_EVENT_CODES[number];

export const ACTIVITY_DRAFT_EVENT_CODES = [
  'MR_CREATED',
  'MR_UPDATED',
  'MR_CLOSED',
  'MR_REOPENED',
  'MR_MERGED',
  'MR_APPROVAL',
  'MR_APPROVAL_REVOKED',
  'MR_APPROVAL_REJECT',
  'COMMITS_PUSHED',
  'BRANCH_CREATED',
  'BRANCH_DELETED',
  'REBASE_REQUIRED',
  'REBASED',
  'CONFLICT_DETECTED',
  'COMMENT_ADDED',
  'COMMENT_EDITED',
  'COMMENT_DELETED',
  'DIFF_COMMENT_ADDED',
  'DIFF_COMMENT_RESOLVED',
  'PIPELINE_STARTED',
  'PIPELINE_RESTARTED',
  'PIPELINE_SUCCEEDED',
  'PIPELINE_FAILED',
  'PIPELINE_CANCELED',
  'SECURITY_STARTED',
  'SECURITY_COMPLETED',
  'SECURITY_FOUND',
  'GROUP_MEMBER_ADDED',
  'GROUP_MEMBER_REMOVED',
  'REPOSITORY_CREATE_REQUESTED',
  'REPOSITORY_APPROVAL',
  'REPOSITORY_APPROVAL_REJECT',
  'REPOSITORY_UPDATED',
  'TAG_CREATED',
  'TAG_DELETED',
] as const;

export type ActivityDraftEventCode = typeof ACTIVITY_DRAFT_EVENT_CODES[number];

export type AnyActivityEventCode = ActivityEventCode | ActivityDraftEventCode;

export const ACTIVITY_ACTOR_CODES = [
  'USER',
  'BOT',
  'RINOBOT',
  'SYSTEM',
  'SERVICE',
] as const;

export type ActivityActorCode = typeof ACTIVITY_ACTOR_CODES[number];

export const ACTIVITY_OBJECT_CODES = [
  'MR',
  'REPOSITORY',
  'GROUP',
  'BRANCH',
  'COMMIT',
  'PIPELINE',
  'JOB',
  'COMMENT',
  'DIFF_COMMENT',
  'TAG',
  'MILESTONE',
  'SECURITY',
  'POLICY',
  'ISSUE',
  'REBASE',
  'PROJECT',
] as const;

export type ActivityObjectCode = typeof ACTIVITY_OBJECT_CODES[number];

export const ACTIVITY_ACTION_CODES = [
  'CREATED',
  'ADDED',
  'CHANGED',
  'DELETED',
  'REMOVED',
  'APPROVED',
  'REJECTED',
  'STARTED',
  'RESTARTED',
  'SUCCEEDED',
  'FAILED',
  'CANCELED',
  'CLOSED',
  'REOPENED',
  'MERGED',
  'RESOLVED',
  'PUSHED',
  'REQUESTED',
  'DETECTED',
] as const;

export type ActivityActionCode = typeof ACTIVITY_ACTION_CODES[number];

export const ACTIVITY_FIELD_CODES = [
  'state',
  'approval',
  'targetBranch',
  'sourceBranch',
  'pipelineStatus',
  'jobStatus',
  'securityResult',
  'severity',
  'user',
  'conflict',
  'commit',
  'rebase',
] as const;

export type ActivityFieldCode = typeof ACTIVITY_FIELD_CODES[number];

export const ACTIVITY_STATE_CODES = [
  'open',
  'closed',
  'merged',
  'pendingApproval',
  'rejected',
  'approved',
  'running',
  'passed',
  'failed',
  'pending',
  'canceled',
  'manual',
  'pass',
  'warning',
  'fail',
  'critical',
  'veryHigh',
  'high',
  'medium',
  'low',
  'veryLow',
  'rebaseRequired',
  'conflictsDetected',
] as const;

export type ActivityStateCode = typeof ACTIVITY_STATE_CODES[number];

export const ACTIVITY_SENTENCE_TEMPLATE_KEYS = [
  'actorLabel',
  'objectLabel',
  'objectID',
  'action',
  'fieldLabel',
  'stateLabel',
] as const;

export type ActivitySentenceTemplateKey = typeof ACTIVITY_SENTENCE_TEMPLATE_KEYS[number];

/**
 * Sentence templates are managed in i18n messages:
 * - `activity.sentenceTemplates.basic`
 * - `activity.sentenceTemplates.fieldChanged`
 * - `activity.sentenceTemplates.stateChanged`
 */
export const ACTIVITY_SENTENCE_PATTERNS = [
  'basic',
  'fieldChanged',
  'stateChanged',
] as const;

export type ActivitySentencePattern = typeof ACTIVITY_SENTENCE_PATTERNS[number];

export const ACTIVITY_SENTENCE_I18N_NAMESPACE = 'activity.sentenceTemplates' as const;

export const ACTIVITY_SENTENCE_I18N_KEYS = {
  basic: 'activity.sentenceTemplates.basic',
  fieldChanged: 'activity.sentenceTemplates.fieldChanged',
  stateChanged: 'activity.sentenceTemplates.stateChanged',
} as const satisfies Record<ActivitySentencePattern, `${typeof ACTIVITY_SENTENCE_I18N_NAMESPACE}.${string}`>;

export type ActivitySentenceI18nKey = typeof ACTIVITY_SENTENCE_I18N_KEYS[ActivitySentencePattern];

export const ACTIVITY_LABEL_I18N_PREFIXES = {
  primaryType: 'activity.labels.primaryType',
  systemSubtype: 'activity.labels.systemSubtype',
  eventGroup: 'activity.labels.eventGroup',
  event: 'activity.labels.event',
  eventDraft: 'activity.labels.eventDraft',
  actorType: 'activity.labels.actorType',
  actor: 'activity.labels.actor',
  object: 'activity.labels.object',
  objectNameTemplate: 'activity.labels.objectNameTemplate',
  action: 'activity.labels.action',
  actionSentence: 'activity.labels.actionSentence',
  field: 'activity.labels.field',
  state: 'activity.labels.state',
} as const;

export type ActivityLabelCategory = keyof typeof ACTIVITY_LABEL_I18N_PREFIXES;
export type ActivityPrimaryTypeLabelI18nKey = `${typeof ACTIVITY_LABEL_I18N_PREFIXES.primaryType}.${ActivityPrimaryType}`;
export type ActivitySystemSubtypeLabelI18nKey = `${typeof ACTIVITY_LABEL_I18N_PREFIXES.systemSubtype}.${ActivitySystemSubtype}`;
export type ActivityEventGroupLabelI18nKey = `${typeof ACTIVITY_LABEL_I18N_PREFIXES.eventGroup}.${ActivityEventGroup}`;
export type ActivityEventLabelI18nKey = `${typeof ACTIVITY_LABEL_I18N_PREFIXES.event}.${ActivityEventCode}`;
export type ActivityDraftEventLabelI18nKey = `${typeof ACTIVITY_LABEL_I18N_PREFIXES.eventDraft}.${ActivityDraftEventCode}`;
export type ActivityActorTypeLabelI18nKey = `${typeof ACTIVITY_LABEL_I18N_PREFIXES.actorType}.${ActivityActorCode}`;
export type ActivityActorLabelI18nKey = `${typeof ACTIVITY_LABEL_I18N_PREFIXES.actor}.${ActivityActorCode}`;
export type ActivityObjectLabelI18nKey = `${typeof ACTIVITY_LABEL_I18N_PREFIXES.object}.${ActivityObjectCode}`;
export type ActivityObjectNameTemplateI18nKey = `${typeof ACTIVITY_LABEL_I18N_PREFIXES.objectNameTemplate}.${ActivityObjectCode}`;
export type ActivityActionLabelI18nKey = `${typeof ACTIVITY_LABEL_I18N_PREFIXES.action}.${ActivityActionCode}`;
export type ActivityActionSentenceLabelI18nKey = `${typeof ACTIVITY_LABEL_I18N_PREFIXES.actionSentence}.${ActivityActionCode}`;
export type ActivityFieldLabelI18nKey = `${typeof ACTIVITY_LABEL_I18N_PREFIXES.field}.${ActivityFieldCode}`;
export type ActivityStateLabelI18nKey = `${typeof ACTIVITY_LABEL_I18N_PREFIXES.state}.${ActivityStateCode}`;

/**
 * Raw codes from the "Activity 문장" sheet.
 *
 * Note:
 * - `REPO` appears instead of `REPOSITORY`.
 * - `REJECTED` is used for rejection actions.
 * - `DETETED` appears as a typo of `DETECTED`.
 */
export const ACTIVITY_RAW_SENTENCE_ACTOR_CODES = [
  'USER',
  'SYSTEM',
  'BOT',
  'RINOBOT',
] as const;

export type ActivityRawSentenceActorCode = typeof ACTIVITY_RAW_SENTENCE_ACTOR_CODES[number];

export const ACTIVITY_RAW_SENTENCE_OBJECT_CODES = [
  'MR',
  'REPO',
  'GROUP',
  'BRANCH',
  'PIPELINE',
  'COMMENT',
  'DIFF_COMMENT',
  'TAG',
  'MILESTONE',
  'ISSUE',
  'SECURITY',
] as const;

export type ActivityRawSentenceObjectCode = typeof ACTIVITY_RAW_SENTENCE_OBJECT_CODES[number];

export const ACTIVITY_RAW_SENTENCE_ACTION_CODES = [
  'CREATED',
  'APPROVED',
  'REJECTED',
  'CLOSED',
  'REOPENED',
  'MERGED',
  'CHANGED',
  'CANCELED',
  'DETETED',
  'REQUESTED',
  'ADDED',
  'REMOVED',
  'DELETED',
  'PUSHED',
  'STARTED',
  'RESTARTED',
  'SUCCEEDED',
  'FAILED',
] as const;

export type ActivityRawSentenceActionCode = typeof ACTIVITY_RAW_SENTENCE_ACTION_CODES[number];

export const ACTIVITY_RAW_SENTENCE_FIELD_CODES = [
  'approval',
  'conflict',
  'rebase',
  'user',
  'commit',
  'state',
  'severity',
] as const;

export type ActivityRawSentenceFieldCode = typeof ACTIVITY_RAW_SENTENCE_FIELD_CODES[number];

export const ACTIVITY_RAW_SENTENCE_STATE_CODES = [
  'manual',
  'critical',
  'veryHigh',
  'high',
  'medium',
  'low',
  'veryLow',
] as const;

export type ActivityRawSentenceStateCode = typeof ACTIVITY_RAW_SENTENCE_STATE_CODES[number];

export const ACTIVITY_RAW_SENTENCE_OBJECT_ALIASES = {
  REPO: 'REPOSITORY',
} as const satisfies Partial<Record<ActivityRawSentenceObjectCode, ActivityObjectCode>>;

export const ACTIVITY_RAW_SENTENCE_ACTION_ALIASES = {
  REJECT: 'REJECTED',
  DETETED: 'DETECTED',
} as const satisfies Partial<Record<ActivityRawSentenceActionCode | 'REJECT', ActivityActionCode>>;

export interface ActivityMessage {
  ko: string;
  en?: string;
}

export interface ActivityVocabularyKey {
  actor: ActivityActorCode;
  object: ActivityObjectCode;
  action: ActivityActionCode;
  field?: ActivityFieldCode;
  state?: ActivityStateCode;
}

export interface ActivityTemplateDefinition extends ActivityVocabularyKey {
  message: ActivityMessage;
}

export interface RawActivityTemplateDefinition {
  actor: ActivityRawSentenceActorCode;
  object: ActivityRawSentenceObjectCode;
  action: ActivityRawSentenceActionCode;
  field?: ActivityRawSentenceFieldCode;
  state?: ActivityRawSentenceStateCode;
  message: ActivityMessage;
  category?: string;
  rawType?: string;
  uiHint?: string;
}

/**
 * Activity 문구 보강을 위해 필요한 하위 API 분류.
 * - mrCommits: 커밋 SHA/메시지
 * - pipelines: 파이프라인 번호/상태
 * - securityPipeline: 보안 파이프라인 상태
 * - mrDiff: diff 파일/라인 컨텍스트
 */
export const ACTIVITY_ENRICHMENT_API_KEYS = [
  'mrCommits',
  'pipelines',
  'securityPipeline',
  'mrDiff',
] as const;

export type ActivityEnrichmentApiKey = typeof ACTIVITY_ENRICHMENT_API_KEYS[number];

/**
 * 이벤트별 문구 생성을 위해 필요한 보강 API 정의.
 * `Partial`을 사용해 기본 이벤트는 별도 보강 없이 처리한다.
 */
export const ACTIVITY_EVENT_ENRICHMENT_REQUIREMENTS = {
  COMMITS_PUSHED: ['mrCommits'],
  PIPELINE_STARTED: ['pipelines'],
  PIPELINE_RESTARTED: ['pipelines'],
  PIPELINE_SUCCEEDED: ['pipelines'],
  PIPELINE_FAILED: ['pipelines'],
  PIPELINE_CANCELED: ['pipelines'],
  SECURITY_STARTED: ['securityPipeline'],
  SECURITY_COMPLETED: ['securityPipeline'],
  SECURITY_FOUND: ['securityPipeline'],
  DIFF_COMMENT_ADDED: ['mrDiff'],
  DIFF_COMMENT_RESOLVED: ['mrDiff'],
} as const satisfies Partial<Record<AnyActivityEventCode, readonly ActivityEnrichmentApiKey[]>>;
