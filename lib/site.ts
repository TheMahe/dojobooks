const configuredUrl =
  process.env.SITE_URL ??
  process.env.NEXTAUTH_URL ??
  "http://localhost:3000";

export const SITE_URL = new URL(configuredUrl).origin;
export const LEGAL_CONTACT_EMAIL = process.env.LEGAL_CONTACT_EMAIL?.trim() || null;

export function absoluteUrl(path = "/") {
  return new URL(path, `${SITE_URL}/`).toString();
}
