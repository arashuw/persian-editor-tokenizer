export type DiffKind = "equal" | "added" | "removed";

export interface DiffSegment {
  kind: DiffKind;
  value: string;
}

const DIFF_TOKEN_REGEX = /\s+|[،؛؟!.,:;()«»"[\]{}]+|[^\s،؛؟!.,:;()«»"[\]{}]+/g;
const MAX_LCS_CELLS = 250_000;

function tokenizeForDiff(text: string): string[] {
  if (text.length === 0) {
    return [];
  }
  return text.match(DIFF_TOKEN_REGEX) ?? [];
}

function coalesceSegments(segments: DiffSegment[]): DiffSegment[] {
  const result: DiffSegment[] = [];

  for (const segment of segments) {
    if (segment.value.length === 0) {
      continue;
    }
    const last = result[result.length - 1];
    if (last && last.kind === segment.kind) {
      last.value += segment.value;
    } else {
      result.push({ kind: segment.kind, value: segment.value });
    }
  }

  return result;
}

function computeLcsDiff(a: string[], b: string[]): DiffSegment[] {
  const m = a.length;
  const n = b.length;

  if (m === 0 && n === 0) return [];
  if (m === 0) return [{ kind: "added", value: b.join("") }];
  if (n === 0) return [{ kind: "removed", value: a.join("") }];

  if (m * n > MAX_LCS_CELLS) {
    return [
      { kind: "removed", value: a.join("") },
      { kind: "added", value: b.join("") },
    ];
  }

  const cols = n + 1;
  const dp = new Int32Array((m + 1) * cols);

  for (let i = m - 1; i >= 0; i--) {
    const rowOffset = i * cols;
    const nextRowOffset = (i + 1) * cols;
    for (let j = n - 1; j >= 0; j--) {
      if (a[i] === b[j]) {
        dp[rowOffset + j] = dp[nextRowOffset + j + 1] + 1;
      } else {
        const down = dp[nextRowOffset + j];
        const right = dp[rowOffset + j + 1];
        dp[rowOffset + j] = down >= right ? down : right;
      }
    }
  }

  const segments: DiffSegment[] = [];
  let i = 0;
  let j = 0;

  while (i < m && j < n) {
    if (a[i] === b[j]) {
      segments.push({ kind: "equal", value: a[i] });
      i++;
      j++;
    } else if (dp[(i + 1) * cols + j] >= dp[i * cols + (j + 1)]) {
      segments.push({ kind: "removed", value: a[i] });
      i++;
    } else {
      segments.push({ kind: "added", value: b[j] });
      j++;
    }
  }

  while (i < m) {
    segments.push({ kind: "removed", value: a[i] });
    i++;
  }

  while (j < n) {
    segments.push({ kind: "added", value: b[j] });
    j++;
  }

  return segments;
}

export function computeTextDiff(before: string, after: string): DiffSegment[] {
  if (before === after) {
    return before.length > 0 ? [{ kind: "equal", value: before }] : [];
  }

  const tokensA = tokenizeForDiff(before);
  const tokensB = tokenizeForDiff(after);

  let start = 0;
  while (
    start < tokensA.length &&
    start < tokensB.length &&
    tokensA[start] === tokensB[start]
  ) {
    start++;
  }

  let endA = tokensA.length;
  let endB = tokensB.length;
  while (
    endA > start &&
    endB > start &&
    tokensA[endA - 1] === tokensB[endB - 1]
  ) {
    endA--;
    endB--;
  }

  const segments: DiffSegment[] = [];

  if (start > 0) {
    segments.push({
      kind: "equal",
      value: tokensA.slice(0, start).join(""),
    });
  }

  segments.push(
    ...computeLcsDiff(tokensA.slice(start, endA), tokensB.slice(start, endB)),
  );

  if (endA < tokensA.length) {
    segments.push({
      kind: "equal",
      value: tokensA.slice(endA).join(""),
    });
  }

  return coalesceSegments(segments);
}