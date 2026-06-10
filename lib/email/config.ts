export interface ResendConfig {
  apiKey: string;
  fromEmail: string;
  adminEmail?: string;
}

export function getResendConfig(): ResendConfig | null {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return null;
  }

  return {
    apiKey,
    fromEmail: process.env.RESEND_FROM_EMAIL?.trim() ?? 'PathwayEngine <onboarding@resend.dev>',
    adminEmail: process.env.RESEND_ADMIN_EMAIL?.trim() || undefined,
  };
}

export function isResendConfigured(): boolean {
  return getResendConfig() !== null;
}
