export const normalizeCaseInsensitiveText = (value?: string | null) => {
  return (value ?? '').trim().toLowerCase();
};

export const REPOSITORY_NAME_MAX_LENGTH = 255;
const REPOSITORY_NAME_ALLOWED_PATTERN = /^[A-Za-z0-9_.+\- \p{Extended_Pictographic}\uFE0F\u200D]+$/u;
const REPOSITORY_NAME_START_PATTERN = /^[A-Za-z0-9_\p{Extended_Pictographic}]/u;

export const isCaseInsensitiveMatch = (
  left?: string | null,
  right?: string | null,
) => {
  const normalizedLeft = normalizeCaseInsensitiveText(left);
  const normalizedRight = normalizeCaseInsensitiveText(right);

  return normalizedLeft.length > 0 && normalizedLeft === normalizedRight;
};

export const normalizeRepositoryNameValue = (value?: string | null) => {
  return normalizeCaseInsensitiveText(value);
};

export const isValidRepositoryName = (value?: string | null) => {
  const normalized = value ?? '';

  if (!normalized) {
    return false;
  }

  return normalized.length <= REPOSITORY_NAME_MAX_LENGTH
    && REPOSITORY_NAME_ALLOWED_PATTERN.test(normalized)
    && REPOSITORY_NAME_START_PATTERN.test(normalized);
};

export const isRepositoryNameOverMaxLength = (value?: string | null) => {
  return (value ?? '').length > REPOSITORY_NAME_MAX_LENGTH;
};

export const isValidRepositoryProjectName = (value?: string | null) => {
  return isValidRepositoryName(value);
};

export const buildRepositoryName = ({
  rootGroup,
  subGroup,
  projectName,
}: {
  rootGroup?: string | null;
  subGroup?: string | null;
  projectName?: string | null;
}) => {
  const parts = [rootGroup, subGroup, projectName]
    .filter((value) => typeof value === 'string' && value.length > 0);

  return parts.join('-');
};
