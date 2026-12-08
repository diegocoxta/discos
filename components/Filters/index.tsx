"use client";

import Link, { useLinkStatus } from "next/link";
import {
  CalendarDays,
  CalendarPlus,
  ChevronRight,
  Clock,
  Disc3,
  Folder as FolderIcon,
  Gift,
  LoaderCircle,
  MicVocal,
} from "lucide-react";

import { useI18n } from "@/components/I18n";

import { Folder } from "@/lib/types";
import { getCustomFolders, SidebarItem } from "@/lib/utils";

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
  };
  wishlistCount?: number;
}

type Item = {
  href: string;
  name: string;
  count?: number;
  icon?: Icon;
};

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

export default function Filters(props: FiltersProps) {
  const { t } = useI18n();
  const all = props.folders?.find(
    (folder) => folder.name.toLowerCase() === "all",
  );

  const allRecords: Item = {
    href: "/",
    name: t.nav.all,
    count: all?.count,
    icon: Disc3,
  };

  const recent: Item = {
    href: "/recent",
    name: t.nav.recent,
    icon: Clock,
  };

  const lists: Item[] = [
    {
      href: "/wishlist",
      name: t.nav.wishlist,
      count: props.wishlistCount,
      icon: Gift,
    },
    ...getCustomFolders(props.folders).map((folder) => ({
      href: `/folder/${folder.id}`,
      name: folder.name,
      count: folder.count,
      icon: FolderIcon,
    })),
  ];

  function renderItem(item: Item) {
    const active = props.current === item.href;

    return (
      <li key={item.href}>
        <Link
          href={item.href}
          className={`${styles.item} ${active ? styles.active : ""}`}
          aria-current={active ? "page" : undefined}
        >
          {item.icon && <item.icon className={styles.icon} />}
          <span className={styles.name}>{item.name}</span>
          <Counter count={item.count} />
          <ChevronRight aria-hidden className={styles.trailing} />
        </Link>
      </li>
    );
  }

  const groups = [
    { title: t.nav.artists, items: props.groups.artists, icon: MicVocal },
    { title: t.nav.genres, items: props.groups.styles, icon: GuitarsIcon },
    {
      title: t.nav.released,
      items: props.groups.released,
      icon: CalendarDays,
    },
    {
      title: t.nav.acquired,
      items: props.groups.years,
      icon: CalendarPlus,
    },
  ].filter((group) => group.items.length > 0);

  const sections = [
    {
      title: t.nav.collection,
      content: (
        <>
          {renderItem(allRecords)}
          {renderItem(recent)}
          {groups.map((group) => (
            <li key={group.title}>
              <details
                className={styles.group}
                open={group.items.some((item) => item.href === props.current)}
              >
                <summary className={styles.item}>
                  <ChevronRight aria-hidden className={styles.disclosure} />
                  <group.icon className={styles.icon} />
                  <span className={styles.name}>{group.title}</span>
                  <ChevronRight aria-hidden className={styles.trailing} />
                </summary>
                <ul className={`${styles.list} ${styles.children}`}>
                  {group.items.map(renderItem)}
                </ul>
              </details>
            </li>
          ))}
        </>
      ),
    },
    { title: t.nav.lists, content: lists.map(renderItem) },
  ];

  return (
    <nav className={styles.container} aria-label={t.nav.label}>
      {sections.map((section) => (
        <details key={section.title} className={styles.section} open>
          <summary className={styles.title}>
            {section.title}
            <ChevronRight aria-hidden className={styles.chevron} />
          </summary>
          <ul className={styles.list}>{section.content}</ul>
        </details>
      ))}
    </nav>
  );
}
