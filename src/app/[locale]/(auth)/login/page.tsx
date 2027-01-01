"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, getPathname } from "@/i18n/navigation";
import { useLogin } from "@/queries/auth";
import { Container } from "@/components/commons/container";
import { PageBreadcrumb } from "@/components/commons/breadcrumb";

function EyeIcon({ open }: { open: boolean }) {
  if (open) {
    return (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    );
  }
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );
}

/** Page that sent the user here (`?from=`); only paths within this site. */
function getReturnPath() {
  const from = new URLSearchParams(window.location.search).get("from");
  return from && /^\/(?![/\\])/.test(from) ? from : "/";
}

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const locale = useLocale();
  const login = useLogin();
  const t = useTranslations("auth");
  const tCommon = useTranslations("common");

  const inputCls =
    "w-full bg-white border border-[#e4e7e9] rounded-[2px] h-11 px-3.5 text-[14px] leading-5 text-[#191c1f] placeholder:text-[#77878f] outline-none focus:border-[#191c1f] transition-colors";

  function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    login.mutate(
      { email, password },
      {
        onSuccess: () => {
          // A full page load, because Next.js still remembers the redirects
          // to this page that it prefetched before the sign-in
          window.location.assign(
            getPathname({ href: getReturnPath(), locale }),
          );
        },
      },
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Breadcrumb */}
      <div className="flex h-18 items-center bg-[#f2f4f5]">
        <Container>
          <PageBreadcrumb
            items={[
              { label: tCommon("home"), href: "/" },
              { label: t("signIn") },
            ]}
          />
        </Container>
      </div>

      {/* Form card */}
      <div className="flex justify-center py-25">
        <div className="w-106 overflow-hidden rounded-[4px] border border-[#e4e7e9] bg-white shadow-[0px_8px_40px_0px_rgba(0,0,0,0.12)]">
          {/* Tabs */}
          <div className="flex border-b border-[#e4e7e9]">
            <div className="flex-1 py-4 text-center text-[20px] leading-7 font-semibold text-[#191c1f] shadow-[inset_0px_-3px_0px_0px_#fa8232]">
              {t("signIn")}
            </div>
            <Link
              href="/register"
              className="flex-1 border-l border-[#e4e7e9] py-4 text-center text-[20px] leading-7 font-semibold text-[#77878f] no-underline transition-colors hover:text-[#191c1f]"
            >
              {t("signUp")}
            </Link>
          </div>

          {/* Form body */}
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-4 px-8 pt-8 pb-8"
          >
            {/* Email */}
            <div className="flex flex-col gap-2">
              <label className="text-[14px] leading-5 text-[#191c1f]">
                {t("email")}
              </label>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputCls}
              />
            </div>

            {/* Password */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <label className="text-[14px] leading-5 text-[#191c1f]">
                  {t("password")}
                </label>
                <Link
                  href="/forgot-password"
                  className="text-[14px] leading-5 font-medium text-[#2da5f3] no-underline hover:underline"
                >
                  {t("forgotPassword")}
                </Link>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`${inputCls} pr-11`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer border-0 bg-transparent p-0 text-[#77878f] transition-colors hover:text-[#191c1f]"
                  aria-label={
                    showPassword ? t("hidePassword") : t("showPassword")
                  }
                >
                  <EyeIcon open={showPassword} />
                </button>
              </div>
            </div>

            {login.isError && (
              <p className="text-[13px] text-[#fa4232]">{t("loginError")}</p>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={login.isPending}
              className="mt-2 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xs border-0 bg-[#fa8232] text-[14px] font-bold tracking-[0.012em] text-white uppercase transition-opacity duration-150 hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {login.isPending ? (
                <>
                  <svg
                    className="animate-spin"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  >
                    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                  </svg>
                  {t("signingIn")}
                </>
              ) : (
                <>
                  {t("signIn")}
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
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
