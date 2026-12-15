'use client';

import { useState } from 'react';
import { Button, Flex, Typography } from 'antd';
import { useTranslations } from 'next-intl';
import { getRelativeTime } from '@/lib/utils/date';
import ShiIcon_Git from '@/components/common/shi-icon/git';
import CommonStatusTag from '@/components/common/shi-tag/status';
import {
  requestedProjectApproveStatusConfig,
  normalizeApproveStatus,
} from '@/lib/constants/requested-project-status';
import { requestedProjectStatusToTone } from '@/lib/utils/status-tag';
import type { RequestedProject } from '../_hooks/useRequestedProjects';
import RequestedRepoReasonModal from './RequestedRepoReasonModal';
import styles from './RequestedRepoListItem.module.css';

const { Text } = Typography;

export interface RequestedRepoListItemProps {
  project: RequestedProject;
  onCancelRequest?: (project: RequestedProject) => void;
}

export default function RequestedRepoListItem({
  project,
  onCancelRequest,
}: RequestedRepoListItemProps) {
  const tCommon = useTranslations('common');
  const tGroups = useTranslations('groups');
  const [isReasonModalOpen, setIsReasonModalOpen] = useState(false);

  const status = normalizeApproveStatus(project.prjCrtApproveStatus, project.prjCrtStatus);
  const { i18nKey } = requestedProjectApproveStatusConfig[status];
  const timeSuffixKey = status === 'completed' ? 'timeSuffixCreated' : 'timeSuffixRequested';
  const relativeRequestedTime = getRelativeTime(project.prjRequestDttm, tCommon);
  const requestedTimeLabel = relativeRequestedTime === '-'
    ? relativeRequestedTime
    : tGroups(timeSuffixKey, { time: relativeRequestedTime });
  const isPending = status === 'pending';
  const isRejected = status === 'rejected';
  const showActionButton = isPending || isRejected;

  const handleActionClick = () => {
    if (isPending) {
      onCancelRequest?.(project);
      return;
    }

    if (isRejected) {
      setIsReasonModalOpen(true);
    }
  };

  return (
    <>
      <div className={styles.item}>
        <ShiIcon_Git variant="repository" />

        <div className={styles.content}>
          <Flex align="center" className={styles.headerRow}>
            <Text
              strong
              className={styles.name}
            >
              {project.name}
            </Text>
            <CommonStatusTag
              className={styles.statusTag}
              label={tGroups(i18nKey)}
              tone={requestedProjectStatusToTone(status)}
            />
          </Flex>

          {project.prjCrtTitle && (
            <Text type="secondary" className={styles.subtitle}>
              {project.prjCrtTitle}
            </Text>
          )}
        </div>

        <Text type="secondary" className={styles.requestedAt}>
          {requestedTimeLabel}
        </Text>

        {showActionButton ? (
          <Button
            onClick={handleActionClick}
          >
            {isPending ? tGroups('requestCancel') : tGroups('viewReason')}
          </Button>
        ) : null}
      </div>

      <RequestedRepoReasonModal
        open={isReasonModalOpen}
        onClose={() => setIsReasonModalOpen(false)}
        kind="rejected"
        reason={project.prjReviewerComment}
      />
    </>
  );
}
