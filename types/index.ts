import type { ReactNode } from 'react';

// ============================================================
// Enum-like constants (mirroring Supabase ENUMs)
// ============================================================

export const QUALIFICATION_LEVELS = [
  'high_school',
  'diploma',
  'bachelors',
  'masters',
  'phd',
  'dba',
] as const;

export type QualificationLevel = (typeof QUALIFICATION_LEVELS)[number];

export const QUALIFICATION_LABELS: Record<QualificationLevel, string> = {
  high_school: 'High School',
  diploma: 'Diploma',
  bachelors: "Bachelor's Degree",
  masters: "Master's Degree",
  phd: 'PhD',
  dba: 'DBA (Doctor of Business Administration)',
};

export const RECOMMENDATION_TYPES = [
  'certification',
  'dba',
  'phd',
  'honorary_doctorate',
] as const;

export type RecommendationType = (typeof RECOMMENDATION_TYPES)[number];

export const RECOMMENDATION_LABELS: Record<RecommendationType, string> = {
  certification: 'Certification Program',
  dba: 'Doctor of Business Administration (DBA)',
  phd: 'PhD (Doctor of Philosophy)',
  honorary_doctorate: 'Honorary Doctorate',
};

// ============================================================
// Form & Submission Types
// ============================================================

/** Raw form input data — exactly what the user fills in */
export interface FormData {
  fullName: string;
  email: string;
  highestQualification: QualificationLevel;
  yearsOfExperience: number;
  currentProfession: string;
  careerGoal: string;
}

/** Payload sent to POST /api/submit (camelCase, matches FormData) */
export interface SubmissionPayload {
  fullName: string;
  email: string;
  highestQualification: QualificationLevel;
  yearsOfExperience: number;
  currentProfession: string;
  careerGoal: string;
}

/** What Supabase returns after INSERT — snake_case matching DB columns */
export interface SubmissionRecord {
  id: string;
  full_name: string;
  email: string;
  highest_qualification: QualificationLevel;
  years_of_experience: number;
  current_profession: string;
  career_goal: string;
  recommendation: RecommendationType;
  recommendation_reasoning: string;
  created_at: string;
}

// ============================================================
// Recommendation Engine Types
// ============================================================

export interface RecommendationResult {
  recommendation: RecommendationType;
  reasoning: string;
  confidence: number;
}

export type ExperienceTier = 'early' | 'mid' | 'senior' | 'executive';
export type QualificationTier = 'foundational' | 'graduate_ready' | 'advanced' | 'terminal';
export type GoalCategory =
  | 'research'
  | 'leadership'
  | 'business'
  | 'industry'
  | 'entrepreneurship'
  | 'academia'
  | 'creative'
  | 'government';
export type ProfessionCategory =
  | 'technical'
  | 'business'
  | 'academic'
  | 'creative'
  | 'government'
  | 'healthcare';

// ============================================================
// API Response Shapes
// ============================================================

export type RecommendationSource = 'ai' | 'rules';

/** Response from POST /api/submit */
export interface SubmitApiResponse {
  success: boolean;
  data?: SubmissionRecord;
  recommendation?: RecommendationResult;
  source?: RecommendationSource;
  emailSent?: boolean;
  emailConfigured?: boolean;
  emailError?: string;
  error?: string;
  validationErrors?: Record<string, string>;
}

export interface SubmissionsStatsResponse {
  total: number;
  byRecommendation: Record<RecommendationType, number>;
}

/** Response from GET /api/submissions */
export interface SubmissionsApiResponse {
  data: SubmissionRecord[];
  count: number;
  page: number;
  totalPages: number;
}

/** Generic API error shape for unexpected errors */
export interface ApiError {
  success: false;
  error: string;
  code?: string;
}

// ============================================================
// Component Prop Types
// ============================================================

export interface RecommendationCardProps {
  result: RecommendationResult;
  formData: FormData;
  onReset: () => void;
  source?: RecommendationSource;
  emailSent?: boolean;
  emailConfigured?: boolean;
  emailError?: string;
}

export interface RecommendationBadgeProps {
  type: RecommendationType;
  size?: 'sm' | 'md' | 'lg';
}

export interface ConfidenceIndicatorProps {
  value: number;
  variant?: 'light' | 'dark';
}

export interface SubmissionsTableProps {
  submissions: SubmissionRecord[];
  isLoading: boolean;
}

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export interface FormFieldProps {
  label: string;
  name: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
}
