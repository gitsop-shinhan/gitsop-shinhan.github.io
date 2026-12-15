'use client';

import MergeRequestStatusTag from '@/components/common/shi-tag/mr-status';
import type { MergeRequestState } from '@/types/merge-request';

interface MRStateCellProps {
  state: MergeRequestState;
}

export default function MRStateCell({ state }: MRStateCellProps) {
  return <MergeRequestStatusTag status={state} />;
}
