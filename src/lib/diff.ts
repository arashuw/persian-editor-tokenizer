export type DiffKind = "equal" | "added" | "removed";

export interface DiffSegment {
  kind: DiffKind;
  value: string;
}

const DIFF_TOKEN_REGEX = /\s+|[،؛؟!.,:;()«»"[\]{}]+|[^\s،؛؟!.,:;()«»"[\]{}]+/g;
const LINE_SPLIT_REGEX = /[^\n]*\n|[^\n]+/g;
const SENTENCE_SPLIT_REGEX = /[^.!?؟؛\n]+[.!?؟؛\n]*|[.!?؟؛\n]+/g;

const MAX_LCS_CELLS = 250_000;
const CHUNK_TOKEN_SIZE = 200;

function tokenizeForDiff(text: string): string[] {
  if (text.length === 0) {
    return [];
  }
  return text.match(DIFF_TOKEN_REGEX) ?? [];
}

function splitLines(text: string): string[] {
  if (text.length === 0) {
    return [];
  }
  return text.match(LINE_SPLIT_REGEX) ?? [];
}

function splitSentences(text: string): string[] {
  if (text.length === 0) {
    return [];
  }
  return text.match(SENTENCE_SPLIT_REGEX) ?? [];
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

function diffTokenArrays(tokensA: string[], tokensB: string[]): DiffSegment[] {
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

  return segments;
}

function diffTokenChunks(tokensA: string[], tokensB: string[]): DiffSegment[] {
  const segments: DiffSegment[] = [];
  let offsetA = 0;
  let offsetB = 0;

  while (offsetA < tokensA.length || offsetB < tokensB.length) {
    const chunkA = tokensA.slice(offsetA, offsetA + CHUNK_TOKEN_SIZE);
    const chunkB = tokensB.slice(offsetB, offsetB + CHUNK_TOKEN_SIZE);
    segments.push(...diffTokenArrays(chunkA, chunkB));
    offsetA += CHUNK_TOKEN_SIZE;
    offsetB += CHUNK_TOKEN_SIZE;
  }

  return segments;
}

function refineChangedHunks(
  coarseSegments: DiffSegment[],
  refineFn: (removedText: string, addedText: string) => DiffSegment[],
): DiffSegment[] {
  const result: DiffSegment[] = [];
  let removedBuf = "";
  let addedBuf = "";

  const flushHunk = () => {
    if (removedBuf.length > 0 && addedBuf.length > 0) {
      result.push(...refineFn(removedBuf, addedBuf));
    } else if (removedBuf.length > 0) {
      result.push({ kind: "removed", value: removedBuf });
    } else if (addedBuf.length > 0) {
      result.push({ kind: "added", value: addedBuf });
    }
    removedBuf = "";
    addedBuf = "";
  };

  for (const segment of coarseSegments) {
    if (segment.kind === "equal") {
      flushHunk();
      result.push(segment);
    } else if (segment.kind === "removed") {
      removedBuf += segment.value;
    } else {
      addedBuf += segment.value;
    }
  }

  flushHunk();
  return result;
}

function diffSentencePairs(
  removedText: string,
  addedText: string,
): DiffSegment[] {
  const removedSentences = splitSentences(removedText);
  const addedSentences = splitSentences(addedText);
  const pairCount = Math.min(removedSentences.length, addedSentences.length);
  const segments: DiffSegment[] = [];

  for (let i = 0; i < pairCount; i++) {
    const remTokens = tokenizeForDiff(removedSentences[i]);
    const addTokens = tokenizeForDiff(addedSentences[i]);
    if (remTokens.length * addTokens.length <= MAX_LCS_CELLS) {
      segments.push(...diffTokenArrays(remTokens, addTokens));
    } else {
      segments.push(...diffTokenChunks(remTokens, addTokens));
    }
  }

  if (removedSentences.length > pairCount) {
    segments.push({
      kind: "removed",
      value: removedSentences.slice(pairCount).join(""),
    });
  }

  if (addedSentences.length > pairCount) {
    segments.push({
      kind: "added",
      value: addedSentences.slice(pairCount).join(""),
    });
  }

  return segments;
}

function computeWordDiff(before: string, after: string): DiffSegment[] {
  if (before === after) {
    return before.length > 0 ? [{ kind: "equal", value: before }] : [];
  }

  const tokensA = tokenizeForDiff(before);
  const tokensB = tokenizeForDiff(after);

  if (tokensA.length * tokensB.length <= MAX_LCS_CELLS) {
    return diffTokenArrays(tokensA, tokensB);
  }

  const sentencesA = splitSentences(before);
  const sentencesB = splitSentences(after);

  if (sentencesA.length > 1 || sentencesB.length > 1) {
    const sentenceSegments = diffTokenArrays(sentencesA, sentencesB);
    return refineChangedHunks(sentenceSegments, (removedText, addedText) => {
      const remTokens = tokenizeForDiff(removedText);
      const addTokens = tokenizeForDiff(addedText);

      if (remTokens.length * addTokens.length <= MAX_LCS_CELLS) {
        return diffTokenArrays(remTokens, addTokens);
      }

      return diffSentencePairs(removedText, addedText);
    });
  }

  return diffTokenChunks(tokensA, tokensB);
}

export function computeTextDiff(before: string, after: string): DiffSegment[] {
  if (before === after) {
    return before.length > 0 ? [{ kind: "equal", value: before }] : [];
  }

  const linesA = splitLines(before);
  const linesB = splitLines(after);

  if (linesA.length > 1 || linesB.length > 1) {
    const lineSegments = diffTokenArrays(linesA, linesB);
    const refined = refineChangedHunks(lineSegments, computeWordDiff);
    return coalesceSegments(refined);
  }

  return coalesceSegments(computeWordDiff(before, after));
}