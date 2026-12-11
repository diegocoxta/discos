import { getProfile } from "@/lib/discogs";

import { loadImage } from "./images";

export async function loadAvatar() {
  const profile = await getProfile(false).catch((error) => {
    console.error(error);
    return null;
  });

  return loadImage(profile?.avatar_url);
}
