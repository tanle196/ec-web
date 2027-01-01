import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { ProductImage } from "@/components/commons/product-image";
import { useFormatPrice } from "@/hooks/use-formatters";
import { useTranslations } from "next-intl";

export interface OrderLine {
  id: string;
  name: string;
  detail?: string;
  img?: string;
  price: number;
  qty: number;
  /** Shown in red under the line, e.g. when stock ran out. */
  warning?: string;
}

export function OrderLines({ lines }: { lines: OrderLine[] }) {
  const t = useTranslations("checkout");
  const formatPrice = useFormatPrice();
  return (
    <ul className="flex flex-col gap-4">
      {lines.map((line) => (
        <li key={line.id} className="flex items-start gap-3">
          {line.img && (
            <div className="size-16 flex-none overflow-hidden rounded-xs bg-gray-50">
              <ProductImage
                src={line.img}
                alt={line.name}
                width={64}
                height={64}
                className="h-full w-full object-cover"
              />
            </div>
          )}
          <div className="min-w-0 flex-1 text-[14px] leading-5">
            <p className="line-clamp-2 wrap-break-word text-gray-900">
              {line.name}
            </p>
            {line.detail && (
              <p className="truncate text-[12px] text-gray-500">
                {line.detail}
              </p>
            )}
            <p className="text-[13px] text-gray-600">
              {t("quantity", { qty: line.qty })} × {formatPrice(line.price)}
            </p>
            {line.warning && (
              <p className="text-[12px] text-danger-500">{line.warning}</p>
            )}
          </div>
          <span className="flex-none text-[14px] leading-5 font-medium text-gray-900">
            {formatPrice(line.price * line.qty)}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function TotalRow({
  label,
  strong,
  children,
}: {
  label: string;
  strong?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-4",
        strong ? "text-[16px] leading-6" : "text-[14px] leading-5",
      )}
    >
      <span className={strong ? "text-gray-900" : "text-gray-600"}>
        {label}
      </span>
      <span
        className={cn(
          "text-right text-gray-900",
          strong ? "text-[18px] font-semibold" : "font-medium",
        )}
      >
        {children}
      </span>
    </div>
  );
}
