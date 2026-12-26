import { useEffect, useRef, useState } from "react";

import { useLocalPathname } from "@/components/I18n";

import { loadTracklist } from "@/lib/actions";
import { Instance, Tracklist, Want } from "@/lib/types";
import { cleanName, createVinylLink } from "@/lib/utils";

const VINYL_PATH = "/vinyl/";

export function recordKey(record: Want | Instance) {
  return "instance_id" in record
    ? `${record.id}/${record.instance_id}`
    : `${record.id}`;
}

function openRecord(record: Want | Instance, replace: boolean) {
  const url = `${createVinylLink(record)}${window.location.search}`;

  if (replace) {
    window.history.replaceState({ vinyl: true }, "", url);
  } else {
    window.history.pushState({ vinyl: true }, "", url);
  }
}

function closeRecord(listPath: string) {
  if (window.history.state?.vinyl) {
    window.history.back();
  } else {
    window.history.replaceState(
      null,
      "",
      `${listPath}${window.location.search}`,
    );
  }
}

function isPlainClick(event: React.MouseEvent) {
  return (
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey
  );
}

export default function useOpenRecord(records: (Want | Instance)[]) {
  const pathname = useLocalPathname();
  const [listPath, setListPath] = useState(pathname);
  const [tracklists, setTracklists] = useState<
    Record<string, Tracklist[] | null>
  >({});
  const requested = useRef(new Set<string>());
  const panelRef = useRef<HTMLLIElement>(null);
  const lastKey = useRef<string | null>(null);

  if (!pathname.startsWith(VINYL_PATH) && pathname !== listPath) {
    setListPath(pathname);
  }

  const open = records.find((record) => createVinylLink(record) === pathname);
  const openKey = open ? recordKey(open) : null;

  useEffect(() => {
    if (!openKey) {
      if (lastKey.current && document.activeElement === document.body) {
        document
          .querySelector<HTMLElement>(`[data-record="${lastKey.current}"]`)
          ?.focus();
      }
      lastKey.current = null;
      return;
    }

    lastKey.current = openKey;
    panelRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    panelRef.current?.focus({ preventScroll: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeRecord(listPath);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [openKey, listPath]);

  useEffect(() => {
    if (!open) return;

    const previous = document.title;
    const title = `${open.basic_information.title} — ${cleanName(open.basic_information.artists[0].name)} | ${previous.split(" | ").at(-1)}`;
    document.title = title;

    return () => {
      if (document.title === title) document.title = previous;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const key = recordKey(open);
    if (requested.current.has(key)) return;
    requested.current.add(key);

    loadTracklist(
      String(open.id),
      "instance_id" in open ? String(open.instance_id) : undefined,
    )
      .catch(() => null)
      .then((result) =>
        setTracklists((previous) => ({ ...previous, [key]: result })),
      );
  }, [open]);

  function toggle(event: React.MouseEvent, record: Want | Instance) {
    if (!isPlainClick(event)) return;

    event.preventDefault();

    if (openKey === recordKey(record)) {
      closeRecord(listPath);
    } else {
      openRecord(record, pathname.startsWith(VINYL_PATH));
    }
  }

  return {
    open,
    openKey,
    tracklist: openKey ? tracklists[openKey] : undefined,
    listPath,
    panelRef,
    toggle,
    close: () => closeRecord(listPath),
  };
}
