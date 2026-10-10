"use client";

import { useEffect } from "react";

// Lights step 3 for a returning visitor. Browser only; a blocked store changes nothing.
export function ReadyMark() {
  useEffect(() => {
    try { window.localStorage.setItem("foundation.start.deployed", "1"); } catch { /* fine */ }
  }, []);
  return null;
}
