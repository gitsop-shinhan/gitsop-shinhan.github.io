type ResolveTimelineHorizontalWheelDeltaInput = {
  deltaX: number;
  deltaY: number;
  shiftKey: boolean;
  intentThresholdPx: number;
};

type ResolveAutoShiftTimelineWindowDirectionInput = {
  deltaX: number;
  deltaY: number;
  shiftKey: boolean;
  scrollLeft: number;
  maxScrollLeft: number;
  edgeThresholdPx: number;
  intentThresholdPx: number;
  nowMs: number;
  lastTriggeredAtMs?: number;
  cooldownMs: number;
};

export const resolveAutoShiftHorizontalWheelDelta = ({
  deltaX,
  deltaY,
  shiftKey,
  intentThresholdPx,
}: ResolveTimelineHorizontalWheelDeltaInput) => {
  const normalizedThreshold = Math.max(0, intentThresholdPx);
  const absDeltaX = Math.abs(deltaX);
  const absDeltaY = Math.abs(deltaY);

  if (absDeltaX >= absDeltaY && absDeltaX > normalizedThreshold) {
    return deltaX;
  }

  if (shiftKey && absDeltaY > normalizedThreshold) {
    return deltaY;
  }

  return 0;
};

const isInEdgeRange = (value: number, target: number, edgeThresholdPx: number) => {
  return value >= target - Math.max(0, edgeThresholdPx) && value <= target + Math.max(0, edgeThresholdPx);
};

export const resolveAutoShiftTimelineWindowDirectionByEdge = ({
  scrollLeft,
  maxScrollLeft,
  edgeThresholdPx,
}: {
  scrollLeft: number;
  maxScrollLeft: number;
  edgeThresholdPx: number;
}): 'prev' | 'next' | undefined => {
  if (!Number.isFinite(scrollLeft) || !Number.isFinite(maxScrollLeft) || maxScrollLeft <= 0) {
    return undefined;
  }

  if (isInEdgeRange(scrollLeft, 0, edgeThresholdPx)) {
    return 'prev';
  }

  if (isInEdgeRange(scrollLeft, maxScrollLeft, edgeThresholdPx)) {
    return 'next';
  }

  return undefined;
};

export const resolveAutoShiftTimelineWindowDirection = ({
  deltaX,
  deltaY,
  shiftKey,
  scrollLeft,
  maxScrollLeft,
  edgeThresholdPx,
  intentThresholdPx,
  nowMs,
  lastTriggeredAtMs,
  cooldownMs,
}: ResolveAutoShiftTimelineWindowDirectionInput): 'prev' | 'next' | undefined => {
  if (
    typeof lastTriggeredAtMs === 'number'
    && nowMs - lastTriggeredAtMs < Math.max(0, cooldownMs)
  ) {
    return undefined;
  }

  const horizontalDelta = resolveAutoShiftHorizontalWheelDelta({
    deltaX,
    deltaY,
    shiftKey,
    intentThresholdPx,
  });

  const normalizedThreshold = Math.max(0, intentThresholdPx);
  const edgeDirection = resolveAutoShiftTimelineWindowDirectionByEdge({
    scrollLeft,
    maxScrollLeft,
    edgeThresholdPx,
  });

  if (edgeDirection === 'prev' && horizontalDelta < -normalizedThreshold) {
    return 'prev';
  }

  if (edgeDirection === 'next' && horizontalDelta > normalizedThreshold) {
    return 'next';
  }

  return undefined;
};

type ShouldAutoShiftTimelineWindowOnEdgeInput = {
  scrollLeft: number;
  maxScrollLeft: number;
  edgeThresholdPx: number;
  nowMs: number;
  lastTriggeredAtMs?: number;
  cooldownMs: number;
};

export const resolveAutoShiftTimelineWindowDirectionOnEdge = ({
  scrollLeft,
  maxScrollLeft,
  edgeThresholdPx,
  nowMs,
  lastTriggeredAtMs,
  cooldownMs,
}: ShouldAutoShiftTimelineWindowOnEdgeInput): 'prev' | 'next' | undefined => {
  if (
    typeof lastTriggeredAtMs === 'number'
    && nowMs - lastTriggeredAtMs < Math.max(0, cooldownMs)
  ) {
    return undefined;
  }

  return resolveAutoShiftTimelineWindowDirectionByEdge({
    scrollLeft,
    maxScrollLeft,
    edgeThresholdPx,
  });
};
