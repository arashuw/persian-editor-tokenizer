import { countTokens as countO200kTokens } from "gpt-tokenizer/encoding/o200k_base";
import { countTokens as countCl100kTokens } from "gpt-tokenizer/encoding/cl100k_base";

export type ModelId = "gpt-4o" | "gpt-4-turbo";

export interface ModelProfile {
  id: ModelId;
  name: string;
  tokenizerFamily: string;
  contextWindow: number;
  contextWindowLabel: string;
  countTokens: (text: string) => number;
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
    id: "gpt-4o",
    name: "GPT-4o / o3",
    tokenizerFamily: "o200k_base (دقیق)",
    contextWindow: 128_000,
    contextWindowLabel: "128K",
    countTokens: countO200kTokens,
  },
  {
    id: "gpt-4-turbo",
    name: "GPT-4 Turbo",
    tokenizerFamily: "cl100k_base (دقیق)",
    contextWindow: 128_000,
    contextWindowLabel: "128K",
    countTokens: countCl100kTokens,
  },
] as const;

export function estimateTokensByModel(text: string): ModelTokenEstimate[] {
  return MODEL_PROFILES.map((profile) => {
    if (text.length === 0) {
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

    const estimatedTokens = profile.countTokens(text);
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