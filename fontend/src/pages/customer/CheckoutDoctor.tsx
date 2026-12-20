import { format } from "date-fns";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  useMyOrderDetails,
  useSubmitGuestBooking,
} from "../../hooks/useBookings";
import { z } from "zod";
import { AxiosError } from "axios";
import { ApiErrorResponse } from "../../types/types";
import { useEffect, useRef, useState } from "react";
import CustomerTopNav from "../../components/CustomerTopNav";
import RatingBadge from "../../components/RatingBadge";
import DoctorMetaStats from "../../components/DoctorMetaStats";
import BookingDetailRow from "../../components/BookingDetailRow";
import BookingSteps from "../../components/BookingSteps";
import { BANK_DETAILS, isExpiredPendingOrder } from "../../utils/booking";

const checkoutSchema = z.object({
  patient_name: z
    .string()
    .trim()
    .min(2, { message: "Full name is required" })
    .max(255),
  patient_phone: z
    .string()
    .trim()
    .min(8, { message: "WhatsApp number is required" })
    .max(25)
    .refine((val) => val.replace(/\D/g, "").length >= 8, {
      message: "WhatsApp number must contain at least 8 digits",
    }),
  patient_gender: z.enum(["Male", "Female"], {
    message: "Please choose gender",
  }),
  proof: z
    .instanceof(File, { message: "Proof of payment is required" })
    .refine((file) => file.size <= 2 * 1024 * 1024, {
      message: "File must be less than 2MB",
    })
    .refine((file) => file.type.startsWith("image/"), {
      message: "Only image files are allowed",
    }),
});

type CheckoutFormData = z.infer<typeof checkoutSchema>;

function CheckoutDoctor() {
  const { bookingCode } = useParams<{ bookingCode?: string }>();
  const normalizedCode = (bookingCode ?? "").trim().toUpperCase();

  const navigate = useNavigate();
  const {
    data: order,
    isLoading: isLoadingOrder,
    isError: isOrderError,
  } = useMyOrderDetails(normalizedCode);
  const { mutate: submitGuestBooking, isPending } = useSubmitGuestBooking();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [copiedBank, setCopiedBank] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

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

  const handleCopyBankNumber = (value: string) => {
    if (!navigator.clipboard?.writeText) return;
    navigator.clipboard
      .writeText(value)
      .then(() => {
        setCopiedBank(true);
        if (copyTimerRef.current !== null) {
          window.clearTimeout(copyTimerRef.current);
        }
        copyTimerRef.current = window.setTimeout(() => {
          setCopiedBank(false);
          copyTimerRef.current = null;
        }, 1500);
      })
      .catch(() => {});
  };

  const expiresAtMs = order?.expires_at
    ? new Date(order.expires_at).getTime()
    : null;
  const remainingSeconds =
    order?.status === "Pending" && expiresAtMs !== null
      ? Math.max(0, Math.ceil((expiresAtMs - nowMs) / 1000))
      : 0;
  const isExpired = order ? isExpiredPendingOrder(order, nowMs) : false;

  useEffect(() => {
    if (order?.status !== "Pending" || !expiresAtMs || Date.now() >= expiresAtMs) {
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

  const doctor = order?.doctor;
  const backTo = doctor
    ? `/customer/doctor/details/${doctor.id}`
    : "/customer/my-orders";
  const backLabel = doctor ? "Back to Doctor" : "Back to My Orders";
  const minutes = String(Math.floor(remainingSeconds / 60)).padStart(2, "0");
  const seconds = String(remainingSeconds % 60).padStart(2, "0");
  const isFormDisabled = !order || order.status !== "Pending" || isExpired;
  const canSubmit = !isFormDisabled && !isPending;

  const onSubmit = async (data: CheckoutFormData) => {
    if (!order || order.status !== "Pending" || isExpired || !order.booking_code) {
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
          navigate(`/booking/${transaction.booking_code}?submitted=1`, {
            replace: true,
          });
        },
        onError: (error: AxiosError<ApiErrorResponse>) => {
          const { message, errors: fieldErrors } = error.response?.data || {};
          (["patient_name", "patient_phone", "patient_gender", "proof"] as const).forEach(
            (field) => {
              if (fieldErrors?.[field]?.[0]) {
                setError(field, {
                  type: "server",
                  message: fieldErrors[field][0],
                });
              }
            }
          );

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

  return (
    <div id="Mobile-Body" className="min-w-0 flex flex-col flex-1 bg-brand-navy-deep">
      <div
        id="Content-Container"
        className="brand-surface-navy flex flex-col min-h-screen w-full max-w-[640px] mx-auto"
      >
        <CustomerTopNav
          title="Review & Checkout"
          backTo={backTo}
          backLabel={backLabel}
        />
        <main className="flex flex-col flex-1">
          {!normalizedCode ? (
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
          ) : isLoadingOrder ? (
            <p className="py-6 px-5 text-center font-medium text-brand-muted">
              Loading reservation...
            </p>
          ) : isOrderError || !order || !doctor ? (
            <div className="flex flex-col items-center justify-center flex-1 p-5 gap-4 text-center">
              <p role="alert" className="font-semibold text-brand-danger">
                Booking reservation not found.
              </p>
              <Link
                to="/customer/my-orders"
                className="brand-btn brand-btn-primary text-sm"
              >
                Go to My Orders
              </Link>
            </div>
          ) : (
            <>
              <div className="px-5 mb-5">
                <BookingSteps currentStep={2} />
              </div>
              <div className="brand-card-glass flex flex-col p-4 gap-4 mx-5">
                <div className="flex items-center gap-[10px]">
                  <div className="flex size-16 rounded-full bg-brand-navy-surface border border-white/10 overflow-hidden shrink-0">
                    <img
                      src={doctor.photo}
                      className="size-full object-cover"
                      alt={doctor.name}
                    />
                  </div>
                  <div className="flex flex-col gap-[6px] min-w-0 flex-1">
                    <p className="font-semibold text-brand-white">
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
                <DoctorMetaStats yoe={doctor.yoe} gender={doctor.gender} />
              </div>

              {order.status === "Pending" && !isExpired && (
                <div className="brand-badge-gold rounded-2xl border border-brand-gold p-4 mx-5 mt-5 text-sm font-semibold">
                  Slot locked for you (Code:{" "}
                  <span className="font-bold text-brand-white">
                    {order.booking_code}
                  </span>
                  ). Complete your bank transfer and upload proof within{" "}
                  <span className="font-bold text-brand-white">
                    {minutes}:{seconds}
                  </span>
                  .
                </div>
              )}

              {isExpired && (
                <div
                  role="alert"
                  className="brand-badge-danger rounded-2xl border border-brand-subtle p-4 mx-5 mt-5 flex flex-col gap-2 text-sm font-semibold"
                >
                  <p>
                    Your 15-minute reservation has expired and the slot has been released.
                  </p>
                  <Link
                    to={`/customer/doctor/details/${doctor.id}`}
                    className="brand-focus-gold rounded-[4px] font-bold text-brand-gold w-fit"
                  >
                    Choose Another Schedule
                  </Link>
                </div>
              )}

              {order.status !== "Pending" && (
                <div className="brand-badge-periwinkle rounded-2xl border border-brand-subtle p-4 mx-5 mt-5 flex flex-col gap-2 text-sm font-semibold">
                  <p>This booking is already {order.status}.</p>
                  <Link
                    to={`/booking/${order.booking_code}`}
                    className="brand-focus-gold rounded-[4px] font-bold text-brand-gold w-fit"
                  >
                    View Order Details
                  </Link>
                </div>
              )}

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
                            disabled={isFormDisabled}
                            aria-invalid={Boolean(errors.patient_name)}
                            {...register("patient_name")}
                            className={`brand-input h-12 font-semibold ${
                              isFormDisabled
                                ? "bg-brand-navy-deep border-brand-subtle text-brand-muted"
                                : ""
                            }`}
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
                            disabled={isFormDisabled}
                            aria-invalid={Boolean(errors.patient_phone)}
                            {...register("patient_phone")}
                            className={`brand-input h-12 font-semibold ${
                              isFormDisabled
                                ? "bg-brand-navy-deep border-brand-subtle text-brand-muted"
                                : ""
                            }`}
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
                                  className={`brand-focus-within-gold relative flex items-center justify-center h-12 rounded-2xl border-2 px-4 transition-300 ${
                                    isFormDisabled
                                      ? "bg-brand-navy-deep border-brand-subtle"
                                      : isSelected
                                        ? "bg-brand-gold-soft border-brand-gold cursor-pointer"
                                        : "bg-brand-navy-surface border-brand-control cursor-pointer"
                                  }`}
                                >
                                  <input
                                    type="radio"
                                    value={gender}
                                    disabled={isFormDisabled}
                                    {...register("patient_gender")}
                                    className="absolute -z-10 opacity-0"
                                  />
                                  <span
                                    className={`font-semibold transition-300 ${
                                      isFormDisabled
                                        ? "text-brand-muted"
                                        : isSelected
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
                        Booking Details
                      </h2>
                      <div className="brand-card-glass flex flex-col">
                        <div className="flex items-center gap-4 py-5 px-4">
                          <div className="flex size-16 rounded-2xl bg-brand-navy-surface border border-white/10 overflow-hidden shrink-0">
                            <img
                              src={doctor.hospital.photo}
                              className="size-full object-cover"
                              alt={doctor.hospital.name}
                            />
                          </div>
                          <div className="flex flex-col gap-[6px] min-w-0 flex-1 overflow-hidden">
                            <p className="font-bold text-brand-white">
                              {doctor.hospital.name}
                            </p>
                            <div className="flex items-center gap-1 text-nowrap">
                              <img
                                src="/assets/images/icons/location-grey.svg"
                                className="flex size-5 shrink-0 brand-icon-on-dark"
                                alt=""
                              />
                              <p className="font-semibold text-brand-muted truncate">
                                {doctor.hospital.city} ({doctor.hospital.post_code})
                              </p>
                            </div>
                          </div>
                          <RatingBadge />
                        </div>
                        <hr className="border-brand-subtle" />
                        <div className="flex flex-col py-5 px-4 gap-4">
                          {[
                            {
                              label: "Date",
                              icon: "/assets/images/icons/calendar-2-grey.svg",
                              value: order.started_at
                                ? format(new Date(order.started_at), "dd MMM yyyy")
                                : "-",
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
                          ].map((item) => (
                            <BookingDetailRow
                              key={item.label}
                              label={item.label}
                              value={item.value}
                              icon={item.icon}
                              valueClassName="font-bold leading-none text-brand-white text-right"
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
                                    handleCopyBankNumber(item.copyValue!)
                                  }
                                  aria-label={`Copy bank number ${item.value}`}
                                  className="brand-focus-gold rounded-full border border-brand-control bg-brand-navy-surface px-3 py-1 text-xs font-bold text-brand-gold transition-300 shrink-0 cursor-pointer"
                                >
                                  {copiedBank ? "Copied" : "Copy"}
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
                              className={`absolute flex items-center justify-center rounded-[20px] size-full border-[1.5px] border-dashed ${
                                isFormDisabled
                                  ? "border-brand-subtle bg-brand-navy-deep"
                                  : "border-brand-control bg-brand-navy-surface"
                              }`}
                            >
                              <p
                                className={`font-bold text-sm leading-none text-center ${
                                  isFormDisabled
                                    ? "text-brand-muted"
                                    : "text-brand-gold"
                                }`}
                              >
                                Add Proof of Payment +
                              </p>
                            </div>
                          )}
                          <input
                            type="file"
                            ref={fileInputRef}
                            accept="image/*"
                            aria-label="Upload proof of payment"
                            disabled={isFormDisabled}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                clearErrors("root");
                                setValue("proof", file, { shouldValidate: true });
                                setPreviewImage(
                                  file.type.startsWith("image/")
                                    ? URL.createObjectURL(file)
                                    : null
                                );
                              }
                            }}
                            className={
                              previewImage
                                ? "hidden"
                                : `absolute inset-0 opacity-0 ${
                                    isFormDisabled ? "" : "cursor-pointer"
                                  }`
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
                                disabled={isFormDisabled}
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
                        disabled={!canSubmit}
                        className="brand-btn brand-btn-primary w-full h-[56px] text-lg"
                      >
                        <span>
                          {isPending
                            ? "Saving..."
                            : isExpired
                              ? "Reservation Expired"
                              : "Book Now"}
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
          )}
        </main>
      </div>
    </div>
  );
}

export default CheckoutDoctor;
