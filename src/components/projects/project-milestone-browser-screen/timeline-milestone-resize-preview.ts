type ResolveMilestoneResizePreviewInput = {
  initialLeftPx: number;
  initialWidthPx: number;
  resizeStartDeltaPx?: number;
  resizeEndDeltaPx?: number;
  minWidthPx?: number;
};

export type MilestoneResizePreview = {
  leftPx: number;
  widthPx: number;
  isResizing: boolean;
};

export const resolveMilestoneResizePreview = ({
  initialLeftPx,
  initialWidthPx,
  resizeStartDeltaPx = 0,
  resizeEndDeltaPx = 0,
  minWidthPx = 4,
}: ResolveMilestoneResizePreviewInput): MilestoneResizePreview => {
  const safeMinWidthPx = Math.max(1, minWidthPx);
  const baseWidthPx = Math.max(safeMinWidthPx, initialWidthPx);

  let leftPx = initialLeftPx;
  let widthPx = baseWidthPx;

  if (resizeStartDeltaPx !== 0) {
    const rightEdgePx = leftPx + widthPx;
    const resizedWidthPx = Math.max(safeMinWidthPx, widthPx - resizeStartDeltaPx);
    leftPx = rightEdgePx - resizedWidthPx;
    widthPx = resizedWidthPx;
  }

  if (resizeEndDeltaPx !== 0) {
    widthPx = Math.max(safeMinWidthPx, widthPx + resizeEndDeltaPx);
  }

  return {
    leftPx,
    widthPx,
    isResizing: resizeStartDeltaPx !== 0 || resizeEndDeltaPx !== 0,
  };
};
