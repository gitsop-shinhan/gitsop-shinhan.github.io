'use client';

import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Alert, Typography, theme } from 'antd';
import { CKEditor } from '@ckeditor/ckeditor5-react';
import { useTranslations } from 'next-intl';
import {
  ClassicEditor,
  type Editor as CKEditorInstance,
  type EditorConfig,
  type EventInfo,
} from 'ckeditor5';
import 'ckeditor5/ckeditor5.css';
import styles from './base-ckeditor.module.css';

const { Text } = Typography;

const combineClassNames = (...classNames: Array<string | undefined>) =>
  classNames.filter(Boolean).join(' ');

const defaultGetTextLength = (nextValue: string) => nextValue.length;

let activeThemeScopeCount = 0;

export type BaseCkeditorActions = {
  onChange: (nextValue: string) => void | Promise<void>;
  onError?: (error: Error) => void;
};

export interface BaseCkeditorProps {
  actions: BaseCkeditorActions;
  config: EditorConfig;
  value?: string;
  initialValue?: string;
  autoFocus?: boolean;
  disabled?: boolean;
  label?: string;
  helperText?: string;
  showOutput?: boolean;
  outputLabel?: string;
  minHeight?: number;
  className?: string;
  maxLength?: number;
  getTextLength?: (value: string) => number;
}

export default function BaseCkeditor({
  actions,
  config,
  value,
  initialValue = '',
  autoFocus = false,
  disabled = false,
  label,
  helperText,
  showOutput = false,
  outputLabel,
  minHeight = 220,
  className,
  maxLength,
  getTextLength,
}: BaseCkeditorProps) {
  const tCommon = useTranslations('common');
  const { token } = theme.useToken();
  const [internalValue, setInternalValue] = useState(initialValue);
  const [runtimeError, setRuntimeError] = useState<string | null>(null);
  const shouldFocusOnReadyRef = useRef(autoFocus);
  const editorRef = useRef<CKEditorInstance | null>(null);
  const isApplyingExternalValueRef = useRef(false);
  const measureTextLength = getTextLength ?? defaultGetTextLength;
  const lastAcceptedValueRef = useRef(value ?? initialValue);

  const editorValue = value ?? internalValue;

  useEffect(() => {
    if (autoFocus) {
      shouldFocusOnReadyRef.current = true;
    }
  }, [autoFocus]);

  useEffect(() => {
    const currentValue = value ?? internalValue;
    if (typeof currentValue !== 'string') {
      return;
    }

    if (typeof maxLength === 'number' && measureTextLength(currentValue) > maxLength) {
      return;
    }

    lastAcceptedValueRef.current = currentValue;
  }, [internalValue, maxLength, measureTextLength, value]);

  useEffect(() => {
    if (typeof value !== 'string') {
      return;
    }

    const editor = editorRef.current;
    if (!editor) {
      return;
    }

    if (editor.getData() === value) {
      return;
    }

    isApplyingExternalValueRef.current = true;
    editor.setData(value);
  }, [value]);

  const themeStyleVariables = useMemo(
    () =>
      ({
        '--app-ckeditor-surface': token.colorBgContainer,
        '--app-ckeditor-surface-subtle': token.colorFillAlter ?? token.colorBgElevated ?? token.colorBgContainer,
        '--app-ckeditor-surface-elevated': token.colorBgElevated ?? token.colorBgContainer,
        '--app-ckeditor-surface-disabled': token.colorFillQuaternary ?? token.colorFillTertiary ?? token.colorFillAlter ?? token.colorBgContainer,
        '--app-ckeditor-border': token.colorBorder,
        '--app-ckeditor-border-secondary': token.colorBorderSecondary ?? token.colorBorder,
        '--app-ckeditor-text': token.colorText,
        '--app-ckeditor-text-secondary': token.colorTextSecondary,
        '--app-ckeditor-placeholder': token.colorTextPlaceholder ?? token.colorTextTertiary ?? token.colorTextSecondary,
        '--app-ckeditor-focus-border': token.colorPrimaryBorder ?? token.colorPrimary,
        '--app-ckeditor-button-hover-bg': token.colorFillTertiary ?? token.colorFillSecondary ?? token.colorFillAlter,
        '--app-ckeditor-button-on-bg': token.colorPrimaryBg,
        '--app-ckeditor-button-on-hover-bg': token.colorPrimaryBgHover ?? token.colorPrimaryBg,
        '--app-ckeditor-button-on-text': token.colorPrimary,
        '--app-ckeditor-link': token.colorLink ?? token.colorPrimary,
        '--app-ckeditor-tooltip-surface': token.colorBgSpotlight ?? token.colorText,
        '--app-ckeditor-tooltip-text': token.colorTextLightSolid,
        '--app-ckeditor-danger': token.colorError,
        '--app-ckeditor-font-family': token.fontFamily,
        '--app-ckeditor-font-size': `${token.fontSize}px`,
        '--app-ckeditor-font-size-sm': `${token.fontSizeSM}px`,
        '--app-ckeditor-line-height': String(token.lineHeight),
        '--app-ckeditor-radius-lg': `${token.borderRadiusLG}px`,
        '--app-ckeditor-radius-sm': `${token.borderRadiusSM}px`,
      }) as Record<string, string>,
    [token],
  );

  useEffect(() => {
    activeThemeScopeCount += 1;
    document.documentElement.classList.add(styles.themeScope);

    return () => {
      activeThemeScopeCount = Math.max(0, activeThemeScopeCount - 1);
      if (activeThemeScopeCount === 0) {
        document.documentElement.classList.remove(styles.themeScope);
      }
    };
  }, []);

  useEffect(() => {
    Object.entries(themeStyleVariables).forEach(([name, value]) => {
      document.documentElement.style.setProperty(name, String(value));
    });
  }, [themeStyleVariables]);

  const rootStyle = useMemo(
    () =>
      ({
        ['--app-ckeditor-min-height' as string]: `${minHeight}px`,
        ...themeStyleVariables,
      }) as CSSProperties,
    [minHeight, themeStyleVariables],
  );

  const handleChange = async (_event: EventInfo, editor: CKEditorInstance) => {
    const nextValue = editor.getData();

    if (typeof maxLength === 'number' && measureTextLength(nextValue) > maxLength) {
      const fallbackValue = lastAcceptedValueRef.current;
      if (editor.getData() !== fallbackValue) {
        isApplyingExternalValueRef.current = true;
        editor.setData(fallbackValue);
      }
      return;
    }

    if (typeof value !== 'string') {
      setInternalValue(nextValue);
    }

    lastAcceptedValueRef.current = nextValue;

    if (isApplyingExternalValueRef.current && typeof value === 'string' && nextValue === value) {
      isApplyingExternalValueRef.current = false;
      return;
    }

    setRuntimeError(null);
    try {
      await actions.onChange(nextValue);
    } catch (error) {
      const normalizedError = error instanceof Error ? error : new Error(String(error));
      setRuntimeError(normalizedError.message);
      actions.onError?.(normalizedError);
    }
  };

  const resolvedOutputLabel = outputLabel ?? tCommon('editor.output');

  return (
    <div className={combineClassNames(styles.root, className)} style={rootStyle}>
      {label ? <Text className={styles.label}>{label}</Text> : null}

      <div className={styles.editor}>
        <CKEditor
          editor={ClassicEditor}
          config={config}
          data={editorValue}
          disabled={disabled}
          onReady={(editor) => {
            editorRef.current = editor;
            if (!shouldFocusOnReadyRef.current) {
              return;
            }

            shouldFocusOnReadyRef.current = false;
            setTimeout(() => {
              editor.editing.view.focus();
            }, 0);
          }}
          onAfterDestroy={() => {
            if (editorRef.current) {
              editorRef.current = null;
            }
          }}
          onChange={handleChange}
        />
      </div>

      {helperText ? (
        <Text type='secondary' className={styles.helperText}>
          {helperText}
        </Text>
      ) : null}

      {showOutput ? (
        <div className={styles.outputBlock}>
          <Text className={styles.outputLabel}>{resolvedOutputLabel}</Text>
          <pre className={styles.outputValue}>{editorValue}</pre>
        </div>
      ) : null}

      {runtimeError ? (
        <Alert
          type='error'
          showIcon
          title={tCommon('editor.actionFailed')}
          description={runtimeError}
        />
      ) : null}
    </div>
  );
}
