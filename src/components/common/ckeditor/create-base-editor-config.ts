import type { EditorConfig } from 'ckeditor5';

const toolbarItems = [
  'heading',
  '|',
  'bold',
  'italic',
  'link',
  '|',
  'bulletedList',
  'numberedList',
  '|',
  'blockQuote',
  'code',
  'codeBlock',
  '|',
  'undo',
  'redo',
] as const;

type CreateBaseEditorConfigParams = {
  plugins: NonNullable<EditorConfig['plugins']>;
  placeholder: string;
};

export function createBaseEditorConfig({
  plugins,
  placeholder,
}: CreateBaseEditorConfigParams): EditorConfig {
  return {
    licenseKey: 'GPL',
    plugins,
    toolbar: {
      items: [...toolbarItems],
      shouldNotGroupWhenFull: true,
    },
    placeholder,
  };
}
