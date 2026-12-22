import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import RefreshForm from "@/components/RefreshForm";

import { getI18n } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();

  return {
    title: t.refresh,
    robots: {
      index: false,
      follow: false,
      nocache: true,
      noarchive: true,
      nosnippet: true,
      noimageindex: true,
      googleBot: { index: false, follow: false, noimageindex: true },
    },
  };
}

export default async function RefreshPage() {
  await connection();

  if (
    !process.env.DEPLOY_WEBHOOK_ROUTE ||
    !process.env.DEPLOY_WEBHOOK_PASSWORD ||
    !process.env.DEPLOY_WEBHOOK_URL
  ) {
    notFound();
  }

  return <RefreshForm />;
}
