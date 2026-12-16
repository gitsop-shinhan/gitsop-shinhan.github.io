import { clientFeedback } from '@/i18n/client-feedback';
import { getApiClient, postGitProjectsProjectIdGitlabci } from '@/services/apis';

export type GitlabCiValidationViewState = {
  status: 'idle' | 'loading' | 'valid' | 'invalid' | 'apiError';
  detailMessage?: string;
  errors: string[];
  warnings: string[];
};

export type ValidateGitlabCiYamlFileParams = {
  projectId: number;
  branchName: string;
  content: string;
};

type GitlabCiValidationResponse = Awaited<ReturnType<typeof postGitProjectsProjectIdGitlabci>>;

function toValidationMessages(values: unknown): string[] {
  if (!Array.isArray(values)) {
    return [];
  }

  return values
    .map((value) => {
      if (typeof value === 'string') {
        return value.trim();
      }

      if (value == null) {
        return '';
      }

      try {
        return JSON.stringify(value);
      } catch {
        return String(value);
      }
    })
    .filter((value) => value.length > 0);
}

export function formatGitlabCiInvalidMessage(detailMessage?: string): string {
  const baseMessage = clientFeedback('invalidCi');
  const trimmedDetail = detailMessage?.trim();

  if (!trimmedDetail) {
    return baseMessage;
  }

  if (trimmedDetail.startsWith('(')) {
    return `${baseMessage} ${trimmedDetail}`;
  }

  return `${baseMessage} (${trimmedDetail})`;
}

export function normalizeGitlabCiValidationResponse(
  response: GitlabCiValidationResponse,
): GitlabCiValidationViewState {
  const validationResult = response?.result?.result;
  const valid = validationResult?.valid === true;
  const errors = toValidationMessages(validationResult?.errors);
  const warnings = toValidationMessages(validationResult?.warnings);

  if (valid === true) {
    return {
      status: 'valid',
      errors,
      warnings,
    };
  }

  const detailMessage = errors?.[0] ?? warnings?.[0] ?? '';

  return {
    status: 'invalid',
    detailMessage: formatGitlabCiInvalidMessage(detailMessage),
    errors,
    warnings,
  };
}

export async function validateGitlabCiYamlFile({
  projectId,
  branchName,
  content,
}: ValidateGitlabCiYamlFileParams): Promise<GitlabCiValidationViewState> {
  const response = await postGitProjectsProjectIdGitlabci(getApiClient(), {
    pathParams: { projectId },
    body: {
      content,
      ref: branchName,
    },
  });

  return normalizeGitlabCiValidationResponse(response);
}
