'use client';

import { useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import ProjectTaskCreateScreen from '@/components/projects/project-task-create-screen';
import { createProjectTaskCreateScreenActions } from '@/components/projects/project-task-create-screen/actions';
import type {
  ProjectTaskCreateFormValues,
  ProjectTaskCreateOption,
  ProjectTaskCreateScreenData,
} from '@/components/projects/project-task-create-screen/types';
import { buildPmsTaskListPath } from '@/lib/projects/pms-ticket-route';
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
  createPmsTask,
  fetchPmsProjectColumns,
  fetchPmsProjectMembers,
  fetchPmsProjects,
} from '@/services/pms-api';
import { normalizeProjectTaskTypeCode } from '@/lib/projects/task-type';
import { PMS_NAME_MAX_LENGTH, isNameOverMaxLength } from '@/lib/projects/name-length';

type ProjectTaskCreateContentProps = {
  variant?: 'page' | 'drawer';
  initialValues?: Partial<ProjectTaskCreateFormValues>;
  onCancel?: () => Promise<void> | void;
  onSuccess?: () => Promise<void> | void;
  onRegisterCancelHandler?: (handler: (() => void) | null) => void;
};

export default function ProjectTaskCreateContent({
  variant = 'page',
  initialValues,
  onCancel,
  onSuccess,
  onRegisterCancelHandler,
}: ProjectTaskCreateContentProps) {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const tNav = useTranslations('nav');
  const tTask = useTranslations('repository.projectPage.taskList');
  const tCreate = useTranslations('repository.projectPage.taskCreate');
  const initialProjectId = toNumberOrUndefined(initialValues?.projectId);
  const [selectedProjectId, setSelectedProjectId] = useState<number | undefined>(initialProjectId);

  const organizationCode = params.organizationCode as string;

  const projectsQuery = useQuery({
    queryKey: ['pms-projects', 'task-create'],
    queryFn: async () => fetchPmsProjects(),
    staleTime: 0,
  });

  const projectColumnQuery = useQuery({
    queryKey: ['pms-project-columns', selectedProjectId, 'task-create'],
    queryFn: async () => fetchPmsProjectColumns(selectedProjectId ?? 0),
    enabled: typeof selectedProjectId === 'number' && selectedProjectId > 0,
    staleTime: 0,
  });

  const projectMemberQuery = useQuery({
    queryKey: ['pms-project-members', selectedProjectId, 'task-create'],
    queryFn: async () => fetchPmsProjectMembers(selectedProjectId ?? 0),
    enabled: typeof selectedProjectId === 'number' && selectedProjectId > 0,
    staleTime: 0,
  });

  const memberUserIds = useMemo(
    () => Array.from(new Set((projectMemberQuery.data ?? []).map((member) => member.userId).filter(Boolean))),
    [projectMemberQuery.data],
  );

  const userDetailsQuery = useQuery({
    queryKey: ['mgnt-users', 'task-create-members', selectedProjectId, memberUserIds],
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
      breadcrumbItems: variant === 'page'
        ? [
          {
            label: tNav('projects'),
            href: `/og/${organizationCode}/projects`,
          },
          {
            label: tTask('title'),
            href: `/og/${organizationCode}/projects/tasks`,
          },
          { label: tCreate('title') },
        ]
        : [],
      title: tCreate('title'),
      description: tCreate('description'),
      projectOptions,
      taskTypeOptions,
      progressStatusOptions,
      priorityOptions,
      assigneeOptions,
      enableMultipleAssignees: true,
      matchMrApproverExperience: true,
      requireSubmitConfirm: false,
      initialValues,
      submitSuccessMessage: tTask('detailActivity.created'),
    };
  }, [
    assigneeOptions,
    initialValues,
    organizationCode,
    priorityOptions,
    progressStatusOptions,
    projectOptions,
    tCreate,
    tNav,
    tTask,
    taskTypeOptions,
    variant,
  ]);

  const actions = useMemo(() => {
    return createProjectTaskCreateScreenActions({
      onCancel: async () => {
        if (onCancel) {
          await onCancel();
          return;
        }

        router.push(buildPmsTaskListPath(organizationCode));
      },
      onSuccess: async () => {
        if (onSuccess) {
          await onSuccess();
          return;
        }

        router.push(buildPmsTaskListPath(organizationCode, { toast: 'created' }));
      },
      onProjectChange: async (projectId?: string) => {
        setSelectedProjectId(toNumberOrUndefined(projectId));
      },
      onSubmit: async (values: ProjectTaskCreateFormValues) => {
        const pmsId = toNumberOrUndefined(values.projectId);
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

        await createPmsTask({
          pmsId,
          type: normalizeProjectTaskTypeCode(values.taskType),
          statusColumnId,
          priority: toTrimmedText(values.priority)?.toUpperCase(),
          title: taskName,
          description: toTrimmedText(values.description),
          assigneeId: normalizePmsAssigneeField(values.assigneeId, undefined),
        });

        await Promise.all([
          queryClient.invalidateQueries({ queryKey: ['pms-task-list'] }),
          queryClient.invalidateQueries({ queryKey: ['pms-project-tasks', pmsId] }),
        ]);
      },
    });
  }, [onCancel, onSuccess, organizationCode, queryClient, router, tCreate]);

  return (
    <ProjectTaskCreateScreen
      data={data}
      actions={actions}
      variant={variant}
      onRegisterCancelHandler={onRegisterCancelHandler}
    />
  );
}
