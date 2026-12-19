import { FiltersButton } from "@/components/Filters";

import UpdatedAt from "./components/UpdatedAt";

import styles from "./styles.module.css";

interface PageHeaderProps {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  updatedAt?: string | null;
  share?: React.ReactNode;
  as?: "h1" | "p";
}

export default function PageHeader(
  props: React.PropsWithChildren<PageHeaderProps>,
) {
  const Title = props.as ?? "h1";

  return (
    <header className={styles.container} data-page-header>
      <div className={styles.heading}>
        <FiltersButton />
        <div
          className={styles.titleRow}
          tabIndex={props.share ? -1 : undefined}
        >
          <Title className={styles.title}>{props.title}</Title>
          {props.share}
        </div>
        {props.subtitle && (
          <p className={styles.subtitle}>
            {props.subtitle}
            {props.updatedAt && <UpdatedAt date={props.updatedAt} />}
          </p>
        )}
      </div>
      {props.children}
    </header>
  );
}
