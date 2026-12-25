import { getTextStats, type TextStats } from "./stats";
import { estimateTokens, type TokenEstimate } from "./estimate";

export interface TextAnalysis extends TextStats, TokenEstimate {}

export function analyzeText(text: string): TextAnalysis {
  return {
    ...getTextStats(text),
    ...estimateTokens(text),
  };
}

export { getTextStats, estimateTokens };
export type { TextStats, TokenEstimate };

export {
  MODEL_PROFILES,
  estimateTokensByModel,
  type ModelId,
  type ModelProfile,
  type ModelTokenEstimate,
} from "./models";