"use client";
import { useState, useEffect, useCallback } from "react";
import { readChecks } from "@backend/domain/farm";

function stored(key: string) {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null") as unknown;
  } catch {
    return null;
  }
}
function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function usePlan(slug: string) {
  const key = "km-checks-v1-" + slug;
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setDone(readChecks(stored(key)));
  }, [key]);
  const toggle = (id: string) => {
    const next = { ...done, [id]: !done[id] };
    setDone(next);
    setFailed(!write(key, next));
  };
  return { done, toggle, failed };
}

export function useCrop() {
  const [crop, setCrop] = useState("");
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const saved = stored("km-crop");
    if (typeof saved === "string") setCrop(saved);
  }, []);
  const choose = useCallback((value: string) => {
    setCrop(value);
    setFailed(!write("km-crop", value));
  }, []);
  return { crop, choose, failed };
}

export function useMarkets() {
  const [pinned, set] = useState<string[]>([]);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const saved = stored("km-mandis");
    if (Array.isArray(saved))
      set(saved.filter((v) => typeof v === "string").slice(0, 4));
  }, []);
  function toggle(key: string) {
    if (!pinned.includes(key) && pinned.length >= 4) return;
    const next = pinned.includes(key)
      ? pinned.filter((k) => k !== key)
      : [...pinned, key];
    set(next);
    setFailed(!write("km-mandis", next));
  }
  return { pinned, toggle, failed };
}

export const storageError = {
  en: "Storage unavailable. Changes last for this visit.",
  hi: "सेव नहीं हो सका। बदलाव अभी के लिए दिखेंगे।",
  mr: "बदल जतन झाले नाहीत. ते फक्त आत्ता दिसतील.",
};
