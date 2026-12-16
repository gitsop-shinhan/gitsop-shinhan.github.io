'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import {
  Button,
  Drawer,
  Form,
  Input,
  Result,
  Select,
} from 'antd';
import { CloseOutlined, DeleteOutlined, EditOutlined } from '@/components/common/icons';
import TicketDetailContent from '@/components/projects/project-milestone-ticket-detail-screen/TicketDetailContent';
import type { ProjectMilestoneTicketFormValues } from '@/components/projects/project-milestone-ticket-form-screen/types';
import { BasicModal } from '@/components/layout';
import { PROJECT_SIDE_PANEL_DRAWER_GUTTER_PX, projectSidePanelDrawerSize } from '@/lib/constants/drawer';
import { PMS_NAME_MAX_LENGTH, isNameOverMaxLength } from '@/lib/projects/name-length';
import { useTranslations } from 'next-intl';
import type { ProjectTicketDetailCommentPayload, ProjectTicketDetailPanelData } from './types';
import { useTicketDetailActivityComposer } from './use-ticket-detail-activity-composer';
import styles from '@/components/projects/project-milestone-browser-screen/project-milestone-browser-screen.module.css';

type TicketDetailEditFormValues = {
  title: string;
  description?: string;
  ticketType?: ProjectMilestoneTicketFormValues['ticketType'];
  progressStatus?: ProjectMilestoneTicketFormValues['progressStatus'];
  priority?: ProjectMilestoneTicketFormValues['priority'];
  assigneeIds?: string[];
};

const normalizeAssigneeIds = (value?: string[]) => {
  return Array.from(new Set((value ?? []).map((item) => item.trim()).filter(Boolean)));
};

const serializeTicketDetailEditValues = (values: Partial<TicketDetailEditFormValues>) => {
  return JSON.stringify({
    title: values.title?.trim() ?? '',
    description: values.description ?? '',
    ticketType: values.ticketType ?? '',
    progressStatus: values.progressStatus ?? '',
    priority: values.priority ?? '',
    assigneeIds: [...normalizeAssigneeIds(values.assigneeIds)].sort(),
  });
};

type ProjectTicketDetailPanelProps = {
  isBoard?: boolean;
  panel: ProjectTicketDetailPanelData;
  rootStyle: CSSProperties;
  isEditing: boolean;
  isSubmittingEdit: boolean;
  onDirtyChange: (dirty: boolean) => void;
  onClose: () => void;
  onStartEdit: (ticketId: string) => void;
  onCancelEdit: () => void;
  onSubmitEdit: (values: ProjectMilestoneTicketFormValues) => Promise<void>;
  onAddComment?: (payload: ProjectTicketDetailCommentPayload) => Promise<void>;
  onOpenMilestone: (milestoneId: string) => void;
  onOpenMergeRequest?: (mergeRequestId: string) => void;
  onRequestDelete?: () => void;
  isDeleteConfirmOpen?: boolean;
  isDeleting?: boolean;
  onCancelDelete?: () => void;
  onConfirmDelete?: () => void;
  deleteConfirmTitle?: string;
  deleteConfirmDescription?: string;
  deleteConfirmOkText?: string;
};

export default function ProjectTicketDetailPanel({
  isBoard = false,
  panel,
  rootStyle,
  isEditing,
  isSubmittingEdit,
  onDirtyChange,
  onClose,
  onStartEdit,
  onCancelEdit,
  onSubmitEdit,
  onAddComment,
  onOpenMilestone,
  onOpenMergeRequest,
  onRequestDelete,
  isDeleteConfirmOpen,
  isDeleting,
  onCancelDelete,
  onConfirmDelete,
  deleteConfirmTitle,
  deleteConfirmDescription,
  deleteConfirmOkText,
}: ProjectTicketDetailPanelProps) {
  const [form] = Form.useForm<TicketDetailEditFormValues>();
  const watchedFormValues = Form.useWatch([], form);
  const initialFormSignatureRef = useRef('');
  const tCommon = useTranslations('common');
  const tForm = useTranslations('repository.projectPage.milestoneTicketForm');
  const tEdit = useTranslations('repository.projectPage.milestoneTicketEdit');
  const canEdit = Boolean(panel.editForm);
  const activityComposer = useTicketDetailActivityComposer({
    enabled: typeof onAddComment === 'function',
    onSubmitComment: onAddComment,
  });

  useEffect(() => {
    if (!isEditing || !panel.editForm) {
      return;
    }

    form.setFieldsValue({
      title: panel.editForm.title,
      description: panel.editForm.description,
      ticketType: panel.editForm.ticketType,
      progressStatus: panel.editForm.progressStatus,
      priority: panel.editForm.priority,
      assigneeIds: panel.editForm.assigneeIds,
    });
    initialFormSignatureRef.current = serializeTicketDetailEditValues({
      title: panel.editForm.title,
      description: panel.editForm.description,
      ticketType: panel.editForm.ticketType,
      progressStatus: panel.editForm.progressStatus,
      priority: panel.editForm.priority,
      assigneeIds: panel.editForm.assigneeIds,
    });
    onDirtyChange(false);
  }, [form, isEditing, onDirtyChange, panel.editForm]);

  useEffect(() => {
    if (!isEditing || !panel.editForm) {
      onDirtyChange(false);
      return;
    }

    const currentSignature = serializeTicketDetailEditValues({
      title: watchedFormValues?.title,
      description: watchedFormValues?.description,
      ticketType: watchedFormValues?.ticketType,
      progressStatus: watchedFormValues?.progressStatus,
      priority: watchedFormValues?.priority,
      assigneeIds: watchedFormValues?.assigneeIds,
    });

    onDirtyChange(currentSignature !== initialFormSignatureRef.current);
  }, [isEditing, onDirtyChange, panel.editForm, watchedFormValues]);

  const handleSubmit = async (values: TicketDetailEditFormValues) => {
    await onSubmitEdit({
      title: values.title.trim(),
      description: values.description ?? '',
      ticketType: values.ticketType,
      progressStatus: values.progressStatus,
      priority: values.priority,
      assigneeIds: normalizeAssigneeIds(values.assigneeIds),
    });
  };

  const closeButton = isBoard ? (
    <button type="button" className={styles.ticketDetailCloseButton} aria-label={tCommon('close')} onClick={onClose}>
      <CloseOutlined />
    </button>
  ) : (
    <Button
      shape="circle"
      className={styles.ticketDetailCloseButton}
      icon={<CloseOutlined />}
      aria-label={tCommon('close')}
      onClick={onClose}
    />
  );

  return (
    <>
      <Drawer
        open
        size={isBoard ? `min(1220px, calc(100vw - ${PROJECT_SIDE_PANEL_DRAWER_GUTTER_PX}px))` : projectSidePanelDrawerSize}
        title={null}
        extra={isBoard ? closeButton : undefined}
        styles={isBoard ? {
          header: { flex: '0 0 64px', padding: '25px 24px 16px', borderColor: 'var(--kanban-border-secondary)' },
          body: { padding: 0 },
          section: { borderRadius: '12px 0 0 12px', background: 'var(--kanban-page-bg)' },
          wrapper: { borderRadius: '12px 0 0 12px', boxShadow: 'var(--kanban-shadow)' },
        } : undefined}
        closable={false}
        mask={false}
        destroyOnHidden
        rootStyle={rootStyle}
        className={isBoard ? styles.boardTicketDrawer : styles.ticketDetailDrawer}
        onClose={onClose}
      >
        {isEditing ? (
          panel.editForm ? (
            <Form<TicketDetailEditFormValues>
              form={form}
              layout='vertical'
              className={styles.ticketDetailEditForm}
              onFinish={handleSubmit}
            >
              <div className={styles.ticketDetailHeader}>
                <div className={styles.ticketDetailHeaderText}>
                  <h3 className={styles.ticketDetailEditTitle}>{tEdit('title')}</h3>
                  <p className={styles.ticketDetailEditDescription}>{tEdit('description')}</p>
                </div>

                {!isBoard && <div className={styles.ticketDetailHeaderActions}>{closeButton}</div>}
              </div>

              <Form.Item label={tForm('fields.project')}>
                <Input value={panel.editForm.projectLabel} readOnly />
              </Form.Item>

              <Form.Item
                name='title'
                label={tForm('fields.title')}
                rules={[
                  { required: true, message: tForm('validation.titleRequired') },
                  { whitespace: true, message: tForm('validation.titleRequired') },
                  {
                    validator: async (_, value) => {
                      if (typeof value !== 'string' || value.length === 0) {
                        return;
                      }

                      if (isNameOverMaxLength(value, PMS_NAME_MAX_LENGTH)) {
                        throw new Error(tForm('validation.titleMaxLength'));
                      }
                    },
                  },
                ]}
              >
                <Input placeholder={tForm('placeholders.title')} />
              </Form.Item>

              <Form.Item
                name='description'
                label={tForm('fields.description')}
              >
                <Input.TextArea rows={5} placeholder={tForm('placeholders.description')} />
              </Form.Item>

              <Form.Item
                name='ticketType'
                label={tForm('fields.ticketType')}
                rules={[{ required: true, message: tForm('validation.ticketTypeRequired') }]}
              >
                <Select
                  options={panel.editForm.ticketTypeOptions.map((option) => ({
                    value: option.value,
                    label: option.label,
                  }))}
                  placeholder={tForm('placeholders.ticketType')}
                />
              </Form.Item>

              <div className={styles.ticketDetailEditGrid}>
                <Form.Item
                  name='progressStatus'
                  label={tForm('fields.progressStatus')}
                  rules={[{ required: true, message: tForm('validation.progressStatusRequired') }]}
                >
                  <Select
                    options={panel.editForm.progressStatusOptions.map((option) => ({
                      value: option.value,
                      label: option.label,
                    }))}
                    placeholder={tForm('placeholders.progressStatus')}
                  />
                </Form.Item>

                <Form.Item
                  name='priority'
                  label={tForm('fields.priority')}
                >
                  <Select
                    options={panel.editForm.priorityOptions.map((option) => ({
                      value: option.value,
                      label: option.label,
                    }))}
                    placeholder={tForm('placeholders.priority')}
                  />
                </Form.Item>
              </div>

              <Form.Item
                name='assigneeIds'
                label={tForm('fields.assignee')}
              >
                <Select
                  mode='multiple'
                  allowClear
                  showSearch
                  options={panel.editForm.assigneeOptions.map((option) => ({
                    value: option.value,
                    label: option.label,
                  }))}
                  placeholder={tForm('placeholders.assignee')}
                />
              </Form.Item>

              <div className={styles.ticketDetailEditActions}>
                <Button onClick={onCancelEdit}>
                  {tCommon('cancel')}
                </Button>
                <Button
                  type='primary'
                  loading={isSubmittingEdit}
                  onClick={() => {
                    form.submit();
                  }}
                >
                  {tEdit('submitButtonLabel')}
                </Button>
              </div>
            </Form>
          ) : (
            <Result status='error' title={tEdit('notFound')} />
          )
        ) : (
          <TicketDetailContent
            panel={panel}
            isBoard={isBoard}
            activityComposer={{
              showComposer: activityComposer.showComposer,
              draft: activityComposer.draft,
              activeThreadId: activityComposer.activeThreadId,
              canSubmit: activityComposer.canSubmit,
              focusComposerSignal: activityComposer.focusComposerSignal || undefined,
              onDraftChange: activityComposer.handleDraftChange,
              onSubmit: activityComposer.handleSubmit,
              onReply: activityComposer.handleReply,
              onCancel: activityComposer.handleCancel,
            }}
            headerActions={(
              <>
                <Button
                  icon={isBoard ? undefined : <EditOutlined />}
                  disabled={!canEdit}
                  onClick={() => {
                    onStartEdit(panel.ticketId);
                  }}
                >
                  {panel.editButtonLabel}
                </Button>
                {onRequestDelete ? (
                  <Button
                    danger
                    icon={isBoard ? undefined : <DeleteOutlined />}
                    onClick={onRequestDelete}
                  >
                    {tCommon('delete')}
                  </Button>
                ) : null}
                {!isBoard && closeButton}
              </>
            )}
            onOpenMilestone={panel.canOpenLinkedMilestone ? onOpenMilestone : undefined}
            onOpenMergeRequest={onOpenMergeRequest}
          />
        )}
      </Drawer>

      {onRequestDelete && onCancelDelete && onConfirmDelete ? (
        <BasicModal
          open={Boolean(isDeleteConfirmOpen)}
          title={deleteConfirmTitle ?? tCommon('delete')}
          zIndex={1600}
          onCancel={onCancelDelete}
          maskClosable={false}
          footer={(
            <>
              <BasicModal.CancelButton key='cancel' onClick={onCancelDelete}>
                {tCommon('cancel')}
              </BasicModal.CancelButton>
              <BasicModal.ConfirmButton
                key='delete'
                loading={Boolean(isDeleting)}
                disabled={Boolean(isDeleting)}
                onClick={onConfirmDelete}
              >
                {deleteConfirmOkText ?? tCommon('delete')}
              </BasicModal.ConfirmButton>
            </>
          )}
        >
          {deleteConfirmDescription ?? panel.title}
        </BasicModal>
      ) : null}
    </>
  );
}
