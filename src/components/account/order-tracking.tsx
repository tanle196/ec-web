"use client";

import {
  CheckIcon,
  CircleXIcon,
  ClipboardListIcon,
  HouseIcon,
  PackageIcon,
  TruckIcon,
  type LucideIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useFormatters } from "@/hooks/use-formatters";
import { cn } from "@/lib/utils";
import { useOrderHistory } from "@/queries/orders";

const STEPS = [
  { label: "placed", icon: ClipboardListIcon },
  { label: "packaging", icon: PackageIcon },
  { label: "onTheRoad", icon: TruckIcon },
  { label: "delivered", icon: HouseIcon },
] as const;

/**
 * Every status the API sends (the generated types miss the newer ones).
 * `step` is the 1-based progress step; null means the order left the normal
 * flow, so a message is shown instead of the progress bar.
 */
const STATUSES = {
  pending: { step: 1, icon: ClipboardListIcon },
  confirmed: { step: 1, icon: CheckIcon },
  processing: { step: 2, icon: PackageIcon },
  shipped: { step: 3, icon: TruckIcon },
  delivery_failed: { step: 3, icon: CircleXIcon },
  delivered: { step: 4, icon: HouseIcon },
  completed: { step: 4, icon: CheckIcon },
  returned_to_sender: { step: null, icon: CircleXIcon },
  cancelled: { step: null, icon: CircleXIcon },
  partially_refunded: { step: null, icon: CircleXIcon },
  refunded: { step: null, icon: CircleXIcon },
} as const satisfies Record<string, { step: number | null; icon: LucideIcon }>;

function isKnownStatus(status: string): status is keyof typeof STATUSES {
  return Object.hasOwn(STATUSES, status);
}

function useStatusMessage() {
  const t = useTranslations("orderDetail");
  return (status: string) =>
    isKnownStatus(status)
      ? t(`statusMessage.${status}`)
      : t("statusChanged", { status });
}

export function OrderProgress({ status }: { status: string }) {
  const t = useTranslations("orderDetail");
  const statusMessage = useStatusMessage();
  const current = isKnownStatus(status) ? STATUSES[status].step : null;

  if (current === null) {
    return (
      <p className="text-[14px] leading-5 font-medium text-danger-500">
        {statusMessage(status)}
      </p>
    );
  }

  // Dots sit in the middle of equal columns, so the bar runs from the middle
  // of the first column to the middle of the last one.
  const column = 100 / STEPS.length;
  const barWidth = 100 - column;
  const filled = (current - 1) / (STEPS.length - 1);

  return (
    <div className="flex flex-col gap-4">
      <div className="relative">
        <div
          className="absolute top-2 h-2 rounded-full bg-primary-100"
          style={{ left: `${column / 2}%`, width: `${barWidth}%` }}
        />
        <div
          className="absolute top-2 h-2 rounded-full bg-primary-500 transition-all duration-500"
          style={{ left: `${column / 2}%`, width: `${barWidth * filled}%` }}
        />
        <ol className="relative flex items-start">
          {STEPS.map(({ label, icon: Icon }, i) => {
            const step = i + 1;
            const reached = current >= step;
            // The last step has nothing after it, so reaching it finishes it
            const done = current > step || current === STEPS.length;
            return (
              <li
                key={label}
                aria-current={current === step ? "step" : undefined}
                className="flex min-w-0 flex-1 flex-col items-center gap-4"
              >
                <span
                  className={cn(
                    "flex size-6 items-center justify-center rounded-full border-2",
                    reached
                      ? "border-primary-500 bg-primary-500"
                      : "border-gray-100 bg-white",
                  )}
                >
                  {done && (
                    <CheckIcon
                      aria-hidden
                      strokeWidth={3}
                      className="size-3 text-white"
                    />
                  )}
                </span>
                <span
                  className={cn(
                    "flex flex-col items-center gap-3 text-center text-[13px] leading-5 font-medium sm:text-[14px]",
                    reached ? "text-gray-900" : "text-gray-500",
                  )}
                >
                  <Icon
                    aria-hidden
                    strokeWidth={1.5}
                    className={cn("size-5", reached && "text-primary-500")}
                  />
                  {t(`steps.${label}`)}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
      {status === "delivery_failed" && (
        <p className="text-[14px] leading-5 font-medium text-danger-500">
          {statusMessage(status)}
        </p>
      )}
    </div>
  );
}

/** Status changes recorded by the API, newest first. */
export function OrderActivity({ orderId }: { orderId: string }) {
  const t = useTranslations("orderDetail");
  const { dateTime } = useFormatters();
  const statusMessage = useStatusMessage();
  const { data: history, isPending, isError } = useOrderHistory(orderId);

  return (
    <div className="flex flex-col gap-5 border-t border-gray-100 p-6">
      <h2 className="text-[18px] leading-6 font-medium text-gray-900">
        {t("activity")}
      </h2>
      {!history?.length ? (
        <p className="text-[14px] text-gray-600">
          {isPending
            ? t("activityLoading")
            : isError
              ? t("activityError")
              : t("noActivity")}
        </p>
      ) : (
        <ol className="flex flex-col gap-4">
          {/* The API sends them oldest first */}
          {history.toReversed().map((entry) => {
            const status: string = entry.toStatus;
            const Icon = isKnownStatus(status)
              ? STATUSES[status].icon
              : CheckIcon;
            return (
              <li key={entry.id} className="flex items-start gap-4">
                <span
                  className={cn(
                    "flex-none rounded-xs border p-3",
                    Icon === CircleXIcon
                      ? "border-danger-100 bg-danger-50 text-danger-500"
                      : "border-secondary-100 bg-secondary-50 text-secondary-500",
                  )}
                >
                  <Icon aria-hidden strokeWidth={1.5} className="size-5" />
                </span>
                <div className="flex min-w-0 flex-col gap-1 text-[14px] leading-5">
                  <p className="text-gray-900">{statusMessage(status)}</p>
                  <p className="text-gray-500">{dateTime(entry.createdAt)}</p>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
