import { z } from 'zod';
import { RECOMMENDATION_TYPES } from '@/types';

export const grokRecommendationSchema = z.object({
  recommendation: z.enum(RECOMMENDATION_TYPES),
  reasoning: z.string().min(20).max(2000),
  confidence: z.number().min(0.3).max(0.95),
});

export type GrokRecommendationPayload = z.infer<typeof grokRecommendationSchema>;

export interface GrokChatCompletionResponse {
  choices: Array<{
    message: {
      content: string | null;
    };
  }>;
}
