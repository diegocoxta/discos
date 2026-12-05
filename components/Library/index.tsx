import Filters from "@/components/Filters";
import Footer from "@/components/Footer";

import { Folder } from "@/lib/types";

import styles from "./styles.module.css";

interface LibraryProps {
  folders?: Folder[];
  current?: string;
}

export default function Library(props: React.PropsWithChildren<LibraryProps>) {
  return (
    <div
      className={`${styles.container} ${props.folders ? styles.withSidebar : ""}`}
    >
      {props.folders && (
        <aside className={styles.sidebar} data-sidebar-panel>
          <Filters folders={props.folders} current={props.current} />
        </aside>
      )}
      <main className={styles.main}>
        {props.children}
        <Footer />
      </main>
    </div>
  );
}
