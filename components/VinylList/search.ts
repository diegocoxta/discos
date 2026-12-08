import Fuse from "fuse.js";

import { Instance, Want } from "@/lib/types";

export default function searchRecords(
  list: (Want | Instance)[],
  query: string,
): (Want | Instance)[] {
  if (!query.trim()) return list;

  const fuse = new Fuse(list, {
    includeScore: true,
    threshold: 0.3,
    ignoreLocation: true,
    useExtendedSearch: true,
    keys: [
      { name: "basic_information.title", weight: 0.4 },
      { name: "basic_information.artists.name", weight: 0.3 },
      { name: "basic_information.genres", weight: 0.1 },
      { name: "basic_information.styles", weight: 0.1 },
      { name: "basic_information.year", weight: 0.1 },
    ],
  });

  return fuse.search(query).map((result) => result.item);
}
