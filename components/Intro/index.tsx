import Image from "next/image";
import { ArrowUpRight } from "lucide-react";

import { Profile } from "@/lib/types";

import styles from "./styles.module.css";

interface IntroProps {
  total: number;
  since?: number;
  profile?: Profile | null;
}

function endSentence(text: string) {
  return /[.!?…]$/.test(text) ? text : `${text}.`;
}

export default function Intro(props: IntroProps) {
  const bio = props.profile?.profile?.trim();
  const greeting = bio
    ? endSentence(bio)
    : props.profile?.name
      ? `Oi, eu sou ${props.profile.name}.`
      : "";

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
        <p className={styles.text}>
          {greeting ? `${greeting} ` : ""}Estes são os discos que moram na minha
          Coleção
          {props.since ? `, colecionados desde ${props.since}` : ""}, e os que
          ainda estou caçando. São {props.total} até agora.
        </p>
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
