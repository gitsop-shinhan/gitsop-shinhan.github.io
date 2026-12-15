export type ProjectMemberSearchResetState = {
  pendingSelectionKeyword: string | null;
  pendingSelectionLabel: string | null;
};

export const createProjectMemberSearchResetState = (): ProjectMemberSearchResetState => ({
  pendingSelectionKeyword: null,
  pendingSelectionLabel: null,
});

export const beginProjectMemberSearchReset = (
  keyword: string,
  selectedLabel?: string,
): ProjectMemberSearchResetState => ({
  pendingSelectionKeyword: keyword ? keyword : null,
  pendingSelectionLabel: selectedLabel ? selectedLabel : null,
});

export const resolveProjectMemberSearchKeyword = (
  state: ProjectMemberSearchResetState,
  keyword: string,
) => {
  if (
    (state.pendingSelectionKeyword && keyword === state.pendingSelectionKeyword)
    || (state.pendingSelectionLabel && keyword === state.pendingSelectionLabel)
  ) {
    return {
      shouldIgnore: true,
      nextState: createProjectMemberSearchResetState(),
    };
  }

  return {
    shouldIgnore: false,
    nextState: createProjectMemberSearchResetState(),
  };
};
