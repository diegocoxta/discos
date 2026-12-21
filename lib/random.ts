import { DEFAULT_LOCALE } from "@/lib/i18n/config";

type RandomList = {
  collection: string[];
  countries: Record<string, string[]>;
  wishlist: string[];
};

export async function getRandomList(request: Request) {
  const response = await fetch(
    new URL(`/${DEFAULT_LOCALE}/random/list`, request.url),
    {
      cache: "force-cache",
    },
  ).catch(() => null);

  return response?.ok ? ((await response.json()) as RandomList) : null;
}

export function pickRandom<T>(items: T[]) {
  return items[Math.floor(Math.random() * items.length)];
}
