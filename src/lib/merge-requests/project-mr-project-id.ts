const toProjectId = (value?: string | number | null) => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return 0;
  }

  return Math.floor(parsed);
};

export const resolveProjectMrProjectId = ({
  routeProjectId,
  mrProjectId,
}: {
  routeProjectId?: string | number | null;
  mrProjectId?: string | number | null;
}) => {
  const resolvedMrProjectId = toProjectId(mrProjectId);
  if (resolvedMrProjectId > 0) {
    return resolvedMrProjectId;
  }

  return toProjectId(routeProjectId);
};
