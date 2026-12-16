'use client';

import { useMemo } from 'react';
import {
  Autoformat,
  BlockQuote,
  Bold,
  Code,
  CodeBlock,
  Essentials,
  Heading,
  Italic,
  Link,
  List,
  Markdown,
  Paragraph,
  Table,
  Undo,
  type EditorConfig,
} from 'ckeditor5';
import { useTranslations } from 'next-intl';
import { getTextLength } from '@/lib/text-limit';
import type { MarkdownEditorProps } from './index';
import BaseCkeditor from '../ckeditor/base-ckeditor';
import { createBaseEditorConfig } from '../ckeditor/create-base-editor-config';

export default function MarkdownEditorClient({
  actions,
  value,
  initialValue = '',
  placeholder,
  autoFocus = false,
  disabled = false,
  label,
  helperText,
  showMarkdownOutput = false,
  markdownOutputLabel,
  minHeight = 220,
  className,
  maxLength,
}: MarkdownEditorProps) {
  const tCommon = useTranslations('common');
  const resolvedPlaceholder = placeholder ?? tCommon('editor.markdownPlaceholder');
  const resolvedOutputLabel = markdownOutputLabel ?? tCommon('editor.markdownOutput');

  const editorConfig = useMemo<EditorConfig>(
    () => createBaseEditorConfig({
      plugins: [
        Essentials,
        Paragraph,
        Heading,
        Bold,
        Italic,
        Link,
        List,
        BlockQuote,
        Code,
        CodeBlock,
        Autoformat,
        Markdown,
        Table,
        Undo,
      ],
      placeholder: resolvedPlaceholder,
    }),
    [resolvedPlaceholder],
  );

  return (
    <BaseCkeditor
      actions={actions}
      config={editorConfig}
      value={value}
      initialValue={initialValue}
      autoFocus={autoFocus}
      disabled={disabled}
      label={label}
      helperText={helperText}
      showOutput={showMarkdownOutput}
      outputLabel={resolvedOutputLabel}
      minHeight={minHeight}
      className={className}
      maxLength={maxLength}
      getTextLength={getTextLength}
    />
  );
}
