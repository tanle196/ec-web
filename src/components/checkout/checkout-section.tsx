import type { ReactNode } from "react";

export function CheckoutSection({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-[4px] border border-gray-100 bg-white">
      <div className="flex items-center justify-between gap-4 border-b border-gray-100 px-4 py-4 sm:px-6">
        <h2 className="text-[18px] leading-6 font-medium text-gray-900">
          {title}
        </h2>
        {action}
      </div>
      <div className="px-4 py-5 sm:px-6">{children}</div>
    </section>
  );
}

/** Shared look of the address and payment radio cards. */
export const optionCardClass =
  "flex cursor-pointer items-start gap-3 rounded-[4px] border border-gray-100 p-4 transition-colors hover:border-gray-200 has-checked:border-primary-500 has-checked:bg-primary-50 has-focus-visible:ring-2 has-focus-visible:ring-primary-300";
