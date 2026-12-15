import type { MarkdownEditorActions } from '@/components/common/markdown-editor/actions';
import type { MarkdownEditorProps } from '@/components/common/markdown-editor';
import { createScenarioActions, withNetworkSim } from './_scenarios.template';

const baseActions: MarkdownEditorActions = {
  onChange: async () => {},
};

const sampleMarkdown = `# Merge Request Summary

## Changes
- Add markdown editor component
- Configure CKEditor markdown mode
- Wire storybook scenarios

> This text is stored as markdown.
`;

export const markdownEditorScenarios: Record<string, MarkdownEditorProps> = {
  happyPath: {
    actions: baseActions,
    initialValue: sampleMarkdown,
    label: 'Description',
    helperText: 'Use markdown syntax for headings, lists, links, and code blocks.',
    placeholder: 'Write markdown...',
  },
  emptyResult: {
    actions: baseActions,
    initialValue: '',
    label: 'Description',
    helperText: 'Start writing from an empty draft.',
    placeholder: 'Write markdown...',
  },
  error: {
    actions: createScenarioActions(baseActions, {
      onChange: withNetworkSim(async () => {}, {
        shouldError: true,
        errorMessage: 'Failed to persist markdown content',
      }),
    }),
    initialValue: sampleMarkdown,
    label: 'Description',
    helperText: 'This scenario simulates action failure.',
    placeholder: 'Write markdown...',
  },
  slowNetwork: {
    actions: createScenarioActions(baseActions, {
      onChange: withNetworkSim(async () => {}, { delayMs: 1200 }),
    }),
    initialValue: sampleMarkdown,
    label: 'Description',
    helperText: 'This scenario simulates delayed action handling.',
    placeholder: 'Write markdown...',
  },
};

