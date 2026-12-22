import Fuse from "fuse.js";

import { Instance, Want } from "@/lib/types";
import { getNotesText, getTags } from "@/lib/utils";

export default function searchRecords(
  list: (Want | Instance)[],
  query: string,
): (Want | Instance)[] {
  if (!query.trim()) return list;

  const tag = query
    .trim()
    .match(/^#([\p{L}\p{N}_-]+)$/u)?.[1]
    .toLowerCase();
  if (tag) return list.filter((record) => getTags(record).includes(tag));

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
      { name: "notes", getFn: getNotesText, weight: 0.05 },
    ],
  });

  return fuse.search(query).map((result) => result.item);
}
