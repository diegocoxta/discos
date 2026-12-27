import { useSyncExternalStore } from "react";

import type { ListView } from "@/components/SortMenu";
import { savePreference } from "@/components/WindowControls";

const VIEW_EVENT = "viewchange";

function subscribe(onChange: () => void) {
  window.addEventListener(VIEW_EVENT, onChange);
  return () => window.removeEventListener(VIEW_EVENT, onChange);
}

function getView(): ListView {
  const { view } = document.documentElement.dataset;

  return view === "list" || view === "shelf" ? view : "grid";
}

function getServerView(): ListView {
  return "grid";
}

function getIsGrouped() {
  return document.documentElement.dataset.letters === "grouped";
}

function getServerIsGrouped() {
  return false;
}

function updateIsGrouped(isGrouped: boolean) {
  const root = document.documentElement;

  if (isGrouped) {
    root.dataset.letters = "grouped";
  } else {
    delete root.dataset.letters;
  }

  savePreference("letters", isGrouped ? "grouped" : null);
  window.dispatchEvent(new Event(VIEW_EVENT));
}

function updateView(view: ListView) {
  const root = document.documentElement;

  if (view === "grid") {
    delete root.dataset.view;
    savePreference("view", null);
  } else {
    root.dataset.view = view;
    savePreference("view", view);
  }

  window.dispatchEvent(new Event(VIEW_EVENT));
}

export default function useListView() {
  const view = useSyncExternalStore(subscribe, getView, getServerView);

  return [view, updateView] as const;
}

export function useLetterGroups() {
  const isGrouped = useSyncExternalStore(
    subscribe,
    getIsGrouped,
    getServerIsGrouped,
  );

  return [isGrouped, updateIsGrouped] as const;
}
