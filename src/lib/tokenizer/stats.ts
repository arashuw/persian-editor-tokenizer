export interface TextStats {
  characters: number;
  charactersNoSpaces: number;
  words: number;
  lines: number;
  paragraphs: number;
  zwnjCount: number;
}

export function getTextStats(text: string): TextStats {
  if (text.length === 0) {
    return {
      characters: 0,
      charactersNoSpaces: 0,
      words: 0,
      lines: 0,
      paragraphs: 0,
      zwnjCount: 0,
    };
  }

  const normalized = text.replace(/\r\n?/g, "\n");
  const trimmed = normalized.trim();

  const characters = normalized.length;
  const charactersNoSpaces = normalized.replace(/\s/g, "").length;
  const words = (
    normalized.match(/[\p{L}\p{N}]+(?:\u200C+[\p{L}\p{N}]+)*/gu) ?? []
  ).length;
  const lines = normalized.split("\n").length;
  const paragraphs = trimmed ? trimmed.split(/\n(?:[ \t]*\n)+/).length : 0;
  const zwnjCount = (normalized.match(/\u200C/g) ?? []).length;

  return {
    characters,
    charactersNoSpaces,
    words,
    lines,
    paragraphs,
    zwnjCount,
  };
}