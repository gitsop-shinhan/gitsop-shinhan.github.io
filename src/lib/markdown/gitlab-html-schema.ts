import { defaultSchema } from 'rehype-sanitize';

const merge = <T,>(base: readonly T[] | null | undefined, extra: readonly T[]) => (
  Array.from(new Set([...(base ?? []), ...extra]))
);

export const gitlabHtmlSanitizeSchema = {
  ...defaultSchema,
  tagNames: merge(defaultSchema.tagNames, [
    'details',
    'summary',
    'abbr',
    'span',
    'table',
    'thead',
    'tbody',
    'tfoot',
    'tr',
    'td',
    'th',
    'colgroup',
    'col',
    'kbd',
    's',
    'sub',
    'sup',
  ]),
  attributes: {
    ...defaultSchema.attributes,
    a: merge(defaultSchema.attributes?.a, ['href', 'title', 'target', 'rel']),
    img: merge(defaultSchema.attributes?.img, ['src', 'alt', 'title', 'width', 'height']),
    td: merge(defaultSchema.attributes?.td, ['align', 'colspan', 'rowspan']),
    th: merge(defaultSchema.attributes?.th, ['align', 'colspan', 'rowspan']),
    col: merge(defaultSchema.attributes?.col, ['width', 'span']),
    '*': merge(defaultSchema.attributes?.['*'], ['id', 'title', 'dir', 'lang']),
    abbr: merge(defaultSchema.attributes?.abbr, ['title']),
    span: merge(defaultSchema.attributes?.span, []),
    details: merge(defaultSchema.attributes?.details, ['open']),
    summary: merge(defaultSchema.attributes?.summary, []),
  },
  clobberPrefix: 'md-',
};
