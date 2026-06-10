import { NextResponse } from 'next/server';
import { isResendConfigured } from '@/lib/email';

export async function GET() {
  return NextResponse.json({
    emailNotifications: isResendConfigured(),
  });
}
