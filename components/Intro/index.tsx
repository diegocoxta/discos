import Image from "next/image";
import { ArrowUpRight } from "lucide-react";

import { Profile } from "@/lib/types";
import { describeCollection } from "@/lib/utils";

import styles from "./styles.module.css";

interface IntroProps {
  profile?: Profile | null;
}

export default function Intro(props: IntroProps) {
  return (
    <section className={styles.container}>
      {props.profile?.avatar_url && (
        <Image
          className={styles.avatar}
          src={props.profile.avatar_url}
          alt={props.profile.name ?? ""}
          width={128}
          height={128}
        />
      )}
      <div className={styles.body}>
        <h1 className={styles.title}>Minha Coleção de discos</h1>
        <p className={styles.text}>{describeCollection(props.profile)}</p>
      </div>
      {props.profile?.uri && (
        <a
          className={styles.follow}
          href={props.profile.uri}
          target="_blank"
          rel="noopener noreferrer"
        >
          Me siga no Discogs
          <ArrowUpRight aria-hidden />
        </a>
      )}
    </section>
  );
}
