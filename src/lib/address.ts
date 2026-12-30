import type { AddressResponseDto } from "@/api/main";

/** One-line address: street, ward, district, province, country. */
export function formatAddress(
  address: Pick<
    AddressResponseDto,
    "addressLine1" | "addressLine2" | "city" | "province" | "country"
  >,
): string {
  // addressLine2 is generated as an object type but is a string at runtime
  const line2: unknown = address.addressLine2;
  return [
    address.addressLine1,
    typeof line2 === "string" ? line2 : null,
    address.city,
    address.province,
    address.country,
  ]
    .filter(Boolean)
    .join(", ");
}
