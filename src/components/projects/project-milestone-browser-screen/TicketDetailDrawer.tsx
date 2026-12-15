'use client';

import type { CSSProperties } from 'react';
import type { ProjectMilestoneTicketFormValues } from '@/components/projects/project-milestone-ticket-form-screen/types';
import ProjectTicketDetailPanel from '@/components/projects/project-ticket-detail-panel';
import type { ProjectTicketDetailCommentPayload } from '@/components/projects/project-ticket-detail-panel/types';
import type { ProjectMilestoneBrowserTicketDetailPanelData } from './types';

type TicketDetailDrawerProps = {
  panel: ProjectMilestoneBrowserTicketDetailPanelData;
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

export default function TicketDetailDrawer({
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
}: TicketDetailDrawerProps) {
  return (
    <ProjectTicketDetailPanel
      panel={panel}
      rootStyle={rootStyle}
      isEditing={isEditing}
      isSubmittingEdit={isSubmittingEdit}
      onDirtyChange={onDirtyChange}
      onClose={onClose}
      onStartEdit={onStartEdit}
      onCancelEdit={onCancelEdit}
      onSubmitEdit={onSubmitEdit}
      onAddComment={onAddComment}
      onOpenMilestone={onOpenMilestone}
      onOpenMergeRequest={onOpenMergeRequest}
      onRequestDelete={onRequestDelete}
      isDeleteConfirmOpen={isDeleteConfirmOpen}
      isDeleting={isDeleting}
      onCancelDelete={onCancelDelete}
      onConfirmDelete={onConfirmDelete}
      deleteConfirmTitle={deleteConfirmTitle}
      deleteConfirmDescription={deleteConfirmDescription}
      deleteConfirmOkText={deleteConfirmOkText}
    />
  );
}
