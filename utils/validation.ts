import { z } from 'zod';
import { QUALIFICATION_LEVELS } from '@/types';

export const formSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Full name must be at least 2 characters')
    .max(100, 'Full name must be at most 100 characters'),
  email: z.string().trim().email('Please enter a valid email address'),
  highestQualification: z.enum(QUALIFICATION_LEVELS, {
    errorMap: () => ({ message: 'Please select your highest qualification' }),
  }),
  yearsOfExperience: z.coerce
    .number()
    .int('Years of experience must be a whole number')
    .min(0, 'Years of experience cannot be negative')
    .max(50, 'Years of experience cannot exceed 50'),
  currentProfession: z
    .string()
    .trim()
    .min(2, 'Current profession must be at least 2 characters')
    .max(100, 'Current profession must be at most 100 characters'),
  careerGoal: z
    .string()
    .trim()
    .min(10, 'Career goal must be at least 10 characters')
    .max(500, 'Career goal must be at most 500 characters'),
});

export type FormSchemaValues = z.infer<typeof formSchema>;

export const queryParamsSchema = z.object({
  page: z.coerce.number().int().min(1, 'Page must be a positive integer').default(1),
  limit: z.coerce
    .number()
    .int()
    .min(1, 'Limit must be at least 1')
    .max(100, 'Limit cannot exceed 100')
    .default(10),
  sort: z
    .string()
    .regex(/^created_at:(asc|desc)$/, 'Sort must be in format created_at:asc or created_at:desc')
    .default('created_at:desc'),
  q: z
    .string()
    .trim()
    .min(1, 'Search query must be at least 1 character')
    .max(100, 'Search query is too long')
    .optional(),
});

export type QueryParamsValues = z.infer<typeof queryParamsSchema>;

export function formatZodErrors(error: z.ZodError): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join('.');
    if (key && !errors[key]) {
      errors[key] = issue.message;
    }
  }
  return errors;
}
