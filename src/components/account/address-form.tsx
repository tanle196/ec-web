"use client";

import { useId, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTranslations } from "next-intl";
import { useCreateAddress, useUpdateAddress } from "@/queries/addresses";
import type { AddressResponseDto, CreateAddressDto } from "@/api/main";
import { getErrorMessage } from "@/lib/api/error-message";
import { cn } from "@/lib/utils";

/** Vietnamese mobile (0/+84 then 9 digits) or landline (02x, 10 digits). */
const VN_PHONE = /^(?:\+84|0)(?:[35789]\d{8}|2\d{9})$/;

type T = ReturnType<typeof useTranslations<"addressForm">>;

function makeAddressSchema(t: T) {
  const required = (message: string, max = 255) =>
    z.string().trim().min(1, message).max(max, t("errors.tooLong", { max }));

  return z.object({
    fullName: required(t("errors.fullName"), 100),
    phone: z
      .string()
      .transform((v) => v.replace(/[\s.()-]/g, ""))
      .pipe(
        z
          .string()
          .min(1, t("errors.phone"))
          // Skipped when empty, so only one message is ever reported
          .refine((v) => !v || VN_PHONE.test(v), t("errors.phoneInvalid")),
      ),
    addressLine1: required(t("errors.addressLine1")),
    addressLine2: z
      .string()
      .trim()
      .max(255, t("errors.tooLong", { max: 255 })),
    city: required(t("errors.city"), 100),
    province: required(t("errors.province"), 100),
    country: z
      .string()
      .trim()
      .max(100, t("errors.tooLong", { max: 100 })),
    postalCode: z
      .string()
      .trim()
      .regex(/^(\d{5,6})?$/, t("errors.postalCode")),
    isDefault: z.boolean(),
  });
}

type AddressFormValues = z.infer<ReturnType<typeof makeAddressSchema>>;

function toFormValues(address?: AddressResponseDto): AddressFormValues {
  return {
    fullName: address?.fullName ?? "",
    phone: address?.phone ?? "",
    addressLine1: address?.addressLine1 ?? "",
    addressLine2:
      typeof address?.addressLine2 === "string" ? address.addressLine2 : "",
    city: address?.city ?? "",
    province: address?.province ?? "",
    country: address?.country ?? "Vietnam",
    postalCode:
      typeof address?.postalCode === "string" ? address.postalCode : "",
    isDefault: address?.isDefault ?? false,
  };
}

/**
 * Creates an address, or edits `address` when given. `id` lets a button
 * outside the form submit it.
 */
export function AddressForm({
  id,
  address,
  onSaved,
}: {
  id?: string;
  address?: AddressResponseDto;
  onSaved?: (address: AddressResponseDto) => void;
}) {
  const uid = useId();
  const t = useTranslations("addressForm");
  const tCommon = useTranslations("common");
  const createAddress = useCreateAddress();
  const updateAddress = useUpdateAddress();
  const mutation = address ? updateAddress : createAddress;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AddressFormValues>({
    resolver: zodResolver(makeAddressSchema(t)),
    defaultValues: toFormValues(address),
    mode: "onTouched",
  });

  const onSubmit = handleSubmit((values) => {
    if (mutation.isPending) return;
    const body: CreateAddressDto = {
      ...values,
      addressLine2: values.addressLine2 || undefined,
      country: values.country || undefined,
      postalCode: values.postalCode || undefined,
    };
    const options = {
      onSuccess: (saved: AddressResponseDto) => onSaved?.(saved),
    };
    if (address) updateAddress.mutate({ id: address.id, body }, options);
    else createAddress.mutate(body, options);
  });

  function field(
    name: Exclude<keyof AddressFormValues, "isDefault">,
    props: React.ComponentProps<"input"> = {},
    className?: string,
  ): ReactNode {
    const error = errors[name]?.message;
    const inputId = `${uid}-${name}`;
    return (
      <div className={cn("min-w-0", className)}>
        <label
          htmlFor={inputId}
          className="mb-1.5 block text-[13px] text-gray-600"
        >
          {t(name)}
          {props.required && <span className="text-danger-500"> *</span>}
        </label>
        <input
          {...props}
          // Validated by the schema, so messages are translated
          required={undefined}
          aria-required={props.required}
          id={inputId}
          aria-invalid={!!error}
          aria-describedby={error ? `${inputId}-error` : undefined}
          className="h-11 w-full rounded-[4px] border border-gray-200 bg-white px-3 text-[14px] text-gray-900 transition-colors placeholder:text-gray-400 focus:border-primary-500 focus:outline-none aria-invalid:border-danger-500"
          {...register(name)}
        />
        {error && (
          <p
            id={`${inputId}-error`}
            className="mt-1 text-[12px] text-danger-500"
          >
            {error}
          </p>
        )}
      </div>
    );
  }

  return (
    <form
      id={id}
      noValidate
      onSubmit={(e) => {
        // React events bubble out of dialogs; keep them off any outer form
        e.stopPropagation();
        void onSubmit(e);
      }}
      className="flex flex-col gap-4"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {field("fullName", { required: true, autoComplete: "name" })}
        {field("phone", {
          required: true,
          type: "tel",
          autoComplete: "tel",
          placeholder: "0901234567",
        })}
        {field(
          "addressLine1",
          { required: true, autoComplete: "address-line1" },
          "sm:col-span-2",
        )}
        {field(
          "addressLine2",
          { autoComplete: "address-line2" },
          "sm:col-span-2",
        )}
        {field("city", { required: true, autoComplete: "address-level2" })}
        {field("province", { required: true, autoComplete: "address-level1" })}
        {field("country", { autoComplete: "country-name" })}
        {field("postalCode", {
          autoComplete: "postal-code",
          inputMode: "numeric",
        })}
      </div>
      <label className="flex cursor-pointer items-center gap-2 self-start text-[14px] text-gray-700">
        <input
          type="checkbox"
          className="size-4 accent-primary-500"
          {...register("isDefault")}
        />
        {t("setDefault")}
      </label>
      {mutation.isError && (
        <p role="alert" className="text-[13px] text-danger-500">
          {getErrorMessage(mutation.error) ?? tCommon("genericError")}
        </p>
      )}
      <button
        type="submit"
        disabled={mutation.isPending}
        className="h-11 cursor-pointer self-start rounded-[2px] bg-primary-500 px-8 text-[14px] font-bold tracking-[0.04em] text-white uppercase transition-colors hover:bg-primary-600 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {mutation.isPending ? t("saving") : t("save")}
      </button>
    </form>
  );
}
