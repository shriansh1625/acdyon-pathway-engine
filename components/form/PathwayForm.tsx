'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { forwardRef, useImperativeHandle } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { FormField } from '@/components/form/FormField';
import { QualificationSelect } from '@/components/form/QualificationSelect';
import { EmailDeliveryNotice } from '@/components/form/EmailDeliveryNotice';
import { SubmitButton } from '@/components/form/SubmitButton';
import type {
  FormData,
  RecommendationResult,
  RecommendationSource,
  SubmissionRecord,
  SubmitApiResponse,
} from '@/types';
import { formSchema } from '@/utils/validation';

const defaultFormValues: FormData = {
  fullName: '',
  email: '',
  highestQualification: 'bachelors',
  yearsOfExperience: 0,
  currentProfession: '',
  careerGoal: '',
};

export interface PathwayFormHandle {
  reset: () => void;
}

interface PathwayFormProps {
  onSubmitSuccess: (
    result: RecommendationResult,
    record: SubmissionRecord,
    options?: {
      source?: RecommendationSource;
      emailSent?: boolean;
      emailConfigured?: boolean;
      emailError?: string;
    },
  ) => void;
  isSubmitting: boolean;
  setIsSubmitting: (value: boolean) => void;
  emailNotificationsEnabled?: boolean;
}

export const PathwayForm = forwardRef<PathwayFormHandle, PathwayFormProps>(function PathwayForm(
  { onSubmitSuccess, isSubmitting, setIsSubmitting, emailNotificationsEnabled = false },
  ref,
) {
  const {
    register,
    control,
    handleSubmit,
    setError,
    reset,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: defaultFormValues,
    mode: 'onBlur',
  });

  const watchedEmail = useWatch({ control, name: 'email' });

  useImperativeHandle(ref, () => ({
    reset: () => reset(defaultFormValues),
  }));

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result: SubmitApiResponse = await response.json();

      if (!response.ok || !result.success || !result.data) {
        if (result.validationErrors) {
          Object.entries(result.validationErrors).forEach(([field, message]) => {
            setError(field as keyof FormData, { message });
          });
        }
        toast.error(result.error ?? 'Failed to generate recommendation');
        return;
      }

      const recommendationResult: RecommendationResult = result.recommendation ?? {
        recommendation: result.data.recommendation,
        reasoning: result.data.recommendation_reasoning,
        confidence: 0.75,
      };

      if (result.emailSent) {
        toast.success('Recommendation ready — we emailed you a copy.');
      } else if (result.emailConfigured) {
        toast.warning(
          'Recommendation saved, but the email could not be sent. With Resend test mode, use your Resend account email.',
        );
      } else if (result.source === 'ai') {
        toast.success('AI recommendation generated!');
      } else if (process.env.NODE_ENV === 'development') {
        toast.success('Recommendation generated (rules engine — check AI API key)');
      } else {
        toast.success('Recommendation generated!');
      }

      onSubmitSuccess(recommendationResult, result.data, {
        source: result.source,
        emailSent: result.emailSent,
        emailConfigured: result.emailConfigured,
        emailError: result.emailError,
      });
    } catch {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="paper-card border-0 shadow-paper" id="form-section">
      <CardHeader className="border-b border-border/80 pb-6">
        <CardTitle className="font-serif text-2xl font-semibold md:text-[1.65rem]">
          Your professional profile
        </CardTitle>
        <p className="mt-1 text-sm text-ink-muted">
          All fields help us tailor a recommendation to your situation.
        </p>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-6"
          noValidate
        >
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <FormField
              label="Full Name"
              name="fullName"
              error={errors.fullName?.message}
              required
            >
              <Input
                id="fullName"
                {...register('fullName')}
                disabled={isSubmitting}
                placeholder="Jane Doe"
              />
            </FormField>

            <FormField label="Email" name="email" error={errors.email?.message} required>
              <Input
                id="email"
                type="email"
                {...register('email')}
                disabled={isSubmitting}
                placeholder="jane@example.com"
              />
            </FormField>

            <FormField
              label="Highest Qualification"
              name="highestQualification"
              error={errors.highestQualification?.message}
              required
            >
              <Controller
                name="highestQualification"
                control={control}
                render={({ field }) => (
                  <QualificationSelect
                    value={field.value}
                    onChange={field.onChange}
                    disabled={isSubmitting}
                  />
                )}
              />
            </FormField>

            <FormField
              label="Years of Work Experience"
              name="yearsOfExperience"
              error={errors.yearsOfExperience?.message}
              required
            >
              <Input
                id="yearsOfExperience"
                type="number"
                min={0}
                max={50}
                {...register('yearsOfExperience')}
                disabled={isSubmitting}
                placeholder="5"
              />
            </FormField>

            <FormField
              label="Current Profession"
              name="currentProfession"
              error={errors.currentProfession?.message}
              required
            >
              <Input
                id="currentProfession"
                {...register('currentProfession')}
                disabled={isSubmitting}
                placeholder="Software Engineer"
              />
            </FormField>
          </div>

          <FormField
            label="Career Goal"
            name="careerGoal"
            error={errors.careerGoal?.message}
            required
          >
            <textarea
              id="careerGoal"
              {...register('careerGoal')}
              disabled={isSubmitting}
              rows={4}
              placeholder="Describe your career aspirations and what you hope to achieve..."
              className="flex min-h-[110px] w-full resize-y rounded-xl border border-border bg-stone-50/50 px-3.5 py-3 text-base text-foreground placeholder:text-ink-faint focus-visible:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
            />
          </FormField>

          {emailNotificationsEnabled && (
            <EmailDeliveryNotice email={watchedEmail?.trim() || undefined} />
          )}

          <div className="flex justify-end">
            <SubmitButton isLoading={isSubmitting} disabled={isSubmitting} />
          </div>
        </form>
      </CardContent>
    </Card>
  );
});
