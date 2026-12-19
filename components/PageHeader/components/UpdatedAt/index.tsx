"use client";

import { useSyncExternalStore } from "react";

import { useI18n } from "@/components/I18n";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

function subscribe(onChange: () => void) {
  const interval = setInterval(onChange, MINUTE);
  return () => clearInterval(interval);
}

function getMinute() {
  return Math.floor(Date.now() / MINUTE);
}

function getServerMinute() {
  return null;
}

export default function UpdatedAt(props: { date: string }) {
  const { t, intl } = useI18n();
  const minute = useSyncExternalStore(subscribe, getMinute, getServerMinute);
  const updated = Date.parse(props.date);

  if (minute === null || Number.isNaN(updated)) return null;

  const elapsed = Math.max(minute * MINUTE - updated, MINUTE);
  const format = new Intl.RelativeTimeFormat(intl, { numeric: "auto" });
  const time =
    elapsed < HOUR
      ? format.format(-Math.floor(elapsed / MINUTE), "minute")
      : elapsed < DAY
        ? format.format(-Math.floor(elapsed / HOUR), "hour")
        : format.format(-Math.floor(elapsed / DAY), "day");

  return (
    <time dateTime={new Date(updated).toISOString()}>
      {` · ${t.updated(time)}`}
    </time>
  );
}
