import Image from "next/image";
import Link from "next/link";
import { Menu, UserRound } from "lucide-react";

import Filters, { FILTERS_SHEET_ID } from "@/components/Filters";
import Header from "@/components/Header";
import LanguagePicker from "@/components/LanguagePicker";
import Sheet from "@/components/Sheet";
import WindowControls, { ThemeButton } from "@/components/WindowControls";

import {
  getCollection,
  getCustomFields,
  getFolders,
  getProfile,
  getWishlist,
} from "@/lib/discogs";
import { getI18n } from "@/lib/i18n/server";
import { getSidebarGroups, sortByAcquisition } from "@/lib/utils";

import styles from "./styles.module.css";

interface LibraryProps {
  // The page being shown, as a path ("/", "/folder/ID", "/wishlist",
  // "/sobre"), to select its row in the sidebar.
  current?: string;
}

async function getGroups() {
  const [collection, customFields] = await Promise.all([
    getCollection("0"),
    getCustomFields(),
  ]);
  const acquisitionFieldId = customFields.fields.find(
    (field) => field.name === "Acquisition Date",
  )?.id;

  return getSidebarGroups(
    sortByAcquisition(collection.releases, acquisitionFieldId),
  );
}

export default async function Library(
  props: React.PropsWithChildren<LibraryProps>,
) {
  const [folders, groups, wishlist, profile, { t }] = await Promise.all([
    getFolders(),
    getGroups(),
    getWishlist(),
    getProfile(),
    getI18n(),
  ]);
  const isAbout = props.current === "/sobre";

  const avatar = profile?.avatar_url ? (
    <Image
      className={styles.avatar}
      src={profile.avatar_url}
      alt=""
      width={72}
      height={72}
    />
  ) : (
    <UserRound aria-hidden className={styles.avatar} />
  );

  return (
    <>
      <Header />
      <div className={styles.container}>
        {/* On phones only the large title shows, as the top of the Library
            tab of the Music app. */}
        <aside className={styles.sidebar}>
          <div className={styles.sidebarContent}>
            {/* First, as it stays when the sidebar is hidden (see the
                styles). */}
            <WindowControls />
            <div className={styles.largeTitle}>
              <button
                type="button"
                className={styles.menuButton}
                popoverTarget={FILTERS_SHEET_ID}
                aria-label={t.nav.browse}
              >
                <Menu aria-hidden />
              </button>
              <h2>
                <Link href="/">discos.</Link>
              </h2>
              <LanguagePicker className={styles.titleButton} />
              <ThemeButton className={styles.titleButton} />
              <Link href="/sobre" aria-label={profile?.name || t.nav.about}>
                {avatar}
              </Link>
            </div>
            <Sheet id={FILTERS_SHEET_ID} label={t.nav.browse}>
              <Filters
                folders={folders.folders}
                current={props.current}
                groups={groups}
                wishlistCount={wishlist.pagination.items}
              />
            </Sheet>
            <div className={styles.footer}>
              <Link
                href="/sobre"
                className={`${styles.profile} ${isAbout ? styles.active : ""}`}
                aria-current={isAbout ? "page" : undefined}
              >
                {avatar}
                <span className={styles.name}>
                  {profile?.name || t.nav.about}
                </span>
              </Link>
            </div>
          </div>
        </aside>
        <main className={styles.main}>{props.children}</main>
      </div>
    </>
  );
}
