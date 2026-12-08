"use client";

import { useEffect } from "react";

import Unavailable from "@/components/Unavailable";

export default function Error(props: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(props.error);
  }, [props.error]);

  return <Unavailable onRetry={props.retry} />;
}
