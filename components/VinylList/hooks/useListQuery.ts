import { useSearchParams } from "next/navigation";

import { SEARCH_PARAM } from "@/components/SearchBox";

import { SortField, SortOrder } from "@/lib/utils";

const SORT_PARAM = "ordenar";
const ORDER_PARAM = "ordem";
const SORT_FIELDS: Record<string, SortField> = {
  artista: "artist",
  titulo: "title",
  ano: "year",
  genero: "genre",
  data: "date",
};

export interface ListQuery {
  query: string;
  sortField: SortField;
  sortOrder: SortOrder;
}

export const DEFAULT_QUERY: ListQuery = {
  query: "",
  sortField: "artist",
  sortOrder: "asc",
};

export function updateSort(field: SortField, order: SortOrder) {
  const url = new URL(window.location.href);
  const value = Object.keys(SORT_FIELDS).find(
    (key) => SORT_FIELDS[key] === field,
  );

  if (field === "artist") {
    url.searchParams.delete(SORT_PARAM);
  } else if (value) {
    url.searchParams.set(SORT_PARAM, value);
  }

  if (order === "asc") {
    url.searchParams.delete(ORDER_PARAM);
  } else {
    url.searchParams.set(ORDER_PARAM, order);
  }

  window.history.replaceState(null, "", url);
}

export function searchFor(query: string, pathname: string) {
  const url = new URL(window.location.href);
  url.pathname = pathname;
  url.searchParams.set(SEARCH_PARAM, query);
  window.history.replaceState(null, "", url);
}

export default function useListQuery(): ListQuery {
  const searchParams = useSearchParams();

  return {
    query: searchParams.get(SEARCH_PARAM) ?? "",
    sortField: SORT_FIELDS[searchParams.get(SORT_PARAM) ?? ""] ?? "artist",
    sortOrder: searchParams.get(ORDER_PARAM) === "desc" ? "desc" : "asc",
  };
}
