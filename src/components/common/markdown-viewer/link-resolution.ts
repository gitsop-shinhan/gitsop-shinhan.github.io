const INTERNAL_MARKDOWN_BASE_URL = 'https://gitsop.local';
const HASH_ONLY_PREFIX = '#';
const PROTOCOL_PREFIX_REGEX = /^[a-zA-Z][a-zA-Z\d+.-]*:/;

const encodePathSegments = (value: string) =>
  value
    .split('/')
    .filter((segment) => segment.length > 0)
    .map((segment) => encodeURIComponent(segment))
    .join('/');

const normalizeBasePath = (value?: string) => {
  const trimmed = value?.trim() ?? '';
  if (!trimmed) {
    return '';
  }

  return trimmed.endsWith('/') ? trimmed.slice(0, -1) : trimmed;
};

const normalizeFilePath = (value?: string) =>
  value
    ?.split('/')
    .filter((segment) => segment.length > 0)
    .join('/')
    ?? '';

const decodePathSegments = (value: string) =>
  value
    .split('/')
    .filter((segment) => segment.length > 0)
    .map((segment) => {
      try {
        return decodeURIComponent(segment);
      } catch {
        return segment;
      }
    })
    .join('/');

const isBypassHref = (href: string) =>
  !href
  || href.startsWith(HASH_ONLY_PREFIX)
  || href.startsWith('//')
  || PROTOCOL_PREFIX_REGEX.test(href);

export type ResolveMarkdownLinkHrefInput = {
  href?: string | null;
  basePath?: string;
  currentFilePath?: string;
  currentBranch?: string;
  currentTag?: string;
  currentSha?: string;
};

export interface MarkdownRepositoryAssetTarget {
  filePath: string;
  branchName?: string;
  tagName?: string;
  sha?: string;
}

export type ResolveMarkdownRepositoryAssetTargetInput = Pick<
  ResolveMarkdownLinkHrefInput,
  'href' | 'currentFilePath' | 'currentBranch' | 'currentTag' | 'currentSha'
>;

const hasExplicitRevisionParam = (params: URLSearchParams) =>
  params.has('branch') || params.has('tag') || params.has('sha');

const applyRevisionParams = (
  params: URLSearchParams,
  {
    currentBranch,
    currentTag,
    currentSha,
  }: Pick<ResolveMarkdownLinkHrefInput, 'currentBranch' | 'currentTag' | 'currentSha'>,
) => {
  if (hasExplicitRevisionParam(params)) {
    return;
  }

  if (currentBranch) {
    params.set('branch', currentBranch);
  }

  if (currentTag && currentSha) {
    params.set('tag', currentTag);
    params.set('sha', currentSha);
    return;
  }

  if (currentSha) {
    params.set('sha', currentSha);
  }
};

const resolveMarkdownInternalUrl = ({
  href,
  currentFilePath,
}: Pick<ResolveMarkdownLinkHrefInput, 'href' | 'currentFilePath'>) => {
  const normalizedHref = href?.trim() ?? '';
  if (isBypassHref(normalizedHref)) {
    return null;
  }

  const normalizedFilePath = normalizeFilePath(currentFilePath);
  if (!normalizedFilePath) {
    return null;
  }

  const currentFileUrl = new URL(
    `/blob/${encodePathSegments(normalizedFilePath)}`,
    INTERNAL_MARKDOWN_BASE_URL,
  );
  const resolvedUrl = new URL(normalizedHref, currentFileUrl);

  if (resolvedUrl.origin !== INTERNAL_MARKDOWN_BASE_URL) {
    return null;
  }

  if (!resolvedUrl.pathname.startsWith('/blob/')) {
    return null;
  }

  return resolvedUrl;
};

export const resolveMarkdownRepositoryAssetTarget = ({
  href,
  currentFilePath,
  currentBranch,
  currentTag,
  currentSha,
}: ResolveMarkdownRepositoryAssetTargetInput): MarkdownRepositoryAssetTarget | null => {
  const resolvedUrl = resolveMarkdownInternalUrl({ href, currentFilePath });
  if (!resolvedUrl) {
    return null;
  }

  const query = new URLSearchParams(resolvedUrl.search);
  const explicitBranch = query.get('branch')?.trim();
  const explicitTag = query.get('tag')?.trim();
  const explicitSha = query.get('sha')?.trim();

  if (!hasExplicitRevisionParam(query)) {
    applyRevisionParams(query, { currentBranch, currentTag, currentSha });
  }

  const branchName = explicitBranch || query.get('branch')?.trim() || undefined;
  const tagName = explicitTag || query.get('tag')?.trim() || undefined;
  const sha = explicitSha || query.get('sha')?.trim() || undefined;

  return {
    filePath: decodePathSegments(resolvedUrl.pathname.slice('/blob/'.length)),
    ...(branchName ? { branchName } : {}),
    ...(tagName ? { tagName } : {}),
    ...(sha ? { sha } : {}),
  };
};

export const resolveMarkdownLinkHref = ({
  href,
  basePath,
  currentFilePath,
  currentBranch,
  currentTag,
  currentSha,
}: ResolveMarkdownLinkHrefInput) => {
  const normalizedHref = href?.trim() ?? '';
  if (isBypassHref(normalizedHref)) {
    return normalizedHref;
  }

  const normalizedBasePath = normalizeBasePath(basePath);
  if (!normalizedBasePath) {
    return normalizedHref;
  }

  const resolvedUrl = resolveMarkdownInternalUrl({ href, currentFilePath });
  if (!resolvedUrl) {
    return normalizedHref;
  }

  applyRevisionParams(resolvedUrl.searchParams, { currentBranch, currentTag, currentSha });

  return `${normalizedBasePath}${resolvedUrl.pathname}${resolvedUrl.search}${resolvedUrl.hash}`;
};
