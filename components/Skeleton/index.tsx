import styles from "./styles.module.css";

// A placeholder block for content that is still loading. Its size and shape
// come from the className; its color from the text color around it.
export default function Skeleton(props: { className?: string }) {
  return (
    <span aria-hidden className={`${styles.skeleton} ${props.className}`} />
  );
}
