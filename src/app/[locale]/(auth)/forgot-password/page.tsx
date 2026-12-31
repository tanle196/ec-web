"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Container } from "@/components/commons/container";
import { PageBreadcrumb } from "@/components/commons/breadcrumb";

function ArrowRightIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  );
}

export default function ForgotPasswordPage() {
  const t = useTranslations("auth");
  const tCommon = useTranslations("common");
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitted(true);
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Breadcrumb */}
      <div className="flex h-18 items-center bg-[#f2f4f5]">
        <Container>
          <PageBreadcrumb
            items={[
              { label: tCommon("home"), href: "/" },
              { label: t("forgotPassword") },
            ]}
          />
        </Container>
      </div>

      {/* Form card */}
      <div className="flex justify-center py-25">
        <div className="flex w-[424px] flex-col gap-6 rounded-[4px] border border-[#e4e7e9] bg-white p-8 shadow-[0px_8px_20px_0px_rgba(0,0,0,0.12)]">
          {/* Heading */}
          <div className="flex flex-col gap-3">
            <h1 className="m-0 text-[20px] leading-7 font-semibold text-[#191c1f]">
              {t("forgotPassword")}
            </h1>
            <p className="m-0 text-[14px] leading-5 text-[#5f6c72]">
              {t("forgotDescription")}
            </p>
          </div>

          {submitted ? (
            <div className="flex flex-col gap-4">
              <p className="text-[14px] leading-5 text-[#191c1f]">
                {t.rich("forgotSent", {
                  email,
                  strong: (chunks) => <strong>{chunks}</strong>,
                })}
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="w-fit cursor-pointer border-0 bg-transparent p-0 text-left text-[14px] font-medium text-[#2da5f3] hover:underline"
              >
                {t("tryDifferentEmail")}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-6">
              {/* Email field */}
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="email"
                  className="text-[14px] leading-5 text-[#191c1f]"
                >
                  {t("email")}
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-11 w-full rounded-[2px] border border-[#e4e7e9] bg-white px-3.5 text-[14px] leading-5 text-[#191c1f] transition-colors outline-none placeholder:text-[#77878f] focus:border-[#191c1f]"
                />
              </div>

              {/* Submit */}
              <button
                type="submit"
                className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xs border-0 bg-[#fa8232] text-[14px] font-bold tracking-[0.012em] text-white uppercase transition-opacity duration-150 hover:opacity-90"
              >
                {t("sendCode")}
                <ArrowRightIcon />
              </button>
            </form>
          )}

          {/* Links */}
          <div className="flex flex-col gap-2 text-[14px] leading-5">
            <p className="m-0">
              <span className="text-[#5f6c72]">{t("haveAccount")} </span>
              <Link
                href="/login"
                className="font-medium text-[#2da5f3] no-underline hover:underline"
              >
                {t("signIn")}
              </Link>
            </p>
            <p className="m-0">
              <span className="text-[#5f6c72]">{t("noAccount")} </span>
              <Link
                href="/register"
                className="font-medium text-[#2da5f3] no-underline hover:underline"
              >
                {t("signUp")}
              </Link>
            </p>
          </div>

          {/* Divider */}
          <div className="h-px w-full bg-[#e4e7e9]" />

          {/* Customer service note */}
          <p className="m-0 text-[14px] leading-5 text-[#475156]">
            {t.rich("contactSupport", {
              link: (chunks) => (
                <Link
                  href="/customer-support"
                  className="font-medium text-[#fa8232] no-underline hover:underline"
                >
                  {chunks}
                </Link>
              ),
            })}
          </p>
        </div>
      </div>
    </div>
  );
}
