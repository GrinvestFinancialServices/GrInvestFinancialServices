"use client";

import { createContext, useContext } from "react";

// Visitor-facing settings (contact links and similar), loaded once in the layout.
const Site = createContext(null);
export const useSite = () => useContext(Site);
export default function SiteProvider({ value, children }) {
  return <Site.Provider value={value}>{children}</Site.Provider>;
}
