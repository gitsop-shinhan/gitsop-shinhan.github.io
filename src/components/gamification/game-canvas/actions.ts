export type GameCanvasActions = {
  onSelectNotice?: () => void | Promise<void>;
  onSelectMergeRequest?: () => void | Promise<void>;
  onSelectGit?: () => void | Promise<void>;
};
