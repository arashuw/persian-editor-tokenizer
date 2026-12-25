import type { TokenEstimate } from "./estimate";

export type ModelId = "gemini" | "gpt-4o" | "claude";

export interface ModelProfile {
  id: ModelId;
  name: string;
  tokenizerFamily: string;
  contextWindow: number;
  contextWindowLabel: string;
  weights: {
    persian: number;
    latin: number;
    other: number;
  };
}

export interface ModelTokenEstimate {
  id: ModelId;
  name: string;
  tokenizerFamily: string;
  estimatedTokens: number;
  contextWindow: number;
  contextWindowLabel: string;
  contextUsagePercent: number;
}

export const MODEL_PROFILES: readonly ModelProfile[] = [
  {
    id: "gemini",
    name: "Gemini",
    tokenizerFamily: "SentencePiece (256K)",
    contextWindow: 1_000_000,
    contextWindowLabel: "1M",
    weights: {
      persian: 0.48,
      latin: 0.25,
      other: 0.35,
    },
  },
  {
    id: "gpt-4o",
    name: "GPT-4o",
    tokenizerFamily: "o200k_base (200K)",
    contextWindow: 128_000,
    contextWindowLabel: "128K",
    weights: {
      persian: 0.56,
      latin: 0.25,
      other: 0.38,
    },
  },
  {
    id: "claude",
    name: "Claude",
    tokenizerFamily: "BPE",
    contextWindow: 200_000,
    contextWindowLabel: "200K",
    weights: {
      persian: 0.72,
      latin: 0.26,
      other: 0.42,
    },
  },
] as const;

export function estimateTokensByModel(
  estimate: Pick<TokenEstimate, "persianChars" | "latinChars" | "otherChars">,
): ModelTokenEstimate[] {
  const totalChars =
    estimate.persianChars + estimate.latinChars + estimate.otherChars;

  return MODEL_PROFILES.map((profile) => {
    if (totalChars === 0) {
      return {
        id: profile.id,
        name: profile.name,
        tokenizerFamily: profile.tokenizerFamily,
        estimatedTokens: 0,
        contextWindow: profile.contextWindow,
        contextWindowLabel: profile.contextWindowLabel,
        contextUsagePercent: 0,
      };
    }

    const rawScore =
      estimate.persianChars * profile.weights.persian +
      estimate.latinChars * profile.weights.latin +
      estimate.otherChars * profile.weights.other;

    const estimatedTokens = Math.max(1, Math.round(rawScore));
    const contextUsagePercent = Math.min(
      100,
      (estimatedTokens / profile.contextWindow) * 100,
    );

    return {
      id: profile.id,
      name: profile.name,
      tokenizerFamily: profile.tokenizerFamily,
      estimatedTokens,
      contextWindow: profile.contextWindow,
      contextWindowLabel: profile.contextWindowLabel,
      contextUsagePercent,
    };
  });
}