import { useFormatPrice } from "@/hooks/use-formatters";

const textSizes = {
  sm: "text-[14px]",
  md: "text-[18px]",
  lg: "text-[24px]",
  xl: "text-[40px]",
};
const strikeSizes = {
  sm: "text-[11px]",
  md: "text-[12px]",
  lg: "text-[16px]",
  xl: "text-[28px]",
};

export function Price({
  amount,
  was,
  size = "sm",
}: {
  amount: number;
  was?: number | null;
  size?: "sm" | "md" | "lg" | "xl";
}) {
  const fmt = useFormatPrice();
  return (
    <span className="inline-flex items-baseline gap-2">
      <span
        className={`font-mono-marlo font-medium text-foreground tabular-nums ${textSizes[size]}`}
        style={{ fontVariantNumeric: "tabular-nums" }}
      >
        {fmt(amount)}
      </span>
      {was && (
        <span
          className={`font-mono-marlo text-text-tertiary tabular-nums line-through ${strikeSizes[size]}`}
        >
          {fmt(was)}
        </span>
      )}
    </span>
  );
}
