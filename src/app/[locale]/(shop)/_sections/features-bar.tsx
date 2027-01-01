import { Package, RotateCcw, CreditCard, Headphones } from "lucide-react";
import { Container } from "@/components/commons/container";
import { useTranslations } from "next-intl";

const FEATURES = [
  {
    icon: Package,
    title: "fastDelivery.title",
    subtitle: "fastDelivery.subtitle",
  },
  {
    icon: RotateCcw,
    title: "return.title",
    subtitle: "return.subtitle",
  },
  {
    icon: CreditCard,
    title: "securePayment.title",
    subtitle: "securePayment.subtitle",
  },
  {
    icon: Headphones,
    title: "support.title",
    subtitle: "support.subtitle",
  },
] as const;

export function FeaturesBar() {
  const t = useTranslations("home.features");
  return (
    <Container className="pb-6">
      <div className="grid rounded-md border border-gray-100 bg-white px-4 sm:grid-cols-2 lg:flex lg:items-center lg:justify-between">
        {FEATURES.map(({ icon: Icon, title, subtitle }, i) => (
          <div key={title} className="flex items-center">
            {i > 0 && (
              <div
                className="mx-4 hidden h-14 w-px shrink-0 bg-gray-100 lg:block"
                aria-hidden
              />
            )}
            <div className="flex items-center gap-4 px-4 py-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center text-gray-600">
                <Icon size={28} strokeWidth={1.5} aria-hidden />
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-body-sm font-semibold tracking-wide text-gray-900 uppercase">
                  {t(title)}
                </span>
                <span className="text-body-sm text-gray-600">
                  {t(subtitle)}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </Container>
  );
}
