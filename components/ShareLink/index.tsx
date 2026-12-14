import { Share } from "lucide-react";

import styles from "./styles.module.css";

interface ShareLinkProps {
  href: string;
  title: string;
  label: string;
}

export default function ShareLink(props: ShareLinkProps) {
  return (
    <a
      className={styles.share}
      href={props.href}
      target="_blank"
      rel="nofollow noopener noreferrer"
      title={props.title}
      aria-label={props.label}
    >
      <Share size={11} aria-hidden />
    </a>
  );
}
