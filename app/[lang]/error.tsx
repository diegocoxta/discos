"use client";

import { useEffect } from "react";

import Header from "@/components/Header";
import { useI18n } from "@/components/I18n";
import Unavailable from "@/components/Unavailable";

export default function Error(props: { error: unknown; retry: () => void }) {
  const { t } = useI18n();

  useEffect(() => {
    console.error(props.error);
  }, [props.error]);

  return (
    <>
      <Header name={t.aboutLink} />
      <Unavailable onRetry={props.retry} />
    </>
  );
}
