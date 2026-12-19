"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";

const storageKey = "rawr-demo-vibe";
const listeners = new Set<() => void>();
let memoryMode = false;

function readUnstyled() {
  try {
    return sessionStorage.getItem(storageKey) === "unstyled";
  } catch {
    return memoryMode;
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function setUnstyled(unstyled: boolean) {
  memoryMode = unstyled;
  try {
    if (unstyled) sessionStorage.setItem(storageKey, "unstyled");
    else sessionStorage.removeItem(storageKey);
  } catch {
    // The control still works for the current page if storage is unavailable.
  }
  listeners.forEach((listener) => listener());
}

export default function VibeSwitcher() {
  const t = useTranslations("VibeSwitcher");
  const unstyled = useSyncExternalStore(subscribe, readUnstyled, () => false);

  useEffect(() => {
    if (unstyled) document.documentElement.dataset.vibe = "unstyled";
    else delete document.documentElement.dataset.vibe;
    return () => {
      delete document.documentElement.dataset.vibe;
    };
  }, [unstyled]);

  return (
    <button
      id="vibe-switcher"
      type="button"
      aria-pressed={unstyled}
      onClick={() => setUnstyled(!unstyled)}
    >
      {t(unstyled ? "restore" : "unstyled")}
    </button>
  );
}
