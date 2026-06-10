'use client';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { QUALIFICATION_LABELS, QUALIFICATION_LEVELS, type QualificationLevel } from '@/types';

interface QualificationSelectProps {
  value: QualificationLevel;
  onChange: (value: QualificationLevel) => void;
  disabled?: boolean;
}

export function QualificationSelect({ value, onChange, disabled }: QualificationSelectProps) {
  return (
    <Select value={value} onValueChange={onChange} disabled={disabled}>
      <SelectTrigger id="highestQualification">
        <SelectValue placeholder="Select your highest qualification" />
      </SelectTrigger>
      <SelectContent>
        {QUALIFICATION_LEVELS.map((level) => (
          <SelectItem key={level} value={level}>
            {QUALIFICATION_LABELS[level]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
