import Image from "next/image";
import Link from "next/link";
import { UserRound } from "lucide-react";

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
import {
  getArtists,
  getSidebarGroups,
  getStatusField,
  sortByAcquisition,
} from "@/lib/utils";

import styles from "./styles.module.css";

interface LibraryProps {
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
    getStatusField(customFields.fields),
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
  const isAbout = props.current === "/about";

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
      <Header
        name={profile?.name || t.aboutLink}
        avatar={profile?.avatar_url}
      />
      <div className={styles.container}>
        <aside className={styles.sidebar}>
          <div className={styles.sidebarContent}>
            <WindowControls />
            <Sheet
              id={FILTERS_SHEET_ID}
              label={t.browse}
              actions={
                <>
                  <LanguagePicker className={styles.sheetButton} />
                  <ThemeButton className={styles.sheetButton} />
                </>
              }
            >
              <Filters
                folders={folders.folders}
                current={props.current}
                groups={groups}
                wishlistCount={wishlist.pagination.items}
                wishlistArtists={getArtists(wishlist.wants)}
              />
            </Sheet>
            <div className={styles.footer}>
              <Link
                href="/about"
                className={`${styles.profile} ${isAbout ? styles.active : ""}`}
                aria-current={isAbout ? "page" : undefined}
              >
                {avatar}
                <span className={styles.name}>
                  {profile?.name || t.aboutLink}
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
