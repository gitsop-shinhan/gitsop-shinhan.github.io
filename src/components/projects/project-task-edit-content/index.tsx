'use client';

import { useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import ProjectTaskCreateScreen from '@/components/projects/project-task-create-screen';
import { createProjectTaskCreateScreenActions } from '@/components/projects/project-task-create-screen/actions';
import type {
  ProjectTaskCreateFormValues,
  ProjectTaskCreateOption,
  ProjectTaskCreateScreenData,
} from '@/components/projects/project-task-create-screen/types';
import {
  normalizePmsAssigneeField,
  toNumberOrUndefined,
  toTrimmedText,
} from '@/lib/projects/pms-form-helpers';
import {
  buildPmsTaskAssigneeOptions,
  buildPmsTaskColumnOptions,
  buildPmsTaskPriorityCodeOptions,
  buildPmsTaskProjectOptions,
  buildPmsTaskTypeOptions,
} from '@/lib/projects/pms-task-options';
import {
  buildResolvedUserMapsById,
  resolveProfilesByUserIds,
} from '@/lib/utils/user-profile-avatar';
import {
  fetchPmsProjectColumns,
  fetchPmsProjectMembers,
  fetchPmsProjects,
  updatePmsTask,
} from '@/services/pms-api';
import { normalizeProjectTaskTypeCode } from '@/lib/projects/task-type';
import { PMS_NAME_MAX_LENGTH, isNameOverMaxLength } from '@/lib/projects/name-length';

type ProjectTaskEditContentProps = {
  taskId: number;
  initialValues?: Partial<ProjectTaskCreateFormValues>;
  onCancel?: () => Promise<void> | void;
  onSuccess?: () => Promise<void> | void;
  onRegisterCancelHandler?: (handler: (() => void) | null) => void;
};

export default function ProjectTaskEditContent({
  taskId,
  initialValues,
  onCancel,
  onSuccess,
  onRegisterCancelHandler,
}: ProjectTaskEditContentProps) {
  const queryClient = useQueryClient();
  const tTask = useTranslations('repository.projectPage.taskList');
  const tCreate = useTranslations('repository.projectPage.taskCreate');
  const tEdit = useTranslations('repository.projectPage.taskEdit');
  const tCommon = useTranslations('common');
  const initialProjectId = toNumberOrUndefined(initialValues?.projectId);
  const [selectedProjectId, setSelectedProjectId] = useState<number | undefined>(initialProjectId);

  const projectsQuery = useQuery({
    queryKey: ['pms-projects', 'task-edit'],
    queryFn: async () => fetchPmsProjects(),
    staleTime: 0,
  });

  const projectColumnQuery = useQuery({
    queryKey: ['pms-project-columns', selectedProjectId, 'task-edit'],
    queryFn: async () => fetchPmsProjectColumns(selectedProjectId ?? 0),
    enabled: typeof selectedProjectId === 'number' && selectedProjectId > 0,
    staleTime: 0,
  });

  const projectMemberQuery = useQuery({
    queryKey: ['pms-project-members', selectedProjectId, 'task-edit'],
    queryFn: async () => fetchPmsProjectMembers(selectedProjectId ?? 0),
    enabled: typeof selectedProjectId === 'number' && selectedProjectId > 0,
    staleTime: 0,
  });

  const memberUserIds = useMemo(
    () => Array.from(new Set((projectMemberQuery.data ?? []).map((member) => member.userId).filter(Boolean))),
    [projectMemberQuery.data],
  );

  const userDetailsQuery = useQuery({
    queryKey: ['mgnt-users', 'task-edit-members', selectedProjectId, memberUserIds],
    queryFn: async () => resolveProfilesByUserIds(memberUserIds),
    enabled: typeof selectedProjectId === 'number' && selectedProjectId > 0 && memberUserIds.length > 0,
    staleTime: 0,
  });

  const displayNameByUserId = useMemo(() => {
    return buildResolvedUserMapsById(userDetailsQuery.data ?? new Map()).displayNameByUserId;
  }, [userDetailsQuery.data]);

  const projectOptions = useMemo<ProjectTaskCreateOption[]>(() => {
    return buildPmsTaskProjectOptions(projectsQuery.data ?? []);
  }, [projectsQuery.data]);

  const progressStatusOptions = useMemo<ProjectTaskCreateOption[]>(() => {
    return buildPmsTaskColumnOptions(projectColumnQuery.data ?? []);
  }, [projectColumnQuery.data]);

  const assigneeOptions = useMemo<ProjectTaskCreateOption[]>(() => {
    return buildPmsTaskAssigneeOptions(projectMemberQuery.data ?? [], {
      includeRole: true,
      displayNameByUserId,
    });
  }, [displayNameByUserId, projectMemberQuery.data]);

  const taskTypeOptions = useMemo<ProjectTaskCreateOption[]>(() => {
    return buildPmsTaskTypeOptions(tTask);
  }, [tTask]);

  const priorityOptions = useMemo<ProjectTaskCreateOption[]>(() => {
    return buildPmsTaskPriorityCodeOptions(tTask);
  }, [tTask]);

  const data = useMemo<ProjectTaskCreateScreenData>(() => {
    return {
      breadcrumbItems: [],
      title: tEdit('title'),
      description: '',
      projectOptions,
      taskTypeOptions,
      progressStatusOptions,
      priorityOptions,
      assigneeOptions,
      initialValues,
      disableProjectSelection: true,
      enableMultipleAssignees: true,
      requireSubmitConfirm: true,
      submitButtonLabel: tCommon('save'),
      submitConfirmTitle: tEdit('messages.confirmTitle'),
      submitConfirmDescription: tEdit('messages.confirmDescription'),
      submitConfirmOkText: tEdit('messages.confirmOkText'),
      submitSuccessMessage: tEdit('messages.submitSuccess'),
      submitFailedMessage: tEdit('messages.submitFailed'),
    };
  }, [
    assigneeOptions,
    initialValues,
    priorityOptions,
    progressStatusOptions,
    projectOptions,
    tCommon,
    tEdit,
    taskTypeOptions,
  ]);

  const actions = useMemo(() => {
    return createProjectTaskCreateScreenActions({
      onCancel: async () => {
        await onCancel?.();
      },
      onSuccess: async () => {
        await onSuccess?.();
      },
      onProjectChange: async (projectId?: string) => {
        setSelectedProjectId(toNumberOrUndefined(projectId));
      },
      onSubmit: async (values: ProjectTaskCreateFormValues) => {
        const pmsId = toNumberOrUndefined(values.projectId ?? initialValues?.projectId);
        if (!pmsId) {
          throw new Error(tCreate('validation.projectRequired'));
        }

        const statusColumnId = toNumberOrUndefined(values.progressStatus);
        if (!statusColumnId) {
          throw new Error(tCreate('validation.progressStatusRequired'));
        }

        const taskName = toTrimmedText(values.taskName);
        if (!taskName) {
          throw new Error(tCreate('validation.taskNameRequired'));
        }

        if (isNameOverMaxLength(taskName, PMS_NAME_MAX_LENGTH)) {
          throw new Error(tCreate('validation.taskNameMaxLength'));
        }

        await updatePmsTask({
          pmsId,
          taskId,
          type: normalizeProjectTaskTypeCode(values.taskType),
          statusColumnId,
          priority: toTrimmedText(values.priority)?.toUpperCase() ?? '',
          title: taskName,
          description: values.description?.trim() ?? '',
          assigneeId: normalizePmsAssigneeField(values.assigneeId, ''),
        });

        await Promise.all([
          queryClient.invalidateQueries({ queryKey: ['pms-project-tasks', pmsId] }),
          queryClient.invalidateQueries({ queryKey: ['pms-project-task-detail', pmsId, taskId] }),
        ]);
      },
    });
  }, [initialValues?.projectId, onCancel, onSuccess, queryClient, tCreate, taskId]);

  return (
    <ProjectTaskCreateScreen
      data={data}
      actions={actions}
      variant='drawer'
      onRegisterCancelHandler={onRegisterCancelHandler}
    />
  );
}
