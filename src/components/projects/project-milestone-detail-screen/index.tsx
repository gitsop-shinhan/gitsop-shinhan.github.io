'use client';

import {
  useMemo } from 'react';
import {
  Button,
  Empty,
  Result,
  theme,
  Breadcrumb,
} from 'antd';
import { toAntdBreadcrumbItems } from '@/components/common/breadcrumb';
import type { CSSProperties } from 'react';
import BackButton from '@/components/common/back-button';
import { EditOutlined } from '@/components/common/icons';
import RepositoryEmptyStateImage from '@/components/common/repository-empty-state-image';
import { useTranslations } from 'next-intl';
import type { ProjectMilestoneDetailScreenActions } from './actions';
import MilestoneDetailContent from './MilestoneDetailContent';
import type { ProjectMilestoneDetailScreenData } from './types';
import styles from './project-milestone-detail-screen.module.css';

type ProjectMilestoneDetailScreenProps = {
  data: ProjectMilestoneDetailScreenData;
  actions: ProjectMilestoneDetailScreenActions;
};
export default function ProjectMilestoneDetailScreen({
  data,
  actions,
}: ProjectMilestoneDetailScreenProps) {
  const { token } = theme.useToken();
  const t = useTranslations('repository.projectPage.milestoneDetail');

  const screenStyle = useMemo(() => ({
    '--milestone-detail-border': token.colorBorderSecondary,
    '--milestone-detail-border-strong': token.colorBorder,
    '--milestone-detail-panel': token.colorBgContainer,
    '--milestone-detail-panel-subtle': token.colorFillAlter,
    '--milestone-detail-progress': token.colorPrimary,
    '--milestone-detail-progress-bg': token.colorPrimaryBg,
  } as CSSProperties), [token]);

  if (data.errorMessage) {
    return (
      <div className={styles.screen} style={screenStyle}>
        <div className={`${styles.contentArea} content-1604-fixed`}>
          <Breadcrumb items={toAntdBreadcrumbItems(data.breadcrumbItems)} />
          <Result
            status='error'
            title={t('loadFailed')}
            subTitle={data.errorMessage}
          />
        </div>
      </div>
    );
  }

  return (
    <div className={styles.screen} style={screenStyle}>
      <div className={`${styles.contentArea} content-1604-fixed`}>
        <Breadcrumb items={toAntdBreadcrumbItems(data.breadcrumbItems)} />
        <MilestoneDetailContent
          data={data}
          progressRailColor='var(--milestone-detail-progress-bg)'
          progressStrokeColor='var(--milestone-detail-progress)'
          classNames={{
            header: styles.header,
            headerMain: styles.headerMain,
            titleGroup: styles.titleGroup,
            title: styles.title,
            metaRow: styles.metaRow,
            metaDivider: styles.metaDivider,
            headerActions: '',
            summaryCard: styles.summaryCard,
            progressSection: styles.progressSection,
            progressHeader: styles.progressHeader,
            progressLabel: styles.progressLabel,
            progressBar: styles.progressBar,
            progressBarFill: styles.progressBarFill,
            progressValue: styles.progressValue,
            infoGrid: styles.infoGrid,
            infoItem: styles.infoItem,
            infoLabel: styles.infoLabel,
            infoValue: styles.infoValue,
            description: styles.description,
            tableCard: styles.tableCard,
            ticketNameCell: styles.ticketNameCell,
            ticketNameButton: styles.ticketNameButton,
            ticketName: styles.ticketName,
            ticketCode: styles.ticketCode,
            ticketTagTrigger: styles.ticketTagTrigger,
            assigneeCell: styles.assigneeCell,
            assigneeAvatar: styles.assigneeAvatar,
            assigneeName: styles.assigneeName,
          }}
          titleLevel={2}
          headerLeading={(
            <BackButton
              className={styles.backButton}
              ariaLabel={t('backButton')}
              onClick={() => {
                void actions.onBack();
              }}
            />
          )}
          headerActions={data.canManage
            ? (
              <Button
                icon={<EditOutlined />}
                onClick={() => {
                  void actions.onEdit();
                }}
              >
                {t('editButton')}
              </Button>
            )
            : undefined}
          emptyTicketRenderer={(
            <Empty
              className={styles.emptyState}
              image={(<RepositoryEmptyStateImage />)}
              description={(
                <span className={styles.emptyStateDescription}>
                  {t('ticketEmpty')}
                </span>
              )}
            />
          )}
          onOpenTicket={(ticketId) => {
            void actions.onOpenTicket(ticketId);
          }}
        />
      </div>
    </div>
  );
}
