import { getLlmConfig } from '@/lib/ai/config';
import { recommendWithLlm } from '@/lib/ai/recommend';
import { recommendPathway as recommendPathwayRules } from '@/lib/recommendation-engine';
import type { FormData, RecommendationResult } from '@/types';

export type RecommendationSource = 'ai' | 'rules';

export interface RecommendationWithSource extends RecommendationResult {
  source: RecommendationSource;
}

export async function recommendPathwayAsync(
  input: FormData,
): Promise<RecommendationWithSource> {
  const baseline = recommendPathwayRules(input);

  if (!getLlmConfig()) {
    return { ...baseline, source: 'rules' };
  }

  try {
    const aiResult = await recommendWithLlm(input, baseline);
    if (aiResult) {
      return { ...aiResult, source: 'ai' };
    }
  } catch {
    // Fall through to rules-based recommendation
  }

  return { ...baseline, source: 'rules' };
}
