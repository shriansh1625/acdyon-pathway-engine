import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import type { SubmissionRecord, SubmissionsApiResponse } from '@/types';
import { formatZodErrors, queryParamsSchema } from '@/utils/validation';

export async function GET(request: Request): Promise<NextResponse<SubmissionsApiResponse | { success: false; error: string; validationErrors?: Record<string, string> }>> {
  try {
    const { searchParams } = new URL(request.url);
    const searchQuery = searchParams.get('q')?.trim();
    const rawParams = {
      page: searchParams.get('page') ?? '1',
      limit: searchParams.get('limit') ?? '10',
      sort: searchParams.get('sort') ?? 'created_at:desc',
      ...(searchQuery ? { q: searchQuery } : {}),
    };

    const parsed = queryParamsSchema.safeParse(rawParams);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid query parameters',
          validationErrors: formatZodErrors(parsed.error),
        },
        { status: 400 },
      );
    }

    const { page, limit, sort, q } = parsed.data;
    const [column, direction] = sort.split(':') as ['created_at', 'asc' | 'desc'];
    const offset = (page - 1) * limit;

    const supabase = await createClient();

    let query = supabase
      .from('submissions')
      .select('*', { count: 'exact' })
      .order(column, { ascending: direction === 'asc' });

    if (q) {
      const escaped = q.replace(/[%_]/g, '\\$&');
      query = query.or(
        `full_name.ilike.%${escaped}%,email.ilike.%${escaped}%,career_goal.ilike.%${escaped}%`,
      );
    }

    const { data, error, count } = await query.range(offset, offset + limit - 1);

    if (error) {
      return NextResponse.json(
        {
          success: false,
          error: 'Failed to fetch submissions. Please try again.',
          code: 'DB_ERROR',
        },
        { status: 500 },
      );
    }

    const totalCount = count ?? 0;
    const totalPages = Math.ceil(totalCount / limit) || 1;

    return NextResponse.json({
      data: (data ?? []) as SubmissionRecord[],
      count: totalCount,
      page,
      totalPages,
    });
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
