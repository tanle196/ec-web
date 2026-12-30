"use client";

import { ArrowRight } from "lucide-react";
import { Container } from "@/components/commons/container";
import { useTranslations } from "next-intl";

/* Partner logos */
const IMG_GOOGLE = "/images/logo-google.svg";
const IMG_AMAZON = "/images/logo-amazon.svg";
const IMG_PHILIPS = "/images/logo-philips.svg";
const IMG_TOSHIBA = "/images/logo-toshiba.svg";
const IMG_SAMSUNG = "/images/logo-samsung.svg";

const LOGOS = [
  { src: IMG_GOOGLE, alt: "Google" },
  { src: IMG_AMAZON, alt: "Amazon" },
  { src: IMG_PHILIPS, alt: "Philips" },
  { src: IMG_TOSHIBA, alt: "Toshiba" },
  { src: IMG_SAMSUNG, alt: "Samsung" },
];

export function NewsletterSection() {
  const t = useTranslations("newsletter");
  return (
    <section className="bg-secondary-700 py-18">
      <Container className="flex flex-col items-center gap-8">
        {/* Heading */}
        <div className="flex flex-col items-center gap-3 text-center text-white">
          <h2 className="text-heading-1 font-semibold">{t("title")}</h2>
          <p className="max-w-[536px] text-body-md opacity-70">
            {t("description")}
          </p>
        </div>

        {/* Email form */}
        <div className="flex items-center gap-4 rounded-sm bg-white p-3 shadow-[0_12px_12px_rgba(0,0,0,0.12)]">
          <input
            type="email"
            placeholder={t("emailLabel")}
            aria-label={t("emailLabel")}
            className="h-12 w-[424px] border-0 bg-transparent px-4 text-body-md text-gray-900 outline-none placeholder:text-gray-500"
          />
          <button
            type="button"
            className="flex h-12 shrink-0 items-center gap-2 rounded-sm bg-primary-500 px-6 text-body-sm font-bold tracking-[0.168px] text-white uppercase transition-colors hover:bg-primary-600"
          >
            {t("subscribe")}{" "}
            <ArrowRight size={18} strokeWidth={2} aria-hidden />
          </button>
        </div>

        {/* Partner logos */}
        <div className="flex flex-col items-center gap-0">
          <div className="h-px w-[424px] bg-white/20" aria-hidden />
          <div className="flex items-center gap-4 pt-6">
            {LOGOS.map(({ src, alt }) => (
              <div
                key={alt}
                className="flex h-10 w-24 items-center justify-center"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt={alt}
                  className="h-full w-full rounded-sm bg-white object-contain px-3 py-2"
                />
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
