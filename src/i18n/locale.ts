import { createContext, useContext } from "react";

export type Locale = "en" | "th";

export const LocaleContext = createContext<Locale>("en");

export function useLocale() {
  return useContext(LocaleContext);
}

export function localeFromPath(pathname: string): Locale {
  return pathname === "/th" || pathname.startsWith("/th/") ? "th" : "en";
}

export function stripLocale(pathname: string) {
  if (pathname === "/th") return "/";
  return pathname.startsWith("/th/") ? pathname.slice(3) : pathname;
}

export function localePath(path: string, locale: Locale) {
  if (!path.startsWith("/") || path.startsWith("//")) return path;
  const bare = stripLocale(path);
  return locale === "th" ? `/th${bare === "/" ? "/" : bare}` : bare;
}

export function translated(en: string, th: string, locale: Locale) {
  return locale === "th" ? th : en;
}

const thaiCategories: Record<string, string> = {
  Research: "งานวิจัย",
  Hardware: "ฮาร์ดแวร์",
  "Full stack": "เว็บเต็มระบบ",
  Systems: "ระบบและเครื่องมือ",
  Applications: "แอปพลิเคชัน",
  Games: "เกม",
  Design: "งานออกแบบ",
};

export function categoryLabel(category: string, locale: Locale) {
  return locale === "th" ? thaiCategories[category] ?? category : category;
}
