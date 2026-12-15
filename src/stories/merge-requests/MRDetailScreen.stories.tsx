import { type ComponentProps, type ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import MRDetailScreen from '@/components/merge-requests/mr-detail-screen';
import { mergeRequestDetailScenarios } from '../scenarios/mergeRequestDetail.scenarios';
import { MergeRequestStoryThemeDecorator } from './theme-mode.decorator';
import { expect, userEvent, within } from 'storybook/test';

type StoryArgs = ComponentProps<typeof MRDetailScreen> & {
  themeMode?: 'light' | 'dark';
};

const withScrollableViewport = (story: () => ReactNode) => (
  <div
    style={{
      height: '100vh',
      overflow: 'auto',
    }}
  >
    {story()}
  </div>
);

function MRDetailScreenStoryShell({
  themeMode = 'light',
  ...args
}: StoryArgs) {
  return (
    <MergeRequestStoryThemeDecorator themeMode={themeMode}>
      <MRDetailScreen {...args} />
    </MergeRequestStoryThemeDecorator>
  );
}

const meta = {
  title: 'Routes/MergeRequests/Detail',
  component: MRDetailScreenStoryShell,
  decorators: [withScrollableViewport],
  tags: ['!autodocs'],
  parameters: {
    docs: {
      disable: true,
    },
    layout: 'fullscreen',
  },
} satisfies Meta<typeof MRDetailScreenStoryShell>;

export default meta;

type Story = StoryObj<typeof meta>;

const assertActivityFilterMenuStyles = async (
  canvasElement: HTMLElement,
) => {
  const canvas = within(canvasElement);
  const body = within(canvasElement.ownerDocument.body);

  await userEvent.click(canvas.getByRole('button', { name: '모든 활동' }));

  const bulkActionButton = await body.findByRole('button', { name: '모두 선택' });
  const menuElement = bulkActionButton.parentElement?.parentElement;
  const optionButton = await body.findByRole('button', { name: '작성자•승인자 활동' });

  await expect(bulkActionButton).toBeVisible();
  await expect(optionButton).toBeVisible();
  await expect(menuElement).not.toBeNull();

  if (!menuElement) {
    return;
  }

  const menuStyle = window.getComputedStyle(menuElement);
  const optionStyle = window.getComputedStyle(optionButton);

  await expect(menuStyle.backgroundColor).not.toBe('transparent');
  await expect(menuStyle.backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
  await expect(optionStyle.color).not.toBe('rgb(0, 0, 0)');
};

const assertSingleReplyComposer = async (
  canvasElement: HTMLElement,
) => {
  const body = within(canvasElement.ownerDocument.body);
  const replyButtons = await body.findAllByRole('button', { name: 'Reply' });

  await userEvent.click(replyButtons[0]);

  const submitButtons = await body.findAllByRole('button', { name: '답글 작성' });
  const cancelButtons = await body.findAllByRole('button', { name: '취소' });

  await expect(submitButtons).toHaveLength(1);
  await expect(cancelButtons).toHaveLength(1);
};

const assertOverviewSidebarShell = async (
  canvasElement: HTMLElement,
) => {
  const canvas = within(canvasElement);

  await expect(canvas.getByText('티켓')).toBeVisible();
  await expect(canvas.getByText('플러그인 옵션')).toBeVisible();
};

const assertConflictGuideModal = async (
  canvasElement: HTMLElement,
) => {
  const canvas = within(canvasElement);
  const body = within(canvasElement.ownerDocument.body);

  await userEvent.click(canvas.getByRole('button', { name: '해결 가이드' }));

  await expect(await body.findByText('Conflict 해결 가이드')).toBeVisible();
  await expect(body.getByText('해당 가이드로 모든 MR 충돌을 해결할 수 없습니다.')).toBeVisible();
  await expect(body.getByText('문제 해결을 위한 참고용으로 활용해 주세요.')).toBeVisible();
  await expect(body.getByText('git checkout $my-source-branch')).toBeVisible();
  await expect(body.getByRole('button', { name: '확인' })).toBeVisible();
};

const collapseAffectedActivityReplyFooters = async (
  canvasElement: HTMLElement,
) => {
  const canvas = within(canvasElement);
  const activityTitle = await canvas.findByText('Activity');
  const activitySection = activityTitle.closest('section');

  await expect(activitySection).not.toBeNull();
  if (!activitySection) {
    return;
  }

  const activityCanvas = within(activitySection);
  const collapseButtons = await activityCanvas.findAllByRole('button', { name: '접기' });

  await expect(collapseButtons.length).toBeGreaterThanOrEqual(3);

  for (const button of collapseButtons) {
    await userEvent.click(button);
  }
};

export const HappyPath: Story = {
  args: mergeRequestDetailScenarios.happyPath,
  play: async ({ canvasElement }) => assertOverviewSidebarShell(canvasElement),
};

export const ActivitySectionEntry: Story = {
  args: mergeRequestDetailScenarios.activitySectionEntry,
  play: async ({ canvasElement }) => assertActivityFilterMenuStyles(canvasElement),
};

export const DarkModeActivitySectionEntry: Story = {
  args: {
    ...mergeRequestDetailScenarios.activitySectionEntry,
    themeMode: 'dark',
  },
  play: async ({ canvasElement }) => assertActivityFilterMenuStyles(canvasElement),
};

export const ActivityReplyComposerSingle: Story = {
  args: mergeRequestDetailScenarios.activitySectionEntry,
  play: async ({ canvasElement }) => assertSingleReplyComposer(canvasElement),
};

export const EmptyResult: Story = {
  args: mergeRequestDetailScenarios.emptyResult,
};

export const ChangesSelected: Story = {
  args: mergeRequestDetailScenarios.changesSelected,
};

export const Error: Story = {
  args: mergeRequestDetailScenarios.error,
};

export const SlowNetwork: Story = {
  args: mergeRequestDetailScenarios.slowNetwork,
};

export const Mergeable: Story = {
  args: mergeRequestDetailScenarios.mergeable,
};

export const MergeableWithoutApprovers: Story = {
  args: mergeRequestDetailScenarios.mergeableWithoutApprovers,
};

export const TestTargetBlocked: Story = {
  args: mergeRequestDetailScenarios.testTargetBlocked,
};

export const TestTargetReady: Story = {
  args: mergeRequestDetailScenarios.testTargetReady,
};

export const TestTargetMerged: Story = {
  args: mergeRequestDetailScenarios.testTargetMerged,
};

export const ConflictGuide: Story = {
  args: mergeRequestDetailScenarios.rebaseBlockedByConflict,
  play: async ({ canvasElement }) => assertConflictGuideModal(canvasElement),
};

export const ConflictWithoutChanges: Story = {
  args: mergeRequestDetailScenarios.conflictWithoutChanges,
};

export const AuthorSettingsVisible: Story = {
  args: mergeRequestDetailScenarios.authorSettingsVisible,
};

export const TicketLinkedSummary: Story = {
  args: mergeRequestDetailScenarios.ticketLinkedSummary,
};

export const SidebarTicketUnlinked: Story = {
  args: mergeRequestDetailScenarios.sidebarTicketUnlinked,
};

export const SidebarTicketLinkedNoMilestone: Story = {
  args: mergeRequestDetailScenarios.sidebarTicketLinkedNoMilestone,
};

export const SidebarTicketLinkedWithMilestone: Story = {
  args: mergeRequestDetailScenarios.sidebarTicketLinkedWithMilestone,
};

export const SidebarTicketLinkedMilestoneExpired: Story = {
  args: mergeRequestDetailScenarios.sidebarTicketLinkedMilestoneExpired,
};

export const SidebarTicketLinkedMilestoneCompleted: Story = {
  args: mergeRequestDetailScenarios.sidebarTicketLinkedMilestoneCompleted,
};

export const SidebarTicketLinkedMilestoneInProgress: Story = {
  args: mergeRequestDetailScenarios.sidebarTicketLinkedMilestoneInProgress,
};

export const SidebarTicketLinkedMilestoneNotStarted: Story = {
  args: mergeRequestDetailScenarios.sidebarTicketLinkedMilestoneNotStarted,
};

export const SidebarEditMode: Story = {
  args: mergeRequestDetailScenarios.sidebarEditMode,
};

export const DescriptionLimitEditing: Story = {
  args: mergeRequestDetailScenarios.descriptionLimitEditing,
};

export const EditDirtyLeaveConfirm: Story = {
  args: mergeRequestDetailScenarios.editDirtyLeaveConfirm,
  render: (args) => (
    <div>
      <button
        type="button"
        onClick={() => {
          window.history.pushState({}, '', '/storybook/mr-detail-leave-target');
        }}
      >
        메뉴 이동
      </button>
      <MRDetailScreenStoryShell {...args} />
    </div>
  ),
};

export const DarkModeEdit: Story = {
  args: {
    ...mergeRequestDetailScenarios.sidebarEditMode,
    themeMode: 'dark',
  },
};

export const DarkModeEditTicketPopupOpen: Story = {
  args: {
    ...mergeRequestDetailScenarios.sidebarEditMode,
    data: {
      ...mergeRequestDetailScenarios.sidebarEditMode.data,
      mr: {
        ...mergeRequestDetailScenarios.sidebarEditMode.data.mr,
        pmsInfo: undefined,
      },
    },
    themeMode: 'dark',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByPlaceholderText('티켓을 선택하세요'));
    await expect(canvas.getByText('#421 로그인 API 에러 핸들링 보강')).toBeVisible();
  },
};

export const SecurityApprovePassed: Story = {
  args: mergeRequestDetailScenarios.securityApprovePassed,
};

export const SecurityApproveFailed: Story = {
  args: mergeRequestDetailScenarios.securityApproveFailed,
};

export const SecurityPending: Story = {
  args: mergeRequestDetailScenarios.securityPending,
};

export const SecurityNoScan: Story = {
  args: mergeRequestDetailScenarios.securityNoScan,
};

export const SecurityMultiSecList: Story = {
  args: mergeRequestDetailScenarios.securityMultiSecList,
};

export const DevAllMembersAuthorCanApprove: Story = {
  args: mergeRequestDetailScenarios.devAllMembersAuthorCanApprove,
};

export const DevAllMembersNoPermission: Story = {
  args: mergeRequestDetailScenarios.devAllMembersNoPermission,
};

export const AssignedApproverCanApprove: Story = {
  args: mergeRequestDetailScenarios.assignedApproverCanApprove,
};

export const AssignedApproverCannotApprove: Story = {
  args: mergeRequestDetailScenarios.assignedApproverCannotApprove,
};

export const ApprovedBeforeMergeMine: Story = {
  args: mergeRequestDetailScenarios.approvedBeforeMergeMine,
};

export const ApprovalHeaderApproved: Story = {
  args: mergeRequestDetailScenarios.approvedBeforeMergeMine,
};

export const ApprovedBeforeMergeOtherUser: Story = {
  args: mergeRequestDetailScenarios.approvedBeforeMergeOtherUser,
};

export const ApprovedAfterMerge: Story = {
  args: mergeRequestDetailScenarios.approvedAfterMerge,
};

export const RejectedSingleApprover: Story = {
  args: mergeRequestDetailScenarios.rejectedSingleApprover,
};

export const ApprovalHeaderRejected: Story = {
  args: mergeRequestDetailScenarios.rejectedSingleApprover,
};

export const RejectedMultipleApprovers: Story = {
  args: mergeRequestDetailScenarios.rejectedMultipleApprovers,
};

export const ApprovalMixedStates: Story = {
  args: mergeRequestDetailScenarios.approvalMixedStates,
};

export const ClosedNoApprovalActions: Story = {
  args: mergeRequestDetailScenarios.closedNoApprovalActions,
};

export const ClosedTestTargetNoMergePanel: Story = {
  args: mergeRequestDetailScenarios.closedTestTargetNoMergePanel,
};

export const MergedNoApprovalActions: Story = {
  args: mergeRequestDetailScenarios.mergedNoApprovalActions,
};

export const MergeHeaderMerged: Story = {
  args: mergeRequestDetailScenarios.mergedNoApprovalActions,
};

export const RebaseRequired: Story = {
  args: mergeRequestDetailScenarios.rebaseRequired,
};

export const RebaseRequiredLocal: Story = {
  args: mergeRequestDetailScenarios.rebaseRequiredLocal,
};

export const RebaseInProgress: Story = {
  args: mergeRequestDetailScenarios.rebaseInProgress,
};

export const RebaseBlockedByConflict: Story = {
  args: mergeRequestDetailScenarios.rebaseBlockedByConflict,
};

export const ActivityDemos: Story = {
  // TODO(activity-temporary-storybook): this scenario is temporary.
  // Replace with API-driven activity list scenario after activity API integration.
  args: mergeRequestDetailScenarios.activityDemoThreadList,
};

export const ActivityReplyFooterAffectedCases: Story = {
  args: mergeRequestDetailScenarios.activityReplyFooterAffectedCases,
  play: async ({ canvasElement }) => collapseAffectedActivityReplyFooters(canvasElement),
};

export const ActivityEnrichmentCases: Story = {
  args: mergeRequestDetailScenarios.activityEnrichmentThreadList,
};

export const ActivityEnrichmentCommit: Story = {
  args: mergeRequestDetailScenarios.activityEnrichmentCommitsPushed,
};

export const ActivityEnrichmentPipeline: Story = {
  args: mergeRequestDetailScenarios.activityEnrichmentPipelineStarted,
};

export const ActivityEnrichmentSecurity: Story = {
  args: mergeRequestDetailScenarios.activityEnrichmentSecurityFound,
};

export const ActivityEnrichmentDiff: Story = {
  args: mergeRequestDetailScenarios.activityEnrichmentDiffCommentResolved,
};

export const ActivityGapMeasurement: Story = {
  args: mergeRequestDetailScenarios.activityGapMeasurement,
};

export const ActivityCaseSystemSpecific: Story = {
  args: mergeRequestDetailScenarios.activityDemoMrApproval,
};

export const ActivityCaseCommentMrUser: Story = {
  args: mergeRequestDetailScenarios.activityDemoCommentAdded,
};

export const ActivityCaseLongMarkdown: Story = {
  args: mergeRequestDetailScenarios.activityDemoLongMarkdown,
};

export const ActivityCaseCommentDiffUser: Story = {
  args: mergeRequestDetailScenarios.activityEnrichmentDiffCommentResolved,
};

export const ActivityCaseCommentCommit: Story = {
  args: mergeRequestDetailScenarios.activityEnrichmentCommitsPushed,
};

export const ActivityCaseCommentPipeline: Story = {
  args: mergeRequestDetailScenarios.activityEnrichmentPipelineStarted,
};

export const ActivityCaseCommentSecurity: Story = {
  args: mergeRequestDetailScenarios.activityEnrichmentSecurityFound,
};
