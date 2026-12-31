import { Link } from "@/i18n/navigation";
import {
  Search,
  Heart,
  User,
  ChevronDown,
  MapPin,
  ArrowLeftRight,
  Headphones,
  Info,
  Phone,
} from "lucide-react";
import { PromoBanner } from "./promo-banner";
import { CategoryMenu } from "./category-menu";
import { CartBadge } from "./cart-badge";
import { Container } from "../commons/container";
import { useLocale, useTranslations } from "next-intl";
import { LocaleSwitcher } from "./locale-switcher";

/* ── Brand social icons ──────────────────────────────────────────── */

function TwitterIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.745l7.73-8.835L1.254 2.25H8.08l4.253 5.622L18.244 2.25zM17.083 19.77h1.833L7.084 4.126H5.117L17.083 19.77z" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  );
}

function PinterestIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M12 0C5.373 0 0 5.373 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738a.36.36 0 0 1 .083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.632-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0z" />
    </svg>
  );
}

function RedditIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 0 1 .042.52c0 2.694-3.13 4.87-7.004 4.87-3.874 0-7.004-2.176-7.004-4.87 0-.183.015-.366.043-.534A1.748 1.748 0 0 1 4.028 12c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.207-.883 2.878-1.43 4.744-1.487l.885-4.182a.342.342 0 0 1 .14-.197.35.35 0 0 1 .238-.042l2.906.617a1.214 1.214 0 0 1 1.108-.701zM9.25 12C8.561 12 8 12.562 8 13.25c0 .687.561 1.248 1.25 1.248.687 0 1.248-.561 1.248-1.249 0-.688-.561-1.249-1.249-1.249zm5.5 0c-.687 0-1.248.561-1.248 1.25 0 .687.561 1.248 1.249 1.248.688 0 1.249-.561 1.249-1.249 0-.687-.562-1.249-1.25-1.249zm-5.466 3.99a.327.327 0 0 0-.231.094.33.33 0 0 0 0 .463c.842.842 2.484.913 2.961.913.477 0 2.105-.056 2.961-.913a.361.361 0 0 0 .029-.463.33.33 0 0 0-.464 0c-.547.533-1.684.73-2.512.73-.828 0-1.979-.196-2.512-.73a.326.326 0 0 0-.232-.095z" />
    </svg>
  );
}

function YouTubeIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />
    </svg>
  );
}

/* ── Clicon Logo ─────────────────────────────────────────────────── */

function ClIconLogo() {
  const t = useTranslations("header");
  return (
    <Link
      href="/"
      className="flex flex-none items-center gap-2 no-underline"
      aria-label={t("homeAria")}
    >
      <span
        className="flex h-12 w-12 flex-none items-center justify-center rounded-full bg-white"
        aria-hidden
      >
        <span className="block h-6 w-6 rounded-full border-[3px] border-secondary-700" />
      </span>
      <span className="text-[32px] leading-none font-bold tracking-[-0.64px] text-white">
        CLICON
      </span>
    </Link>
  );
}

/* ── Header ──────────────────────────────────────────────────────── */

export function Header() {
  const t = useTranslations("header");
  const locale = useLocale();
  return (
    <header>
      <PromoBanner />

      {/* Blue bars: TopBar + MiddleBar */}
      <div className="bg-secondary-700">
        {/* TopBar */}
        <div className="border-b border-white/20">
          <Container>
            <div className="flex h-11 items-center justify-between gap-4">
              <p className="hidden text-body-sm whitespace-nowrap text-white lg:block">
                {t("welcome")}
              </p>

              <div className="ml-auto flex items-center gap-5">
                {/* Social links */}
                <div className="hidden items-center gap-3 lg:flex">
                  <span className="text-body-sm text-white">
                    {t("followUs")}
                  </span>
                  <div className="flex items-center gap-3 text-white/80">
                    <a
                      href="#"
                      aria-label="Twitter"
                      className="transition-colors hover:text-white"
                    >
                      <TwitterIcon />
                    </a>
                    <a
                      href="#"
                      aria-label="Facebook"
                      className="transition-colors hover:text-white"
                    >
                      <FacebookIcon />
                    </a>
                    <a
                      href="#"
                      aria-label="Pinterest"
                      className="transition-colors hover:text-white"
                    >
                      <PinterestIcon />
                    </a>
                    <a
                      href="#"
                      aria-label="Reddit"
                      className="transition-colors hover:text-white"
                    >
                      <RedditIcon />
                    </a>
                    <a
                      href="#"
                      aria-label="YouTube"
                      className="transition-colors hover:text-white"
                    >
                      <YouTubeIcon />
                    </a>
                    <a
                      href="#"
                      aria-label="Instagram"
                      className="transition-colors hover:text-white"
                    >
                      <InstagramIcon />
                    </a>
                  </div>
                </div>

                <div
                  className="hidden h-7 w-px bg-white/30 lg:block"
                  aria-hidden
                />

                <LocaleSwitcher />
                <button className="flex items-center gap-1.5 text-body-sm text-white transition-colors hover:text-white/80">
                  USD{" "}
                  <ChevronDown size={12} className="opacity-50" aria-hidden />
                </button>
              </div>
            </div>
          </Container>
        </div>

        {/* MiddleBar: Logo + Search + Icons */}
        <Container>
          <div className="flex flex-wrap items-center justify-between gap-4 sm:flex-nowrap sm:gap-6 lg:gap-10">
            <ClIconLogo />

            <form
              action={`/${locale}/search`}
              method="GET"
              className="order-last flex w-full items-center gap-4 rounded-sm bg-white px-5 py-3.5 shadow-[0_8px_16px_rgba(0,0,0,0.08)] sm:order-0 sm:w-auto sm:flex-1"
              role="search"
            >
              <input
                type="search"
                name="q"
                placeholder={t("searchPlaceholder")}
                className="min-w-0 flex-1 border-0 bg-transparent text-body-sm text-gray-900 outline-none placeholder:text-gray-500"
                aria-label={t("searchAria")}
              />
              <button
                type="submit"
                aria-label={t("submitSearch")}
                className="flex-none text-gray-500 transition-colors hover:text-gray-700"
              >
                <Search size={20} />
              </button>
            </form>

            <div className="flex flex-none items-center gap-5">
              <CartBadge />
              <Link href="/wishlist" aria-label={t("wishlist")}>
                <Heart size={30} className="text-white" strokeWidth={1.5} />
              </Link>
              <Link href="/account" aria-label={t("myAccount")}>
                <User size={30} className="text-white" strokeWidth={1.5} />
              </Link>
            </div>
          </div>
        </Container>
      </div>

      {/* BottomBar */}
      <div className="border-b border-gray-100 bg-white">
        <Container>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <CategoryMenu />

              <nav
                className="hidden items-center gap-6 lg:flex"
                aria-label={t("quickLinks")}
              >
                <Link
                  href="/track-order"
                  className="flex items-center gap-1.5 text-body-sm text-gray-600 no-underline transition-colors hover:text-gray-900"
                >
                  <MapPin size={22} strokeWidth={1.5} aria-hidden />{" "}
                  {t("trackOrder")}
                </Link>
                <Link
                  href="/compare"
                  className="flex items-center gap-1.5 text-body-sm text-gray-600 no-underline transition-colors hover:text-gray-900"
                >
                  <ArrowLeftRight size={22} strokeWidth={1.5} aria-hidden />{" "}
                  {t("compare")}
                </Link>
                <Link
                  href="/customer-support"
                  className="flex items-center gap-1.5 text-body-sm text-gray-600 no-underline transition-colors hover:text-gray-900"
                >
                  <Headphones size={22} strokeWidth={1.5} aria-hidden />{" "}
                  {t("customerSupport")}
                </Link>
                <Link
                  href="/faqs"
                  className="flex items-center gap-1.5 text-body-sm text-gray-600 no-underline transition-colors hover:text-gray-900"
                >
                  <Info size={22} strokeWidth={1.5} aria-hidden />{" "}
                  {t("needHelp")}
                </Link>
              </nav>
            </div>

            <address className="hidden items-center gap-2 not-italic lg:flex">
              <Phone
                size={26}
                strokeWidth={1.5}
                className="text-gray-900"
                aria-hidden
              />
              <a
                href="tel:+12025550104"
                className="text-body-lg text-gray-900 no-underline transition-colors hover:text-primary"
              >
                +1-202-555-0104
              </a>
            </address>
          </div>
        </Container>
      </div>
    </header>
  );
}
