export const APP_NAME = process.env.APP_NAME || "discos.";
export const SITE_HOST = process.env.SITE_URL
  ? new URL(process.env.SITE_URL).host
  : undefined;
