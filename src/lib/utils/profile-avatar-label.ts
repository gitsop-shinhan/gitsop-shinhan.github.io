const DEFAULT_AVATAR_LABEL = '-';

const normalizeIdentityText = (value?: string | null) => {
  const normalized = value?.trim();
  return normalized || undefined;
};

const isKnownPlaceholderName = (value: string) => {
  const lowerCased = value.toLowerCase();
  return lowerCased === '-' || lowerCased === 'unknown' || lowerCased === 'n/a';
};

export type ProfileIdentityForAvatar = {
  userNm?: string | null;
  userId?: string | null;
  lookupKey?: string | null;
};

export const resolveAvatarDisplayName = ({
  userNm,
  userId,
  lookupKey,
}: ProfileIdentityForAvatar) => {
  const normalizedUserName = normalizeIdentityText(userNm);
  if (normalizedUserName && !isKnownPlaceholderName(normalizedUserName)) {
    return normalizedUserName;
  }

  return (
    normalizeIdentityText(userId)
    ?? normalizeIdentityText(lookupKey)
    ?? DEFAULT_AVATAR_LABEL
  );
};

export const resolveAvatarLabel = (identity: ProfileIdentityForAvatar) => {
  const displayName = resolveAvatarDisplayName(identity);
  return (Array.from(displayName)[0] ?? DEFAULT_AVATAR_LABEL).toUpperCase();
};
