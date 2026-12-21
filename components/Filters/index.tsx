"use client";

import { Suspense } from "react";
import Link, { useLinkStatus } from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CalendarDays,
  CalendarPlus,
  Clock,
  Disc3,
  Folder as FolderIcon,
  Gift,
  ListChecks,
  LoaderCircle,
  Menu,
  MicVocal,
} from "lucide-react";

import { useI18n } from "@/components/I18n";
import { SEARCH_PARAM } from "@/components/SearchBox";

import { Folder } from "@/lib/types";
import {
  getCountryFlag,
  getCountryTitle,
  getCustomFolders,
  getStatusLabel,
  SidebarItem,
} from "@/lib/utils";

import GuitarsIcon from "./GuitarsIcon";
import styles from "./styles.module.css";

type Icon = React.ComponentType<{ className?: string }>;

export const FILTERS_SHEET_ID = "filtros";

interface FiltersProps {
  folders: Folder[];
  current?: string;
  groups: {
    artists: SidebarItem[];
    styles: SidebarItem[];
    released: SidebarItem[];
    years: SidebarItem[];
    status: SidebarItem[];
    countries: SidebarItem[];
  };
  wishlistCount?: number;
  wishlistArtists: { name: string; count: number }[];
}

type Item = {
  href: string;
  name: string;
  count?: number;
  icon?: Icon;
  flag?: string;
};

interface GroupProps {
  item: Omit<Item, "href"> & { href?: string };
  items: Item[];
  current?: string;
  prefetch?: false;
}

export function FiltersButton() {
  const { t } = useI18n();

  return (
    <button
      type="button"
      className={styles.menuButton}
      popoverTarget={FILTERS_SHEET_ID}
      aria-label={t.browse}
    >
      <Menu aria-hidden />
    </button>
  );
}

function Chevron(props: { className: string }) {
  return <span aria-hidden className={`${styles.arrow} ${props.className}`} />;
}

function renderCounter(count: number) {
  if (count > 999) return "1K+";
  return count.toString();
}

function Counter(props: { count?: number }) {
  const { pending } = useLinkStatus();

  if (pending) {
    return <LoaderCircle aria-hidden className={styles.spinner} />;
  }

  if (props.count === undefined) return null;

  return <span className={styles.counter}>{renderCounter(props.count)}</span>;
}

function ItemContent(props: { item: GroupProps["item"] }) {
  const { item } = props;

  return (
    <>
      {item.flag ? (
        <span className={styles.flag} aria-hidden>
          {item.flag}
        </span>
      ) : (
        item.icon && <item.icon className={styles.icon} />
      )}
      <span className={styles.name}>{item.name}</span>
      <Counter count={item.count} />
    </>
  );
}

function ItemLink(props: { item: Item; current?: string; prefetch?: false }) {
  const active = props.current === props.item.href;

  return (
    <li>
      <Link
        href={props.item.href}
        prefetch={props.prefetch}
        className={`${styles.item} ${active ? styles.active : ""}`}
        aria-current={active ? "page" : undefined}
      >
        <ItemContent item={props.item} />
        <Chevron className={styles.trailing} />
      </Link>
    </li>
  );
}

function Group(props: GroupProps) {
  const { href } = props.item;
  const active = href !== undefined && props.current === href;

  return (
    <li>
      <details
        className={styles.group}
        open={active || props.items.some((item) => item.href === props.current)}
      >
        <summary className={`${styles.item} ${active ? styles.active : ""}`}>
          <Chevron className={styles.disclosure} />
          {href ? (
            <Link
              href={href}
              className={styles.link}
              aria-current={active ? "page" : undefined}
              onClick={(event) => {
                event.currentTarget.closest("details")!.open = true;
              }}
            >
              <ItemContent item={props.item} />
            </Link>
          ) : (
            <ItemContent item={props.item} />
          )}
          <Chevron className={styles.trailing} />
        </summary>
        <ul className={`${styles.list} ${styles.children}`}>
          {props.items.map((item) => (
            <ItemLink
              key={item.href}
              item={item}
              current={props.current}
              prefetch={props.prefetch}
            />
          ))}
        </ul>
      </details>
    </li>
  );
}

function SearchGroup(props: GroupProps) {
  const query = useSearchParams().get(SEARCH_PARAM);
  const searched = props.items.find((item) => item.name === query);
  const isCurrent = props.current === props.item.href;

  return (
    <Group
      {...props}
      current={isCurrent && searched ? searched.href : props.current}
    />
  );
}

export default function Filters(props: FiltersProps) {
  const { t, intl } = useI18n();
  const all = props.folders?.find(
    (folder) => folder.name.toLowerCase() === "all",
  );

  const allRecords: Item = {
    href: "/",
    name: t.all,
    count: all?.count,
    icon: Disc3,
  };

  const recent: Item = {
    href: "/recent",
    name: t.recent,
    icon: Clock,
  };

  const wishlistItem: Item = {
    href: "/wishlist",
    name: t.wishlist,
    count: props.wishlistCount,
    icon: Gift,
  };

  const wishlist: GroupProps = {
    item: wishlistItem,
    items: props.wishlistArtists.map((artist) => ({
      ...artist,
      href: `/wishlist?${new URLSearchParams({ [SEARCH_PARAM]: artist.name })}`,
    })),
    current: props.current,
    prefetch: false,
  };

  const countries: Item[] = props.groups.countries.map((country) => ({
    ...country,
    name: getCountryTitle(country.name, t, intl),
    flag: getCountryFlag(country.name),
  }));

  const folders: Item[] = getCustomFolders(props.folders).map((folder) => ({
    href: `/folder/${folder.id}`,
    name: folder.name,
    count: folder.count,
    icon: FolderIcon,
  }));

  const groups = [
    { title: t.artists, items: props.groups.artists, icon: MicVocal },
    { title: t.genres, items: props.groups.styles, icon: GuitarsIcon },
    {
      title: t.releaseYear,
      items: props.groups.released,
      icon: CalendarDays,
    },
    {
      title: t.acquisitionYear,
      items: props.groups.years,
      icon: CalendarPlus,
    },
    {
      title: t.status,
      items: props.groups.status.map((item) => ({
        ...item,
        name: getStatusLabel(item.name, t),
      })),
      icon: ListChecks,
    },
  ].filter((group) => group.items.length > 0);

  const sections = [
    {
      title: t.collection,
      content: (
        <>
          <ItemLink item={allRecords} current={props.current} />
          <ItemLink item={recent} current={props.current} />
          {groups.map((group) => (
            <Group
              key={group.title}
              item={{ name: group.title, icon: group.icon }}
              items={group.items}
              current={props.current}
            />
          ))}
        </>
      ),
    },
    {
      title: t.lists,
      content: (
        <>
          {wishlist.items.length > 0 ? (
            <Suspense fallback={<Group {...wishlist} />}>
              <SearchGroup {...wishlist} />
            </Suspense>
          ) : (
            <ItemLink item={wishlistItem} current={props.current} />
          )}
          {[...countries, ...folders].map((item) => (
            <ItemLink key={item.href} item={item} current={props.current} />
          ))}
        </>
      ),
    },
  ];

  return (
    <nav className={styles.container} aria-label={t.navigation}>
      {sections.map((section) => (
        <details key={section.title} className={styles.section} open>
          <summary className={styles.title}>
            {section.title}
            <Chevron className={styles.chevron} />
          </summary>
          <ul className={styles.list}>{section.content}</ul>
        </details>
      ))}
    </nav>
  );
}
