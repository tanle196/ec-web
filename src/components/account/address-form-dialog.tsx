"use client";

import { useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { AddressForm } from "@/components/account/address-form";
import type { AddressResponseDto } from "@/api/main";

export function AddressFormDialog({
  address,
  trigger,
  onSaved,
}: {
  address?: AddressResponseDto;
  trigger: ReactNode;
  onSaved?: (address: AddressResponseDto) => void;
}) {
  const [open, setOpen] = useState(false);
  const t = useTranslations("addressForm");

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{address ? t("editTitle") : t("addTitle")}</DialogTitle>
        </DialogHeader>
        {/* Unmounted while closed, so it always opens with fresh values */}
        <AddressForm
          address={address}
          onSaved={(saved) => {
            setOpen(false);
            onSaved?.(saved);
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
