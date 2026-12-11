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
  return (
    <li ref={ref} className={styles.panel} tabIndex={-1}>
      <VinylDetails
        record={props.record}
        customFields={props.customFields}
        tracklist={props.tracklist}
        notch={props.notch}
        onClose={props.onClose}
      />
    </li>
  );
}
