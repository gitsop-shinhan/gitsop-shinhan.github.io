import type { ChangeData, DiffType, HunkData } from 'react-diff-view';

type DiffOp = {
  type: 'equal' | 'insert' | 'delete';
  value: string;
};

const normalizeCodeLines = (code: string) => {
  const normalized = code.replace(/\r\n/g, '\n');
  if (normalized.length === 0) {
    return [];
  }
  return normalized.split('\n');
};

const computeLineDiff = (oldLines: string[], newLines: string[]): DiffOp[] => {
  const oldLength = oldLines.length;
  const newLength = newLines.length;
  const dp = Array.from({ length: oldLength + 1 }, () =>
    Array(newLength + 1).fill(0),
  );

  for (let i = oldLength - 1; i >= 0; i -= 1) {
    for (let j = newLength - 1; j >= 0; j -= 1) {
      if (oldLines[i] === newLines[j]) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
  }

  const ops: DiffOp[] = [];
  let i = 0;
  let j = 0;

  while (i < oldLength || j < newLength) {
    if (i < oldLength && j < newLength && oldLines[i] === newLines[j]) {
      ops.push({ type: 'equal', value: oldLines[i] });
      i += 1;
      j += 1;
      continue;
    }

    // Prefer deletions on ties so replacements show the old block first.
    if (j < newLength && (i === oldLength || dp[i][j + 1] > dp[i + 1][j])) {
      ops.push({ type: 'insert', value: newLines[j] });
      j += 1;
      continue;
    }

    if (i < oldLength) {
      ops.push({ type: 'delete', value: oldLines[i] });
      i += 1;
    }
  }

  return ops;
};

const buildDiffHunks = (ops: DiffOp[]) => {
  if (ops.length === 0) {
    return { hunks: [] as HunkData[], diffType: 'modify' as DiffType };
  }

  let oldLine = 1;
  let newLine = 1;
  const changes: ChangeData[] = [];

  ops.forEach((op) => {
    if (op.type === 'equal') {
      changes.push({
        type: 'normal',
        isNormal: true,
        oldLineNumber: oldLine,
        newLineNumber: newLine,
        content: op.value,
      });
      oldLine += 1;
      newLine += 1;
      return;
    }

    if (op.type === 'delete') {
      changes.push({
        type: 'delete',
        isDelete: true,
        lineNumber: oldLine,
        content: op.value,
      });
      oldLine += 1;
      return;
    }

    changes.push({
      type: 'insert',
      isInsert: true,
      lineNumber: newLine,
      content: op.value,
    });
    newLine += 1;
  });

  const oldLines = oldLine - 1;
  const newLines = newLine - 1;
  const oldStart = oldLines === 0 ? 0 : 1;
  const newStart = newLines === 0 ? 0 : 1;
  const diffType: DiffType =
    oldLines === 0 && newLines > 0
      ? 'add'
      : oldLines > 0 && newLines === 0
        ? 'delete'
        : 'modify';

  return {
    diffType,
    hunks: [
      {
        content: `@@ -${oldStart},${oldLines} +${newStart},${newLines} @@`,
        oldStart,
        oldLines,
        newStart,
        newLines,
        changes,
      },
    ],
  };
};

export const buildDiffData = (codeA: string, codeB: string) => {
  const oldLines = normalizeCodeLines(codeA);
  const newLines = normalizeCodeLines(codeB);
  const ops = computeLineDiff(oldLines, newLines);
  return buildDiffHunks(ops);
};
