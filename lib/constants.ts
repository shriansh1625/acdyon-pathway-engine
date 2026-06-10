import type { GoalCategory, ProfessionCategory } from '@/types';

export const GOAL_KEYWORDS: Record<GoalCategory, readonly string[]> = {
  research: ['research', 'academia', 'professor', 'publish', 'thesis', 'scholarly'],
  leadership: ['leadership', 'executive', 'c-suite', 'ceo', 'director', 'manage'],
  business: ['business', 'corporate', 'mba', 'strategy', 'consulting', 'finance'],
  industry: ['industry', 'technical', 'engineer', 'develop', 'skill', 'certif'],
  entrepreneurship: ['entrepreneur', 'startup', 'founder', 'venture', 'innovate'],
  academia: ['teach', 'mentor', 'education', 'train', 'faculty', 'dean'],
  creative: ['creative', 'design', 'art', 'media', 'content', 'write'],
  government: ['government', 'policy', 'public', 'civil', 'administration'],
};

export const GOAL_CATEGORY_PRIORITY: readonly GoalCategory[] = [
  'research',
  'leadership',
  'business',
  'academia',
  'entrepreneurship',
  'industry',
  'creative',
  'government',
];

export const PROFESSION_KEYWORDS: Record<ProfessionCategory, readonly string[]> = {
  technical: ['engineer', 'developer', 'programmer', 'analyst', 'data', 'it', 'tech'],
  business: ['manager', 'director', 'executive', 'business', 'consult', 'finance'],
  academic: ['professor', 'teacher', 'researcher', 'academic', 'lecturer', 'dean'],
  creative: ['designer', 'artist', 'writer', 'creative', 'media', 'market'],
  government: ['government', 'civil', 'officer', 'public', 'policy', 'military'],
  healthcare: ['doctor', 'nurse', 'health', 'medical', 'pharma', 'clinical'],
};

export const PATHWAY_SPECIFIC_SENTENCES: Record<
  'certification' | 'dba' | 'phd' | 'honorary_doctorate',
  string
> = {
  certification:
    'A targeted certification will efficiently build the specific skills you need to advance in your field without the time commitment of a full degree program.',
  dba: 'The DBA program bridges your extensive professional experience with advanced business research methodology, positioning you for senior leadership and strategic roles.',
  phd: 'A PhD will provide the deep research training and academic credentials essential for contributing original knowledge to your field and pursuing scholarly or research-intensive careers.',
  honorary_doctorate:
    'Given your exceptional career trajectory and leadership impact, an Honorary Doctorate would formally recognize your significant contributions and elevate your platform for mentorship and institutional influence.',
};

export const FALLBACK_REASONING =
  'Based on your current profile, a Certification Program is the most accessible starting point. As you gain more experience or refine your career goals, higher-level academic pathways like a DBA, PhD, or Honorary Doctorate may become a stronger fit.';
