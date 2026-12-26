"use client";

import { useState, useSyncExternalStore } from "react";
import { Shuffle } from "lucide-react";

import { useI18n } from "@/components/I18n";
import VinylDetails, { VinylDetailsSkeleton } from "@/components/VinylDetails";

import { pickRandom } from "@/lib/random";
import { Field, Instance } from "@/lib/types";

import styles from "./styles.module.css";

interface RandomPickProps {
  records: Instance[];
  customFields: Field[];
}

function subscribe() {
  return () => {};
}

function Pick(props: RandomPickProps) {
  const { t } = useI18n();
  const [record, setRecord] = useState(() => pickRandom(props.records));
  const others = props.records.filter((item) => item !== record);

  return (
    <>
      <div className={styles.heading}>
        <h2 className={styles.title}>{t.randomPick}</h2>
        {others.length > 0 && (
          <button
            type="button"
            className={styles.shuffle}
            aria-label={t.pickAnother}
            title={t.pickAnother}
            onClick={() => setRecord(pickRandom(others))}
          >
            <Shuffle aria-hidden />
          </button>
        )}
      </div>
      <VinylDetails
        record={record}
        customFields={props.customFields}
        tracklist={[]}
        as="h3"
        preview
      />
    </>
  );
}

export default function RandomPick(props: RandomPickProps) {
  const { t } = useI18n();
  const isBrowser = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  if (props.records.length === 0) return null;

  return (
    <section className={styles.container}>
      {isBrowser ? (
        <Pick {...props} />
      ) : (
        <>
          <div className={styles.heading}>
            <h2 className={styles.title}>{t.randomPick}</h2>
          </div>
          <VinylDetailsSkeleton preview />
        </>
      )}
    </section>
  );
}
