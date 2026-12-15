export type MarkdownEditorActions = {
  onChange: (nextMarkdown: string) => void | Promise<void>;
  onError?: (error: Error) => void;
};

