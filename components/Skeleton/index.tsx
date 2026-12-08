import styles from "./styles.module.css";

export default function Skeleton(props: { className?: string }) {
  return (
    <span aria-hidden className={`${styles.skeleton} ${props.className}`} />
  );
}
