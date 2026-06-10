import {
  FALLBACK_REASONING,
  GOAL_CATEGORY_PRIORITY,
  GOAL_KEYWORDS,
  PATHWAY_SPECIFIC_SENTENCES,
  PROFESSION_KEYWORDS,
} from '@/lib/constants';
import type {
  ExperienceTier,
  FormData,
  GoalCategory,
  ProfessionCategory,
  QualificationLevel,
  QualificationTier,
  RecommendationResult,
  RecommendationType,
} from '@/types';
import { QUALIFICATION_LABELS, RECOMMENDATION_LABELS } from '@/types';

type PathwayScores = Record<RecommendationType, number>;

function getExperienceTier(years: number): ExperienceTier {
  if (years <= 2) return 'early';
  if (years <= 7) return 'mid';
  if (years <= 15) return 'senior';
  return 'executive';
}

function getQualificationTier(qualification: QualificationLevel): QualificationTier {
  switch (qualification) {
    case 'high_school':
    case 'diploma':
      return 'foundational';
    case 'bachelors':
      return 'graduate_ready';
    case 'masters':
      return 'advanced';
    case 'phd':
    case 'dba':
      return 'terminal';
  }
}

function countKeywordHits(text: string, keywords: readonly string[]): number {
  const lower = text.toLowerCase();
  return keywords.reduce((count, keyword) => {
    return lower.includes(keyword.toLowerCase()) ? count + 1 : count;
  }, 0);
}

function classifyByKeywords<T extends string>(
  text: string,
  keywordMap: Record<T, readonly string[]>,
  priority: readonly T[],
  fallback: T,
): T {
  const hits = Object.entries(keywordMap).map(([category, keywords]) => ({
    category: category as T,
    hits: countKeywordHits(text, keywords as readonly string[]),
  }));

  const maxHits = Math.max(...hits.map((entry) => entry.hits), 0);
  if (maxHits === 0) {
    return fallback;
  }

  const topCategories = hits.filter((entry) => entry.hits === maxHits).map((entry) => entry.category);

  for (const category of priority) {
    if (topCategories.includes(category)) {
      return category;
    }
  }

  return topCategories[0] ?? fallback;
}

function classifyGoalCategory(careerGoal: string): GoalCategory {
  return classifyByKeywords(careerGoal, GOAL_KEYWORDS, GOAL_CATEGORY_PRIORITY, 'industry');
}

function classifyProfessionCategory(currentProfession: string): ProfessionCategory {
  const priority: ProfessionCategory[] = [
    'technical',
    'business',
    'academic',
    'creative',
    'government',
    'healthcare',
  ];
  return classifyByKeywords(currentProfession, PROFESSION_KEYWORDS, priority, 'business');
}

function scoreCertification(
  experienceTier: ExperienceTier,
  qualificationTier: QualificationTier,
  goalCategory: GoalCategory,
  professionCategory: ProfessionCategory,
): number {
  let score = 0;

  if (experienceTier === 'early') score += 30;
  if (experienceTier === 'mid') score += 15;
  if (qualificationTier === 'foundational') score += 25;
  if (qualificationTier === 'graduate_ready') score += 15;
  if (goalCategory === 'industry') score += 25;
  if (goalCategory === 'creative') score += 15;
  if (goalCategory === 'government') score += 10;
  if (professionCategory === 'technical') score += 10;
  if (professionCategory === 'creative') score += 10;
  if (experienceTier === 'executive') score -= 20;
  if (qualificationTier === 'terminal') score -= 15;

  return score;
}

function scoreDba(
  experienceTier: ExperienceTier,
  qualificationTier: QualificationTier,
  goalCategory: GoalCategory,
  professionCategory: ProfessionCategory,
): number {
  let score = 0;

  if (experienceTier === 'senior') score += 30;
  if (experienceTier === 'executive') score += 35;
  if (goalCategory === 'business') score += 25;
  if (goalCategory === 'leadership') score += 25;
  if (goalCategory === 'entrepreneurship') score += 10;
  if (qualificationTier === 'graduate_ready') score += 20;
  if (qualificationTier === 'advanced') score += 30;
  if (professionCategory === 'business') score += 15;
  if (professionCategory === 'government') score += 10;
  if (qualificationTier === 'foundational') score -= 30;
  if (experienceTier === 'early') score -= 20;
  if (qualificationTier === 'terminal') score -= 15;

  return score;
}

function scorePhd(
  experienceTier: ExperienceTier,
  qualificationTier: QualificationTier,
  goalCategory: GoalCategory,
  professionCategory: ProfessionCategory,
): number {
  let score = 0;

  if (goalCategory === 'research') score += 35;
  if (goalCategory === 'academia') score += 30;
  if (goalCategory === 'government') score += 15;
  if (qualificationTier === 'graduate_ready') score += 20;
  if (qualificationTier === 'advanced') score += 30;
  if (experienceTier === 'mid') score += 15;
  if (experienceTier === 'senior') score += 10;
  if (professionCategory === 'academic') score += 20;
  if (professionCategory === 'technical') score += 10;
  if (professionCategory === 'healthcare') score += 10;
  if (qualificationTier === 'foundational') score -= 25;
  if (qualificationTier === 'terminal') score -= 15;
  if (goalCategory === 'industry') score -= 10;

  return score;
}

function scoreHonoraryDoctorate(
  experienceTier: ExperienceTier,
  qualificationTier: QualificationTier,
  goalCategory: GoalCategory,
  professionCategory: ProfessionCategory,
): number {
  let score = 0;

  if (experienceTier === 'executive') score += 40;
  if (experienceTier === 'senior') score += 20;
  if (qualificationTier === 'advanced') score += 30;
  if (qualificationTier === 'terminal') score += 25;
  if (goalCategory === 'leadership') score += 30;
  if (goalCategory === 'entrepreneurship') score += 25;
  if (goalCategory === 'academia') score += 15;
  if (professionCategory === 'business') score += 15;
  if (professionCategory === 'academic') score += 10;
  if (experienceTier === 'early') score -= 40;
  if (experienceTier === 'mid') score -= 30;
  if (qualificationTier === 'foundational') score -= 25;

  return score;
}

function calculateScores(
  experienceTier: ExperienceTier,
  qualificationTier: QualificationTier,
  goalCategory: GoalCategory,
  professionCategory: ProfessionCategory,
): PathwayScores {
  return {
    certification: scoreCertification(
      experienceTier,
      qualificationTier,
      goalCategory,
      professionCategory,
    ),
    dba: scoreDba(experienceTier, qualificationTier, goalCategory, professionCategory),
    phd: scorePhd(experienceTier, qualificationTier, goalCategory, professionCategory),
    honorary_doctorate: scoreHonoraryDoctorate(
      experienceTier,
      qualificationTier,
      goalCategory,
      professionCategory,
    ),
  };
}

function getTopTwoPathways(scores: PathwayScores): {
  winner: RecommendationType;
  winnerScore: number;
  runnerUpScore: number;
} {
  const entries = Object.entries(scores) as [RecommendationType, number][];
  const sorted = [...entries].sort((a, b) => b[1] - a[1]);
  const winner = sorted[0]?.[0] ?? 'certification';
  const winnerScore = sorted[0]?.[1] ?? 0;
  const runnerUpScore = sorted[1]?.[1] ?? 0;

  return { winner, winnerScore, runnerUpScore };
}

function calculateConfidence(winnerScore: number, runnerUpScore: number): number {
  const raw = (winnerScore - runnerUpScore) / Math.max(winnerScore, 1);
  return Math.min(0.95, Math.max(0.3, raw));
}

function getConfidenceSentence(confidence: number): string {
  if (confidence >= 0.75) {
    return 'This recommendation is a strong match for your profile.';
  }
  if (confidence >= 0.5) {
    return 'This is a solid recommendation, though you may also want to explore adjacent pathways.';
  }
  return 'This recommendation edges out other options — consider discussing with an academic advisor for personalized guidance.';
}

function generateReasoning(
  input: FormData,
  recommendation: RecommendationType,
  confidence: number,
): string {
  const qualificationLabel = QUALIFICATION_LABELS[input.highestQualification];
  const recommendationLabel = RECOMMENDATION_LABELS[recommendation];
  const pathwaySentence = PATHWAY_SPECIFIC_SENTENCES[recommendation];
  const confidenceSentence = getConfidenceSentence(confidence);

  return `Based on your profile as a ${input.currentProfession} with ${input.yearsOfExperience} years of experience and a ${qualificationLabel} background, a ${recommendationLabel} aligns best with your goal of ${input.careerGoal}. ${pathwaySentence} ${confidenceSentence}`;
}

export function recommendPathway(input: FormData): RecommendationResult {
  const experienceTier = getExperienceTier(input.yearsOfExperience);
  const qualificationTier = getQualificationTier(input.highestQualification);
  const goalCategory = classifyGoalCategory(input.careerGoal);
  const professionCategory = classifyProfessionCategory(input.currentProfession);

  const scores = calculateScores(
    experienceTier,
    qualificationTier,
    goalCategory,
    professionCategory,
  );

  const { winner, winnerScore, runnerUpScore } = getTopTwoPathways(scores);

  if (winnerScore <= 0) {
    return {
      recommendation: 'certification',
      reasoning: FALLBACK_REASONING,
      confidence: 0.3,
    };
  }

  const confidence = calculateConfidence(winnerScore, runnerUpScore);
  const reasoning = generateReasoning(input, winner, confidence);

  return {
    recommendation: winner,
    reasoning,
    confidence,
  };
}
