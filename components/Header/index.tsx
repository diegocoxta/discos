"use client";

import Image from "next/image";
import Link from "next/link";
import { Gift, LibraryBig, UserRound } from "lucide-react";

import { useI18n, useLocalPathname } from "@/components/I18n";

import { isCollectionSlug } from "@/lib/utils";

import styles from "./styles.module.css";

interface HeaderProps {
  name: string;
  avatar?: string;
}

function isWishlistPage(pathname: string) {
  return (
    pathname === "/wishlist" ||
    pathname.startsWith("/wishlist/") ||
    (pathname.startsWith("/vinyl/") &&
      !isCollectionSlug(pathname.split("/").slice(2)))
  );
}

export default function Header(props: HeaderProps) {
  const pathname = useLocalPathname();
  const { t } = useI18n();
  const isWishlist = isWishlistPage(pathname);
  const isAbout = pathname === "/about";

  const tabs = [
    {
      href: "/",
      label: t.collection,
      icon: LibraryBig,
      active: !isWishlist && !isAbout,
    },
    {
      href: "/wishlist",
      label: t.wishlistTab,
      icon: Gift,
      active: isWishlist,
    },
  ];

  return (
    <nav aria-label={t.sections} className={styles.tabBar}>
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
      <Link
        href="/about"
        className={`${styles.profile} ${isAbout ? styles.current : ""}`}
        aria-label={props.name}
        aria-current={isAbout ? "page" : undefined}
      >
        {props.avatar ? (
          <Image src={props.avatar} alt="" width={104} height={104} />
        ) : (
          <UserRound aria-hidden />
        )}
      </Link>
    </nav>
  );
}
