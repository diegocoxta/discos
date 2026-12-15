import { getProfile } from "@/lib/discogs";

import { loadImage } from "./images";

export async function loadAvatar() {
  return loadImage((await getProfile(false))?.avatar_url);
}
