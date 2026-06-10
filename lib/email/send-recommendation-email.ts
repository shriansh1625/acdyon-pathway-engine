import { getResendConfig } from '@/lib/email/config';
import { escapeHtml } from '@/lib/email/escape-html';
import { RECOMMENDATION_LABELS } from '@/types';
import type { RecommendationResult, SubmissionRecord } from '@/types';

export interface SendEmailResult {
  sent: boolean;
  error?: string;
}

interface ResendErrorBody {
  message?: string;
}

async function sendViaResend(
  config: NonNullable<ReturnType<typeof getResendConfig>>,
  to: string[],
  subject: string,
  html: string,
): Promise<SendEmailResult> {
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: config.fromEmail,
        to,
        subject,
        html,
      }),
    });

    if (!response.ok) {
      let errorMessage = `Resend API error (${response.status})`;
      try {
        const body = (await response.json()) as ResendErrorBody;
        if (body.message) {
          errorMessage = body.message;
        }
      } catch {
        // keep default error message
      }
      return { sent: false, error: errorMessage };
    }

    return { sent: true };
  } catch {
    return { sent: false, error: 'Failed to connect to Resend' };
  }
}

function buildUserEmailHtml(
  record: SubmissionRecord,
  recommendation: RecommendationResult,
): string {
  const pathwayLabel = escapeHtml(RECOMMENDATION_LABELS[recommendation.recommendation]);
  const confidencePercent = Math.round(recommendation.confidence * 100);
  const fullName = escapeHtml(record.full_name);
  const reasoning = escapeHtml(recommendation.reasoning);
  const submittedDate = escapeHtml(
    new Date(record.created_at).toLocaleDateString('en-US', { dateStyle: 'long' }),
  );

  return `
    <div style="font-family: Georgia, 'Times New Roman', serif; max-width: 560px; margin: 0 auto; color: #1c1917;">
      <p style="font-size: 12px; letter-spacing: 0.15em; text-transform: uppercase; color: #247068; margin-bottom: 8px;">
        PathwayEngine
      </p>
      <h1 style="font-size: 24px; font-weight: 600; margin: 0 0 16px;">Your pathway recommendation</h1>
      <p style="font-size: 15px; line-height: 1.6; color: #57534e; margin: 0 0 24px;">
        Hi ${fullName}, here is the academic pathway we recommend based on your profile.
      </p>
      <div style="background: #f5f5f4; border-radius: 12px; padding: 20px; margin-bottom: 24px; border: 1px solid #e7e5e4;">
        <p style="font-size: 13px; color: #78716c; margin: 0 0 4px;">Recommended pathway</p>
        <p style="font-size: 20px; font-weight: 600; margin: 0 0 12px; color: #1c1917;">${pathwayLabel}</p>
        <p style="font-size: 14px; line-height: 1.65; color: #44403c; margin: 0;">${reasoning}</p>
        <p style="font-size: 13px; color: #247068; margin: 16px 0 0;">Match confidence: ${confidencePercent}%</p>
      </div>
      <p style="font-size: 13px; color: #a8a29e; margin: 0 0 8px;">
        Submitted on ${submittedDate}
      </p>
      <p style="font-size: 12px; color: #a8a29e; margin: 0;">
        You received this because you requested a pathway recommendation at PathwayEngine.
      </p>
    </div>
  `;
}

function buildAdminEmailHtml(
  record: SubmissionRecord,
  recommendation: RecommendationResult,
): string {
  const pathwayLabel = escapeHtml(RECOMMENDATION_LABELS[recommendation.recommendation]);

  return `
    <div style="font-family: system-ui, sans-serif; max-width: 560px; color: #1c1917;">
      <h2 style="font-size: 18px; margin: 0 0 12px;">New submission — PathwayEngine</h2>
      <p><strong>Name:</strong> ${escapeHtml(record.full_name)}</p>
      <p><strong>Email:</strong> ${escapeHtml(record.email)}</p>
      <p><strong>Profession:</strong> ${escapeHtml(record.current_profession)}</p>
      <p><strong>Career goal:</strong> ${escapeHtml(record.career_goal)}</p>
      <p><strong>Recommendation:</strong> ${pathwayLabel}</p>
    </div>
  `;
}

export async function sendRecommendationEmail(
  record: SubmissionRecord,
  recommendation: RecommendationResult,
): Promise<SendEmailResult> {
  const config = getResendConfig();
  if (!config) {
    return { sent: false };
  }

  const pathwayLabel = RECOMMENDATION_LABELS[recommendation.recommendation];

  const userResult = await sendViaResend(
    config,
    [record.email],
    `Your pathway recommendation: ${pathwayLabel}`,
    buildUserEmailHtml(record, recommendation),
  );

  if (config.adminEmail) {
    try {
      await sendViaResend(
        config,
        [config.adminEmail],
        `New submission: ${record.full_name} → ${pathwayLabel}`,
        buildAdminEmailHtml(record, recommendation),
      );
    } catch {
      // Admin notification failure must not block user email result
    }
  }

  return userResult;
}
