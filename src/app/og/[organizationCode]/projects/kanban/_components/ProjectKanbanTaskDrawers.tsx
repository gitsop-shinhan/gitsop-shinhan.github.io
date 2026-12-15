'use client';

import type { MutableRefObject } from 'react';
import { Drawer } from 'antd';
import ProjectTaskCreateContent from '@/components/projects/project-task-create-content';
import ProjectTaskEditContent from '@/components/projects/project-task-edit-content';
import type { ProjectTaskCreateFormValues } from '@/components/projects/project-task-create-screen/types';
import kanbanStyles from '@/components/projects/project-kanban-screen/project-kanban-screen.module.css';
import { projectSidePanelDrawerSize } from '@/lib/constants/drawer';
import type { ProjectKanbanTaskEditState } from './project-kanban.model';

type ProjectKanbanTaskDrawersProps = {
  createTitle: string;
  editTitle: string;
  taskCreateCancelHandlerRef: MutableRefObject<(() => void) | null>;
  taskCreateInitialValues?: Partial<ProjectTaskCreateFormValues>;
  taskEditCancelHandlerRef: MutableRefObject<(() => void) | null>;
  taskEditState?: ProjectKanbanTaskEditState;
  onCloseTaskCreate: () => void;
  onCloseTaskEdit: () => void;
};

export default function ProjectKanbanTaskDrawers({
  createTitle,
  editTitle,
  taskCreateCancelHandlerRef,
  taskCreateInitialValues,
  taskEditCancelHandlerRef,
  taskEditState,
  onCloseTaskCreate,
  onCloseTaskEdit,
}: ProjectKanbanTaskDrawersProps) {
  return (
    <>
      <Drawer
        open={Boolean(taskCreateInitialValues)}
        size={projectSidePanelDrawerSize}
        title={createTitle}
        mask={false}
        destroyOnHidden
        className={kanbanStyles.taskCreateDrawer}
        onClose={() => {
          if (taskCreateCancelHandlerRef.current) {
            taskCreateCancelHandlerRef.current();
            return;
          }

          onCloseTaskCreate();
        }}
      >
        {taskCreateInitialValues ? (
          <ProjectTaskCreateContent
            variant='drawer'
            initialValues={taskCreateInitialValues}
            onRegisterCancelHandler={(handler) => {
              taskCreateCancelHandlerRef.current = handler;
            }}
            onCancel={async () => {
              taskCreateCancelHandlerRef.current = null;
              onCloseTaskCreate();
            }}
            onSuccess={async () => {
              taskCreateCancelHandlerRef.current = null;
              onCloseTaskCreate();
            }}
          />
        ) : null}
      </Drawer>

      <Drawer
        open={Boolean(taskEditState)}
        size={projectSidePanelDrawerSize}
        title={editTitle}
        destroyOnHidden
        className={kanbanStyles.taskCreateDrawer}
        onClose={() => {
          if (taskEditCancelHandlerRef.current) {
            taskEditCancelHandlerRef.current();
            return;
          }

          onCloseTaskEdit();
        }}
      >
        {taskEditState ? (
          <ProjectTaskEditContent
            taskId={taskEditState.taskId}
            initialValues={taskEditState.initialValues}
            onRegisterCancelHandler={(handler) => {
              taskEditCancelHandlerRef.current = handler;
            }}
            onCancel={async () => {
              taskEditCancelHandlerRef.current = null;
              onCloseTaskEdit();
            }}
            onSuccess={async () => {
              taskEditCancelHandlerRef.current = null;
              onCloseTaskEdit();
            }}
          />
        ) : null}
      </Drawer>
    </>
  );
}
