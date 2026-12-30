"use client";

import { useTranslations } from "next-intl";
import type { AddressResponseDto } from "@/api/main";
import { AddressForm } from "@/components/account/address-form";
import { AddressFormDialog } from "@/components/account/address-form-dialog";
import { useAddresses } from "@/queries/addresses";
import { formatAddress } from "@/lib/address";
import { CheckoutSection, optionCardClass } from "./checkout-section";

const linkButtonClass =
  "flex-none cursor-pointer text-[14px] font-semibold text-primary-500 hover:text-primary-600";

/** Id of the inline form shown to customers with no saved address. */
export const NEW_ADDRESS_FORM_ID = "checkout-new-address";

export function AddressPicker({
  selectedId,
  onSelect,
  error,
}: {
  selectedId?: string;
  onSelect: (id: string) => void;
  error?: string | null;
}) {
  const t = useTranslations("checkout");
  const { data: addresses, isPending, isError, refetch } = useAddresses();
  const select = (address: AddressResponseDto) => onSelect(address.id);

  return (
    <CheckoutSection
      title={t("shippingAddress")}
      action={
        !!addresses?.length && (
          <AddressFormDialog
            onSaved={select}
            trigger={
              <button type="button" className={linkButtonClass}>
                + {t("addAddress")}
              </button>
            }
          />
        )
      }
    >
      {isPending ? (
        <p className="text-[14px] text-gray-600">{t("loadingAddresses")}</p>
      ) : isError && !addresses ? (
        <p role="alert" className="text-[14px] text-danger-500">
          {t("addressesError")}{" "}
          <button
            type="button"
            onClick={() => refetch()}
            className={linkButtonClass}
          >
            {t("retry")}
          </button>
        </p>
      ) : addresses?.length ? (
        <div
          role="radiogroup"
          aria-label={t("shippingAddress")}
          className="flex flex-col gap-3"
        >
          {addresses.map((address) => (
            <div key={address.id} className="relative">
              <label className={optionCardClass}>
                <input
                  type="radio"
                  name="address"
                  checked={address.id === selectedId}
                  onChange={() => onSelect(address.id)}
                  className="mt-0.5 size-4 flex-none accent-primary-500 outline-none"
                />
                <span className="min-w-0 flex-1 pr-12 text-[14px] leading-5 wrap-break-word text-gray-600">
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="font-medium text-gray-900">
                      {address.fullName}
                    </span>
                    <span>{address.phone}</span>
                    {address.isDefault && (
                      <span className="rounded-[2px] bg-primary-100 px-2 text-[11px] font-semibold text-primary-700">
                        {t("default")}
                      </span>
                    )}
                  </span>
                  <span className="mt-1 block">{formatAddress(address)}</span>
                </span>
              </label>
              {/* Outside the label, so editing doesn't also select */}
              <div className="absolute top-4 right-4 flex">
                <AddressFormDialog
                  address={address}
                  trigger={
                    <button type="button" className={linkButtonClass}>
                      {t("edit")}
                    </button>
                  }
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <>
          <p className="mb-4 text-[14px] leading-5 text-gray-600">
            {t("newAddressHint")}
          </p>
          <AddressForm id={NEW_ADDRESS_FORM_ID} onSaved={select} />
        </>
      )}
      {error && (
        <p role="alert" className="mt-3 text-[13px] text-danger-500">
          {error}
        </p>
      )}
    </CheckoutSection>
  );
}
