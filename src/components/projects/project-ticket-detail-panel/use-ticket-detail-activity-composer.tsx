'use client';

import { useCallback, useState } from 'react';
import { App } from 'antd';
import { useTranslations } from 'next-intl';
import type { ProjectTicketDetailCommentPayload } from './types';

type UseTicketDetailActivityComposerOptions = {
  enabled: boolean;
  onSubmitComment?: (payload: ProjectTicketDetailCommentPayload) => Promise<void> | void;
};

export const useTicketDetailActivityComposer = ({
  enabled,
  onSubmitComment,
}: UseTicketDetailActivityComposerOptions) => {
  const { message: messageApi } = App.useApp();
  const [draft, setDraft] = useState('');
  const [activeThreadId, setActiveThreadId] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [focusComposerSignal, setFocusComposerSignal] = useState(0);
  const tMr = useTranslations('mr');

  const handleCancel = useCallback(() => {
    setDraft('');
    setActiveThreadId(null);
  }, []);

  const handleReply = useCallback((threadId: number) => {
    if (!enabled) {
      return;
    }

    setActiveThreadId(threadId);
    setFocusComposerSignal((current) => current + 1);
  }, [enabled]);

  const handleSubmit = useCallback(async () => {
    const trimmed = draft.trim();
    if (!enabled || !onSubmitComment || !trimmed || isSubmitting) {
      return false;
    }

    setIsSubmitting(true);

    try {
      await onSubmitComment({
        text: trimmed,
        threadId: activeThreadId,
      });
      setDraft('');
      setActiveThreadId(null);
      messageApi.success(tMr('detail.commentCreated'));
      return true;
    } catch (error) {
      const fallbackMessage = tMr('detail.commentFailed');
      messageApi.error(error instanceof Error ? error.message : fallbackMessage);
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }, [activeThreadId, draft, enabled, isSubmitting, messageApi, onSubmitComment, tMr]);

  return {
    draft,
    activeThreadId,
    focusComposerSignal,
    canSubmit: enabled && draft.trim().length > 0 && !isSubmitting,
    handleDraftChange: setDraft,
    handleReply,
    handleCancel,
    handleSubmit,
    showComposer: enabled,
  };
};
