import { useLocale } from "next-intl";
import { useMemo } from "react";

const INTL_LOCALE = { vi: "vi-VN", en: "en-US" } as const;

/** Locale-aware number/date formatters for the active UI language. */
export function useFormatters() {
  const locale = INTL_LOCALE[useLocale() as keyof typeof INTL_LOCALE];

  return useMemo(
    () => ({
      intlLocale: locale,
      /** Store prices are in VND: 1.250.000₫ / 1,250,000₫ */
      price: (n: number) => n.toLocaleString(locale) + "₫",
      /** USD amount with two decimals. */
      usd: (n: number) =>
        new Intl.NumberFormat(locale, {
          style: "currency",
          currency: "USD",
        }).format(n),
      number: (n: number, options?: Intl.NumberFormatOptions) =>
        n.toLocaleString(locale, options),
      dateTime: (date: string | Date, options?: Intl.DateTimeFormatOptions) =>
        new Intl.DateTimeFormat(
          locale,
          options ?? {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          },
        ).format(new Date(date)),
    }),
    [locale],
  );
}

/** Shorthand for components that only render VND prices. */
export function useFormatPrice() {
  return useFormatters().price;
}
