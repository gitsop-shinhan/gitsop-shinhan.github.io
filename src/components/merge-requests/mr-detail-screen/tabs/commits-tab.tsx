'use client';

import CommitList from '@/components/common/commit-list';
import type { CommitListActions } from '@/components/common/commit-list';
import styles from '@/components/pipelines/pipeline-list-screen/pipeline-list-screen.module.css';
import type { MRCommitItem } from './types';

export interface CommitsTabProps {
  commits: MRCommitItem[];
  actions?: CommitListActions;
}

export default function CommitsTab({ commits, actions }: CommitsTabProps) {
  return <CommitList items={commits} actions={actions} emptyClassName={styles.embeddedEmptyState} />;
}
