import { X } from "lucide-react";

import { useI18n } from "@/components/I18n";
import VinylDetails from "@/components/VinylDetails";

import { Field, Instance, Tracklist, Want } from "@/lib/types";

import styles from "./styles.module.css";

interface RecordPanelProps {
  ref: React.Ref<HTMLLIElement>;
  record: Want | Instance;
  customFields?: Field[];
  tracklist?: Tracklist[] | null;
  notch: string;
  onClose: () => void;
}

export default function RecordPanel({ ref, ...props }: RecordPanelProps) {
  const { t } = useI18n();

  return (
    <li ref={ref} className={styles.panel} tabIndex={-1}>
      <button
        type="button"
        className={styles.close}
        aria-label={t.close}
        onClick={props.onClose}
      >
        <X aria-hidden />
      </button>
      <VinylDetails
        record={props.record}
        customFields={props.customFields}
        tracklist={props.tracklist}
        notch={props.notch}
      />
    </li>
  );
}
