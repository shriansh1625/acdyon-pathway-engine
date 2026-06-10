'use client';

import { RecommendationBadge } from '@/components/result/RecommendationBadge';
import { formatDate } from '@/utils/format-date';
import type { SubmissionRecord } from '@/types';

interface SubmissionMobileCardProps {
  submission: SubmissionRecord;
  onExpand: (submission: SubmissionRecord) => void;
}

function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength)}...`;
}

export function SubmissionMobileCard({ submission, onExpand }: SubmissionMobileCardProps) {
  return (
    <button
      type="button"
      onClick={() => onExpand(submission)}
      className="paper-card w-full p-4 text-left transition-shadow duration-300 hover:shadow-lift"
    >
      <div className="mb-2 flex items-start justify-between gap-3">
        <div>
          <p className="font-medium text-foreground">{submission.full_name}</p>
          <p className="text-sm text-ink-muted">{submission.email}</p>
        </div>
        <RecommendationBadge type={submission.recommendation} size="sm" />
      </div>
      <p className="mb-2 text-sm leading-relaxed text-ink-muted">
        {truncate(submission.career_goal, 80)}
      </p>
      <p className="font-mono text-xs text-ink-faint">{formatDate(submission.created_at)}</p>
    </button>
  );
}
