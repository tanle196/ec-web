import { NewsletterSection } from "@/app/[locale]/(shop)/_sections/newsletter-section";
import { MiniLists } from "@/app/[locale]/(shop)/_sections/mini-lists";
import { Container } from "@/components/commons/container";
import { PageBreadcrumb } from "@/components/commons/breadcrumb";
import { useTranslations } from "next-intl";

/* Placeholder images, see public/images/CREDITS.md */
const IMG_HERO = "/images/team.webp";
const IMG_BANNER = "/images/office.webp";

const IMG_TEAM_1 = "/images/avatar-1.webp";
const IMG_TEAM_2 = "/images/avatar-2.webp";
const IMG_TEAM_3 = "/images/avatar-3.webp";
const IMG_TEAM_4 = "/images/avatar-4.webp";
const IMG_TEAM_5 = "/images/avatar-5.webp";
const IMG_TEAM_6 = "/images/avatar-6.webp";
const IMG_TEAM_7 = "/images/avatar-7.webp";
const IMG_TEAM_8 = "/images/avatar-8.webp";

const FEATURES = ["support", "employees", "branches", "products"] as const;

const TEAM_MEMBERS = [
  { img: IMG_TEAM_1, name: "Kevin Gilbert", role: "ceo" },
  { img: IMG_TEAM_2, name: "Kevin Gilbert", role: "ceoAssistant" },
  { img: IMG_TEAM_3, name: "Kevin Gilbert", role: "headOfDesign" },
  { img: IMG_TEAM_4, name: "Kevin Gilbert", role: "uxDesigner" },
  { img: IMG_TEAM_5, name: "Kevin Gilbert", role: "productDesigner" },
  { img: IMG_TEAM_6, name: "Kevin Gilbert", role: "headOfDevelopment" },
  { img: IMG_TEAM_7, name: "Kevin Gilbert", role: "designEngineer" },
  { img: IMG_TEAM_8, name: "Kevin Gilbert", role: "uiDesigner" },
] as const;

function CheckIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M4 13l4 4L16 8"
        stroke="#2DA5F3"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9 13l4 4L20 8"
        stroke="#2DA5F3"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.5"
      />
    </svg>
  );
}

export default function AboutPage() {
  const t = useTranslations("about");
  const tCommon = useTranslations("common");
  return (
    <div className="min-h-screen bg-white">
      {/* Breadcrumb strip */}
      <div className="flex h-18 items-center bg-gray-50">
        <Container>
          <PageBreadcrumb
            items={[
              { label: tCommon("home"), href: "/" },
              { label: t("title") },
            ]}
          />
        </Container>
      </div>

      {/* About section */}
      <section className="py-18">
        <Container>
          <div className="flex items-center gap-[136px]">
            {/* Content */}
            <div className="flex min-w-0 flex-1 flex-col gap-8">
              <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-3">
                  <span className="inline-flex items-center justify-center self-start rounded-sm bg-secondary-500 px-4 py-2 text-body-sm font-semibold text-white">
                    {t("eyebrow")}
                  </span>
                  <h1 className="text-display-4 leading-[48px] font-semibold text-gray-900">
                    {t("heading")}
                  </h1>
                </div>
                <p className="text-body-md leading-6 text-gray-700">
                  {t("intro")}
                </p>
              </div>

              <ul className="flex flex-col gap-4">
                {FEATURES.map((feature) => (
                  <li key={feature} className="flex items-start gap-3">
                    <CheckIcon />
                    <span className="text-body-md leading-6 text-gray-900">
                      {t(`features.${feature}`)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Hero image */}
            <div className="h-[536px] w-[648px] shrink-0 overflow-hidden rounded-[4px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={IMG_HERO}
                alt={t("heroAlt")}
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </Container>
      </section>

      {/* Team member section */}
      <section className="border-t border-gray-100 py-18">
        <Container className="flex flex-col gap-10">
          <h2 className="text-center text-heading-1 font-semibold text-gray-900">
            {t("teamTitle")}
          </h2>

          <div className="flex flex-col gap-6">
            {/* Row 1 */}
            <div className="grid grid-cols-4 gap-6">
              {TEAM_MEMBERS.slice(0, 4).map((member) => (
                <div
                  key={member.role}
                  className="flex items-center gap-4 rounded-sm border border-gray-100 bg-white p-6"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={member.img}
                    alt={member.name}
                    className="h-16 w-16 shrink-0 rounded-full object-cover"
                  />
                  <div className="flex min-w-0 flex-col gap-1.5">
                    <p className="truncate text-body-md font-semibold text-gray-900">
                      {member.name}
                    </p>
                    <p className="truncate text-body-sm text-gray-700">
                      {t(`roles.${member.role}`)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            {/* Row 2 */}
            <div className="grid grid-cols-4 gap-6">
              {TEAM_MEMBERS.slice(4).map((member) => (
                <div
                  key={member.role}
                  className="flex items-center gap-4 rounded-sm border border-gray-100 bg-white p-6"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={member.img}
                    alt={member.name}
                    className="h-16 w-16 shrink-0 rounded-full object-cover"
                  />
                  <div className="flex min-w-0 flex-col gap-1.5">
                    <p className="truncate text-body-md font-semibold text-gray-900">
                      {member.name}
                    </p>
                    <p className="truncate text-body-sm text-gray-700">
                      {t(`roles.${member.role}`)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* Banner section */}
      <section className="relative overflow-hidden">
        {/* Background image */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={IMG_BANNER}
          alt=""
          aria-hidden
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        />
        {/* Gradient overlay */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/60 via-white/30 to-transparent" />

        <Container className="relative flex items-center gap-8 py-22">
          <div className="flex max-w-[500px] flex-col gap-4">
            <h2 className="text-heading-1 leading-10 font-semibold text-gray-900">
              {t("bannerTitle")}
            </h2>
            <p className="max-w-[423px] text-body-lg leading-6 text-gray-900">
              {t("bannerText")}
            </p>
          </div>

          {/* Play button */}
          <button
            type="button"
            aria-label={t("watchVideo")}
            className="flex h-18 w-18 shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary-500 transition-colors hover:bg-primary-600"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="white"
              aria-hidden
            >
              <path d="M8 5.14v14l11-7-11-7z" />
            </svg>
          </button>
        </Container>
      </section>

      {/* Products mini lists */}
      <MiniLists />

      {/* Newsletter */}
      <NewsletterSection />
    </div>
  );
}
