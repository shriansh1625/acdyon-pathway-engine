import { getLlmConfig } from '@/lib/ai/config';
import { grokRecommendationSchema, type GrokChatCompletionResponse } from '@/lib/grok/types';
import { QUALIFICATION_LABELS, RECOMMENDATION_LABELS } from '@/types';
import type { FormData, RecommendationResult } from '@/types';

function buildPrompt(input: FormData, baseline: RecommendationResult): string {
  const qualification = QUALIFICATION_LABELS[input.highestQualification];
  const baselineLabel = RECOMMENDATION_LABELS[baseline.recommendation];

  return `You are an academic pathway advisor. Analyze this unique user profile and recommend exactly ONE academic pathway. Tailor your reasoning specifically to THEIR profession and career goal — do not use generic templates.

## User profile
- Name: ${input.fullName}
- Highest qualification: ${qualification}
- Years of work experience: ${input.yearsOfExperience}
- Current profession: ${input.currentProfession}
- Career goal: ${input.careerGoal}

## Pathway options (use these exact IDs only)
- certification — Certification Program
- dba — Doctor of Business Administration
- phd — PhD (Doctor of Philosophy)
- honorary_doctorate — Honorary Doctorate

## Baseline rules engine suggestion (you may agree or override)
"${baseline.recommendation}" (${baselineLabel}), confidence ${baseline.confidence.toFixed(2)}

## Instructions
- Pick the pathway that best matches THIS specific person's goals and experience level.
- Vary your recommendation when the profile clearly differs (e.g. executives → dba/honorary, researchers → phd).
- Write 2-4 personalized sentences in "reasoning" referencing their actual profession and goal.

Return ONLY valid JSON, no markdown:
{"recommendation":"certification|dba|phd|honorary_doctorate","reasoning":"...","confidence":0.3-0.95}`;
}

function extractJsonContent(content: string): string {
  const fenced = content.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenced?.[1]) {
    return fenced[1].trim();
  }
  return content.trim();
}

export async function recommendWithLlm(
  input: FormData,
  baseline: RecommendationResult,
): Promise<RecommendationResult | null> {
  const config = getLlmConfig();
  if (!config) {
    return null;
  }

  try {
    const response = await fetch(config.url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model,
        temperature: 0.6,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content:
              'You are an academic pathway advisor. Always respond with a single valid JSON object only.',
          },
          {
            role: 'user',
            content: buildPrompt(input, baseline),
          },
        ],
      }),
    });

    if (!response.ok) {
      return null;
    }

    const payload = (await response.json()) as GrokChatCompletionResponse;
    const content = payload.choices[0]?.message?.content;

    if (!content) {
      return null;
    }

    const parsed = grokRecommendationSchema.safeParse(
      JSON.parse(extractJsonContent(content)) as unknown,
    );

    if (!parsed.success) {
      return null;
    }

    return parsed.data;
  } catch {
    return null;
  }
}
