import type { SupportedLocale } from "@/lib/locale";

const COUNTRY_LOCALES: Record<string, SupportedLocale> = {
  AT: "de",
  BE: "nl",
  CH: "de",
  DE: "de",
  LU: "nl",
  NL: "nl",
  PL: "pl",
};

export function localeFromCountry(countryCode: string): SupportedLocale {
  return COUNTRY_LOCALES[countryCode.trim().toUpperCase()] ?? "en";
}

export function localizedPath(
  locale: SupportedLocale,
  pathname: string,
  search = "",
  hash = "",
): string {
  const path = pathname === "/" ? "/" : pathname;
  return `/${locale}${path}${search}${hash}`;
}
