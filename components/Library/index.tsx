import Filters from "@/components/Filters";
import Footer from "@/components/Footer";

import { getCollection, getCustomFields } from "@/lib/discogs";
import { Folder } from "@/lib/types";
import { getSidebarGroups, sortByAcquisition } from "@/lib/utils";

import styles from "./styles.module.css";

interface LibraryProps {
  folders?: Folder[];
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
  const groups = props.folders ? await getGroups() : undefined;

  return (
    <div
      className={`${styles.container} ${props.folders ? styles.withSidebar : ""}`}
    >
      {props.folders && (
        <aside className={styles.sidebar} data-sidebar-panel>
          <Filters
            folders={props.folders}
            current={props.current}
            groups={groups}
          />
        </aside>
      )}
      <main className={styles.main}>
        {props.children}
        <Footer />
      </main>
    </div>
  );
}
