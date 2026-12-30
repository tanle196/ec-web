"use client";

import { useId, useState } from "react";
import { TicketPercentIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useFormatPrice } from "@/hooks/use-formatters";
import { getErrorMessage } from "@/lib/api/error-message";
import type { Coupon } from "@/queries/discounts";

export function CouponForm({ coupon }: { coupon: Coupon }) {
  const t = useTranslations("cart");
  const formatPrice = useFormatPrice();
  const errorId = useId();
  const { code, setCode, discount, isLoading, error, refetch } = coupon;
  const [draft, setDraft] = useState(code ?? "");

  if (code && !error) {
    return (
      <div className="flex items-center gap-3 rounded-[4px] border border-success-200 bg-success-50 px-3 py-2.5 text-[14px] leading-5">
        <TicketPercentIcon
          aria-hidden
          className="size-5 flex-none text-success-600"
        />
        <div role="status" className="min-w-0 flex-1">
          <p className="truncate font-semibold text-gray-900">{code}</p>
          <p className="text-[13px] text-success-700">
            {isLoading || !discount
              ? t("couponChecking")
              : discount.freeShipping
                ? t("couponFreeShipping")
                : t("couponSaved", {
                    amount: formatPrice(discount.discountAmount),
                  })}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setDraft("");
            setCode(null);
          }}
          className="flex-none cursor-pointer font-semibold text-gray-600 hover:text-danger-500"
        >
          {t("couponRemove")}
        </button>
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const next = draft.trim().toUpperCase();
        if (!next) return;
        setDraft(next);
        if (next === code) void refetch();
        else setCode(next);
      }}
    >
      <div className="flex gap-2">
        <input
          type="text"
          value={draft}
          maxLength={50}
          autoComplete="off"
          onChange={(e) => {
            setDraft(e.target.value);
            // Drops the old error as soon as the code is edited
            if (code) setCode(null);
          }}
          aria-label={t("couponTitle")}
          aria-invalid={!!error}
          aria-describedby={error ? errorId : undefined}
          placeholder={t("couponPlaceholder")}
          className="h-11 min-w-0 flex-1 rounded-[3px] border border-gray-200 px-3 text-[14px] text-gray-900 uppercase transition-colors outline-none placeholder:text-gray-400 placeholder:normal-case focus:border-primary-500 aria-invalid:border-danger-500"
        />
        <button
          type="submit"
          disabled={!draft.trim()}
          className="h-11 flex-none cursor-pointer rounded-[3px] bg-[#2da5f3] px-5 text-[14px] font-bold text-white uppercase transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {t("applyCoupon")}
        </button>
      </div>
      {error && (
        <p
          id={errorId}
          role="alert"
          className="mt-1.5 text-[13px] text-danger-500"
        >
          {getErrorMessage(error) ?? t("couponError")}
        </p>
      )}
    </form>
  );
}
