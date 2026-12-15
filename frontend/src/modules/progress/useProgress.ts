"use client";

import { useEffect, useState } from "react";
import { getProgress, type Progress } from "./api";

/**
 * Loads `GET /api/progress` once (end screens after their completion `POST`; the pods at the start of a page)
 * (AD-12). `null` while loading and when the call fails: the end screen then shows without
 * the numbers from progress.
 */
export function useProgress(): Progress | null {
  const [progress, setProgress] = useState<Progress | null>(null);
  useEffect(() => {
    let current = true;
    getProgress()
      .then((value) => {
        if (current) setProgress(value);
      })
      .catch(() => {
        // The result of the round itself is already on screen.
      });
    return () => {
      current = false;
    };
  }, []);
  return progress;
}
