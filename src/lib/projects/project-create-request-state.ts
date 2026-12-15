export type ProjectIdFeedbackTone = 'success' | 'warning';

export type ProjectIdFeedback = {
  tone: ProjectIdFeedbackTone;
  message: string;
};

export type ProjectCreateAutofill<TDate = unknown> = {
  projectName: string;
  projectStartDate: TDate | null;
  projectEndDate: TDate | null;
  projectId: string;
};

type ProjectIdCheckResultLike = {
  available: boolean;
  normalizedProjectId?: string;
  message?: string;
};

export const normalizeProjectCreateRequestIdInput = (value: string) => {
  return value.toUpperCase().replace(/[^A-Z0-9-]/g, '');
};

export const tryLockProjectCreateSubmit = (lockRef: { current: boolean }) => {
  if (lockRef.current) {
    return false;
  }

  lockRef.current = true;
  return true;
};

export const createEmptyProjectCreateAutofill = <TDate = unknown>(): ProjectCreateAutofill<TDate> => ({
  projectName: '',
  projectStartDate: null,
  projectEndDate: null,
  projectId: '',
});

export const resolveProjectCreateRequestIdFeedback = (input: {
  projectId: string;
  isVerified: boolean;
  isChecking: boolean;
  feedback: ProjectIdFeedback | null;
  messages: {
    generateProjectIdNeeded: string;
    checkProjectIdNeeded: string;
    checkProjectIdChecking: string;
    checkProjectIdSuccess: string;
  };
}): ProjectIdFeedback => {
  if (input.isVerified) {
    return {
      tone: 'success',
      message: input.feedback?.message ?? input.messages.checkProjectIdSuccess,
    };
  }

  if (input.feedback) {
    return input.feedback;
  }

  if (input.isChecking) {
    return {
      tone: 'warning',
      message: input.messages.checkProjectIdChecking,
    };
  }

  if (normalizeProjectCreateRequestIdInput(input.projectId)) {
    return {
      tone: 'warning',
      message: input.messages.checkProjectIdNeeded,
    };
  }

  return {
    tone: 'warning',
    message: input.messages.generateProjectIdNeeded,
  };
};

export const shouldLockProjectCreateLinkedFields = (itbpiProject?: string) => {
  return Boolean(itbpiProject?.trim());
};

export const resolveProjectIdVerificationState = (input: {
  projectId: string;
  result: ProjectIdCheckResultLike;
  fallbackSuccessMessage: string;
  fallbackFailedMessage: string;
}) => {
  const normalizedProjectId = normalizeProjectCreateRequestIdInput(
    input.result.normalizedProjectId ?? input.projectId,
  );
  const isAvailable = input.result.available === true;

  return {
    projectId: normalizedProjectId,
    checkedProjectId: isAvailable ? normalizedProjectId : '',
    isProjectIdAvailable: isAvailable,
    feedback: {
      tone: isAvailable ? 'success' : 'warning',
      message: input.result.message ?? (
        isAvailable
          ? input.fallbackSuccessMessage
          : input.fallbackFailedMessage
      ),
    } satisfies ProjectIdFeedback,
  };
};
