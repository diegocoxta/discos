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

const EMPTY_PAGINATION: Pagination = {
  page: 1,
  pages: 1,
  per_page: PER_PAGE,
  items: 0,
  urls: { next: "", last: "" },
};

async function getResource<T>(url: string): Promise<T | null> {
  try {
    const request = await fetch(`https://api.discogs.com/${url}`, {
      headers: {
        Authorization: `Discogs token=${process.env.DISCOGS_TOKEN}`,
      },
      next: { revalidate: 300, tags: ['discogs'] },
    });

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
  const data = await getAllPages<"releases", Instance>(
    `users/${USERNAME}/collection/folders/${folderid}/releases?sort=added&sort_order=desc`,
    "releases",
  );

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
  return getResource<ReleaseDetails>(`releases/${id}`);
}

export async function getInstance(
  id: string,
  instanceid: string,
): Promise<Instance | null> {
  return getResource<Instance>(
    `users/${USERNAME}/collection/folders/0/releases/${id}/instances/${instanceid}`,
  );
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

// A collection copy has an instance id; a wishlist record doesn't.
export async function getRecordDetails(
  id: string,
  instanceid?: string,
): Promise<RecordDetails | null> {
  const release = await getRelease(id);

  if (!release) return null;

  if (instanceid) {
    const [instance, customFields] = await Promise.all([
      getInstance(id, instanceid),
      getCustomFields(),
    ]);

    return {
      release,
      instance: instance ?? undefined,
      customFields: customFields.fields,
    };
  }

  // Wishlist items have no custom fields, so their link lives in the notes.
  const want = (await getWishlist()).wants.find(
    (want) => String(want.id) === id,
  );

  return {
    release,
    streamingUrl: want?.notes?.match(/https?:\/\/\S+/)?.[0],
  };
}
