"use client";

import { Suspense, useId, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";

import { useI18n } from "@/components/I18n";

import styles from "./styles.module.css";

export const SEARCH_PARAM = "s";

interface SearchBoxProps {
  placeholder: string;
  pathname: string;
  navigate?: boolean;
}

function SearchField(props: SearchBoxProps & { query: string }) {
  const { t } = useI18n();
  const router = useRouter();
  const [value, setValue] = useState(props.query);
  const [lastQuery, setLastQuery] = useState(props.query);
  const id = useId();

  if (props.query !== lastQuery) {
    setLastQuery(props.query);
    setValue(props.query);
  }

  function updateSearch(next: string) {
    setValue(next);

    if (props.navigate) return;

    const url = new URL(window.location.href);
    url.pathname = props.pathname;

    if (next.trim()) {
      url.searchParams.set(SEARCH_PARAM, next);
    } else {
      url.searchParams.delete(SEARCH_PARAM);
    }

    window.history.replaceState(null, "", url);
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (props.navigate && value.trim()) {
      router.push(
        `${props.pathname}?${new URLSearchParams({ [SEARCH_PARAM]: value })}`,
      );
    }
  }

  return (
    <form role="search" className={styles.search} onSubmit={submit}>
      <Search aria-hidden className={styles.icon} />
      <label htmlFor={id} className={styles.visuallyHidden}>
        {t.search}
      </label>
      <input
        id={id}
        type="search"
        value={value}
        placeholder={props.placeholder}
        onChange={(e) => updateSearch(e.currentTarget.value)}
      />
      {value !== "" && (
        <button
          type="button"
          className={styles.clear}
          aria-label={t.searchClear}
          onClick={() => updateSearch("")}
        >
          <X aria-hidden />
        </button>
      )}
    </form>
  );
}

function SearchFieldWithParams(props: SearchBoxProps) {
  const searchParams = useSearchParams();

  return (
    <SearchField query={searchParams.get(SEARCH_PARAM) ?? ""} {...props} />
  );
}

export default function SearchBox(props: SearchBoxProps) {
  return (
    <Suspense fallback={<SearchField query="" {...props} />}>
      <SearchFieldWithParams {...props} />
    </Suspense>
  );
}
