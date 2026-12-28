import { Link } from "@/i18n/navigation";
import { Badge } from "@/components/commons/badge";
import { Container } from "@/components/commons/container";
import { useTranslations } from "next-intl";

export function EditorialPair() {
  const t = useTranslations("editorial");
  return (
    <Container size="wide" className="pt-18">
      <div className="grid grid-cols-2 gap-4">
        {/* Home goods — deep green */}
        <div
          className="relative flex flex-col justify-between overflow-hidden rounded-[16px] p-10"
          style={{ background: "var(--color-success)", minHeight: 340 }}
        >
          <div
            className="pointer-events-none absolute right-0 bottom-0 h-64 w-64"
            style={{
              background: "url(/headphones.svg) center/contain no-repeat",
              opacity: 0.35,
            }}
          />
          <Badge kind="gold">{t("newCollection")}</Badge>
          <div>
            <h3 className="text-cream mb-3 text-[clamp(32px,3vw,40px)] leading-none font-semibold tracking-[-0.02em]">
              {t.rich("homeTitle", { br: () => <br /> })}
            </h3>
            <p className="mb-5 max-w-85 text-[15px] leading-relaxed text-text-tertiary">
              {t("homeText")}
            </p>
            <Link
              href="/categories/home"
              className="inline-flex items-center gap-2 rounded-[8px] px-5 py-3 text-[14px] leading-none font-semibold no-underline transition-opacity duration-150 hover:opacity-90"
              style={{
                background: "var(--muted)",
                color: "var(--foreground)",
              }}
            >
              {t("exploreHome")}
            </Link>
          </div>
        </div>

        {/* Audio flash sale — persimmon */}
        <div
          className="relative flex flex-col justify-between overflow-hidden rounded-[16px] p-10"
          style={{ background: "var(--color-cta)", minHeight: 340 }}
        >
          <div
            className="pointer-events-none absolute right-0 bottom-0 h-72 w-72"
            style={{
              background: "url(/headphones.svg) center/contain no-repeat",
              opacity: 0.9,
            }}
          />
          <span className="text-persimmon inline-flex w-fit items-center rounded-full bg-white px-2.5 py-1.25 text-[12px] leading-none font-semibold whitespace-nowrap">
            {t("todayOnly")}
          </span>
          <div>
            <h3 className="mb-3 text-[clamp(32px,3vw,40px)] leading-none font-semibold tracking-[-0.02em] text-white">
              {t("audioTitle")}
            </h3>
            <p className="mb-5 max-w-85 text-[15px] leading-relaxed text-white/85">
              {t("audioText")}
            </p>
            <Link
              href="/categories/audio"
              className="inline-flex items-center gap-2 rounded-[8px] px-5 py-3 text-[14px] leading-none font-semibold no-underline transition-opacity duration-150 hover:opacity-90"
              style={{
                background: "var(--foreground)",
                color: "white",
              }}
            >
              {t("shopNow")}
            </Link>
          </div>
        </div>
      </div>
    </Container>
  );
}
