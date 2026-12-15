const MARKDOWN_EXTENSIONS = new Set(['md', 'mdx', 'markdown']);

const IMAGE_EXTENSIONS = new Set([
  'png',
  'jpg',
  'jpeg',
  'gif',
  'svg',
  'webp',
  'bmp',
  'ico',
  'avif',
]);

const UNSUPPORTED_EXTENSIONS = new Set([
  '7z',
  'avi',
  'bin',
  'doc',
  'docx',
  'dll',
  'dylib',
  'exe',
  'flac',
  'gz',
  'hwp',
  'hwpx',
  'jar',
  'mkv',
  'mov',
  'mp3',
  'mp4',
  'mpeg',
  'mpg',
  'original',
  'otf',
  'pdf',
  'ppt',
  'pptx',
  'rar',
  'so',
  'tar',
  'tgz',
  'ttf',
  'wav',
  'webm',
  'woff',
  'woff2',
  'xls',
  'xlsx',
  'zip',
]);

export type RepositoryFileDisplayKind =
  | 'markdown'
  | 'text'
  | 'image'
  | 'unsupported';

export type RepositoryFileDisplay = {
  kind: RepositoryFileDisplayKind;
  isPreviewableText: boolean;
};

const resolveExtension = (fileName: string) => {
  const trimmed = fileName.trim().toLowerCase();
  const lastDotIndex = trimmed.lastIndexOf('.');

  if (lastDotIndex <= 0 || lastDotIndex === trimmed.length - 1) {
    return '';
  }

  return trimmed.slice(lastDotIndex + 1);
};

export const resolveRepositoryFileDisplay = (fileName: string): RepositoryFileDisplay => {
  const extension = resolveExtension(fileName);

  if (IMAGE_EXTENSIONS.has(extension)) {
    return {
      kind: 'image',
      isPreviewableText: false,
    };
  }

  if (UNSUPPORTED_EXTENSIONS.has(extension)) {
    return {
      kind: 'unsupported',
      isPreviewableText: false,
    };
  }

  if (MARKDOWN_EXTENSIONS.has(extension)) {
    return {
      kind: 'markdown',
      isPreviewableText: true,
    };
  }

  return {
    kind: 'text',
    isPreviewableText: true,
  };
};
