export const APP_NAME = process.env.APP_NAME || "discos.";
export const APP_DESCRIPTION =
  process.env.APP_DESCRIPTION || "A vinyl record collection";
export const SITE_HOST = process.env.SITE_URL
  ? new URL(process.env.SITE_URL).host
  : undefined;
