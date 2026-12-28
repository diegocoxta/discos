import {
  ApiResponse,
  Field,
  Folder,
  Instance,
  Pagination,
  Profile,
  ReleaseDetails,
  Tracklist,
  Want,
} from "@/lib/types";
import { addShelfPositions } from "@/lib/utils";

const PER_PAGE = 100;
const USERNAME = process.env.DISCOGS_USERNAME;
const API_URL = process.env.DISCOGS_API_URL || "https://api.discogs.com";

const EMPTY_PAGINATION: Pagination = {
  page: 1,
  pages: 1,
  per_page: PER_PAGE,
  items: 0,
  urls: { next: "", last: "" },
};

export type Revalidate = number | false;

const REVALIDATE = false;
export const RETRY = 3600;

let pausedUntil = 0;
const deniedUntil = new Map<string, number>();

async function getResponse(
  url: string,
  revalidate: Revalidate = REVALIDATE,
): Promise<Response | null> {
  if (Date.now() < pausedUntil) {
    throw new Error(`[discogs] paused after a 429 — ${url}`);
  }

  if (Date.now() < (deniedUntil.get(url) ?? 0)) return null;

  const request = await fetch(`${API_URL}/${url}`, {
    headers: {
      Authorization: `Discogs token=${process.env.DISCOGS_TOKEN}`,
      "X-Build": process.env.BUILD_ID ?? "",
    },
    next: { revalidate, tags: ["discogs"] },
  });

  if (request.status === 404) return null;

  if (
    request.status === 403 &&
    request.headers.get("content-type")?.includes("application/json")
  ) {
    console.warn(`[discogs] not allowed, showing the page without it — ${url}`);
    deniedUntil.set(url, Date.now() + 60_000);
    return null;
  }

  if (request.status === 429) {
    pausedUntil = Date.now() + 60_000;
  }

  if (!request.ok) {
    throw new Error(
      `[discogs] ${request.status} ${request.statusText} — ${url}`,
    );
  }

  return request;
}

async function getResource<T>(
  url: string,
  revalidate?: Revalidate,
): Promise<T | null> {
  const response = await getResponse(url, revalidate);

  return response ? ((await response.json()) as T) : null;
}

async function getAllPages<K extends string, I>(
  url: string,
  key: K,
  revalidate?: Revalidate,
): Promise<ApiResponse & Record<K, I[]>> {
  type PageType = ApiResponse & Record<K, I[]>;

  const separator = url.includes("?") ? "&" : "?";
  const getPageUrl = (page: number) =>
    `${url}${separator}per_page=${PER_PAGE}&page=${page}`;

  const response = await getResponse(getPageUrl(1), revalidate);

  if (!response) {
    return { pagination: EMPTY_PAGINATION, [key]: [] } as unknown as PageType;
  }

  const first = (await response.json()) as PageType;
  const remaining = await Promise.all(
    Array.from({ length: first.pagination.pages - 1 }, (_, index) =>
      getResource<PageType>(getPageUrl(index + 2), revalidate),
    ),
  );

  return {
    ...first,
    date: response.headers.get("date"),
    [key]: [first, ...remaining].flatMap((page) => page?.[key] ?? []),
  };
}

type GetCollectionType = ApiResponse & {
  releases: Instance[];
};

export async function getCollection(
  folderid: string,
  revalidate?: Revalidate,
): Promise<GetCollectionType> {
  const [data, { fields }] = await Promise.all([
    getAllPages<"releases", Instance>(
      `users/${USERNAME}/collection/folders/0/releases?sort=added&sort_order=desc`,
      "releases",
      revalidate,
    ),
    getCustomFields(revalidate),
  ]);
  const all = { ...data, releases: addShelfPositions(data.releases, fields) };

  if (folderid === "0") return all;

  return {
    ...all,
    releases: all.releases.filter(
      (release) => String(release.folder_id) === folderid,
    ),
  };
}

type GetWishlistType = ApiResponse & {
  wants: Want[];
};

export async function getWishlist(
  revalidate?: Revalidate,
): Promise<GetWishlistType> {
  return getAllPages<"wants", Want>(
    `users/${USERNAME}/wants?sort=added&sort_order=desc`,
    "wants",
    revalidate,
  );
}

type GetFoldersType = { folders: Folder[] };

export async function getFolders(
  revalidate?: Revalidate,
): Promise<GetFoldersType> {
  const data = await getResource<GetFoldersType>(
    `users/${USERNAME}/collection/folders`,
    revalidate,
  );

  return data ?? { folders: [] };
}

async function getRelease(id: string): Promise<ReleaseDetails | null> {
  return getResource<ReleaseDetails>(`releases/${id}`, 60 * 60 * 24 * 30);
}

type GetCustomFields = { fields: Field[] };

export async function getCustomFields(
  revalidate?: Revalidate,
): Promise<GetCustomFields> {
  const data = await getResource<GetCustomFields>(
    `users/${USERNAME}/collection/fields`,
    revalidate,
  );

  return data ?? { fields: [] };
}

export async function getProfile(
  revalidate?: Revalidate,
): Promise<Profile | null> {
  return getResource<Profile>(`users/${USERNAME}`, revalidate);
}

export type RecordData = {
  record: Instance | Want;
  customFields: Field[];
};

export async function findRecord(
  id: string,
  instanceid?: string,
  revalidate?: Revalidate,
): Promise<RecordData | null> {
  if (instanceid) {
    const [collection, customFields] = await Promise.all([
      getCollection("0", revalidate),
      getCustomFields(revalidate),
    ]);
    const record = collection.releases.find(
      (item) =>
        String(item.id) === id && String(item.instance_id) === instanceid,
    );

    return record ? { record, customFields: customFields.fields } : null;
  }

  const record = (await getWishlist(revalidate)).wants.find(
    (item) => String(item.id) === id,
  );

  return record ? { record, customFields: [] } : null;
}

export async function getTracklist(
  id: string,
  instanceid?: string,
): Promise<Tracklist[] | null> {
  if (!(await findRecord(id, instanceid))) return null;

  const release = await getRelease(id);

  return release?.tracklist ?? null;
}
