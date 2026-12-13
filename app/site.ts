const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const origin = process.env.SITE_URL || (host && `https://${host}`);
export const siteUrl = origin ? new URL("/", origin) : undefined;
