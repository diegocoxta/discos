"use client";

import { Suspense, useId, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, Heart, LibraryBig, Search, X } from "lucide-react";

import styles from "./styles.module.css";

export const SEARCH_PARAM = "s";

const LIST_PAGES =
  /^\/($|wishlist$|folder\/|artist\/|style\/|acquired\/|released\/)/;

interface SearchFieldProps {
  placeholder: string;
  // Lets the list toolbar restyle the field like the Apple Music one.
  className?: string;
  autoFocus?: boolean;
}

function SearchField(props: SearchFieldProps & { query: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [value, setValue] = useState(props.query);
  const [lastQuery, setLastQuery] = useState(props.query);
  // The phone header and the desktop sidebar both render a search field.
  const id = useId();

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
    <form
      role="search"
      className={`${styles.search} ${props.className ?? ""}`}
      onSubmit={submit}
    >
      <Search aria-hidden className={styles.searchIcon} />
      <label htmlFor={id} className={styles.visuallyHidden}>
        Buscar
      </label>
      <input
        id={id}
        type="search"
        value={value}
        placeholder={props.placeholder}
        autoFocus={props.autoFocus}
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

function SearchFieldWithParams(props: SearchFieldProps) {
  const searchParams = useSearchParams();

  return (
    <SearchField query={searchParams.get(SEARCH_PARAM) ?? ""} {...props} />
  );
}

export function SearchBox(props: SearchFieldProps) {
  return (
    <Suspense fallback={<SearchField query="" {...props} />}>
      <SearchFieldWithParams {...props} />
    </Suspense>
  );
}

// Pages without a list search the whole collection; list pages have their own
// search in the list toolbar.
export function SiteSearch() {
  const pathname = usePathname();

  if (LIST_PAGES.test(pathname)) return null;

  return <SearchBox placeholder="Buscar disco ou artista" />;
}

// Wishlist records live at /vinyl/id/title, collection copies at
// /vinyl/id/instanceId/title (see createVinylLink).
function isWishlistPage(pathname: string) {
  return (
    pathname === "/wishlist" ||
    (pathname.startsWith("/vinyl/") && pathname.split("/").length === 4)
  );
}

// Phones only, after the Music app on iOS: a back button on pages below a
// tab, and the floating tab bar with search in its own round button, which
// turns the bar into a search field. From 768px the sidebar in
// components/Library takes its place.
export default function Header() {
  const pathname = usePathname();
  const [searching, setSearching] = useState(false);
  const isWishlist = isWishlistPage(pathname);
  // The about page opens from the profile picture, outside the tabs.
  const isAbout = pathname === "/sobre";

  const tabs = [
    {
      href: "/",
      label: "Coleção",
      icon: LibraryBig,
      active: !isWishlist && !isAbout,
    },
    { href: "/wishlist", label: "Desejos", icon: Heart, active: isWishlist },
  ];
  // Pages outside the tabs go back to the first one.
  const current = tabs.find((tab) => tab.active) ?? tabs[0];
  const isTabRoot = tabs.some((tab) => tab.href === pathname);

  return (
    <>
      {/* The tab bar already leads out of the about page. */}
      {!isTabRoot && !isAbout && (
        <div className={styles.navBar}>
          <Link href={current.href} className={styles.back}>
            <ChevronLeft aria-hidden />
            {current.label}
          </Link>
        </div>
      )}

      <nav aria-label="Seções" className={styles.tabBar}>
        {searching ? (
          <>
            <button
              type="button"
              className={styles.circle}
              onClick={() => setSearching(false)}
              aria-label={`Voltar para ${current.label}`}
            >
              <current.icon aria-hidden />
            </button>
            <SearchBox
              placeholder="Buscar disco ou artista"
              className={styles.searchField}
              autoFocus
            />
          </>
        ) : (
          <>
            <div className={styles.tabs}>
              {tabs.map((tab) => (
                <Link
                  key={tab.label}
                  href={tab.href}
                  className={`${styles.tab} ${tab.active ? styles.active : ""}`}
                  aria-current={tab.active ? "page" : undefined}
                >
                  <tab.icon aria-hidden />
                  <span>{tab.label}</span>
                </Link>
              ))}
            </div>
            <button
              type="button"
              className={styles.circle}
              onClick={() => setSearching(true)}
              aria-label="Buscar"
            >
              <Search aria-hidden />
            </button>
          </>
        )}
      </nav>
    </>
  );
}
