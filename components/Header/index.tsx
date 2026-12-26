"use client";

import Image from "next/image";
import Link from "next/link";
import { Gift, LibraryBig, UserRound } from "lucide-react";

import { useI18n } from "@/components/I18n";

import styles from "./styles.module.css";

interface HeaderProps {
  current?: string;
  name: string;
  avatar?: string;
}

export default function Header(props: HeaderProps) {
  const { t } = useI18n();
  const isAbout = props.current === "/";

  const tabs = [
    {
      href: "/collection",
      label: t.collection,
      icon: LibraryBig,
      active: props.current?.startsWith("/collection"),
    },
    {
      href: "/wishlist",
      label: t.wishlistTab,
      icon: Gift,
      active: props.current === "/wishlist",
    },
  ];

  return (
    <nav aria-label={t.sections} className={styles.tabBar}>
      <Link
        href="/"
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
    </nav>
  );
}
