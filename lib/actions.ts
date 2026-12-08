"use server";

import { getTracklist } from "@/lib/discogs";

export async function loadTracklist(id: string, instanceid?: string) {
  return getTracklist(String(id), instanceid ? String(instanceid) : undefined);
}
