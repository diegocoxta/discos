import { redirect } from "next/navigation";

import { getCollection, getCustomFields } from "@/lib/discogs";
import { createVinylLink, getStatusField, isInTransit } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const folder = new URL(request.url).searchParams.get("folder") ?? "";
  const releases = await Promise.all([
    getCollection(/^\d+$/.test(folder) ? folder : "0"),
    getCustomFields(),
  ]).then(
    ([collection, customFields]) => {
      const statusField = getStatusField(customFields.fields);

      return collection.releases.filter(
        (release) => !isInTransit(release, statusField),
      );
    },
    () => [],
  );

  if (releases.length === 0) {
    redirect("/");
  }

  redirect(
    createVinylLink(releases[Math.floor(Math.random() * releases.length)]),
  );
}
