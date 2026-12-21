import { useEffect, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AxiosError } from "axios";
import {
  useMyOrderDetails,
  useSubmitGuestBooking,
} from "../../hooks/useBookings";
import {
  ALLOWED_PROOF_TYPES,
  checkoutSchema,
  type CheckoutFormData,
} from "../../schemas/checkoutSchema";
import type { ApiErrorResponse } from "../../types/types";
import { formatDate } from "../../utils/format";
import {
  BANK_DETAILS,
  getOrderStatusBadge,
  isExpiredPendingOrder,
} from "../../utils/booking";
import {
  getGoogleMapsEmbedUrl,
  getGoogleMapsSearchUrl,
} from "../../utils/maps";
import CustomerTopNav from "../../components/CustomerTopNav";
import RatingBadge from "../../components/RatingBadge";
import DoctorMetaStats from "../../components/DoctorMetaStats";
import BookingDetailRow from "../../components/BookingDetailRow";
import BookingSteps from "../../components/BookingSteps";
import { ImagePreviewModal } from "../../components/ImagePreviewModal";

function BookingDetails() {
  const { bookingCode } = useParams<{ bookingCode: string }>();
  const [searchParams] = useSearchParams();
  const normalizedCode = (bookingCode ?? "").trim().toUpperCase();

  const {
    data: order,
    isLoading,
    isError,
  } = useMyOrderDetails(normalizedCode);
  const { mutate: submitGuestBooking, isPending: isSubmitting } =
    useSubmitGuestBooking();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [copiedField, setCopiedField] = useState<"code" | "bank" | null>(null);
  const [submittedCode, setSubmittedCode] = useState<string | null>(() =>
    searchParams.get("submitted") === "1" ? normalizedCode : null
  );
  const [nowMs, setNowMs] = useState(() => Date.now());

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      patient_name: "",
      patient_phone: "",
    },
  });
  const selectedGender = watch("patient_gender");

  useEffect(() => {
    return () => {
      if (previewImage) {
        URL.revokeObjectURL(previewImage);
      }
    };
  }, [previewImage]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const expiresAtMs = order?.expires_at
    ? new Date(order.expires_at).getTime()
    : null;

  useEffect(() => {
    if (
      order?.status !== "Pending" ||
      !expiresAtMs ||
      Date.now() >= expiresAtMs
    ) {
      return;
    }
    setNowMs(Date.now());
    const interval = window.setInterval(() => {
      const current = Date.now();
      setNowMs(current);
      if (current >= expiresAtMs) {
        window.clearInterval(interval);
      }
    }, 1000);
    return () => window.clearInterval(interval);
  }, [order?.status, expiresAtMs]);

  const handleCopy = (field: "code" | "bank", value: string) => {
    if (!navigator.clipboard?.writeText) return;
    navigator.clipboard
      .writeText(value)
      .then(() => {
        setCopiedField(field);
        if (copyTimerRef.current !== null) {
          window.clearTimeout(copyTimerRef.current);
        }
        copyTimerRef.current = window.setTimeout(() => {
          setCopiedField(null);
          copyTimerRef.current = null;
        }, 1500);
      })
      .catch(() => {});
  };

  const doctor = order?.doctor;
  const isPending = order?.status === "Pending";
  const isExpired = order ? isExpiredPendingOrder(order, nowMs) : false;
  const isActivePending = Boolean(isPending && !isExpired);
  const isWaiting = order?.status === "Waiting";
  const isApproved = order?.status === "Approved";
  const isRejected = order?.status === "Rejected";
  const justSubmitted = Boolean(normalizedCode) && submittedCode === normalizedCode;

  const remainingSeconds =
    isActivePending && expiresAtMs !== null
      ? Math.max(0, Math.ceil((expiresAtMs - nowMs) / 1000))
      : 0;
  const minutes = String(Math.floor(remainingSeconds / 60)).padStart(2, "0");
  const seconds = String(remainingSeconds % 60).padStart(2, "0");

  const statusBadge = order ? getOrderStatusBadge(order, nowMs) : null;
  const mapEmbedUrl = doctor ? getGoogleMapsEmbedUrl(doctor.hospital.name) : null;
  const patientName = order?.patient_name || order?.user?.name || null;
  const patientPhone = order?.patient_phone || order?.user?.phone || null;
  const phoneDigits = doctor?.hospital.phone?.replace(/\D/g, "") ?? "";
  const sanitizedPhone = phoneDigits
    ? `${doctor?.hospital.phone?.trim().startsWith("+") ? "+" : ""}${phoneDigits}`
    : "";

  const backTo =
    isActivePending && doctor
      ? `/customer/doctor/details/${doctor.id}`
      : "/customer/my-orders";
  const backLabel =
    isActivePending && doctor ? "Back to Doctor" : "Back to My Orders";

  const onSubmit = async (data: CheckoutFormData) => {
    if (!order || !isActivePending || !order.booking_code) {
      return;
    }
    clearErrors("root");

    submitGuestBooking(
      {
        bookingCode: order.booking_code,
        patient_name: data.patient_name,
        patient_phone: data.patient_phone,
        patient_gender: data.patient_gender,
        proof: data.proof,
      },
      {
        onSuccess: (transaction) => {
          setSubmittedCode(
            (transaction.booking_code ?? normalizedCode).trim().toUpperCase()
          );
          window.scrollTo({ top: 0, behavior: "smooth" });
        },
        onError: (error: AxiosError<ApiErrorResponse>) => {
          const { message, errors: fieldErrors } = error.response?.data || {};
          (
            [
              "patient_name",
              "patient_phone",
              "patient_gender",
              "proof",
            ] as const
          ).forEach((field) => {
            if (fieldErrors?.[field]?.[0]) {
              setError(field, {
                type: "server",
                message: fieldErrors[field][0],
              });
            }
          });

          const slotOrServerMessage =
            fieldErrors?.time_at?.[0] ||
            fieldErrors?.started_at?.[0] ||
            (!fieldErrors?.proof?.[0] &&
            !fieldErrors?.patient_name?.[0] &&
            !fieldErrors?.patient_phone?.[0] &&
            !fieldErrors?.patient_gender?.[0]
              ? message
              : undefined);

          if (slotOrServerMessage) {
            setError("root", { type: "server", message: slotOrServerMessage });
          } else if (!fieldErrors) {
            setError("root", {
              type: "server",
              message: "Failed to submit payment proof. Please try again.",
            });
          }
        },
      }
    );
  };

  const statusBanner =
    justSubmitted && isWaiting
      ? {
          id: "Note-Submitted",
          className: "brand-badge-success",
          text: "Booking submitted! Waiting for payment verification.",
          isAlert: false,
        }
      : isWaiting
        ? {
            id: "Note-Waiting",
            className: "brand-badge-gold",
            text: "Payment proof received. Waiting for clinic verification.",
            isAlert: false,
          }
        : isApproved
          ? {
              id: "Note-Green",
              className: "brand-badge-success",
              text: "Doctor confirmed. See you soon!",
              isAlert: false,
            }
          : isRejected
            ? {
                id: "Note-Red",
                className: "brand-badge-danger",
                text: "Booking declined. Refund on the way",
                isAlert: true,
              }
            : isExpired
              ? {
                  id: "Note-Expired",
                  className: "brand-badge-danger",
                  text: "Your 15-minute reservation has expired and the slot has been released.",
                  isAlert: true,
                }
              : null;

  const reviewRows = order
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
          value: formatDate(order.started_at, "short"),
        },
        {
          label: "Time",
          icon: "/assets/images/icons/clock-grey.svg",
          value: order.time_at,
        },
        {
          label: "Price",
          icon: "/assets/images/icons/ticket-expired-grey.svg",
          value: `Rp ${order.sub_total.toLocaleString("id-ID")}`,
        },
        {
          label: "Tax 11%",
          icon: "/assets/images/icons/receipt-2-grey.svg",
          value: `Rp ${order.tax_total.toLocaleString("id-ID")}`,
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
            title={isActivePending ? "Complete Payment" : "Booking Details"}
            backTo={backTo}
            backLabel={backLabel}
          />
          <main className="flex flex-col flex-1">
            {isLoading ? (
              <p className="py-6 px-5 text-center font-medium text-brand-muted">
                Loading booking details...
              </p>
            ) : !normalizedCode || isError || !order || !doctor || !statusBadge ? (
              <div className="flex flex-col items-center justify-center flex-1 p-5 gap-4 text-center">
                <p role="alert" className="font-semibold text-brand-danger">
                  Booking reservation not found.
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
            ) : isActivePending ? (
              <>
                <div className="px-5 mb-5">
                  <BookingSteps currentStep={2} />
                </div>

                <div className="brand-badge-gold rounded-2xl border border-brand-gold p-4 mx-5 flex flex-col gap-3">
                  <p className="text-sm font-semibold leading-[1.4em]">
                    Slot locked for you (Code:{" "}
                    <span className="font-bold text-brand-white">
                      {order.booking_code}
                    </span>
                    ). Complete your bank transfer and upload proof within{" "}
                    <span className="font-bold text-brand-white">
                      {minutes}:{seconds}
                    </span>
                    .
                  </p>
                  <div
                    className="flex items-center justify-between gap-3"
                    style={{ flexWrap: "wrap" }}
                  >
                    {order.booking_code && (
                      <button
                        type="button"
                        onClick={() => handleCopy("code", order.booking_code!)}
                        aria-label={`Copy booking code ${order.booking_code}`}
                        className="brand-focus-gold rounded-full border border-brand-control bg-brand-navy-surface px-3 py-1 text-xs font-bold text-brand-gold transition-300 shrink-0 cursor-pointer"
                      >
                        {copiedField === "code" ? "Copied" : "Copy Code"}
                      </button>
                    )}
                    <Link
                      to={`/customer/doctor/details/${doctor.id}`}
                      className="brand-focus-gold rounded-[4px] text-xs font-bold text-brand-white text-nowrap"
                    >
                      Change Schedule
                    </Link>
                  </div>
                </div>

                <div className="brand-card-glass flex flex-col p-4 gap-4 mx-5 mt-5">
                  <div className="flex items-center gap-[10px]">
                    <div className="flex size-16 rounded-full bg-brand-navy-surface border border-white/10 overflow-hidden shrink-0">
                      <img
                        src={doctor.photo}
                        className="size-full object-cover"
                        alt={doctor.name}
                      />
                    </div>
                    <div className="flex flex-col gap-[6px] min-w-0 flex-1">
                      <p className="font-semibold text-brand-white truncate">
                        {doctor.name}
                      </p>
                      <div className="flex items-center gap-1 text-nowrap min-w-0">
                        <img
                          src="/assets/images/icons/stetoscop-grey.svg"
                          className="flex size-5 shrink-0 brand-icon-on-dark"
                          alt=""
                        />
                        <p className="font-semibold text-brand-muted truncate">
                          {doctor.specialist.name}
                        </p>
                      </div>
                    </div>
                    <RatingBadge value="5.0" />
                  </div>
                  <DoctorMetaStats yoe={doctor.yoe} gender={doctor.gender} />
                  <hr className="border-brand-subtle" />
                  <div className="flex flex-col gap-4">
                    <BookingDetailRow
                      label="Hospital"
                      value={`${doctor.hospital.name}${
                        doctor.hospital.city ? ` · ${doctor.hospital.city}` : ""
                      }`}
                      icon="/assets/images/icons/location-grey.svg"
                    />
                    <BookingDetailRow
                      label="Date"
                      value={formatDate(order.started_at, "short")}
                      icon="/assets/images/icons/calendar-2-grey.svg"
                      valueClassName="font-bold leading-none text-brand-white text-right"
                    />
                    <BookingDetailRow
                      label="Time"
                      value={order.time_at}
                      icon="/assets/images/icons/clock-grey.svg"
                      valueClassName="font-bold leading-none text-brand-white text-right"
                    />
                    <BookingDetailRow
                      label="Price"
                      value={`Rp ${order.sub_total.toLocaleString("id-ID")}`}
                      icon="/assets/images/icons/ticket-expired-grey.svg"
                      valueClassName="font-bold leading-none text-brand-white text-right"
                    />
                    <BookingDetailRow
                      label="Tax 11%"
                      value={`Rp ${order.tax_total.toLocaleString("id-ID")}`}
                      icon="/assets/images/icons/receipt-2-grey.svg"
                      valueClassName="font-bold leading-none text-brand-white text-right"
                    />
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
                        Rp {order.grand_total.toLocaleString("id-ID")}
                      </p>
                    </div>
                  </div>
                </div>

                <div
                  id="Checkout-Details"
                  className="flex flex-col w-full flex-1 mt-5"
                >
                  <form
                    onSubmit={handleSubmit(onSubmit)}
                    className="flex flex-col flex-1"
                  >
                    <div className="flex flex-col px-5 gap-6">
                      <div className="flex flex-col gap-4">
                        <h2 className="font-bold text-lg text-brand-white">
                          Patient Details
                        </h2>
                        <div className="brand-card-glass flex flex-col p-4 gap-4">
                          <div className="flex flex-col gap-2">
                            <label
                              htmlFor="patient_name"
                              className="text-sm font-semibold text-brand-muted"
                            >
                              Full Name
                            </label>
                            <input
                              id="patient_name"
                              type="text"
                              autoComplete="name"
                              placeholder="Enter patient's full name"
                              aria-invalid={Boolean(errors.patient_name)}
                              {...register("patient_name")}
                              className="brand-input h-12 font-semibold"
                            />
                            {errors.patient_name && (
                              <p
                                role="alert"
                                className="text-sm font-semibold text-brand-danger"
                              >
                                {errors.patient_name.message}
                              </p>
                            )}
                          </div>
                          <div className="flex flex-col gap-2">
                            <label
                              htmlFor="patient_phone"
                              className="text-sm font-semibold text-brand-muted"
                            >
                              WhatsApp Number
                            </label>
                            <input
                              id="patient_phone"
                              type="tel"
                              inputMode="tel"
                              autoComplete="tel"
                              placeholder="081234567890"
                              aria-invalid={Boolean(errors.patient_phone)}
                              {...register("patient_phone")}
                              className="brand-input h-12 font-semibold"
                            />
                            {errors.patient_phone && (
                              <p
                                role="alert"
                                className="text-sm font-semibold text-brand-danger"
                              >
                                {errors.patient_phone.message}
                              </p>
                            )}
                          </div>
                          <div
                            className="flex flex-col gap-2"
                            role="radiogroup"
                            aria-labelledby="patient-gender-label"
                          >
                            <p
                              id="patient-gender-label"
                              className="text-sm font-semibold text-brand-muted"
                            >
                              Gender
                            </p>
                            <div className="grid grid-cols-2 gap-3">
                              {(["Male", "Female"] as const).map((gender) => {
                                const isSelected = selectedGender === gender;
                                return (
                                  <label
                                    key={gender}
                                    className={`brand-focus-within-gold relative flex items-center justify-center h-12 rounded-2xl border-2 px-4 transition-300 cursor-pointer ${
                                      isSelected
                                        ? "bg-brand-gold-soft border-brand-gold"
                                        : "bg-brand-navy-surface border-brand-control"
                                    }`}
                                  >
                                    <input
                                      type="radio"
                                      value={gender}
                                      {...register("patient_gender")}
                                      className="absolute -z-10 opacity-0"
                                    />
                                    <span
                                      className={`font-semibold transition-300 ${
                                        isSelected
                                          ? "text-brand-gold"
                                          : "text-brand-white"
                                      }`}
                                    >
                                      {gender}
                                    </span>
                                  </label>
                                );
                              })}
                            </div>
                            {errors.patient_gender && (
                              <p
                                role="alert"
                                className="text-sm font-semibold text-brand-danger"
                              >
                                {errors.patient_gender.message}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col gap-4">
                        <h2 className="font-bold text-lg text-brand-white">
                          Proof of Payment
                        </h2>
                        <div className="brand-card-glass flex flex-col py-5 px-4 gap-4">
                          {BANK_DETAILS.map((item) => (
                            <BookingDetailRow
                              key={item.label}
                              label={item.label}
                              value={item.value}
                              icon={item.icon}
                              wrap={Boolean(item.copyValue)}
                              valueClassName="font-bold leading-none text-brand-white text-right text-nowrap"
                              action={
                                item.copyValue ? (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleCopy("bank", item.copyValue!)
                                    }
                                    aria-label={`Copy bank number ${item.value}`}
                                    className="brand-focus-gold rounded-full border border-brand-control bg-brand-navy-surface px-3 py-1 text-xs font-bold text-brand-gold transition-300 shrink-0 cursor-pointer"
                                  >
                                    {copiedField === "bank" ? "Copied" : "Copy"}
                                  </button>
                                ) : undefined
                              }
                            />
                          ))}
                          <div
                            className={`${
                              previewImage ? "" : "brand-focus-within-gold "
                            }relative flex w-full h-[218px] rounded-[20px] shrink-0 overflow-hidden bg-brand-navy-surface`}
                          >
                            {!previewImage && (
                              <div
                                id="Add-Photo"
                                className="absolute flex items-center justify-center rounded-[20px] size-full border-[1.5px] border-dashed border-brand-control bg-brand-navy-surface"
                              >
                                <p className="font-bold text-sm leading-none text-center text-brand-gold">
                                  Add Proof of Payment +
                                </p>
                              </div>
                            )}
                            <input
                              type="file"
                              ref={fileInputRef}
                              accept="image/jpeg,image/png,image/webp"
                              aria-label="Upload proof of payment"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  clearErrors("root");
                                  setValue("proof", file, {
                                    shouldValidate: true,
                                  });
                                  setPreviewImage(
                                    ALLOWED_PROOF_TYPES.includes(file.type)
                                      ? URL.createObjectURL(file)
                                      : null
                                  );
                                }
                              }}
                              className={
                                previewImage
                                  ? "hidden"
                                  : "absolute inset-0 opacity-0 cursor-pointer"
                              }
                            />
                            {previewImage && (
                              <>
                                <img
                                  id="Thumbnail"
                                  src={previewImage}
                                  className="relative size-full object-cover"
                                  alt="Payment proof preview"
                                />
                                <button
                                  type="button"
                                  id="Change-Photo"
                                  onClick={() => fileInputRef.current?.click()}
                                  className="brand-btn brand-btn-navy border-brand-control absolute text-nowrap text-sm transform -translate-x-1/2 left-1/2 bottom-3 z-20"
                                >
                                  Change Image
                                </button>
                              </>
                            )}
                          </div>
                          {errors.proof && (
                            <p
                              role="alert"
                              className="text-sm font-semibold text-brand-danger"
                            >
                              {errors.proof.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {errors.root?.message && (
                        <div
                          role="alert"
                          className="brand-badge-danger rounded-2xl border border-brand-subtle p-4 flex flex-col gap-2 text-sm font-semibold"
                        >
                          <p>{errors.root.message}</p>
                          <Link
                            to={`/customer/doctor/details/${doctor.id}`}
                            className="brand-focus-gold rounded-[4px] font-bold text-brand-gold w-fit"
                          >
                            Choose Another Schedule
                          </Link>
                        </div>
                      )}
                    </div>

                    <div
                      id="Bottom-Bar"
                      className="flex relative w-full h-[104px] mt-5"
                    >
                      <div className="brand-surface-navy-card fixed z-30 bottom-0 w-full max-w-[640px] px-5 py-6 border-t border-brand-subtle">
                        <button
                          type="submit"
                          id="Submit-Btn"
                          disabled={isSubmitting}
                          className="brand-btn brand-btn-primary w-full h-[56px] text-lg"
                        >
                          <span>
                            {isSubmitting
                              ? "Submitting..."
                              : "Submit Payment Proof"}
                          </span>
                          <svg
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            className="size-6 shrink-0"
                            aria-hidden="true"
                          >
                            <path
                              d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                            <path
                              d="M8.5 12H14.5"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                            <path
                              d="M12.5 15L15.5 12L12.5 9"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </form>
                </div>
              </>
            ) : (
              <>
                <div className="flex flex-col flex-1 px-5 gap-6">
                  {(isWaiting || isApproved) && (
                    <BookingSteps
                      currentStep={3}
                      step3Label={isApproved ? "Confirmed" : "Verification"}
                    />
                  )}

                  {statusBanner && (
                    <div id="status" className="w-full">
                      <div
                        id={statusBanner.id}
                        role={statusBanner.isAlert ? "alert" : undefined}
                        className={`${statusBanner.className} rounded-2xl border border-brand-subtle p-4 flex items-center gap-[10px]`}
                      >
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
                            src={doctor.photo}
                            className="size-full object-cover"
                            alt={doctor.name}
                          />
                        </div>
                        <div className="flex flex-col gap-[6px] min-w-0 flex-1">
                          <p className="font-semibold text-brand-white truncate">
                            {doctor.name}
                          </p>
                          <div className="flex items-center gap-1 text-nowrap min-w-0">
                            <img
                              src="/assets/images/icons/stetoscop-grey.svg"
                              className="flex size-5 shrink-0 brand-icon-on-dark"
                              alt=""
                            />
                            <p className="font-semibold text-brand-muted truncate">
                              {doctor.specialist.name}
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
                        <BookingDetailRow
                          label="Booking Code"
                          value={String(order.booking_code ?? order.id)}
                          icon="/assets/images/icons/note-text-grey.svg"
                          wrap
                          valueClassName="font-bold leading-none text-brand-white text-right text-nowrap"
                          action={
                            order.booking_code ? (
                              <button
                                type="button"
                                onClick={() =>
                                  handleCopy("code", order.booking_code!)
                                }
                                aria-label={`Copy booking code ${order.booking_code}`}
                                className="brand-focus-gold rounded-full border border-brand-control bg-brand-navy-surface px-3 py-1 text-xs font-bold text-brand-gold transition-300 shrink-0 cursor-pointer"
                              >
                                {copiedField === "code" ? "Copied" : "Copy"}
                              </button>
                            ) : undefined
                          }
                        />
                        {reviewRows.map((item) => (
                          <BookingDetailRow
                            key={item.label}
                            label={item.label}
                            value={item.value}
                            icon={item.icon}
                          />
                        ))}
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
                            Rp {order.grand_total.toLocaleString("id-ID")}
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
                      <div className="flex items-center gap-3">
                        <div className="flex size-16 rounded-2xl bg-brand-navy-surface border border-white/10 overflow-hidden shrink-0">
                          <img
                            src={doctor.hospital.photo}
                            className="size-full object-cover"
                            alt={doctor.hospital.name}
                          />
                        </div>
                        <div className="flex flex-col gap-[6px] min-w-0 flex-1 overflow-hidden">
                          <p className="font-semibold text-lg text-brand-white truncate">
                            {doctor.hospital.name}
                          </p>
                          <div className="flex items-center gap-1 text-nowrap min-w-0">
                            <img
                              src="/assets/images/icons/location-grey.svg"
                              className="flex size-5 shrink-0 brand-icon-on-dark"
                              alt=""
                            />
                            <p className="font-semibold text-brand-muted truncate">
                              {doctor.hospital.city} (
                              {doctor.hospital.post_code})
                            </p>
                          </div>
                        </div>
                        {sanitizedPhone ? (
                          <a
                            href={`tel:${sanitizedPhone}`}
                            aria-label={`Call ${doctor.hospital.name}`}
                            className="brand-btn-primary brand-focus-gold flex items-center justify-center size-11 rounded-full border border-brand-gold shrink-0 transition-300"
                          >
                            <svg
                              width="22"
                              height="22"
                              viewBox="0 0 24 24"
                              fill="none"
                              className="size-5 shrink-0"
                              aria-hidden="true"
                            >
                              <path
                                d="M21.97 18.33C21.97 18.69 21.89 19.06 21.72 19.42C21.55 19.78 21.33 20.12 21.04 20.44C20.55 20.98 20.01 21.37 19.4 21.62C18.8 21.87 18.15 22 17.45 22C16.43 22 15.34 21.76 14.19 21.27C13.04 20.78 11.89 20.12 10.75 19.29C9.6 18.45 8.51 17.52 7.47 16.49C6.44 15.45 5.51 14.36 4.68 13.22C3.86 12.08 3.2 10.94 2.72 9.81C2.24 8.67 2 7.58 2 6.54C2 5.86 2.12 5.21 2.36 4.61C2.6 4 2.98 3.44 3.51 2.94C4.15 2.31 4.85 2 5.59 2C5.87 2 6.15 2.06 6.4 2.18C6.66 2.3 6.89 2.48 7.07 2.74L9.39 6.01C9.57 6.26 9.7 6.49 9.79 6.71C9.88 6.92 9.93 7.13 9.93 7.32C9.93 7.56 9.86 7.8 9.72 8.03C9.59 8.26 9.4 8.5 9.16 8.74L8.4 9.53C8.29 9.64 8.24 9.77 8.24 9.93C8.24 10.01 8.25 10.08 8.27 10.16C8.3 10.24 8.33 10.3 8.35 10.36C8.53 10.69 8.84 11.12 9.28 11.64C9.73 12.16 10.21 12.69 10.73 13.22C11.27 13.75 11.79 14.24 12.32 14.69C12.84 15.13 13.27 15.43 13.61 15.61C13.66 15.63 13.72 15.66 13.79 15.69C13.87 15.72 13.95 15.73 14.04 15.73C14.21 15.73 14.34 15.67 14.45 15.56L15.21 14.81C15.46 14.56 15.7 14.37 15.93 14.25C16.16 14.11 16.39 14.04 16.64 14.04C16.83 14.04 17.03 14.08 17.25 14.17C17.47 14.26 17.7 14.39 17.95 14.56L21.26 16.91C21.52 17.09 21.7 17.3 21.81 17.55C21.91 17.8 21.97 18.05 21.97 18.33Z"
                                fill="currentColor"
                              />
                            </svg>
                          </a>
                        ) : (
                          <RatingBadge />
                        )}
                      </div>
                      <hr className="border-brand-subtle" />
                      <div className="w-full h-[270px] overflow-hidden rounded-[20px] border border-white/10 bg-brand-navy-surface">
                        <div id="g-mapdisplay" className="size-full">
                          {mapEmbedUrl ? (
                            <iframe
                              title={`Map of ${doctor.hospital.name}`}
                              loading="lazy"
                              className="size-full border-none"
                              src={mapEmbedUrl}
                            />
                          ) : (
                            <a
                              href={getGoogleMapsSearchUrl(doctor.hospital.name)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="brand-focus-gold flex size-full items-center justify-center font-semibold text-sm text-brand-gold"
                            >
                              Open in Google Maps
                            </a>
                          )}
                        </div>
                      </div>
                      <p className="font-medium leading-[1.6em] text-brand-muted">
                        {doctor.hospital.address} {doctor.hospital.post_code}{" "}
                        Indonesia
                      </p>
                    </div>
                  </div>

                  {(order.proof || !isExpired) && (
                    <div className="flex flex-col gap-4">
                      <h2 className="font-bold text-lg text-brand-white">
                        Proof of Payment
                      </h2>
                      <div className="brand-card-glass flex flex-col py-5 px-4 gap-5">
                        <div className="flex flex-col gap-4">
                          {BANK_DETAILS.map((item) => (
                            <BookingDetailRow
                              key={item.label}
                              label={item.label}
                              value={item.value}
                              icon={item.icon}
                            />
                          ))}
                        </div>
                        {order.proof ? (
                          <div className="relative flex w-full h-[218px] rounded-[20px] shrink-0 overflow-hidden border border-white/10 bg-brand-navy-surface">
                            <img
                              id="Thumbnail"
                              src={order.proof}
                              className="relative size-full object-cover"
                              alt="Proof of payment"
                            />
                            <button
                              type="button"
                              onClick={() => setIsPreviewOpen(true)}
                              className="brand-btn brand-btn-navy border-brand-control absolute text-nowrap text-sm transform -translate-x-1/2 left-1/2 bottom-3 z-20"
                            >
                              <span>PREVIEW</span>
                            </button>
                          </div>
                        ) : (
                          <p className="text-sm font-medium text-brand-muted">
                            No payment proof uploaded yet.
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div
                  id="Bottom-Bar"
                  className="flex relative w-full h-[104px] mt-5"
                >
                  <div className="brand-surface-navy-card fixed z-30 bottom-0 w-full max-w-[640px] px-5 py-6 border-t border-brand-subtle">
                    {isExpired || isRejected ? (
                      <Link
                        to={`/customer/doctor/details/${doctor.id}`}
                        className="brand-btn brand-btn-primary w-full h-[56px] text-lg"
                      >
                        Book Again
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

      {isPreviewOpen && order?.proof && (
        <ImagePreviewModal
          isOpen={isPreviewOpen}
          onClose={() => setIsPreviewOpen(false)}
          src={order.proof}
        />
      )}
    </>
  );
}

export default BookingDetails;
