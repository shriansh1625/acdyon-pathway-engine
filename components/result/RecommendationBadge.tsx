import type { ReactNode } from 'react';
import { Award, Briefcase, Crown, GraduationCap } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/utils/cn';
import type { RecommendationBadgeProps, RecommendationType } from '@/types';

const badgeStyles: Record<RecommendationType, string> = {
  certification: 'bg-sky-50 text-sky-800 border-sky-200',
  dba: 'bg-violet-50 text-violet-800 border-violet-200',
  phd: 'bg-teal-50 text-teal-800 border-teal-200',
  honorary_doctorate: 'bg-amber-50 text-amber-900 border-amber-200',
};

const badgeIcons: Record<RecommendationType, ReactNode> = {
  certification: <Award className="h-3.5 w-3.5" />,
  dba: <Briefcase className="h-3.5 w-3.5" />,
  phd: <GraduationCap className="h-3.5 w-3.5" />,
  honorary_doctorate: <Crown className="h-3.5 w-3.5" />,
};

const sizeStyles = {
  sm: 'text-xs px-2 py-0.5 gap-1 rounded-md',
  md: 'text-sm px-2.5 py-1 gap-1.5 rounded-md',
  lg: 'text-sm px-3 py-1.5 gap-2 rounded-lg font-medium',
};

export function RecommendationBadge({ type, size = 'md' }: RecommendationBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={cn(
        'inline-flex items-center font-medium shadow-none',
        badgeStyles[type],
        sizeStyles[size],
      )}
    >
      {badgeIcons[type]}
      <span className="capitalize">{type.replace('_', ' ')}</span>
    </Badge>
  );
}
