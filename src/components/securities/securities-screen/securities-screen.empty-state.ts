import type { SecuritiesEmptyStateVariant } from './types';

type ResolveSecuritiesEmptyStateInput = {
  emptyStateVariant?: SecuritiesEmptyStateVariant;
  emptyDescription?: string;
  emptyPromptDescription?: string;
};

export const resolveSecuritiesEmptyState = (
  input: ResolveSecuritiesEmptyStateInput,
) => {
  if (input.emptyStateVariant === 'repositoryPrompt') {
    return {
      kind: 'default' as const,
      description: input.emptyPromptDescription ?? input.emptyDescription ?? '',
    };
  }

  return {
    kind: 'default' as const,
    description: input.emptyDescription ?? '',
  };
};
