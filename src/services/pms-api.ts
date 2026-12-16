import { clientFeedback } from '@/i18n/client-feedback';
import { getApiClient } from '@/demo/client';
import {
  normalizePmsKanbanColumnType,
  type PmsKanbanColumnType,
} from '@/lib/projects/pms-column-type';
import {
  getMyProjectSummary,
  deleteProjectMilestone,
  removeProjectMember,
  deleteProjectTask,
  listProjects,
  getProject,
  listProjectColumns,
  listProjectMembers,
  listProjectMilestones,
  getProjectMilestone,
  listProjectTasks,
  listMyProjectTasks,
  getProjectTask,
  getTask,
  createProjectMilestone,
  listTemplates,
  getTemplate,
  cancelProjectRequest,
  createProjectColumn,
  addProjectMembers,
  moveProjectTask,
} from '@gitsop/pms-sdk';
import { toNumber, toRecord, toRecordArray, toText, type RawRecord } from '@/lib/normalizers/primitive';

const LIST_KEYS = ['list', 'items', 'data', 'result', 'projects', 'templates', 'content'] as const;
const ERROR_MESSAGE_KEYS = ['message', 'error', 'errorMessage', 'resultMessage', 'detail'] as const;

const extractErrorMessage = (source: unknown): string | undefined => {
  if (typeof source === 'string') {
    const trimmed = source.trim();
    return trimmed || undefined;
  }

  const root = toRecord(source);
  if (!root) {
    return undefined;
  }

  for (const key of ERROR_MESSAGE_KEYS) {
    const value = toText(root[key]);
    if (value) {
      return value;
    }
  }

  for (const key of LIST_KEYS) {
    const nested = toRecord(root[key]);
    if (!nested) {
      continue;
    }

    for (const nestedKey of ERROR_MESSAGE_KEYS) {
      const value = toText(nested[nestedKey]);
      if (value) {
        return value;
      }
    }
  }

  return undefined;
};

const toRequestError = (error: unknown, fallbackMessage: string): Error => {
  if (error instanceof Error && error.message) {
    return error;
  }

  const root = toRecord(error);
  const message =
    extractErrorMessage(root?.response)
    ?? extractErrorMessage(root?.data)
    ?? extractErrorMessage(root?.response ? toRecord(root.response)?.data : undefined)
    ?? extractErrorMessage(error)
    ?? fallbackMessage;

  return new Error(message);
};

const normalizeBoolean = (value: unknown): boolean => {
  if (typeof value === 'boolean') {
    return value;
  }
  if (typeof value === 'string') {
    return value.toLowerCase() === 'true';
  }
  if (typeof value === 'number') {
    return value !== 0;
  }
  return false;
};

const extractRecordArray = (source: unknown): RawRecord[] => {
  if (Array.isArray(source)) {
    return toRecordArray(source);
  }

  const root = toRecord(source);
  if (!root) {
    return [];
  }

  for (const key of LIST_KEYS) {
    const directArray = toRecordArray(root[key]);
    if (directArray.length > 0 || Array.isArray(root[key])) {
      return directArray;
    }

    const nestedRecord = toRecord(root[key]);
    if (!nestedRecord) {
      continue;
    }

    for (const nestedKey of LIST_KEYS) {
      const nestedArray = toRecordArray(nestedRecord[nestedKey]);
      if (nestedArray.length > 0 || Array.isArray(nestedRecord[nestedKey])) {
        return nestedArray;
      }
    }
  }

  return [];
};

const formatDateText = (value: unknown): string => {
  return toText(value) ?? '-';
};

const normalizeProjectStatus = (value: unknown): string => {
  const statusText = toText(value);
  if (!statusText) {
    return 'PENDING';
  }
  return statusText.toUpperCase();
};

export type PmsProjectItem = {
  pmsId: number;
  pmsName: string;
  pmsCode: string;
  title: string;
  content: string;
  reason?: string;
  description: string;
  startDate: string;
  endDate: string;
  status: string;
  linkedPms: boolean;
  useMattermost: boolean;
  mattermostTeamId?: string;
  templateId?: number;
  createdAt?: string;
  updatedAt?: string;
  requesterId?: string;
  members?: Array<{ userId: string }>;
};

export type PmsProjectRequestItem = PmsProjectItem;
export type PmsProjectRequestDetail = PmsProjectItem;

type LegacyCreatePmsProjectRequestBody = {
  pmsName?: string;
  pmsCode?: string;
  title?: string;
  content?: string;
  description?: string;
  startDate?: string;
  endDate?: string;
  linkedPms?: boolean;
  useMattermost?: boolean;
  templateId?: number;
  members?: { userId?: string }[];
};

type LegacyUpdatePmsProjectRequestBody = {
  pmsName?: string;
  pmsCode?: string;
  title?: string;
  content?: string;
  description?: string;
  startDate?: string;
  endDate?: string;
  linkedPms?: boolean;
  useMattermost?: boolean;
  templateId?: number;
};

type LegacyCreatePmsTaskRequestBody = {
  type?: string;
  statusColumnId?: number;
  priority?: string;
  title?: string;
  description?: string;
  assigneeId?: string;
  milestoneId?: number;
  orderNo?: number;
};

export type PmsTemplateItem = {
  templateId: number;
  name: string;
  description: string;
};

const extractFirstRecord = (source: unknown): RawRecord | undefined => {
  const direct = toRecord(source);
  if (direct && (toNumber(direct.pmsId) || toText(direct.pmsName) || toText(direct.pmsCode) || toText(direct.title))) {
    return direct;
  }

  const records = extractRecordArray(source);
  if (records.length > 0) {
    return records[0];
  }

  if (!direct) {
    return undefined;
  }

  for (const key of LIST_KEYS) {
    const nested = toRecord(direct[key]);
    if (nested) {
      return nested;
    }
  }

  return undefined;
};

const normalizeProjectItem = (source: RawRecord): PmsProjectItem => {
  const members = toRecordArray(source.members)
    .map((memberRecord) => ({
      userId: toText(memberRecord.userId) ?? '',
    }))
    .filter((member) => member.userId);

  return {
    pmsId: toNumber(source.pmsId) ?? 0,
    pmsName: toText(source.pmsName) ?? '',
    pmsCode: toText(source.pmsCode) ?? '',
    title: toText(source.title) ?? '',
    content: toText(source.content) ?? '',
    reason: toText(source.statusReason) ?? undefined,
    description: toText(source.description) ?? '',
    startDate: formatDateText(source.startDate),
    endDate: formatDateText(source.endDate),
    status: normalizeProjectStatus(source.status),
    linkedPms: normalizeBoolean(source.linkedPms),
    useMattermost: normalizeBoolean(source.useMattermost),
    mattermostTeamId: toText(source.mattermostTeamId) ?? undefined,
    templateId: toNumber(source.templateId),
    createdAt: toText(source.createdAt) ?? undefined,
    updatedAt: toText(source.updatedAt) ?? undefined,
    requesterId: toText(source.requesterId) ?? undefined,
    members,
  };
};

const normalizeTemplateItem = (source: RawRecord): PmsTemplateItem => {
  return {
    templateId: toNumber(source.templateId) ?? 0,
    name: toText(source.name) ?? '',
    description: toText(source.description) ?? '',
  };
};

const extractTemplateRecord = (source: unknown): RawRecord | undefined => {
  const direct = toRecord(source);
  if (direct && (toNumber(direct.templateId) || toText(direct.name))) {
    return direct;
  }

  if (!direct) {
    return undefined;
  }

  for (const key of LIST_KEYS) {
    const nested = toRecord(direct[key]);
    if (nested && (toNumber(nested.templateId) || toText(nested.name))) {
      return nested;
    }
  }

  return undefined;
};

export async function fetchPmsProjects(
  status?: 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCEL',
  filters?: {
    projectName?: string;
  },
): Promise<PmsProjectRequestItem[]> {
  const projectName = toText(filters?.projectName)?.trim();

  try {
    const responseData = await listProjects(getApiClient(), {
      pathParams: {},
      ...((status || projectName)
        ? {
            query: {
              ...(status ? { status } : {}),
              ...(projectName ? { projectName } : {}),
            },
          }
        : {}),
    });

    const records = extractRecordArray(responseData);
    return records.map(normalizeProjectItem);
  } catch (error) {
    throw toRequestError(error, clientFeedback('projects'));
  }
}

export async function fetchPmsProjectDetail(
  pmsId: number,
): Promise<PmsProjectRequestDetail> {
  const numericPmsId = Number(pmsId);
  if (!Number.isFinite(numericPmsId) || numericPmsId <= 0) {
    throw new Error(clientFeedback('projectId'));
  }

  try {
    const responseData = await getProject(getApiClient(), {
      pathParams: { pmsId: numericPmsId },
    });

    const record = extractFirstRecord(responseData) ?? toRecord(responseData);
    if (!record) {
      throw new Error(clientFeedback('projectEmpty'));
    }

    return normalizeProjectItem(record);
  } catch (error) {
    throw toRequestError(error, clientFeedback('projectDetails'));
  }
}

export async function fetchPmsTemplates(): Promise<PmsTemplateItem[]> {
  try {
    const responseData = await listTemplates(getApiClient(), {
      pathParams: {},
    });

    const records = extractRecordArray(responseData);
    return records.map(normalizeTemplateItem);
  } catch (error) {
    throw toRequestError(error, clientFeedback('templates'));
  }
}

export async function fetchPmsTemplateById(templateId: number): Promise<PmsTemplateItem> {
  const numericTemplateId = Number(templateId);
  if (!Number.isFinite(numericTemplateId) || numericTemplateId <= 0) {
    throw new Error(clientFeedback('templateId'));
  }

  try {
    const responseData = await getTemplate(getApiClient(), {
      pathParams: { templateId: numericTemplateId },
    });

    const record = extractTemplateRecord(responseData) ?? toRecord(responseData);
    if (!record) {
      throw new Error(clientFeedback('templateEmpty'));
    }

    return normalizeTemplateItem(record);
  } catch (error) {
    throw toRequestError(error, clientFeedback('templateDetails'));
  }
}

export type CreatePmsProjectPayload = {
  pmsName: string;
  pmsCode: string;
  title: string;
  content?: string;
  description?: string;
  startDate?: string;
  endDate?: string;
  linkedPms?: boolean;
  useMattermost?: boolean;
  templateId?: number;
  members?: { userId: string }[];
};

export async function createPmsProject(
  payload: CreatePmsProjectPayload,
): Promise<PmsProjectItem> {
  const members = (payload.members ?? [])
    .map((member) => ({ userId: member.userId.trim() }))
    .filter((member) => member.userId);

  const body: CreatePmsProjectPayload = {
    pmsName: payload.pmsName,
    pmsCode: payload.pmsCode,
    title: payload.title,
    description: payload.description,
    startDate: payload.startDate,
    endDate: payload.endDate,
    linkedPms: payload.linkedPms,
    useMattermost: payload.useMattermost,
    templateId: payload.templateId,
    content: payload.content,
    ...(members.length > 0 ? { members } : {}),
  };

  try {
    // The updated pms-sdk request type no longer models `content`,
    // but the current PMS flow still stores request-title semantics here.
    const response = await getApiClient().request({
      method: 'POST',
      url: '/projects',
      data: body satisfies LegacyCreatePmsProjectRequestBody,
    });
    const responseData = response.data;

    const record = extractFirstRecord(responseData);
    if (!record) {
      return {
        pmsId: 0,
        pmsName: payload.pmsName,
        pmsCode: payload.pmsCode,
        title: payload.title,
        content: payload.content ?? '',
        reason: undefined,
        description: payload.description ?? '',
        startDate: payload.startDate ?? '-',
        endDate: payload.endDate ?? '-',
        status: 'PENDING',
        linkedPms: payload.linkedPms ?? false,
        useMattermost: payload.useMattermost ?? false,
        templateId: payload.templateId,
        members,
      };
    }

    return normalizeProjectItem(record);
  } catch (error) {
    throw toRequestError(error, clientFeedback('createProject'));
  }
}

export type UpdatePmsProjectRequestPayload = {
  pmsId: number;
  title?: string;
  content?: string;
  pmsName?: string;
  pmsCode?: string;
  startDate?: string;
  endDate?: string;
  description?: string;
  linkedPms?: boolean;
  useMattermost?: boolean;
  templateId?: number;
};

export async function updatePmsProjectRequest(
  payload: UpdatePmsProjectRequestPayload,
): Promise<PmsProjectRequestDetail> {
  const numericPmsId = Number(payload.pmsId);
  if (!Number.isFinite(numericPmsId) || numericPmsId <= 0) {
    throw new Error(clientFeedback('projectId'));
  }

  try {
    // The updated pms-sdk request type is narrower than the fields
    // currently required by the project edit screen.
    const response = await getApiClient().request({
      method: 'PUT',
      url: `/projects/${String(numericPmsId)}`,
      data: {
        title: payload.title,
        content: payload.content,
        pmsName: payload.pmsName,
        pmsCode: payload.pmsCode,
        startDate: payload.startDate,
        endDate: payload.endDate,
        description: payload.description,
        linkedPms: payload.linkedPms,
        useMattermost: payload.useMattermost,
        templateId: payload.templateId,
      } satisfies LegacyUpdatePmsProjectRequestBody,
    });
    const responseData = response.data;

    const record = extractFirstRecord(responseData) ?? toRecord(responseData);
    if (!record) {
      return {
        pmsId: numericPmsId,
        pmsName: payload.pmsName ?? '',
        pmsCode: payload.pmsCode ?? '',
        title: payload.title ?? '',
        content: payload.content ?? '',
        reason: undefined,
        description: payload.description ?? '',
        startDate: payload.startDate ?? '-',
        endDate: payload.endDate ?? '-',
        status: 'PENDING',
        linkedPms: payload.linkedPms ?? false,
        useMattermost: payload.useMattermost ?? false,
        templateId: payload.templateId,
        members: [],
      };
    }

    return normalizeProjectItem(record);
  } catch (error) {
    throw toRequestError(error, clientFeedback('saveProjectRequest'));
  }
}

export async function cancelPmsProjectRequest(
  pmsId: number,
): Promise<PmsProjectRequestDetail> {
  const numericPmsId = Number(pmsId);
  if (!Number.isFinite(numericPmsId) || numericPmsId <= 0) {
    throw new Error(clientFeedback('projectId'));
  }

  try {
    const responseData = await cancelProjectRequest(getApiClient(), {
      pathParams: { pmsId: numericPmsId },
    });

    const record = extractFirstRecord(responseData) ?? toRecord(responseData);
    if (!record) {
      return {
        pmsId: numericPmsId,
        pmsName: '',
        pmsCode: '',
        title: '',
        content: '',
        reason: undefined,
        description: '',
        startDate: '-',
        endDate: '-',
        status: 'CANCELLED',
        linkedPms: false,
        useMattermost: false,
      };
    }

    return normalizeProjectItem(record);
  } catch (error) {
    throw toRequestError(error, clientFeedback('cancelProjectRequest'));
  }
}

export type PmsCodeAvailabilityResult = {
  pmsCode: string;
  available: boolean;
  duplicated: boolean;
};

export async function checkPmsCodeAvailability(input: {
  pmsCode: string;
  excludePmsId?: number;
}): Promise<PmsCodeAvailabilityResult> {
  const pmsCode = toText(input.pmsCode)?.trim().toUpperCase();
  if (!pmsCode) {
    throw new Error(clientFeedback('projectId'));
  }

  try {
    const response = await getApiClient().request({
      method: 'GET',
      url: '/projects/check-pms-code',
      params: {
        pmsCode,
        ...(typeof input.excludePmsId === 'number' && input.excludePmsId > 0
          ? { excludePmsId: input.excludePmsId }
          : {}),
      },
    });

    const record = toRecord(response.data);
    const duplicated = normalizeBoolean(record?.duplicated);
    const available = record && Object.prototype.hasOwnProperty.call(record, 'available')
      ? normalizeBoolean(record.available)
      : !duplicated;

    return {
      pmsCode: toText(record?.pmsCode) ?? pmsCode,
      available,
      duplicated,
    };
  } catch (error) {
    throw toRequestError(error, clientFeedback('checkProject'));
  }
}

export type AddPmsProjectMembersPayload = {
  pmsId: number;
  userIds: string[];
};

export async function addPmsProjectMembers(
  payload: AddPmsProjectMembersPayload,
): Promise<void> {
  const pmsId = Number(payload.pmsId);
  const userIds = payload.userIds
    .map((value) => value.trim())
    .filter(Boolean);

  if (!Number.isFinite(pmsId) || pmsId <= 0 || userIds.length === 0) {
    return;
  }

  const body = userIds.map((userId) => ({ userId }));

  try {
    await addProjectMembers(getApiClient(), {
      pathParams: { pmsId },
      body,
    });
  } catch (error) {
    throw toRequestError(error, clientFeedback('registerMember'));
  }
}

export async function removePmsProjectMember(
  pmsId: number,
  userId: string,
): Promise<void> {
  const numericPmsId = Number(pmsId);
  const normalizedUserId = userId.trim();

  if (!Number.isFinite(numericPmsId) || numericPmsId <= 0 || !normalizedUserId) {
    return;
  }

  try {
    await removeProjectMember(getApiClient(), {
      pathParams: {
        pmsId: numericPmsId,
        userId: normalizedUserId,
      },
    });
  } catch (error) {
    throw toRequestError(error, clientFeedback('removeMember'));
  }
}

export type PmsProjectMemberItem = {
  pmsId: number;
  userId: string;
  userNm?: string;
  role: string;
  createdAt?: string;
};

const normalizeProjectMemberItem = (source: RawRecord): PmsProjectMemberItem => {
  return {
    pmsId: toNumber(source.pmsId) ?? 0,
    userId: toText(source.userId) ?? '',
    userNm: toText(source.userNm) ?? undefined,
    role: toText(source.role) ?? '',
    createdAt: toText(source.createdAt) ?? undefined,
  };
};

export async function fetchPmsProjectMembers(
  pmsId: number,
): Promise<PmsProjectMemberItem[]> {
  const numericPmsId = Number(pmsId);
  if (!Number.isFinite(numericPmsId) || numericPmsId <= 0) {
    return [];
  }

  try {
    const responseData = await listProjectMembers(getApiClient(), {
      pathParams: { pmsId: numericPmsId },
    });

    const records = extractRecordArray(responseData);
    return records.map(normalizeProjectMemberItem);
  } catch (error) {
    throw toRequestError(error, clientFeedback('projectMembers'));
  }
}

export type PmsMilestoneItem = {
  milestoneId: number;
  pmsId: number;
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  statusColumnId?: number;
  createdByUserId?: string;
  creatorUserName?: string;
  createdAt?: string;
  updatedAt?: string;
};

const normalizeMilestoneItem = (source: RawRecord): PmsMilestoneItem => {
  return {
    milestoneId: toNumber(source.milestoneId) ?? 0,
    pmsId: toNumber(source.pmsId) ?? 0,
    name: toText(source.name) ?? '',
    description: toText(source.description) ?? '',
    startDate: formatDateText(source.startDate),
    endDate: formatDateText(source.endDate),
    statusColumnId: toNumber(source.statusColumnId),
    createdByUserId:
      toText(source.createdByUserId)
      ?? toText(source.creatorUserId)
      ?? toText(source.creator_user_id)
      ?? toText(source.createdBy)
      ?? toText(source.createUserId)
      ?? toText(source.authorUserId)
      ?? undefined,
    creatorUserName:
      toText(source.creatorUserName)
      ?? toText(source.createdByName)
      ?? toText(source.createdByUserName)
      ?? toText(source.createUserName)
      ?? toText(source.createUserNm)
      ?? toText(source.authorUserNm)
      ?? undefined,
    createdAt: toText(source.createdAt) ?? undefined,
    updatedAt: toText(source.updatedAt) ?? undefined,
  };
};

export async function fetchPmsProjectMilestones(
  pmsId: number,
): Promise<PmsMilestoneItem[]> {
  const numericPmsId = Number(pmsId);
  if (!Number.isFinite(numericPmsId) || numericPmsId <= 0) {
    return [];
  }

  try {
    const responseData = await listProjectMilestones(getApiClient(), {
      pathParams: { pmsId: numericPmsId },
    });

    const records = extractRecordArray(responseData);
    return records.map(normalizeMilestoneItem);
  } catch (error) {
    throw toRequestError(error, clientFeedback('milestones'));
  }
}

export async function fetchPmsProjectMilestoneDetail(
  pmsId: number,
  milestoneId: number,
): Promise<PmsMilestoneItem> {
  const numericPmsId = Number(pmsId);
  const numericMilestoneId = Number(milestoneId);

  if (!Number.isFinite(numericPmsId) || numericPmsId <= 0) {
    throw new Error(clientFeedback('projectId'));
  }

  if (!Number.isFinite(numericMilestoneId) || numericMilestoneId <= 0) {
    throw new Error(clientFeedback('milestoneId'));
  }

  try {
    const responseData = await getProjectMilestone(getApiClient(), {
      pathParams: {
        pmsId: numericPmsId,
        milestoneId: numericMilestoneId,
      },
    });

    const record = extractFirstRecord(responseData) ?? toRecord(responseData);
    if (!record) {
      throw new Error(clientFeedback('milestoneEmpty'));
    }

    return normalizeMilestoneItem(record);
  } catch (error) {
    throw toRequestError(error, clientFeedback('milestoneDetails'));
  }
}

export type CreatePmsProjectMilestonePayload = {
  pmsId: number;
  name: string;
  description?: string;
  startDate?: string;
  endDate?: string;
  statusColumnId?: number;
};

export async function createPmsProjectMilestone(
  payload: CreatePmsProjectMilestonePayload,
): Promise<PmsMilestoneItem> {
  const numericPmsId = Number(payload.pmsId);
  const name = toText(payload.name)?.trim();

  if (!Number.isFinite(numericPmsId) || numericPmsId <= 0) {
    throw new Error(clientFeedback('projectId'));
  }

  if (!name) {
    throw new Error(clientFeedback('milestoneName'));
  }

  try {
    const responseData = await createProjectMilestone(getApiClient(), {
      pathParams: { pmsId: numericPmsId },
      body: {
        name,
        description: payload.description,
        startDate: payload.startDate,
        endDate: payload.endDate,
        statusColumnId: payload.statusColumnId,
      },
    });

    const record = extractFirstRecord(responseData) ?? toRecord(responseData);
    if (!record) {
      return {
        milestoneId: 0,
        pmsId: numericPmsId,
        name,
        description: payload.description ?? '',
        startDate: payload.startDate ?? '-',
        endDate: payload.endDate ?? '-',
        statusColumnId: payload.statusColumnId,
      };
    }

    return normalizeMilestoneItem(record);
  } catch (error) {
    throw toRequestError(error, clientFeedback('createMilestone'));
  }
}

export type UpdatePmsProjectMilestonePayload = {
  pmsId: number;
  milestoneId: number;
  name?: string;
  description?: string;
  startDate?: string;
  endDate?: string;
  statusColumnId?: number;
};

export async function updatePmsProjectMilestone(
  payload: UpdatePmsProjectMilestonePayload,
): Promise<PmsMilestoneItem> {
  const numericPmsId = Number(payload.pmsId);
  const numericMilestoneId = Number(payload.milestoneId);

  if (!Number.isFinite(numericPmsId) || numericPmsId <= 0) {
    throw new Error(clientFeedback('projectId'));
  }

  if (!Number.isFinite(numericMilestoneId) || numericMilestoneId <= 0) {
    throw new Error(clientFeedback('milestoneId'));
  }

  try {
    const response = await getApiClient().request({
      method: 'PUT',
      url: `/projects/${String(numericPmsId)}/milestones/${String(numericMilestoneId)}`,
      data: {
        name: payload.name,
        description: payload.description,
        startDate: payload.startDate,
        endDate: payload.endDate,
        statusColumnId: payload.statusColumnId,
      },
    });

    const enrichedRecord = extractFirstRecord(response.data) ?? toRecord(response.data);
    if (!enrichedRecord) {
      throw new Error(clientFeedback('milestoneUpdateEmpty'));
    }

    return normalizeMilestoneItem(enrichedRecord);
  } catch (error) {
    throw toRequestError(error, clientFeedback('updateMilestone'));
  }
}

export async function deletePmsProjectMilestone(
  pmsId: number,
  milestoneId: number,
): Promise<void> {
  const numericPmsId = Number(pmsId);
  const numericMilestoneId = Number(milestoneId);

  if (!Number.isFinite(numericPmsId) || numericPmsId <= 0) {
    throw new Error(clientFeedback('projectId'));
  }

  if (!Number.isFinite(numericMilestoneId) || numericMilestoneId <= 0) {
    throw new Error(clientFeedback('milestoneId'));
  }

  try {
    await deleteProjectMilestone(getApiClient(), {
      pathParams: {
        pmsId: numericPmsId,
        milestoneId: numericMilestoneId,
      },
    });
  } catch (error) {
    throw toRequestError(error, clientFeedback('deleteMilestone'));
  }
}

export type PmsTaskItem = {
  taskId: number;
  pmsId: number;
  creatorUserId?: string;
  type: string;
  statusColumnId?: number;
  statusColumnName?: string;
  priority: string;
  severity: string;
  title: string;
  description: string;
  assigneeId: string;
  commentCount?: number;
  milestoneId?: number;
  mrInfoSeq?: number;
  orderNo?: number;
  columnType?: PmsKanbanColumnType;
  lastMovedAt?: string;
  createdAt?: string;
  updatedAt?: string;
};

export type PmsMyProjectSummary = {
  projectCount: number;
  taskCount: number;
  tasks: PmsTaskItem[];
};

export type PmsKanbanColumnItem = {
  columnId: number;
  pmsId: number;
  name: string;
  columnType?: PmsKanbanColumnType;
  orderNo: number;
  wipLimit?: number;
  createdAt?: string;
  updatedAt?: string;
};

const normalizeTaskItem = (source: RawRecord): PmsTaskItem => {
  const statusColumnName =
    toText(source.statusColumnName)
    ?? toText(source.statusColumnNm)
    ?? toText(source.columnName)
    ?? toText(source.columnNm)
    ?? undefined;
  const columnType = normalizePmsKanbanColumnType(
    toText(source.columnType)
    ?? toText(source.statusColumnType)
    ?? toText(source.statusColumnTp),
  );

  return {
    taskId: toNumber(source.taskId) ?? 0,
    pmsId: toNumber(source.pmsId) ?? 0,
    creatorUserId:
      toText(source.creatorUserId)
      ?? toText(source.creator_user_id)
      ?? toText(source.createdByUserId)
      ?? toText(source.createdBy)
      ?? toText(source.createUserId)
      ?? toText(source.authorUserId)
      ?? undefined,
    type: toText(source.type) ?? 'TASK',
    statusColumnId: toNumber(source.statusColumnId),
    statusColumnName,
    priority: toText(source.priority) ?? '',
    severity: toText(source.severity) ?? '',
    title: toText(source.title) ?? '',
    description: toText(source.description) ?? '',
    assigneeId: toText(source.assigneeId) ?? '',
    commentCount: toNumber(source.commentCount),
    milestoneId: toNumber(source.milestoneId),
    mrInfoSeq: toNumber(source.mrInfoSeq),
    orderNo: toNumber(source.orderNo),
    columnType,
    lastMovedAt: toText(source.lastMovedAt) ?? undefined,
    createdAt: toText(source.createdAt) ?? undefined,
    updatedAt: toText(source.updatedAt) ?? undefined,
  };
};

const hasMyProjectSummaryShape = (source: RawRecord) => {
  return (
    typeof toNumber(source.projectCount) === 'number'
    || typeof toNumber(source.taskCount) === 'number'
    || Array.isArray(source.tasks)
  );
};

const extractMyProjectSummaryRecord = (source: unknown): RawRecord | undefined => {
  const direct = toRecord(source);
  if (direct && hasMyProjectSummaryShape(direct)) {
    return direct;
  }

  if (!direct) {
    return undefined;
  }

  for (const key of LIST_KEYS) {
    const nested = toRecord(direct[key]);
    if (!nested) {
      continue;
    }

    if (hasMyProjectSummaryShape(nested)) {
      return nested;
    }

    for (const nestedKey of LIST_KEYS) {
      const deepNested = toRecord(nested[nestedKey]);
      if (deepNested && hasMyProjectSummaryShape(deepNested)) {
        return deepNested;
      }
    }
  }

  return undefined;
};

const extractMyProjectTaskRecords = (source: RawRecord) => {
  const directTasks = toRecordArray(source.tasks);
  if (directTasks.length > 0 || Array.isArray(source.tasks)) {
    return directTasks;
  }

  for (const key of LIST_KEYS) {
    const nested = toRecord(source[key]);
    if (!nested) {
      continue;
    }

    const nestedTasks = toRecordArray(nested.tasks);
    if (nestedTasks.length > 0 || Array.isArray(nested.tasks)) {
      return nestedTasks;
    }
  }

  return [];
};

const normalizeMyProjectSummary = (source: RawRecord): PmsMyProjectSummary => {
  const tasks = extractMyProjectTaskRecords(source).map(normalizeTaskItem);

  return {
    projectCount: toNumber(source.projectCount) ?? 0,
    taskCount: toNumber(source.taskCount) ?? tasks.length,
    tasks,
  };
};

const normalizeKanbanColumnItem = (source: RawRecord): PmsKanbanColumnItem => {
  return {
    columnId: toNumber(source.columnId) ?? 0,
    pmsId: toNumber(source.pmsId) ?? 0,
    name: toText(source.name) ?? '',
    columnType: normalizePmsKanbanColumnType(toText(source.columnType)),
    orderNo: toNumber(source.orderNo) ?? 0,
    wipLimit: toNumber(source.wipLimit),
    createdAt: toText(source.createdAt) ?? undefined,
    updatedAt: toText(source.updatedAt) ?? undefined,
  };
};

export type CreatePmsTaskPayload = {
  pmsId: number;
  type: string;
  statusColumnId: number;
  priority?: string;
  title: string;
  description?: string;
  assigneeId?: string;
  milestoneId?: number;
  orderNo?: number;
};

export async function createPmsTask(
  payload: CreatePmsTaskPayload,
): Promise<PmsTaskItem> {
  const numericPmsId = Number(payload.pmsId);
  const numericStatusColumnId = Number(payload.statusColumnId);
  const title = toText(payload.title)?.trim();

  if (!Number.isFinite(numericPmsId) || numericPmsId <= 0) {
    throw new Error(clientFeedback('selectProject'));
  }

  if (!Number.isFinite(numericStatusColumnId) || numericStatusColumnId <= 0) {
    throw new Error(clientFeedback('selectStatus'));
  }

  if (!title) {
    throw new Error(clientFeedback('ticketName'));
  }

  const body: LegacyCreatePmsTaskRequestBody = {
    type: payload.type,
    statusColumnId: numericStatusColumnId,
    title,
  };

  if (payload.priority) {
    body.priority = payload.priority;
  }

  if (payload.description) {
    body.description = payload.description;
  }

  if (payload.assigneeId) {
    body.assigneeId = payload.assigneeId;
  }

  if (typeof payload.milestoneId === 'number' && Number.isFinite(payload.milestoneId) && payload.milestoneId > 0) {
    body.milestoneId = payload.milestoneId;
  }

  if (typeof payload.orderNo === 'number' && Number.isFinite(payload.orderNo) && payload.orderNo >= 0) {
    body.orderNo = payload.orderNo;
  }

  try {
    // The updated pms-sdk request type omits `orderNo`,
    // but the kanban/task create flows still depend on it.
    const response = await getApiClient().request({
      method: 'POST',
      url: `/projects/${String(numericPmsId)}/tasks`,
      data: body,
    });
    const responseData = response.data;

    const record = extractFirstRecord(responseData) ?? toRecord(responseData);
    if (!record) {
      return {
        taskId: 0,
        pmsId: numericPmsId,
        type: toText(payload.type) ?? 'TASK',
        statusColumnId: numericStatusColumnId,
        priority: toText(payload.priority) ?? '',
        severity: '',
        title,
        description: toText(payload.description) ?? '',
        assigneeId: toText(payload.assigneeId) ?? '',
        milestoneId: payload.milestoneId,
        orderNo: payload.orderNo,
      };
    }

    return normalizeTaskItem(record);
  } catch (error) {
    throw toRequestError(error, clientFeedback('createTicket'));
  }
}

export async function fetchPmsProjectTasks(
  pmsId: number,
  filters?: {
    assigneeId?: string;
    milestoneId?: number;
    taskTitle?: string;
  },
): Promise<PmsTaskItem[]> {
  const numericPmsId = Number(pmsId);
  if (!Number.isFinite(numericPmsId) || numericPmsId <= 0) {
    return [];
  }

  const taskTitle = toText(filters?.taskTitle)?.trim();

  try {
    const responseData = await listProjectTasks(getApiClient(), {
      pathParams: { pmsId: numericPmsId },
      query: {
        ...(filters?.assigneeId ? { assigneeId: filters.assigneeId } : {}),
        ...(typeof filters?.milestoneId === 'number' && Number.isFinite(filters.milestoneId)
          ? { milestoneId: filters.milestoneId }
          : {}),
        ...(taskTitle ? { taskTitle } : {}),
      },
    });

    const records = extractRecordArray(responseData);
    return records.map(normalizeTaskItem);
  } catch (error) {
    throw toRequestError(error, clientFeedback('tickets'));
  }
}

export async function fetchPmsProjectMyTasks(
  pmsId: number,
  filters?: {
    type?: string;
    priority?: string;
    severity?: string;
    projectName?: string;
    taskTitle?: string;
    statusColumnId?: number;
    milestoneId?: number;
  },
): Promise<PmsTaskItem[]> {
  const numericPmsId = Number(pmsId);
  if (!Number.isFinite(numericPmsId) || numericPmsId <= 0) {
    return [];
  }

  const taskTitle = toText(filters?.taskTitle)?.trim();
  const projectName = toText(filters?.projectName)?.trim();

  try {
    const responseData = await listMyProjectTasks(getApiClient(), {
      pathParams: { pmsId: numericPmsId },
      query: {
        ...(filters?.type ? { type: filters.type } : {}),
        ...(filters?.priority ? { priority: filters.priority } : {}),
        ...(filters?.severity ? { severity: filters.severity } : {}),
        ...(projectName ? { projectName } : {}),
        ...(taskTitle ? { taskTitle } : {}),
        ...(typeof filters?.statusColumnId === 'number' && Number.isFinite(filters.statusColumnId)
          ? { statusColumnId: filters.statusColumnId }
          : {}),
        ...(typeof filters?.milestoneId === 'number' && Number.isFinite(filters.milestoneId)
          ? { milestoneId: filters.milestoneId }
          : {}),
      },
    });

    const records = extractRecordArray(responseData);
    return records.map(normalizeTaskItem);
  } catch (error) {
    throw toRequestError(error, clientFeedback('myTickets'));
  }
}

export async function fetchPmsMyProjectSummary(
  filters?: {
    type?: string;
    priority?: string;
    severity?: string;
    projectName?: string;
    taskTitle?: string;
    statusColumnId?: number;
    milestoneId?: number;
  },
): Promise<PmsMyProjectSummary> {
  const taskTitle = toText(filters?.taskTitle)?.trim();
  const projectName = toText(filters?.projectName)?.trim();

  try {
    const responseData = await getMyProjectSummary(getApiClient(), {
      pathParams: {},
      query: {
        ...(filters?.type ? { type: filters.type } : {}),
        ...(filters?.priority ? { priority: filters.priority } : {}),
        ...(filters?.severity ? { severity: filters.severity } : {}),
        ...(projectName ? { projectName } : {}),
        ...(taskTitle ? { taskTitle } : {}),
        ...(typeof filters?.statusColumnId === 'number' && Number.isFinite(filters.statusColumnId)
          ? { statusColumnId: filters.statusColumnId }
          : {}),
        ...(typeof filters?.milestoneId === 'number' && Number.isFinite(filters.milestoneId)
          ? { milestoneId: filters.milestoneId }
          : {}),
      },
    });

    const record = extractMyProjectSummaryRecord(responseData);
    if (!record) {
      throw new Error(clientFeedback('myProjectsEmpty'));
    }

    return normalizeMyProjectSummary(record);
  } catch (error) {
    throw toRequestError(error, clientFeedback('myProjects'));
  }
}

export async function fetchPmsProjectTaskDetail(
  pmsId: number,
  taskId: number,
): Promise<PmsTaskItem> {
  const numericPmsId = Number(pmsId);
  const numericTaskId = Number(taskId);

  if (!Number.isFinite(numericPmsId) || numericPmsId <= 0) {
    throw new Error(clientFeedback('projectId'));
  }

  if (!Number.isFinite(numericTaskId) || numericTaskId <= 0) {
    throw new Error(clientFeedback('ticketId'));
  }

  try {
    const responseData = await getProjectTask(getApiClient(), {
      pathParams: {
        pmsId: numericPmsId,
        taskId: numericTaskId,
      },
    });

    const record = extractFirstRecord(responseData) ?? toRecord(responseData);
    if (!record) {
      throw new Error(clientFeedback('ticketEmpty'));
    }

    return normalizeTaskItem(record);
  } catch (error) {
    throw toRequestError(error, clientFeedback('ticketDetails'));
  }
}

export async function fetchPmsTaskDetailByTaskId(
  taskId: number,
): Promise<PmsTaskItem> {
  const numericTaskId = Number(taskId);

  if (!Number.isFinite(numericTaskId) || numericTaskId <= 0) {
    throw new Error(clientFeedback('ticketId'));
  }

  try {
    const responseData = await getTask(getApiClient(), {
      pathParams: {
        taskId: numericTaskId,
      },
    });

    const record = extractFirstRecord(responseData) ?? toRecord(responseData);
    if (!record) {
      throw new Error(clientFeedback('ticketEmpty'));
    }

    return normalizeTaskItem(record);
  } catch (error) {
    throw toRequestError(error, clientFeedback('ticketDetails'));
  }
}

export type UpdatePmsTaskPayload = {
  pmsId: number;
  taskId: number;
  type?: string;
  statusColumnId?: number;
  priority?: string;
  title?: string;
  description?: string;
  assigneeId?: string;
  milestoneId?: number | null;
  orderNo?: number;
  lastMovedAt?: string;
};

export async function updatePmsTask(
  payload: UpdatePmsTaskPayload,
): Promise<PmsTaskItem> {
  const numericPmsId = Number(payload.pmsId);
  const numericTaskId = Number(payload.taskId);

  if (!Number.isFinite(numericPmsId) || numericPmsId <= 0) {
    throw new Error(clientFeedback('projectId'));
  }

  if (!Number.isFinite(numericTaskId) || numericTaskId <= 0) {
    throw new Error(clientFeedback('ticketId'));
  }

  try {
    const response = await getApiClient().request({
      method: 'PUT',
      url: `/projects/${String(numericPmsId)}/tasks/${String(numericTaskId)}`,
      data: {
        type: payload.type,
        statusColumnId: payload.statusColumnId,
        priority: payload.priority,
        title: payload.title,
        description: payload.description,
        assigneeId: payload.assigneeId,
        milestoneId: payload.milestoneId,
        orderNo: payload.orderNo,
        lastMovedAt: payload.lastMovedAt,
      },
    });

    const record = extractFirstRecord(response.data) ?? toRecord(response.data);
    if (!record) {
      throw new Error(clientFeedback('ticketUpdateEmpty'));
    }

    return normalizeTaskItem(record);
  } catch (error) {
    throw toRequestError(error, clientFeedback('updateTicket'));
  }
}

export async function deletePmsTask(
  pmsId: number,
  taskId: number,
): Promise<void> {
  const numericPmsId = Number(pmsId);
  const numericTaskId = Number(taskId);

  if (!Number.isFinite(numericPmsId) || numericPmsId <= 0) {
    throw new Error(clientFeedback('projectId'));
  }

  if (!Number.isFinite(numericTaskId) || numericTaskId <= 0) {
    throw new Error(clientFeedback('ticketId'));
  }

  try {
    await deleteProjectTask(getApiClient(), {
      pathParams: {
        pmsId: numericPmsId,
        taskId: numericTaskId,
      },
    });
  } catch (error) {
    throw toRequestError(error, clientFeedback('deleteTicket'));
  }
}

export type MovePmsTaskPayload = {
  pmsId: number;
  taskId: number;
  toColumnId: number;
  orderNo: number;
};

export async function movePmsTask(
  payload: MovePmsTaskPayload,
): Promise<void> {
  const numericPmsId = Number(payload.pmsId);
  const numericTaskId = Number(payload.taskId);
  const numericToColumnId = Number(payload.toColumnId);
  const numericOrderNo = Number(payload.orderNo);

  if (!Number.isFinite(numericPmsId) || numericPmsId <= 0) {
    throw new Error(clientFeedback('projectId'));
  }

  if (!Number.isFinite(numericTaskId) || numericTaskId <= 0) {
    throw new Error(clientFeedback('ticketId'));
  }

  if (!Number.isFinite(numericToColumnId) || numericToColumnId <= 0) {
    throw new Error(clientFeedback('boardId'));
  }

  if (!Number.isFinite(numericOrderNo) || numericOrderNo < 0) {
    throw new Error(clientFeedback('ticketOrder'));
  }

  try {
    await moveProjectTask(getApiClient(), {
      pathParams: {
        pmsId: numericPmsId,
        taskId: numericTaskId,
      },
      body: {
        toColumnId: numericToColumnId,
        orderNo: numericOrderNo,
      },
    });
  } catch (error) {
    throw toRequestError(error, clientFeedback('moveTicket'));
  }
}

export async function fetchPmsProjectColumns(
  pmsId: number,
): Promise<PmsKanbanColumnItem[]> {
  const numericPmsId = Number(pmsId);
  if (!Number.isFinite(numericPmsId) || numericPmsId <= 0) {
    return [];
  }

  try {
    const responseData = await listProjectColumns(getApiClient(), {
      pathParams: { pmsId: numericPmsId },
    });

    const records = extractRecordArray(responseData);
    const columns = records.map(normalizeKanbanColumnItem);
    return [...columns].sort((left, right) => left.orderNo - right.orderNo);
  } catch (error) {
    throw toRequestError(error, clientFeedback('ticketColumns'));
  }
}

export type CreatePmsProjectColumnPayload = {
  pmsId: number;
  name: string;
  columnType?: PmsKanbanColumnType;
  orderNo?: number;
  wipLimit?: number;
};

export async function createPmsProjectColumn(
  payload: CreatePmsProjectColumnPayload,
): Promise<PmsKanbanColumnItem> {
  const numericPmsId = Number(payload.pmsId);
  const name = toText(payload.name)?.trim();

  if (!Number.isFinite(numericPmsId) || numericPmsId <= 0 || !name) {
    throw new Error(clientFeedback('boardFields'));
  }

  const body: {
    name: string;
    columnType?: PmsKanbanColumnType;
    orderNo?: number;
    wipLimit?: number;
  } = {
    name,
  };

  if (payload.columnType) {
    body.columnType = payload.columnType;
  }

  if (typeof payload.orderNo === 'number' && Number.isFinite(payload.orderNo)) {
    body.orderNo = payload.orderNo;
  }

  if (typeof payload.wipLimit === 'number' && Number.isFinite(payload.wipLimit)) {
    body.wipLimit = payload.wipLimit;
  }

  try {
    const responseData = await createProjectColumn(getApiClient(), {
      pathParams: { pmsId: numericPmsId },
      body,
    });

    const record = extractFirstRecord(responseData) ?? toRecord(responseData);
    if (!record) {
      return {
        columnId: 0,
        pmsId: numericPmsId,
        name,
        columnType: payload.columnType,
        orderNo: payload.orderNo ?? 0,
        wipLimit: payload.wipLimit,
      };
    }

    return normalizeKanbanColumnItem(record);
  } catch (error) {
    throw toRequestError(error, clientFeedback('createBoard'));
  }
}
