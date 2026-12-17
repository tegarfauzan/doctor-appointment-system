import { Link, useParams, useSearchParams } from "react-router-dom";
import { format } from "date-fns";
import { useMyOrderDetails } from "../../hooks/useBookings";
import { useEffect, useRef, useState } from "react";
import { ImagePreviewModal } from "../../components/ImagePreviewModal";
import CustomerTopNav from "../../components/CustomerTopNav";
import RatingBadge from "../../components/RatingBadge";

const STATUS_BADGE: Record<string, { label: string; className: string }> = {
  Pending: { label: "Pending", className: "brand-badge-periwinkle" },
  Approved: { label: "Approved", className: "brand-badge-success" },
  Waiting: { label: "Waiting", className: "brand-badge-gold" },
  Rejected: { label: "Rejected", className: "brand-badge-danger" },
};

const BANK_DETAILS = [
  {
    label: "Bank Name",
    value: "BWA BANK",
    icon: "/assets/images/icons/calendar-2-grey.svg",
  },
  {
    label: "Bank Account",
    value: "Bimore Care",
    icon: "/assets/images/icons/clock-grey.svg",
  },
  {
    label: "Bank Number",
    value: "555 300 2003",
    icon: "/assets/images/icons/ticket-expired-grey.svg",
  },
];

function renderDetailRow(item: { label: string; value: string; icon: string }) {
  return (
    <div key={item.label} className="flex items-center justify-between gap-3">
      <p className="flex items-center gap-[6px] font-medium text-brand-muted leading-none shrink-0">
        <img src={item.icon} className="size-5 brand-icon-on-dark" alt="" />
        {item.label}
      </p>
      <p className="font-bold leading-tight text-brand-white text-right">
        {item.value}
      </p>
    </div>
  );
}

function MyOrderDetails() {
  const { bookingCode } = useParams<{ bookingCode: string }>();
  const [searchParams] = useSearchParams();
  const isSubmitted = searchParams.get("submitted") === "1";

  const normalizedCode = (bookingCode ?? "").trim().toUpperCase();
  const { data, isLoading, isError } = useMyOrderDetails(normalizedCode);

  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyCode = (code: string) => {
    if (!navigator.clipboard?.writeText) return;
    navigator.clipboard
      .writeText(code)
      .then(() => {
        setCopiedCode(true);
        if (copyTimerRef.current !== null) {
          window.clearTimeout(copyTimerRef.current);
        }
        copyTimerRef.current = window.setTimeout(() => {
          setCopiedCode(false);
          copyTimerRef.current = null;
        }, 1500);
      })
      .catch(() => {});
  };

  const isRejected = data?.status === "Rejected";
  const isApproved = data?.status === "Approved";
  const isWaiting = data?.status === "Waiting";
  const isPendingOrder = data?.status === "Pending";
  const isExpiredPending =
    isPendingOrder &&
    (!data?.expires_at || new Date(data.expires_at).getTime() <= Date.now());
  const statusBadge = data
    ? isExpiredPending
      ? { label: "Expired", className: "brand-badge-danger" }
      : STATUS_BADGE[data.status] ?? {
          label: data.status,
          className: "brand-badge-periwinkle",
        }
    : null;
  const patientName = data?.patient_name || data?.user?.name || null;
  const patientPhone = data?.patient_phone || data?.user?.phone || null;

  const statusBanner =
    isSubmitted && isWaiting
      ? {
          id: "Note-Submitted",
          className: "brand-badge-success",
          icon: "calendar" as const,
          text: "Booking submitted! Waiting for payment verification.",
          isAlert: false,
        }
      : isRejected
        ? {
            id: "Note-Red",
            className: "brand-badge-danger",
            icon: "remove" as const,
            text: "Booking declined. Refund on the way",
            isAlert: true,
          }
        : isApproved
          ? {
              id: "Note-Green",
              className: "brand-badge-success",
              icon: "calendar" as const,
              text: "Doctor confirmed. See you soon!",
              isAlert: false,
            }
          : null;

  const reviewRows = data
    ? [
        ...(patientName
          ? [
              {
                label: "Patient",
                icon: "/assets/images/icons/user-thin-grey.svg",
                value: patientName,
              },
            ]
          : []),
        ...(patientPhone
          ? [
              {
                label: "WhatsApp",
                icon: "/assets/images/icons/call-calling-grey.svg",
                value: patientPhone,
              },
            ]
          : []),
        {
          label: "Date",
          icon: "/assets/images/icons/calendar-2-grey.svg",
          value: data.started_at
            ? format(new Date(data.started_at), "dd MMM yyyy")
            : "-",
        },
        {
          label: "Time",
          icon: "/assets/images/icons/clock-grey.svg",
          value: data.time_at,
        },
        {
          label: "Price",
          icon: "/assets/images/icons/ticket-expired-grey.svg",
          value: `Rp ${data.sub_total.toLocaleString("id-ID")}`,
        },
        {
          label: "Sub Total",
          icon: "/assets/images/icons/money-grey.svg",
          value: `Rp ${data.sub_total.toLocaleString("id-ID")}`,
        },
        {
          label: "Tax 11%",
          icon: "/assets/images/icons/receipt-2-grey.svg",
          value: `Rp ${data.tax_total.toLocaleString("id-ID")}`,
        },
      ]
    : [];

  return (
    <>
      <div
        id="Mobile-Body"
        className="min-w-0 flex flex-col flex-1 bg-brand-navy-deep"
      >
        <div
          id="Content-Container"
          className="brand-surface-navy flex flex-col min-h-screen w-full max-w-[640px] mx-auto"
        >
          <CustomerTopNav
            title="Order Details"
            backTo="/customer/my-orders"
            backLabel="Back to My Orders"
          />
          <main className="flex flex-col flex-1">
            {isLoading ? (
              <p className="py-6 px-5 text-center font-medium text-brand-muted">
                Loading order details...
              </p>
            ) : !normalizedCode || isError || !data || !statusBadge ? (
              <div className="flex flex-col items-center justify-center flex-1 p-5 gap-4 text-center">
                <p role="alert" className="font-semibold text-brand-danger">
                  Order not found.
                </p>
                <div className="flex items-center gap-3">
                  <Link
                    to="/customer/my-orders"
                    className="brand-btn brand-btn-primary text-sm"
                  >
                    My Orders
                  </Link>
                  <Link to="/" className="brand-btn brand-btn-outline text-sm">
                    Browse Doctors
                  </Link>
                </div>
              </div>
            ) : (
              <>
                <div className="flex flex-col flex-1 px-5 gap-6">
                  {statusBanner && (
                    <div id="status" className="w-full">
                      <div
                        id={statusBanner.id}
                        role={statusBanner.isAlert ? "alert" : undefined}
                        className={`${statusBanner.className} rounded-2xl border border-brand-subtle p-4 flex items-center gap-[10px]`}
                      >
                        {statusBanner.icon === "calendar" ? (
                          <svg
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            className="flex size-6 shrink-0"
                            aria-hidden="true"
                          >
                            <path
                              d="M16.7502 3.56V2C16.7502 1.59 16.4102 1.25 16.0002 1.25C15.5902 1.25 15.2502 1.59 15.2502 2V3.5H8.75023V2C8.75023 1.59 8.41023 1.25 8.00023 1.25C7.59023 1.25 7.25023 1.59 7.25023 2V3.56C4.55023 3.81 3.24023 5.42 3.04023 7.81C3.02023 8.1 3.26023 8.34 3.54023 8.34H20.4602C20.7502 8.34 20.9902 8.09 20.9602 7.81C20.7602 5.42 19.4502 3.81 16.7502 3.56Z"
                              fill="currentColor"
                            />
                            <path
                              d="M19 15C16.79 15 15 16.79 15 19C15 19.75 15.21 20.46 15.58 21.06C16.27 22.22 17.54 23 19 23C20.46 23 21.73 22.22 22.42 21.06C22.79 20.46 23 19.75 23 19C23 16.79 21.21 15 19 15ZM21.07 18.57L18.94 20.54C18.8 20.67 18.61 20.74 18.43 20.74C18.24 20.74 18.05 20.67 17.9 20.52L16.91 19.53C16.62 19.24 16.62 18.76 16.91 18.47C17.2 18.18 17.68 18.18 17.97 18.47L18.45 18.95L20.05 17.47C20.35 17.19 20.83 17.21 21.11 17.51C21.39 17.81 21.37 18.28 21.07 18.57Z"
                              fill="currentColor"
                            />
                            <path
                              d="M20 9.83984H4C3.45 9.83984 3 10.2898 3 10.8398V16.9998C3 19.9998 4.5 21.9998 8 21.9998H12.93C13.62 21.9998 14.1 21.3298 13.88 20.6798C13.68 20.0998 13.51 19.4598 13.51 18.9998C13.51 15.9698 15.98 13.4998 19.01 13.4998C19.3 13.4998 19.59 13.5198 19.87 13.5698C20.47 13.6598 21.01 13.1898 21.01 12.5898V10.8498C21 10.2898 20.55 9.83984 20 9.83984ZM9.21 18.2098C9.02 18.3898 8.76 18.4998 8.5 18.4998C8.24 18.4998 7.98 18.3898 7.79 18.2098C7.61 18.0198 7.5 17.7598 7.5 17.4998C7.5 17.2398 7.61 16.9798 7.79 16.7898C7.89 16.6998 7.99 16.6298 8.12 16.5798C8.49 16.4198 8.93 16.5098 9.21 16.7898C9.39 16.9798 9.5 17.2398 9.5 17.4998C9.5 17.7598 9.39 18.0198 9.21 18.2098ZM9.21 14.7098C9.16 14.7498 9.11 14.7898 9.06 14.8298C9 14.8698 8.94 14.8998 8.88 14.9198C8.82 14.9498 8.76 14.9698 8.7 14.9798C8.63 14.9898 8.56 14.9998 8.5 14.9998C8.24 14.9998 7.98 14.8898 7.79 14.7098C7.61 14.5198 7.5 14.2598 7.5 13.9998C7.5 13.7398 7.61 13.4798 7.79 13.2898C8.02 13.0598 8.37 12.9498 8.7 13.0198C8.76 13.0298 8.82 13.0498 8.88 13.0798C8.94 13.0998 9 13.1298 9.06 13.1698C9.11 13.2098 9.16 13.2498 9.21 13.2898C9.39 13.4798 9.5 13.7398 9.5 13.9998C9.5 14.2598 9.39 14.5198 9.21 14.7098ZM12.71 14.7098C12.52 14.8898 12.26 14.9998 12 14.9998C11.74 14.9998 11.48 14.8898 11.29 14.7098C11.11 14.5198 11 14.2598 11 13.9998C11 13.7398 11.11 13.4798 11.29 13.2898C11.67 12.9198 12.34 12.9198 12.71 13.2898C12.89 13.4798 13 13.7398 13 13.9998C13 14.2598 12.89 14.5198 12.71 14.7098Z"
                              fill="currentColor"
                            />
                          </svg>
                        ) : (
                          <svg
                            width="24"
                            height="24"
                            viewBox="0 0 52 52"
                            fill="none"
                            className="flex size-6 shrink-0"
                            aria-hidden="true"
                          >
                            <path
                              d="M12.935 2.1665H6.565C3.81333 2.1665 2.16666 3.81317 2.16666 6.56484V12.9348C2.16666 15.6865 3.81333 17.3332 6.565 17.3332H12.935C15.6867 17.3332 17.3333 15.6865 17.3333 12.9348V6.56484C17.3333 3.81317 15.6867 2.1665 12.935 2.1665ZM14.0183 12.0465C14.56 12.5882 14.56 13.4765 14.0183 14.0182C13.7367 14.2782 13.3683 14.4082 13.0217 14.4082C12.675 14.4082 12.3283 14.2782 12.0467 14.0182L9.72833 11.7215L7.475 14.0182C7.19333 14.2782 6.84666 14.4082 6.45666 14.4082C6.11 14.4082 5.76333 14.2782 5.48166 14.0182C4.94 13.4765 4.94 12.5882 5.48166 12.0465L7.8 9.74984L5.50333 7.47484C4.96166 6.93317 4.96166 6.04484 5.50333 5.50317C6.045 4.9615 6.93333 4.9615 7.475 5.50317L9.72833 7.79984L12.025 5.50317C12.5667 4.9615 13.455 4.9615 13.9967 5.50317C14.5383 6.04484 14.5383 6.93317 13.9967 7.47484L11.7217 9.74984L14.0183 12.0465Z"
                              fill="currentColor"
                            />
                            <path
                              d="M46.5833 34.2768C46.5833 34.6018 46.475 34.9268 46.1933 35.2085C43.0517 38.3718 37.4617 44.0051 34.255 47.2335C33.9733 47.5368 33.605 47.6668 33.2367 47.6668C32.5217 47.6668 31.8283 47.1035 31.8283 46.2801V38.6968C31.8283 35.5335 34.515 32.9118 37.8083 32.9118C39.8667 32.8901 42.7267 32.8901 45.175 32.8901C46.02 32.8901 46.5833 33.5618 46.5833 34.2768Z"
                              fill="currentColor"
                            />
                            <path
                              d="M36.0317 4.3335H22.75C21.5583 4.3335 20.5833 5.3085 20.5833 6.50016V14.0835C20.5833 17.6802 17.68 20.5835 14.0833 20.5835H7.58333C6.39166 20.5835 5.41666 21.5585 5.41666 22.7502V37.1152C5.41666 42.9435 10.14 47.6668 15.9683 47.6668H26.4117C27.6033 47.6668 28.5783 46.6918 28.5783 45.5002V38.6968C28.5783 33.7135 32.7167 29.6618 37.8083 29.6618C38.9567 29.6402 41.7517 29.6402 44.4167 29.6402C45.6083 29.6402 46.5833 28.6868 46.5833 27.4735V14.8852C46.5833 9.05683 41.86 4.3335 36.0317 4.3335ZM18.8933 36.8552H13.1733C12.285 36.8552 11.5483 36.1185 11.5483 35.2302C11.5483 34.3202 12.285 33.5835 13.1733 33.5835H18.8933C19.825 33.5835 20.5183 34.3202 20.5183 35.2302C20.5183 36.1185 19.825 36.8552 18.8933 36.8552ZM24.9383 28.8168H13.1733C12.285 28.8168 11.5483 28.0802 11.5483 27.1918C11.5483 26.2818 12.285 25.5452 13.1733 25.5452H24.9383C25.8267 25.5452 26.585 26.2818 26.585 27.1918C26.585 28.0802 25.8267 28.8168 24.9383 28.8168Z"
                              fill="currentColor"
                            />
                          </svg>
                        )}
                        <p className="font-bold text-sm leading-[1.4em]">
                          {statusBanner.text}
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-col gap-4">
                    <h2 className="font-bold text-lg text-brand-white">
                      Booking Review
                    </h2>
                    <div className="brand-card-glass flex flex-col py-5 px-4 gap-4">
                      <div className="flex items-center gap-4">
                        <div className="flex size-16 rounded-full bg-brand-navy-surface border border-white/10 overflow-hidden shrink-0">
                          <img
                            src={data.doctor.photo}
                            className="size-full object-cover"
                            alt={data.doctor.name}
                          />
                        </div>
                        <div className="flex flex-col gap-[6px] min-w-0 flex-1">
                          <p className="font-semibold text-brand-white">
                            {data.doctor.name}
                          </p>
                          <div className="flex items-center gap-1 text-nowrap min-w-0">
                            <img
                              src="/assets/images/icons/stetoscop-grey.svg"
                              className="flex size-5 shrink-0 brand-icon-on-dark"
                              alt=""
                            />
                            <p className="font-semibold text-brand-muted truncate">
                              {data.doctor.specialist.name}
                            </p>
                          </div>
                        </div>
                        <RatingBadge value="5.0" />
                      </div>
                      <hr className="border-brand-subtle" />
                      <div className="flex flex-col gap-4">
                        <div className="flex items-center justify-between gap-3">
                          <p className="flex items-center gap-[6px] font-medium text-brand-muted leading-none shrink-0">
                            <img
                              src="/assets/images/icons/timer-grey.svg"
                              className="size-5 brand-icon-on-dark"
                              alt=""
                            />
                            Status
                          </p>
                          <span className={`brand-badge ${statusBadge.className}`}>
                            {statusBadge.label}
                          </span>
                        </div>
                        <div
                          className="flex items-center justify-between gap-3"
                          style={{ flexWrap: "wrap" }}
                        >
                          <p className="flex items-center gap-[6px] font-medium text-brand-muted leading-none shrink-0">
                            <img
                              src="/assets/images/icons/note-text-grey.svg"
                              className="size-5 brand-icon-on-dark"
                              alt=""
                            />
                            Booking Code
                          </p>
                          <div className="flex items-center gap-2">
                            <p className="font-bold leading-none text-brand-white text-right text-nowrap">
                              {data.booking_code ?? data.id}
                            </p>
                            {data.booking_code && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleCopyCode(data.booking_code!)
                                }
                                aria-label={`Copy booking code ${data.booking_code}`}
                                className="brand-focus-gold rounded-full border border-brand-control bg-brand-navy-surface px-3 py-1 text-xs font-bold text-brand-gold transition-300 shrink-0"
                              >
                                {copiedCode ? "Copied" : "Copy"}
                              </button>
                            )}
                          </div>
                        </div>
                        {reviewRows.map(renderDetailRow)}
                        <hr className="border-brand-subtle" />
                        <div className="flex items-center justify-between gap-3">
                          <p className="flex items-center gap-[6px] font-medium text-brand-muted leading-none shrink-0">
                            <img
                              src="/assets/images/icons/receipt-text-grey.svg"
                              className="size-5 brand-icon-on-dark"
                              alt=""
                            />
                            Grand Total
                          </p>
                          <p className="font-bold text-lg leading-none text-brand-gold text-right">
                            Rp {data.grand_total.toLocaleString("id-ID")}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-4">
                    <h2 className="font-bold text-lg text-brand-white">
                      Hospital Details
                    </h2>
                    <div className="brand-card-glass flex flex-col py-5 px-4 gap-4">
                      <div className="flex items-center gap-4">
                        <div className="flex size-16 rounded-2xl bg-brand-navy-surface border border-white/10 overflow-hidden shrink-0">
                          <img
                            src={data.doctor.hospital.photo}
                            className="size-full object-cover"
                            alt={data.doctor.hospital.name}
                          />
                        </div>
                        <div className="flex flex-col gap-[6px] min-w-0 flex-1 overflow-hidden">
                          <p className="font-semibold text-lg text-brand-white">
                            {data.doctor.hospital.name}
                          </p>
                          <div className="flex items-center gap-1 text-nowrap">
                            <img
                              src="/assets/images/icons/location-grey.svg"
                              className="flex size-5 shrink-0 brand-icon-on-dark"
                              alt=""
                            />
                            <p className="font-semibold text-brand-muted truncate">
                              {data.doctor.hospital.city} (
                              {data.doctor.hospital.post_code})
                            </p>
                          </div>
                        </div>
                        <RatingBadge />
                      </div>
                      <hr className="border-brand-subtle" />
                      <div className="w-full h-[270px] overflow-hidden rounded-[20px] border border-white/10 bg-brand-navy-surface">
                        <div id="g-mapdisplay" className="size-full">
                          <iframe
                            title={`Map of ${data.doctor.hospital.name}`}
                            loading="lazy"
                            className="size-full border-none"
                            src={`https://www.google.com/maps/embed/v1/place?q=${encodeURIComponent(data.doctor.hospital.name)}&key=AIzaSyBFw0Qbyq9zTFTd-tUY6dZWTgaQzuU17R8`}
                          />
                        </div>
                      </div>
                      <p className="font-medium leading-[1.6em] text-brand-muted">
                        {data.doctor.hospital.address}{" "}
                        {data.doctor.hospital.post_code} Indonesia
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-4">
                    <h2 className="font-bold text-lg text-brand-white">
                      Proof of Payment
                    </h2>
                    <div className="brand-card-glass flex flex-col py-5 px-4 gap-5">
                      <div className="flex flex-col gap-4">
                        {BANK_DETAILS.map(renderDetailRow)}
                      </div>
                      {data.proof ? (
                        <div className="relative flex w-full h-[218px] rounded-[20px] shrink-0 overflow-hidden border border-white/10 bg-brand-navy-surface">
                          <img
                            id="Thumbnail"
                            src={data.proof}
                            className="relative size-full object-cover"
                            alt="Proof of payment"
                          />
                          <button
                            type="button"
                            onClick={() => setIsPreviewOpen(true)}
                            className="brand-btn brand-btn-navy border-brand-control absolute text-nowrap text-sm transform -translate-x-1/2 left-1/2 bottom-3 z-20"
                          >
                            <svg
                              width="20"
                              height="20"
                              viewBox="0 0 20 20"
                              fill="none"
                              className="size-5 shrink-0"
                              aria-hidden="true"
                            >
                              <path
                                d="M7.49996 18.3332H12.5C16.6666 18.3332 18.3333 16.6665 18.3333 12.4998V7.49984C18.3333 3.33317 16.6666 1.6665 12.5 1.6665H7.49996C3.33329 1.6665 1.66663 3.33317 1.66663 7.49984V12.4998C1.66663 16.6665 3.33329 18.3332 7.49996 18.3332Z"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                              <path
                                d="M15 5L5 15"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                              <path
                                d="M15 8.33333V5H11.6666"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                              <path
                                d="M5 11.6665V14.9998H8.33333"
                                stroke="currentColor"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                            <span>PREVIEW</span>
                          </button>
                        </div>
                      ) : (
                        <p className="text-sm font-medium text-brand-muted">
                          Belum ada bukti pembayaran.
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div
                  id="Bottom-Bar"
                  className="flex relative w-full h-[104px] mt-5"
                >
                  <div className="brand-surface-navy-card fixed z-30 bottom-0 w-full max-w-[640px] px-5 py-6 border-t border-brand-subtle">
                    {isPendingOrder && !isExpiredPending && data.booking_code ? (
                      <Link
                        to={`/customer/checkout/${data.booking_code}`}
                        className="brand-btn brand-btn-primary w-full h-[56px] text-lg"
                      >
                        Continue Payment
                      </Link>
                    ) : (
                      <Link
                        to="/"
                        className="brand-btn brand-btn-outline w-full h-[56px] text-lg"
                      >
                        Browse Doctors
                      </Link>
                    )}
                  </div>
                </div>
              </>
            )}
          </main>
        </div>
      </div>

      {isPreviewOpen && data?.proof && (
        <ImagePreviewModal
          isOpen={isPreviewOpen}
          onClose={() => setIsPreviewOpen(false)}
          src={data.proof}
        />
      )}
    </>
  );
}

export default MyOrderDetails;
