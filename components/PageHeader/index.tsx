import { FiltersButton } from "@/components/Filters";

import styles from "./styles.module.css";

interface PageHeaderProps {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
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
        <Title className={styles.title}>{props.title}</Title>
        {props.subtitle && <p className={styles.subtitle}>{props.subtitle}</p>}
      </div>
      {props.children}
    </header>
  );
}
