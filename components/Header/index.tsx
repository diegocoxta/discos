"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Disc3,
  Heart,
  Info,
  Maximize2,
  Minimize2,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Sun,
  X,
} from "lucide-react";

import styles from "./styles.module.css";

interface HeaderProps {
  counter: { [key: string]: number };
}

export const SEARCH_PARAM = "s";

const LIST_PAGES = /^\/($|wishlist$|folder\/|artist\/|style\/)/;

interface SearchFieldProps {
  placeholder: string;
  // Lets the list toolbar restyle the field like the Apple Music one.
  className?: string;
}

function SearchField(props: SearchFieldProps & { query: string }) {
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
    <form
      role="search"
      className={`${styles.search} ${props.className ?? ""}`}
      onSubmit={submit}
    >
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

// The theme, sidebar and layout state live as data attributes on <html>, set
// before the first paint by the script in app/layout.tsx, so the icons are
// swapped with CSS and no state has to be hydrated.
function savePreference(key: string, value: string | null) {
  try {
    if (value) {
      localStorage.setItem(key, value);
    } else {
      localStorage.removeItem(key);
    }
  } catch {
    // Private browsing can block storage; the choice then lasts the visit.
  }
}

function toggleTheme() {
  const root = document.documentElement;
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  savePreference("theme", next);
}

function toggleLayout() {
  const root = document.documentElement;

  if (root.dataset.layout === "full") {
    delete root.dataset.layout;
    savePreference("layout", null);
  } else {
    root.dataset.layout = "full";
    savePreference("layout", "full");
  }
}

function toggleSidebar() {
  const root = document.documentElement;

  if (root.dataset.sidebar === "hidden") {
    delete root.dataset.sidebar;
    savePreference("sidebar", null);
  } else {
    root.dataset.sidebar = "hidden";
    savePreference("sidebar", "hidden");
  }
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

export default function Header(props: HeaderProps) {
  const pathname = usePathname();
  const isWishlist = pathname.startsWith("/wishlist");
  const isAbout = pathname === "/sobre";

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
      href: "/sobre",
      label: "Sobre",
      icon: Info,
      active: isAbout,
    },
  ];

  return (
    <header className={styles.container}>
      <div className={styles.start}>
        <button
          type="button"
          className={`${styles.iconButton} ${styles.sidebarToggle}`}
          onClick={toggleSidebar}
          aria-label="Mostrar ou ocultar as listas"
          title="Mostrar ou ocultar as listas"
        >
          <PanelLeftClose aria-hidden className={styles.whenSidebarShown} />
          <PanelLeftOpen aria-hidden className={styles.whenSidebarHidden} />
        </button>
        <Link href="/" className={styles.logo}>
          <span className={styles.logoDisc} aria-hidden />
          discos.
        </Link>
      </div>

      <nav aria-label="Seções" className={styles.nav}>
        {tabs.map((tab) => (
          <Link
            key={tab.label}
            href={tab.href}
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

      <div className={styles.end}>
        {/* List pages have their own search in the list toolbar. */}
        {!LIST_PAGES.test(pathname) && (
          <SearchBox placeholder="Buscar disco ou artista" />
        )}
        <button
          type="button"
          className={styles.iconButton}
          onClick={toggleTheme}
          aria-label="Alternar entre tema claro e escuro"
          title="Alternar entre tema claro e escuro"
        >
          <Moon aria-hidden className={styles.whenLight} />
          <Sun aria-hidden className={styles.whenDark} />
        </button>
        <button
          type="button"
          className={`${styles.iconButton} ${styles.layoutToggle}`}
          onClick={toggleLayout}
          aria-label="Alternar entre janela centralizada e largura total"
          title="Alternar entre janela centralizada e largura total"
        >
          <Maximize2 aria-hidden className={styles.whenContained} />
          <Minimize2 aria-hidden className={styles.whenFull} />
        </button>
      </div>
    </header>
  );
}
