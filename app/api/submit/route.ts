import { NextResponse } from 'next/server';
import { isResendConfigured, sendRecommendationEmail } from '@/lib/email';
import { recommendPathwayAsync } from '@/lib/recommend-pathway';
import { createClient } from '@/lib/supabase/server';
import type { SubmissionRecord, SubmitApiResponse } from '@/types';
import { formSchema, formatZodErrors } from '@/utils/validation';

export async function POST(request: Request): Promise<NextResponse<SubmitApiResponse>> {
  try {
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, error: 'Invalid JSON body' },
        { status: 400 },
      );
    }

    const parsed = formSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Validation failed',
          validationErrors: formatZodErrors(parsed.error),
        },
        { status: 400 },
      );
    }

    const validatedData = parsed.data;
    const recommendation = await recommendPathwayAsync(validatedData);

    const supabase = await createClient();

    const { data, error } = await supabase
      .from('submissions')
      .insert({
        full_name: validatedData.fullName,
        email: validatedData.email,
        highest_qualification: validatedData.highestQualification,
        years_of_experience: validatedData.yearsOfExperience,
        current_profession: validatedData.currentProfession,
        career_goal: validatedData.careerGoal,
        recommendation: recommendation.recommendation,
        recommendation_reasoning: recommendation.reasoning,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        {
          success: false,
          error: 'Failed to save submission. Please try again.',
          code: 'DB_ERROR',
        },
        { status: 500 },
      );
    }

    const record = data as SubmissionRecord;
    const emailConfigured = isResendConfigured();
    let emailSent = false;
    let emailError: string | undefined;

    if (emailConfigured) {
      try {
        const emailResult = await sendRecommendationEmail(record, recommendation);
        emailSent = emailResult.sent;
        emailError = emailResult.error;
      } catch {
        emailSent = false;
        emailError = 'Unexpected error while sending email';
      }
    }

    return NextResponse.json(
      {
        success: true,
        data: record,
        recommendation: {
          recommendation: recommendation.recommendation,
          reasoning: recommendation.reasoning,
          confidence: recommendation.confidence,
        },
        source: recommendation.source,
        emailConfigured,
        emailSent,
        emailError,
      },
      { status: 201 },
    );
  } catch {
    return NextResponse.json(
      {
        success: false,
        error: 'An unexpected error occurred. Please try again.',
        code: 'INTERNAL_ERROR',
      },
      { status: 500 },
    );
  }
}
