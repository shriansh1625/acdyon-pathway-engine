'use client';

import { motion } from 'framer-motion';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { TableCell, TableRow } from '@/components/ui/table';
import { RecommendationBadge } from '@/components/result/RecommendationBadge';
import { formatDate } from '@/utils/format-date';
import type { SubmissionRecord } from '@/types';

interface SubmissionRowProps {
  submission: SubmissionRecord;
  index: number;
  onExpand: (submission: SubmissionRecord) => void;
}

const MotionTableRow = motion.create(TableRow);

function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength)}...`;
}

export function SubmissionRow({ submission, index, onExpand }: SubmissionRowProps) {
  const truncatedGoal = truncate(submission.career_goal, 60);

  return (
    <MotionTableRow
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
      className="cursor-pointer hover:bg-stone-50/80"
      onClick={() => onExpand(submission)}
    >
      <TableCell className="font-medium">{submission.full_name}</TableCell>
      <TableCell className="text-secondary">{submission.email}</TableCell>
      <TableCell>
        {submission.career_goal.length > 60 ? (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <span>{truncatedGoal}</span>
              </TooltipTrigger>
              <TooltipContent className="max-w-xs">
                <p>{submission.career_goal}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        ) : (
          truncatedGoal
        )}
      </TableCell>
      <TableCell>
        <RecommendationBadge type={submission.recommendation} size="sm" />
      </TableCell>
      <TableCell className="font-mono text-xs text-secondary">
        {formatDate(submission.created_at)}
      </TableCell>
    </MotionTableRow>
  );
}
