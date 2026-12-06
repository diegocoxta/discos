import Image from "next/image";
import Link from "next/link";
import { Menu, UserRound } from "lucide-react";

import Filters, { FILTERS_SHEET_ID } from "@/components/Filters";
import Footer from "@/components/Footer";
import Header, { SiteSearch } from "@/components/Header";
import Sheet from "@/components/Sheet";
import WindowControls, { ThemeButton } from "@/components/WindowControls";

import {
  getCollection,
  getCustomFields,
  getFolders,
  getProfile,
  getWishlist,
} from "@/lib/discogs";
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
  const [folders, groups, wishlist, profile] = await Promise.all([
    getFolders(),
    getGroups(),
    getWishlist(),
    getProfile(),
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
                aria-label="Navegar pela coleção"
              >
                <Menu aria-hidden />
              </button>
              <h2>discos.</h2>
              <ThemeButton className={styles.titleButton} />
              <Link href="/sobre" aria-label={profile?.name || "Sobre"}>
                {avatar}
              </Link>
            </div>
            {!isAbout && (
              <div className={styles.search}>
                <SiteSearch />
              </div>
            )}
            <Sheet id={FILTERS_SHEET_ID} label="Navegar pela coleção">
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
                <span className={styles.name}>{profile?.name || "Sobre"}</span>
              </Link>
            </div>
          </div>
        </aside>
        <main className={styles.main}>
          {props.children}
          <Footer />
        </main>
      </div>
    </>
  );
}
