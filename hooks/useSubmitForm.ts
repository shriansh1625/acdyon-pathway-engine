'use client';

import { useCallback, useState } from 'react';
import type {
  FormData,
  RecommendationResult,
  SubmissionRecord,
  SubmitApiResponse,
} from '@/types';

interface UseSubmitFormReturn {
  isSubmitting: boolean;
  submit: (data: FormData) => Promise<{
    result: RecommendationResult;
    record: SubmissionRecord;
    emailSent: boolean;
  } | null>;
}

export function useSubmitForm(): UseSubmitFormReturn {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submit = useCallback(async (data: FormData) => {
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const apiResult: SubmitApiResponse = await response.json();

      if (!response.ok || !apiResult.success || !apiResult.data) {
        return null;
      }

      const result: RecommendationResult = apiResult.recommendation ?? {
        recommendation: apiResult.data.recommendation,
        reasoning: apiResult.data.recommendation_reasoning,
        confidence: 0.75,
      };

      return {
        result,
        record: apiResult.data,
        emailSent: apiResult.emailSent ?? false,
      };
    } catch {
      return null;
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  return { isSubmitting, submit };
}
