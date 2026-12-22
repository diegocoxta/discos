"use server";

import { createHash, timingSafeEqual } from "node:crypto";

import { headers } from "next/headers";

import { getTracklist } from "@/lib/discogs";

export type RefreshStatus =
  "idle" | "wrong" | "failed" | "started" | "blocked" | "cooldown";

export async function loadTracklist(id: string, instanceid?: string) {
  return getTracklist(String(id), instanceid ? String(instanceid) : undefined);
}

const COOLDOWN = 15 * 60 * 1000;
const ATTEMPTS_WINDOW = 60 * 60 * 1000;
const MAX_ATTEMPTS = 5;
const attempts = new Map<string, { count: number; since: number }>();
let lastStart = 0;

function digest(value: string) {
  return createHash("sha256").update(value).digest();
}

export async function refresh(
  _status: RefreshStatus,
  formData: FormData,
): Promise<RefreshStatus> {
  const expected = process.env.DEPLOY_WEBHOOK_PASSWORD;
  const url = process.env.DEPLOY_WEBHOOK_URL;
  const password = formData.get("password");

  if (!expected || !url) return "failed";

  const now = Date.now();
  const forwarded = (await headers()).get("x-forwarded-for");
  const client = forwarded?.split(",")[0].trim() ?? "unknown";
  const entry = attempts.get(client);
  const current =
    entry && now - entry.since < ATTEMPTS_WINDOW
      ? entry
      : { count: 0, since: now };

  if (current.count >= MAX_ATTEMPTS) return "blocked";

  if (
    typeof password !== "string" ||
    !timingSafeEqual(digest(password), digest(expected))
  ) {
    attempts.set(client, { ...current, count: current.count + 1 });
    return "wrong";
  }

  attempts.delete(client);

  if (
    now - lastStart < COOLDOWN ||
    now - Number(process.env.BUILD_ID) < COOLDOWN
  ) {
    return "cooldown";
  }

  try {
    const response = await fetch(url, { cache: "no-store" });
    if (!response.ok) return "failed";

    lastStart = now;
    return "started";
  } catch {
    return "failed";
  }
}
