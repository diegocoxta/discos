import { redirect } from "next/navigation";

import { getRandomList, pickRandom } from "@/lib/random";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const list = await getRandomList(request);

  redirect(list?.wishlist.length ? pickRandom(list.wishlist) : "/wishlist");
}
