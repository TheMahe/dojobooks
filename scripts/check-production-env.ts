import "dotenv/config";

const errors: string[] = [];

function required(name: string) {
  const value = process.env[name]?.trim();
  if (!value) errors.push(`${name} is required.`);
  return value ?? "";
}

function httpsOrigin(name: string) {
  const value = required(name);
  if (!value) return "";

  try {
    const url = new URL(value);
    if (url.protocol !== "https:") {
      errors.push(`${name} must use https.`);
    }
    if (url.hostname === "localhost" || url.hostname.endsWith(".example")) {
      errors.push(`${name} must use the real public domain.`);
    }
    if (url.pathname !== "/" || url.search || url.hash) {
      errors.push(`${name} must be an origin only, without a path or query.`);
    }
    return url.origin;
  } catch {
    errors.push(`${name} must be a valid URL.`);
    return "";
  }
}

if (process.env.NODE_ENV !== "production") {
  errors.push("NODE_ENV must be production.");
}

const authSecret = required("AUTH_SECRET");
if (authSecret && authSecret.length < 32) {
  errors.push("AUTH_SECRET must be at least 32 characters.");
}

required("AUTH_DISCORD_ID");
required("AUTH_DISCORD_SECRET");

const siteUrl = httpsOrigin("SITE_URL");
const authUrl = httpsOrigin("NEXTAUTH_URL");
if (siteUrl && authUrl && siteUrl !== authUrl) {
  errors.push("SITE_URL and NEXTAUTH_URL must use the same origin.");
}

const databaseUrl = required("DATABASE_URL");
if (databaseUrl) {
  if (!databaseUrl.startsWith("file:")) {
    errors.push(
      "DATABASE_URL must be a SQLite file URL for the current Prisma schema."
    );
  } else {
    const databasePath = databaseUrl.slice("file:".length);
    const isAbsolute =
      databasePath.startsWith("/") || /^[A-Za-z]:[\\/]/.test(databasePath);
    if (!isAbsolute) {
      errors.push(
        "DATABASE_URL must point to an absolute path on a persistent production volume."
      );
    }
    if (/dev\.db$/i.test(databasePath)) {
      errors.push("DATABASE_URL must not point to the local dev.db file.");
    }
  }
}

const legalContact = required("LEGAL_CONTACT_EMAIL");
if (legalContact && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(legalContact)) {
  errors.push("LEGAL_CONTACT_EMAIL must be a valid email address.");
}

if (process.env.SEED_DEMO_REVIEWS === "1") {
  errors.push("SEED_DEMO_REVIEWS must be 0 in production.");
}

if (errors.length > 0) {
  console.error("Production configuration is not ready:");
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log("Production environment check passed.");
