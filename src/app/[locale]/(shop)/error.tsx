"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

const buttonClass =
  "inline-flex h-12 cursor-pointer items-center rounded-[2px] border-2 px-6 text-[14px] font-bold tracking-[0.012em] uppercase no-underline transition-colors";

export default function ShopError({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  const t = useTranslations("errorPage");

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center gap-6 px-4 py-32 text-center"
    >
      <h1 className="text-[36px] leading-[44px] font-semibold text-[#191c1f]">
        {t("title")}
      </h1>
      <p className="max-w-[536px] text-[16px] leading-6 text-[#475156]">
        {t("description")}
      </p>
      <div className="mt-2 flex flex-wrap items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => unstable_retry()}
          className={`${buttonClass} border-[#fa8232] bg-[#fa8232] text-white hover:opacity-90`}
        >
          {t("retry")}
        </button>
        <Link
          href="/"
          className={`${buttonClass} border-[#ffe7d6] text-[#fa8232] hover:bg-[#ffe7d6]`}
        >
          {t("goHome")}
        </Link>
      </div>
    </div>
  );
}
