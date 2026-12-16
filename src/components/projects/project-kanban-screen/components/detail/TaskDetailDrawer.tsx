'use client';

import { useEffect, useState, type CSSProperties } from 'react';
import { useTranslations } from 'next-intl';
import type { ProjectMilestoneTicketFormValues } from '@/components/projects/project-milestone-ticket-form-screen/types';
import ProjectTicketDetailPanel from '@/components/projects/project-ticket-detail-panel';
import type { ProjectTicketDetailCommentPayload } from '@/components/projects/project-ticket-detail-panel/types';
import { BasicModal } from '@/components/layout';
import type { ProjectKanbanScreenData } from '../../types';

type TaskDetailDrawerProps = {
  data: ProjectKanbanScreenData;
  screenStyle: CSSProperties;
  isDeleteConfirmOpen: boolean;
  isDeletingTask: boolean;
  onDirtyStateChange?: (dirty: boolean) => void;
  onClose: () => void;
  onRequestDelete: () => void;
  onCancelDelete: () => void;
  onConfirmDelete: () => void;
  onSubmitEdit: (values: ProjectMilestoneTicketFormValues) => Promise<void>;
  onAddComment?: (payload: ProjectTicketDetailCommentPayload) => Promise<void>;
  onOpenMilestone: (milestoneId: string) => void;
  onOpenMergeRequest?: (mergeRequestId: string) => Promise<void> | void;
  isSubmittingEdit: boolean;
  deleteConfirmTitle: string;
  deleteConfirmDescription: string;
  deleteConfirmOkText: string;
};

export default function TaskDetailDrawer({
  data,
  screenStyle,
  isDeleteConfirmOpen,
  isDeletingTask,
  onDirtyStateChange,
  onClose,
  onRequestDelete,
  onCancelDelete,
  onConfirmDelete,
  onSubmitEdit,
  onAddComment,
  onOpenMilestone,
  onOpenMergeRequest,
  isSubmittingEdit,
  deleteConfirmTitle,
  deleteConfirmDescription,
  deleteConfirmOkText,
}: TaskDetailDrawerProps) {
  const panel = data.ticketDetailPanel;
  const [isEditing, setIsEditing] = useState(false);
  const [isEditDirty, setIsEditDirty] = useState(false);
  const [isLeaveConfirmOpen, setIsLeaveConfirmOpen] = useState(false);
  const [pendingLeaveAction, setPendingLeaveAction] = useState<'close' | 'cancelEdit' | null>(null);
  const tCommon = useTranslations('common');
  const tTicketForm = useTranslations('repository.projectPage.milestoneTicketForm');

  useEffect(() => {
    if (!panel || !data.isDetailOpen) {
      setIsEditing(false);
      setIsEditDirty(false);
      setIsLeaveConfirmOpen(false);
      setPendingLeaveAction(null);
      return;
    }
  }, [data.isDetailOpen, panel]);

  useEffect(() => {
    onDirtyStateChange?.(isEditDirty);
  }, [isEditDirty, onDirtyStateChange]);

  if (!panel || !data.isDetailOpen) {
    return null;
  }

  const runLeaveAction = (action: 'close' | 'cancelEdit') => {
    if (action === 'close') {
      setIsEditing(false);
      setIsEditDirty(false);
      onClose();
      return;
    }

    setIsEditing(false);
    setIsEditDirty(false);
  };

  const guardLeave = (action: 'close' | 'cancelEdit') => {
    if (isEditing && isEditDirty) {
      setPendingLeaveAction(action);
      setIsLeaveConfirmOpen(true);
      return;
    }

    runLeaveAction(action);
  };

  return (
    <>
      <ProjectTicketDetailPanel
        isBoard
        key={panel.ticketId}
        panel={panel}
        rootStyle={screenStyle}
        isEditing={isEditing}
        isSubmittingEdit={isSubmittingEdit}
        onDirtyChange={setIsEditDirty}
        onClose={() => {
          guardLeave('close');
        }}
        onStartEdit={() => {
          setIsEditing(true);
        }}
        onCancelEdit={() => {
          guardLeave('cancelEdit');
        }}
        onSubmitEdit={async (values) => {
          await onSubmitEdit(values);
          setIsEditing(false);
          setIsEditDirty(false);
        }}
        onAddComment={onAddComment}
        onOpenMilestone={onOpenMilestone}
        onOpenMergeRequest={onOpenMergeRequest}
        onRequestDelete={onRequestDelete}
        isDeleteConfirmOpen={isDeleteConfirmOpen}
        isDeleting={isDeletingTask}
        onCancelDelete={onCancelDelete}
        onConfirmDelete={onConfirmDelete}
        deleteConfirmTitle={deleteConfirmTitle}
        deleteConfirmDescription={deleteConfirmDescription}
        deleteConfirmOkText={deleteConfirmOkText}
      />

      <BasicModal
        open={isLeaveConfirmOpen}
        title={tTicketForm('messages.cancelConfirmTitle')}
        zIndex={1600}
        onCancel={() => {
          setIsLeaveConfirmOpen(false);
          setPendingLeaveAction(null);
        }}
        maskClosable={false}
        footer={(
          <>
            <BasicModal.CancelButton
              key='cancel'
              onClick={() => {
                setIsLeaveConfirmOpen(false);
                setPendingLeaveAction(null);
              }}
            >
              {tCommon('cancel')}
            </BasicModal.CancelButton>
            <BasicModal.ConfirmButton
              key='leave'
              onClick={() => {
                const action = pendingLeaveAction;
                setIsLeaveConfirmOpen(false);
                setPendingLeaveAction(null);
                if (!action) {
                  return;
                }
                runLeaveAction(action);
              }}
            >
              {tTicketForm('messages.cancelConfirmOkText')}
            </BasicModal.ConfirmButton>
          </>
        )}
      >
        {tTicketForm('messages.cancelConfirmDescription')}
      </BasicModal>
    </>
  );
}
