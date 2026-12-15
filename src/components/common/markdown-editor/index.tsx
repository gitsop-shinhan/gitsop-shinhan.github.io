'use client';

import dynamic from 'next/dynamic';
import type { MarkdownEditorActions } from './actions';

export interface MarkdownEditorProps {
  actions: MarkdownEditorActions;
  value?: string;
  initialValue?: string;
  placeholder?: string;
  autoFocus?: boolean;
  disabled?: boolean;
  label?: string;
  helperText?: string;
  showMarkdownOutput?: boolean;
  markdownOutputLabel?: string;
  minHeight?: number;
  className?: string;
  maxLength?: number;
}

const MarkdownEditorClient = dynamic(() => import('./markdown-editor-client'), {
  ssr: false,
});

export default function MarkdownEditor(props: MarkdownEditorProps) {
  return <MarkdownEditorClient {...props} />;
}
