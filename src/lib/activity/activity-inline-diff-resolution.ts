import type { DiffRefs, ReviewPosition } from '../../types/review.ts';

export type ActivityInlineDiffContext = {
  oldCode: string;
  newCode: string;
};

export type ActivityInlineDiffTarget = {
  threadId: number;
  projectId: number;
  mrInfoSeq: string;
  position: ReviewPosition;
};

export type ActivityInlineDiffItem = {
  old_path?: string | null;
  new_path?: string | null;
  diff?: string | null;
};

export type ActivityInlineDiffBundle = {
  diffItems: ActivityInlineDiffItem[];
  diffRefs?: DiffRefs;
};

type DiffLineEntry = {
  lineNumber: number;
  text: string;
};

type ParsedHunk = {
  oldEntries: DiffLineEntry[];
  newEntries: DiffLineEntry[];
};

type RelativeDiffEntries = {
  oldEntries: DiffLineEntry[];
  newEntries: DiffLineEntry[];
};

const toText = (value?: string | number | null) => String(value ?? '').trim();

const toPositiveInteger = (value: unknown) => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return undefined;
  }
  return Math.floor(parsed);
};

const parseHunkHeader = (line: string) => {
  const matched = line.match(/^@@\s*-(\d+)(?:,(\d+))?\s+\+(\d+)(?:,(\d+))?\s*@@/);
  if (!matched) {
    return undefined;
  }

  return {
    oldStart: Number(matched[1]),
    newStart: Number(matched[3]),
  };
};

const parseUnifiedDiffHunks = (rawDiff?: string): ParsedHunk[] => {
  const lines = (rawDiff ?? '').replace(/\r\n/g, '\n').split('\n');
  const hunks: ParsedHunk[] = [];
  let current: ParsedHunk | null = null;
  let oldLine = 0;
  let newLine = 0;

  lines.forEach((line) => {
    if (line.startsWith('@@')) {
      const header = parseHunkHeader(line);
      if (!header) {
        current = null;
        return;
      }

      current = {
        oldEntries: [],
        newEntries: [],
      };
      hunks.push(current);
      oldLine = header.oldStart;
      newLine = header.newStart;
      return;
    }

    if (!current || line.startsWith('\\')) {
      return;
    }

    const marker = line.charAt(0);
    const text = line.slice(1);

    if (marker === ' ') {
      current.oldEntries.push({ lineNumber: oldLine, text });
      current.newEntries.push({ lineNumber: newLine, text });
      oldLine += 1;
      newLine += 1;
      return;
    }

    if (marker === '-') {
      current.oldEntries.push({ lineNumber: oldLine, text });
      oldLine += 1;
      return;
    }

    if (marker === '+') {
      current.newEntries.push({ lineNumber: newLine, text });
      newLine += 1;
    }
  });

  return hunks;
};

const flattenRelativeDiffEntries = (hunks: ParsedHunk[]): RelativeDiffEntries => {
  let oldRelativeLine = 1;
  let newRelativeLine = 1;

  const oldEntries = hunks.flatMap((hunk) => hunk.oldEntries.map((entry) => ({
    lineNumber: oldRelativeLine++,
    text: entry.text,
  })));
  const newEntries = hunks.flatMap((hunk) => hunk.newEntries.map((entry) => ({
    lineNumber: newRelativeLine++,
    text: entry.text,
  })));

  return {
    oldEntries,
    newEntries,
  };
};

const findNearestEntryIndex = (entries: DiffLineEntry[], targetLine?: number | null) => {
  if (entries.length === 0) {
    return -1;
  }

  if (!targetLine || Number.isNaN(targetLine)) {
    return 0;
  }

  let nearestIndex = 0;
  let nearestDistance = Number.POSITIVE_INFINITY;

  entries.forEach((entry, index) => {
    const distance = Math.abs(entry.lineNumber - targetLine);
    if (distance < nearestDistance) {
      nearestIndex = index;
      nearestDistance = distance;
    }
  });

  return nearestIndex;
};

const sliceEntriesAroundIndex = (entries: DiffLineEntry[], anchorIndex: number, radius = 2) => {
  if (entries.length === 0) {
    return '';
  }

  const safeAnchorIndex = anchorIndex >= 0 ? anchorIndex : 0;
  const start = Math.max(safeAnchorIndex - radius, 0);
  const end = Math.min(safeAnchorIndex + radius + 1, entries.length);
  return entries.slice(start, end).map((entry) => entry.text).join('\n');
};

const hasMatchingDiffRefs = (diffRefs: DiffRefs | undefined, position: ReviewPosition) => {
  if (!diffRefs) {
    return false;
  }

  return (
    diffRefs.baseSha === position.baseSha
    && diffRefs.startSha === position.startSha
    && diffRefs.headSha === position.headSha
  );
};

const resolvePathMatchScore = (
  diffItem: ActivityInlineDiffItem,
  position: ReviewPosition,
) => {
  const positionOldPath = toText(position.oldPath);
  const positionNewPath = toText(position.newPath);
  const diffOldPath = toText(diffItem.old_path);
  const diffNewPath = toText(diffItem.new_path);

  if (
    positionOldPath
    && positionNewPath
    && diffOldPath
    && diffNewPath
    && positionOldPath === diffOldPath
    && positionNewPath === diffNewPath
  ) {
    return 3;
  }

  if (positionNewPath && diffNewPath && positionNewPath === diffNewPath) {
    return 2;
  }

  if (positionOldPath && diffOldPath && positionOldPath === diffOldPath) {
    return 1;
  }

  return 0;
};

const resolveMatchingDiffItem = (
  diffItems: ActivityInlineDiffItem[],
  position: ReviewPosition,
) => {
  let bestMatch: ActivityInlineDiffItem | undefined;
  let bestScore = 0;

  diffItems.forEach((diffItem) => {
    const score = resolvePathMatchScore(diffItem, position);
    if (score <= 0 || score <= bestScore) {
      return;
    }
    bestMatch = diffItem;
    bestScore = score;
  });

  return bestMatch;
};

export const extractActivityInlineDiffContextFromPatch = (
  rawDiff: string,
  position: ReviewPosition,
): ActivityInlineDiffContext | undefined => {
  const hunks = parseUnifiedDiffHunks(rawDiff);
  const targetOldLine = toPositiveInteger(position.oldLine);
  const targetNewLine = toPositiveInteger(position.newLine);
  const relativeEntries = flattenRelativeDiffEntries(hunks);
  const hasRelativeNewLine = targetNewLine
    ? relativeEntries.newEntries.some((entry) => entry.lineNumber === targetNewLine)
    : false;
  const hasRelativeOldLine = targetOldLine
    ? relativeEntries.oldEntries.some((entry) => entry.lineNumber === targetOldLine)
    : false;

  if (hasRelativeNewLine || hasRelativeOldLine) {
    const oldAnchorIndex = findNearestEntryIndex(
      relativeEntries.oldEntries,
      targetOldLine ?? targetNewLine,
    );
    const newAnchorIndex = findNearestEntryIndex(
      relativeEntries.newEntries,
      targetNewLine ?? targetOldLine,
    );

    return {
      oldCode: sliceEntriesAroundIndex(relativeEntries.oldEntries, oldAnchorIndex),
      newCode: sliceEntriesAroundIndex(relativeEntries.newEntries, newAnchorIndex),
    };
  }

  for (const hunk of hunks) {
    const matchesNewLine = targetNewLine
      ? hunk.newEntries.some((entry) => entry.lineNumber === targetNewLine)
      : false;
    const matchesOldLine = targetOldLine
      ? hunk.oldEntries.some((entry) => entry.lineNumber === targetOldLine)
      : false;

    if (!matchesNewLine && !matchesOldLine) {
      continue;
    }

    const oldAnchorIndex = findNearestEntryIndex(hunk.oldEntries, targetOldLine ?? targetNewLine);
    const newAnchorIndex = findNearestEntryIndex(hunk.newEntries, targetNewLine ?? targetOldLine);

    return {
      oldCode: sliceEntriesAroundIndex(hunk.oldEntries, oldAnchorIndex),
      newCode: sliceEntriesAroundIndex(hunk.newEntries, newAnchorIndex),
    };
  }

  return undefined;
};

export const buildActivityInlineDiffContextByThreadId = (
  targets: ActivityInlineDiffTarget[],
  bundlesByProjectIdAndMrInfoSeq: Record<string, ActivityInlineDiffBundle>,
): Record<number, ActivityInlineDiffContext> => (
  targets.reduce<Record<number, ActivityInlineDiffContext>>((acc, target) => {
    const key = `${String(target.projectId)}:${target.mrInfoSeq}`;
    const bundle = bundlesByProjectIdAndMrInfoSeq[key];

    if (!bundle || !hasMatchingDiffRefs(bundle.diffRefs, target.position)) {
      return acc;
    }

    const matchingDiff = resolveMatchingDiffItem(bundle.diffItems, target.position);
    if (!matchingDiff?.diff) {
      return acc;
    }

    const context = extractActivityInlineDiffContextFromPatch(matchingDiff.diff, target.position);
    if (context) {
      acc[target.threadId] = context;
    }
    return acc;
  }, {})
);
