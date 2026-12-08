"use server";

import {
  ApiResponse,
  Field,
  Folder,
  Instance,
  Pagination,
  Profile,
  ReleaseDetails,
  Want,
} from "@/lib/types";

import { cleanName } from "@/lib/utils";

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

let pausedUntil = 0;

async function getResource<T>(
  url: string,
  revalidate = 900,
): Promise<T | null> {
  if (Date.now() < pausedUntil) return null;

  try {
    const request = await fetch(`${API_URL}/${url}`, {
      headers: {
        Authorization: `Discogs token=${process.env.DISCOGS_TOKEN}`,
      },
      next: { revalidate },
    });

    if (request.status === 429) {
      pausedUntil = Date.now() + 60_000;
      console.error(`[discogs] 429, pausing for a minute — ${url}`);
      return null;
    }

    if (!request.ok) {
      console.error(
        `[discogs] ${request.status} ${request.statusText} — ${url}`,
      );
      return null;
    }

    return (await request.json()) as T;
  } catch (error) {
    console.error(error);
    return null;
  }
}

async function getAllPages<K extends string, I>(
  url: string,
  key: K,
): Promise<ApiResponse & Record<K, I[]>> {
  type PageType = ApiResponse & Record<K, I[]>;

  const separator = url.includes("?") ? "&" : "?";
  const getPage = (page: number) =>
    getResource<PageType>(`${url}${separator}per_page=${PER_PAGE}&page=${page}`);

  const first = await getPage(1);

  if (!first) {
    return { pagination: EMPTY_PAGINATION, [key]: [] } as unknown as PageType;
  }

  const remaining = await Promise.all(
    Array.from({ length: first.pagination.pages - 1 }, (_, index) =>
      getPage(index + 2),
    ),
  );

  return {
    ...first,
    [key]: [first, ...remaining].flatMap((page) => page?.[key] ?? []),
  };
}

type GetCollectionType = ApiResponse & {
  releases: Instance[];
  filters: {
    artists: string[];
    styles: string[];
    genres: string[];
  };
};

export async function getCollection(
  folderid: string,
): Promise<GetCollectionType> {
  const all = await getAllPages<"releases", Instance>(
    `users/${USERNAME}/collection/folders/0/releases?sort=added&sort_order=desc`,
    "releases",
  );
  const data =
    folderid === "0"
      ? all
      : {
          ...all,
          releases: all.releases.filter(
            (release) => String(release.folder_id) === folderid,
          ),
        };

  return {
    ...data,
    filters: {
      artists: [
        ...new Set(
          data.releases.flatMap((release) =>
            release.basic_information.artists.map((a) => cleanName(a.name)),
          ),
        ),
      ],
      styles: [
        ...new Set(
          data.releases.flatMap((release) => release.basic_information.styles),
        ),
      ],
      genres: [
        ...new Set(
          data.releases.flatMap((release) => release.basic_information.genres),
        ),
      ],
    },
  };
}

type GetWishlistType = ApiResponse & {
  wants: Want[];
};

export async function getWishlist(): Promise<GetWishlistType> {
  return getAllPages<"wants", Want>(
    `users/${USERNAME}/wants?sort=added&sort_order=desc`,
    "wants",
  );
}

type GetFoldersType = { folders: Folder[] };

export async function getFolders(): Promise<GetFoldersType> {
  const data = await getResource<GetFoldersType>(
    `users/${USERNAME}/collection/folders`,
  );

  return data ?? { folders: [] };
}

export async function getRelease(id: string): Promise<ReleaseDetails | null> {
  return getResource<ReleaseDetails>(`releases/${id}`, 60 * 60 * 24 * 30);
}

type GetCustomFields = { fields: Field[] };

export async function getCustomFields(): Promise<GetCustomFields> {
  const data = await getResource<GetCustomFields>(
    `users/${USERNAME}/collection/fields`,
  );

  return data ?? { fields: [] };
}

export async function getProfile(): Promise<Profile | null> {
  return getResource<Profile>(`users/${USERNAME}`);
}

export type RecordDetails = {
  release: ReleaseDetails;
  instance?: Instance;
  customFields?: Field[];
  streamingUrl?: string;
};

export async function getRecordDetails(
  id: string,
  instanceid?: string,
): Promise<RecordDetails | null> {
  const release = await getRelease(id);

  if (!release) return null;

  if (instanceid) {
    const [collection, customFields] = await Promise.all([
      getCollection("0"),
      getCustomFields(),
    ]);

    return {
      release,
      instance: collection.releases.find(
        (item) => String(item.instance_id) === instanceid,
      ),
      customFields: customFields.fields,
    };
  }

  const want = (await getWishlist()).wants.find(
    (want) => String(want.id) === id,
  );

  return {
    release,
    streamingUrl: want?.notes?.match(/https?:\/\/\S+/)?.[0],
  };
}
