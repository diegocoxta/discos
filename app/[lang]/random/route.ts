import { redirect } from "next/navigation";

import { getRandomList, pickRandom } from "@/lib/random";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const country = new URL(request.url).searchParams.get("country");
  const list = await getRandomList(request);
  const urls = country
    ? list?.countries[country.toLowerCase()]
    : list?.collection;

  redirect(urls?.length ? pickRandom(urls) : "/collection");
}
