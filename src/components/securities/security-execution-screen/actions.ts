import type {
  SecurityCommentModalState,
} from './security-comment-modal-state';

export type SecurityExecutionScreenActions = {
  onBack: () => Promise<void> | void;
  onSelectVulnerability: (vulnDataId: string) => Promise<void> | void;
  onOpenPipeline: () => Promise<void> | void;
  onDownload: () => Promise<void> | void;
  onLoadCommentState: () => Promise<SecurityCommentModalState> | SecurityCommentModalState;
  onSubmitComment: (input: { comment: string }) => Promise<void> | void;
  onLoadMore: () => Promise<void> | void;
  onRetry: () => Promise<void> | void;
};

export const createSecurityExecutionScreenActions = (
  overrides: Partial<SecurityExecutionScreenActions> = {},
): SecurityExecutionScreenActions => ({
  onBack: async () => {},
  onSelectVulnerability: async () => {},
  onOpenPipeline: async () => {},
  onDownload: async () => {},
  onLoadCommentState: async () => ({ mode: 'create', comment: '' }),
  onSubmitComment: async () => {},
  onLoadMore: async () => {},
  onRetry: async () => {},
  ...overrides,
});
