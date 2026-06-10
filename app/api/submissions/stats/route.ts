import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import {
  RECOMMENDATION_TYPES,
  type RecommendationType,
  type SubmissionsStatsResponse,
} from '@/types';

export async function GET(): Promise<
  NextResponse<SubmissionsStatsResponse | { success: false; error: string }>
> {
  try {
    const supabase = await createClient();

    const { data, error, count } = await supabase
      .from('submissions')
      .select('recommendation', { count: 'exact' });

    if (error) {
      return NextResponse.json(
        { success: false, error: 'Failed to fetch submission stats.' },
        { status: 500 },
      );
    }

    const byRecommendation = RECOMMENDATION_TYPES.reduce(
      (acc, type) => {
        acc[type] = 0;
        return acc;
      },
      {} as Record<RecommendationType, number>,
    );

    for (const row of data ?? []) {
      const type = row.recommendation as RecommendationType;
      if (type in byRecommendation) {
        byRecommendation[type] += 1;
      }
    }

    return NextResponse.json({
      total: count ?? 0,
      byRecommendation,
    });
  } catch {
    return NextResponse.json(
      { success: false, error: 'An unexpected error occurred.' },
      { status: 500 },
    );
  }
}
