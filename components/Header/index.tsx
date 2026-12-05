"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Disc3, Heart, Info, Search, Shuffle, X } from "lucide-react";

import styles from "./styles.module.css";

interface HeaderProps {
  counter: { [key: string]: number };
}

export const SEARCH_PARAM = "s";

const LIST_PAGES = /^\/($|wishlist$|folder\/|artist\/|style\/)/;

function randomHref(pathname: string) {
  if (pathname.startsWith("/wishlist")) return "/wishlist/random";

  const folder = pathname.match(/^\/folder\/(\d+)/)?.[1];
  return folder ? `/random?folder=${folder}` : "/random";
}

function SearchField(props: { query: string; placeholder: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [value, setValue] = useState(props.query);
  const [lastQuery, setLastQuery] = useState(props.query);

  // Follows changes made elsewhere, like clicking an artist in the list.
  if (props.query !== lastQuery) {
    setLastQuery(props.query);
    setValue(props.query);
  }

  const isListPage = LIST_PAGES.test(pathname);

  function updateSearch(next: string) {
    setValue(next);

    // Pages without a list only search when the form is submitted.
    if (!isListPage) return;

    const url = new URL(window.location.href);

    if (next.trim()) {
      url.searchParams.set(SEARCH_PARAM, next);
    } else {
      url.searchParams.delete(SEARCH_PARAM);
    }

    window.history.replaceState(null, "", url);
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!isListPage && value.trim()) {
      router.push(`/?${new URLSearchParams({ [SEARCH_PARAM]: value })}`);
    }
  }

  return (
    <form role="search" className={styles.search} onSubmit={submit}>
      <Search aria-hidden className={styles.searchIcon} />
      <label htmlFor="site-search" className={styles.visuallyHidden}>
        Buscar
      </label>
      <input
        id="site-search"
        type="search"
        value={value}
        placeholder={props.placeholder}
        onChange={(e) => updateSearch(e.currentTarget.value)}
      />
      {value !== "" && (
        <button
          type="button"
          className={styles.clear}
          aria-label="Limpar busca"
          onClick={() => updateSearch("")}
        >
          <X aria-hidden />
        </button>
      )}
    </form>
  );
}

function SearchFieldWithParams(props: { placeholder: string }) {
  const searchParams = useSearchParams();

  return (
    <SearchField
      query={searchParams.get(SEARCH_PARAM) ?? ""}
      placeholder={props.placeholder}
    />
  );
}

export default function Header(props: HeaderProps) {
  const pathname = usePathname();
  const isWishlist = pathname.startsWith("/wishlist");
  const isAbout = pathname === "/sobre";
  const placeholder = isWishlist
    ? "Buscar nos desejos"
    : "Buscar disco ou artista";

  const tabs = [
    {
      href: "/",
      label: "Coleção",
      icon: Disc3,
      count: props.counter["collection"] || 0,
      active: !isWishlist && !isAbout,
    },
    {
      href: "/wishlist",
      label: "Desejos",
      icon: Heart,
      count: props.counter["wishlist"] || 0,
      active: isWishlist,
    },
    {
      href: randomHref(pathname),
      label: "Aleatório",
      icon: Shuffle,
      random: true,
    },
    {
      href: "/sobre",
      label: "Sobre",
      icon: Info,
      active: isAbout,
    },
  ];

  return (
    <header className={styles.container}>
      <Link href="/" className={styles.logo}>
        <span className={styles.logoDisc} aria-hidden />
        discos.
      </Link>

      <nav aria-label="Seções" className={styles.nav}>
        {tabs.map((tab) => (
          <Link
            key={tab.label}
            href={tab.href}
            // The random routes must never be prefetched (see AGENTS.md).
            prefetch={tab.random ? false : undefined}
            title={tab.random ? "Abrir um disco aleatório" : undefined}
            className={`${styles.tab} ${tab.active ? styles.active : ""}`}
            aria-current={tab.active ? "page" : undefined}
          >
            <tab.icon aria-hidden className={styles.tabIcon} />
            <span>{tab.label}</span>
            {tab.count !== undefined && (
              <span className={styles.counter}>{tab.count}</span>
            )}
          </Link>
        ))}
      </nav>

      <Suspense fallback={<SearchField query="" placeholder={placeholder} />}>
        <SearchFieldWithParams placeholder={placeholder} />
      </Suspense>
    </header>
  );
}
