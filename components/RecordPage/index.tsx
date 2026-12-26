"use client";

import { useEffect, useState } from "react";

import VinylDetails from "@/components/VinylDetails";

import { loadTracklist } from "@/lib/actions";
import { Field, Instance, Tracklist, Want } from "@/lib/types";

interface RecordPageProps {
  record: Want | Instance;
  customFields?: Field[];
}

export default function RecordPage(props: RecordPageProps) {
  const [tracklist, setTracklist] = useState<Tracklist[] | null>();
  const { record } = props;

  useEffect(() => {
    loadTracklist(
      String(record.id),
      "instance_id" in record ? String(record.instance_id) : undefined,
    )
      .catch(() => null)
      .then(setTracklist);
  }, [record]);

  return (
    <VinylDetails
      record={record}
      customFields={props.customFields}
      tracklist={tracklist}
      as="h1"
      plain
    />
  );
}
