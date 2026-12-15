export type AuthUserLike = {
  id?: unknown;
  userId?: unknown;
  username?: unknown;
  uniqId?: unknown;
  userNm?: unknown;
  name?: unknown;
};

export type CurrentUserIdentity = {
  userId: string;
  userNm: string;
  candidateIds: string[];
};

export const normalizeIdentityValue = (value: unknown) =>
  typeof value === 'string' ? value.trim() : '';

export const isSameIdentity = (left: string, right: string) =>
  left.toLowerCase() === right.toLowerCase();

export const pushIdentityCandidate = (target: string[], value: unknown) => {
  const normalized = normalizeIdentityValue(value);
  if (!normalized) {
    return;
  }
  if (target.some((candidate) => isSameIdentity(candidate, normalized))) {
    return;
  }
  target.push(normalized);
};

export const hasIdentity = (candidates: string[], value?: string | null) => {
  const normalized = normalizeIdentityValue(value);
  if (!normalized) {
    return false;
  }
  return candidates.some((candidate) => isSameIdentity(candidate, normalized));
};

export const getCurrentUserIdentityFromAuthUser = (
  user?: AuthUserLike | null,
): CurrentUserIdentity | null => {
  if (!user) {
    return null;
  }

  const candidateIds: string[] = [];
  pushIdentityCandidate(candidateIds, user.userId);
  pushIdentityCandidate(candidateIds, user.id);
  pushIdentityCandidate(candidateIds, user.username);
  pushIdentityCandidate(candidateIds, user.uniqId);

  const userId = candidateIds[0] ?? '';
  if (!userId) {
    return null;
  }

  const userNm =
    normalizeIdentityValue(user.userNm)
    || normalizeIdentityValue(user.name)
    || normalizeIdentityValue(user.username)
    || userId;

  return {
    userId,
    userNm,
    candidateIds,
  };
};
