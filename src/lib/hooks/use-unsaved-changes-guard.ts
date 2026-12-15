'use client';

import { useCallback, useEffect, useRef, type MutableRefObject } from 'react';
import { UNSAVED_CHANGES_NAVIGATION_SELECTOR } from '@/lib/unsaved-changes-navigation';

type LeaveConfirmReason = 'interaction' | 'historyBack' | 'cancelAction';

type OpenLeaveConfirm = (
  onConfirm: () => void | Promise<void>,
  onCancel?: () => void,
  options?: { reason?: LeaveConfirmReason },
) => void;

type HistoryBackPopStateStrategy = {
  mode: 'historyBack';
  stateKey: string;
  onConfirmLeave?: () => void;
  onCancelLeave?: () => void;
};

type CancelActionPopStateStrategy = {
  mode: 'cancelAction';
  stateKey: string;
  onLeave: () => void | Promise<void>;
};

type UseUnsavedChangesGuardOptions = {
  hasUnsavedChanges: () => boolean;
  allowNavigationRef: MutableRefObject<boolean>;
  interactionBoundaryRef?: MutableRefObject<HTMLElement | null>;
  openLeaveConfirm: OpenLeaveConfirm;
  onError?: (error: unknown) => void;
  popState: HistoryBackPopStateStrategy | CancelActionPopStateStrategy;
};

const shouldIgnoreClick = (event: MouseEvent) => {
  return (
    event.defaultPrevented
    || event.button !== 0
    || event.metaKey
    || event.ctrlKey
    || event.shiftKey
    || event.altKey
  );
};

const navigateToHref = (allowNavigationRef: MutableRefObject<boolean>, href: string) => {
  allowNavigationRef.current = true;
  window.location.href = href;
};

const resolveHistoryUrl = (url?: string | URL | null) => {
  if (!url) {
    return null;
  }

  return new URL(String(url), window.location.href).href;
};

export const useUnsavedChangesGuard = ({
  hasUnsavedChanges,
  allowNavigationRef,
  interactionBoundaryRef,
  openLeaveConfirm,
  onError,
  popState,
}: UseUnsavedChangesGuardOptions) => {
  const isLeaveConfirmOpenRef = useRef(false);
  const currentUrlRef = useRef('');
  const hasUnsavedChangesRef = useRef(hasUnsavedChanges);
  const openLeaveConfirmRef = useRef(openLeaveConfirm);
  const onErrorRef = useRef(onError);
  const popStateRef = useRef(popState);

  const openLeaveConfirmOnce = useCallback((
    onConfirm: () => void | Promise<void>,
    onCancel?: () => void,
    options?: { reason?: LeaveConfirmReason },
  ) => {
    if (isLeaveConfirmOpenRef.current) {
      return;
    }

    isLeaveConfirmOpenRef.current = true;
    openLeaveConfirmRef.current(async () => {
      try {
        await onConfirm();
      } finally {
        isLeaveConfirmOpenRef.current = false;
      }
    }, () => {
      isLeaveConfirmOpenRef.current = false;
      onCancel?.();
    }, options);
  }, []);

  useEffect(() => {
    currentUrlRef.current = window.location.href;
  });

  useEffect(() => {
    hasUnsavedChangesRef.current = hasUnsavedChanges;
    openLeaveConfirmRef.current = openLeaveConfirm;
    onErrorRef.current = onError;
    popStateRef.current = popState;
  }, [hasUnsavedChanges, onError, openLeaveConfirm, popState]);

  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (allowNavigationRef.current || !hasUnsavedChangesRef.current()) {
        return;
      }

      event.preventDefault();
      event.returnValue = '';
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [allowNavigationRef, hasUnsavedChanges]);

  useEffect(() => {
    const handleDocumentClick = (event: MouseEvent) => {
      if (allowNavigationRef.current || !hasUnsavedChangesRef.current() || shouldIgnoreClick(event)) {
        return;
      }

      const target = event.target as HTMLElement | null;
      if (target?.closest('.ant-modal-root, .ant-modal-mask, .ant-modal-wrap, .ant-modal')) {
        return;
      }

      const anchor = target?.closest('a[href]') as HTMLAnchorElement | null;
      if (anchor) {
        if (anchor.target === '_blank' || anchor.hasAttribute('download')) {
          return;
        }

        const href = anchor.getAttribute('href');
        if (!href || href.startsWith('#') || href.startsWith('javascript:')) {
          return;
        }

        const nextUrl = new URL(href, window.location.href).href;
        if (nextUrl === window.location.href) {
          return;
        }

        event.preventDefault();
        event.stopPropagation();
        openLeaveConfirmOnce(() => {
          navigateToHref(allowNavigationRef, nextUrl);
        }, undefined, { reason: 'interaction' });
        return;
      }

      const navigationTarget = target?.closest(UNSAVED_CHANGES_NAVIGATION_SELECTOR) as HTMLElement | null;
      if (navigationTarget) {
        if (
          navigationTarget.hasAttribute('disabled')
          || navigationTarget.getAttribute('aria-disabled') === 'true'
        ) {
          return;
        }

        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation?.();
        openLeaveConfirmOnce(() => {
          allowNavigationRef.current = true;
          (target ?? navigationTarget).dispatchEvent(new MouseEvent('click', {
            bubbles: true,
            cancelable: true,
            view: window,
          }));
        }, undefined, { reason: 'interaction' });
        return;
      }

      const boundaryElement = interactionBoundaryRef?.current;
      if (boundaryElement?.contains(target)) {
        return;
      }
    };

    document.addEventListener('click', handleDocumentClick, true);
    return () => document.removeEventListener('click', handleDocumentClick, true);
  }, [allowNavigationRef, interactionBoundaryRef, openLeaveConfirmOnce]);

  useEffect(() => {
    if (popState.mode !== 'historyBack') {
      return;
    }

    const stateKey = popState.stateKey;
    const hasCurrentGuardState = () => {
      const currentState = window.history.state as Record<string, unknown> | null;
      return currentState?.[stateKey] === true;
    };

    if (hasUnsavedChangesRef.current() && !hasCurrentGuardState()) {
      const currentState = window.history.state as Record<string, unknown> | null;
      window.history.pushState(
        {
          ...(currentState ?? {}),
          [stateKey]: true,
          [`${stateKey}At`]: Date.now(),
        },
        '',
        currentUrlRef.current || window.location.href,
      );
    }
  }, [hasUnsavedChanges, popState.mode, popState.stateKey]);

  useEffect(() => {
    if (popState.mode === 'historyBack') {
      const originalPushState = window.history.pushState;
      const originalReplaceState = window.history.replaceState;
      const stateKey = popState.stateKey;
      const getHistoryBackPopState = () => popStateRef.current as HistoryBackPopStateStrategy;

      const pushGuardState = (url = currentUrlRef.current) => {
        const currentState = window.history.state as Record<string, unknown> | null;
        originalPushState.call(
          window.history,
          {
            ...(currentState ?? {}),
            [stateKey]: true,
            [`${stateKey}At`]: Date.now(),
          },
          '',
          url,
        );
      };

      const shouldBlockHistoryNavigation = (url?: string | URL | null) => {
        if (allowNavigationRef.current || !hasUnsavedChangesRef.current()) {
          return false;
        }

        const nextUrl = resolveHistoryUrl(url);
        if (!nextUrl || nextUrl === window.location.href) {
          return false;
        }

        openLeaveConfirmOnce(() => {
          navigateToHref(allowNavigationRef, nextUrl);
        }, undefined, { reason: 'interaction' });
        return true;
      };

      const navigateBackOutOfGuard = () => {
        const currentUrl = window.location.href;
        let attempts = 0;

        const stepBack = () => {
          attempts += 1;
          window.history.back();
          window.setTimeout(() => {
            if (window.location.href === currentUrl && attempts < 3) {
              stepBack();
            }
          }, 0);
        };

        stepBack();
      };

      window.history.pushState = function patchedPushState(data, unused, url) {
        if (shouldBlockHistoryNavigation(url)) {
          return;
        }

        return originalPushState.call(this, data, unused, url);
      };

      window.history.replaceState = function patchedReplaceState(data, unused, url) {
        if (shouldBlockHistoryNavigation(url)) {
          return;
        }

        return originalReplaceState.call(this, data, unused, url);
      };

      const handlePopState = (event: PopStateEvent) => {
        if (allowNavigationRef.current) {
          return;
        }

        if (!hasUnsavedChangesRef.current()) {
          allowNavigationRef.current = true;
          navigateBackOutOfGuard();
          return;
        }

        event.stopImmediatePropagation?.();
        pushGuardState(currentUrlRef.current);

        window.setTimeout(() => {
          openLeaveConfirmOnce(() => {
            allowNavigationRef.current = true;
            getHistoryBackPopState().onConfirmLeave?.();
            navigateBackOutOfGuard();
          }, () => {
            getHistoryBackPopState().onCancelLeave?.();
          }, { reason: 'historyBack' });
        }, 0);
      };

      window.addEventListener('popstate', handlePopState, true);
      return () => {
        window.history.pushState = originalPushState;
        window.history.replaceState = originalReplaceState;
        window.removeEventListener('popstate', handlePopState, true);
      };
    }

    const getCancelActionPopState = () => popStateRef.current as CancelActionPopStateStrategy;
    const stateKey = popState.stateKey;
    const pushGuardState = () => {
      const currentState = window.history.state as Record<string, unknown> | null;
      window.history.pushState(
        {
          ...(currentState ?? {}),
          [stateKey]: true,
        },
        '',
        window.location.href,
      );
    };

    pushGuardState();

    const handlePopState = () => {
      if (!hasUnsavedChangesRef.current()) {
        allowNavigationRef.current = true;
        void Promise.resolve(getCancelActionPopState().onLeave()).catch((error: unknown) => {
          allowNavigationRef.current = false;
          onErrorRef.current?.(error);
        });
        return;
      }

      pushGuardState();
      openLeaveConfirmOnce(async () => {
        await getCancelActionPopState().onLeave();
      }, undefined, { reason: 'cancelAction' });
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [allowNavigationRef, openLeaveConfirmOnce, popState.mode, popState.stateKey]);
};
