import type { BookingTransaction } from "../types/types";

export interface DetailRowItem {
  label: string;
  value: string;
  icon: string;
}

export interface BankDetailItem extends DetailRowItem {
  copyValue?: string;
}

export const BANK_DETAILS: BankDetailItem[] = [
  {
    label: "Bank Name",
    value: "JANJI LOKA",
    icon: "/assets/images/icons/calendar-2-grey.svg",
  },
  {
    label: "Bank Account",
    value: "JanjiLoka",
    icon: "/assets/images/icons/clock-grey.svg",
  },
  {
    label: "Bank Number",
    value: "555 300 2003",
    icon: "/assets/images/icons/ticket-expired-grey.svg",
    copyValue: "5553002003",
  },
];

export const STATUS_BADGE: Record<
  string,
  { label: string; className: string }
> = {
  Pending: { label: "Pending", className: "brand-badge-periwinkle" },
  Approved: { label: "Approved", className: "brand-badge-success" },
  Waiting: { label: "Waiting", className: "brand-badge-gold" },
  Rejected: { label: "Rejected", className: "brand-badge-danger" },
};

export function calculateBookingTotals(price: number): {
  subTotal: number;
  taxTotal: number;
  grandTotal: number;
} {
  const subTotal = Math.max(0, Math.round(price));
  const taxTotal = Math.round(subTotal * 0.11);
  return { subTotal, taxTotal, grandTotal: subTotal + taxTotal };
}

export function isExpiredPendingOrder(
  order: Pick<BookingTransaction, "status" | "expires_at">,
  nowMs = Date.now()
): boolean {
  return (
    order.status === "Pending" &&
    (!order.expires_at || new Date(order.expires_at).getTime() <= nowMs)
  );
}

export function getOrderStatusBadge(
  order: Pick<BookingTransaction, "status" | "expires_at">,
  nowMs = Date.now()
): { label: string; className: string } {
  if (isExpiredPendingOrder(order, nowMs)) {
    return { label: "Expired", className: "brand-badge-danger" };
  }
  return (
    STATUS_BADGE[order.status] ?? {
      label: order.status,
      className: "brand-badge-periwinkle",
    }
  );
}
