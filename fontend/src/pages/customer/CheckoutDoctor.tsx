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
    isPending: isLoadingOrder,
    isError: isOrderError,
  } = useMyOrderDetails(normalizedCode);
  const { mutate: submitGuestBooking, isPending } = useSubmitGuestBooking();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    setValue,
    formState: { errors },
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      patient_name: "",
      patient_phone: "",
    },
  });

  useEffect(() => {
    return () => {
      if (previewImage) {
        URL.revokeObjectURL(previewImage);
      }
    };
  }, [previewImage]);

  const expiresAtMs = order?.expires_at
    ? new Date(order.expires_at).getTime()
    : null;
  const remainingSeconds =
    order?.status === "Pending" && expiresAtMs !== null
      ? Math.max(0, Math.ceil((expiresAtMs - nowMs) / 1000))
      : 0;
  const isExpired = order?.status === "Pending" && remainingSeconds <= 0;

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

  if (!normalizedCode) {
    return (
      <div className="p-6 text-center flex flex-col gap-3 items-center">
        <p className="font-semibold text-monday-red">
          Booking reservation not found.
        </p>
        <div className="flex gap-4">
          <Link to="/customer/my-orders" className="font-bold text-monday-blue">
            My Orders
          </Link>
          <Link to="/" className="font-bold text-monday-blue">
            Browse Doctors
          </Link>
        </div>
      </div>
    );
  }

  if (isLoadingOrder) {
    return (
      <div className="p-6 text-center font-medium text-monday-gray">
        Loading reservation...
      </div>
    );
  }

  if (isOrderError || !order) {
    return (
      <div className="p-6 text-center flex flex-col gap-3 items-center">
        <p className="font-semibold text-monday-red">
          Booking reservation not found.
        </p>
        <Link to="/customer/my-orders" className="font-bold text-monday-blue">
          Go to My Orders
        </Link>
      </div>
    );
  }

  const doctor = order.doctor;
  const minutes = String(Math.floor(remainingSeconds / 60)).padStart(2, "0");
  const seconds = String(remainingSeconds % 60).padStart(2, "0");
  const canSubmit = order.status === "Pending" && !isExpired && !isPending;

  const onSubmit = async (data: CheckoutFormData) => {
    if (order.status !== "Pending" || isExpired || !order.booking_code) return;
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
              message: "Gagal mengirim bukti pembayaran. Silakan coba lagi.",
            });
          }
        },
      }
    );
  };

  return (
    <div id="Mobile-Body" className="flex flex-col flex-1 bg-[#dae1e9]">
      <div
        id="Content-Container"
        className="flex flex-col min-h-screen w-full max-w-[640px] mx-auto bg-monday-background"
      >
        <div id="Top-Nav" className="flex relative w-full h-[128px]">
          <div className="fixed z-30 top-0 w-full max-w-[640px] px-5 pt-8">
            <div className="flex items-center justify-between h-[76px] bg-white rounded-2xl p-4 gap-5 drop-shadow-sm">
              <Link
                to={`/customer/doctor/details/${doctor.id}`}
                className="size-11 flex shrink-0"
              >
                <img
                  src="/assets/images/icons/mobile-back-button.svg"
                  className="size-full"
                  alt="icon"
                />
              </Link>
              <h1 className="font-bold text-lg leading-none text-center">
                Review &amp; Checkout
              </h1>
              <a href="#" className="size-11 flex shrink-0">
                <img
                  src="/assets/images/icons/mobile-more-button.svg"
                  className="size-full"
                  alt="icon"
                />
              </a>
            </div>
          </div>
        </div>
        <main className="flex flex-col flex-1">
          <div className="flex flex-col rounded-2xl border border-monday-stroke p-4 bg-white gap-4 mt-5 mx-5">
            <div className="flex items-center gap-[10px]">
              <div className="flex size-16 rounded-full bg-monday-background overflow-hidden shrink-0">
                <img
                  src={doctor.photo}
                  className="size-full object-cover"
                  alt="icon"
                />
              </div>
              <div className="flex flex-col gap-[6px] w-full">
                <p className="font-semibold">{doctor.name}</p>
                <div className="flex items-center gap-1 text-nowrap">
                  <img
                    src="/assets/images/icons/stetoscop-grey.svg"
                    className="flex size-5 shrink-0"
                    alt="icon"
                  />
                  <p className="font-semibold text-monday-gray leading-none">
                    {doctor.specialist.name}
                  </p>
                </div>
              </div>
              <div className="flex items-center rounded-full w-fit h-fit shrink-0 bg-monday-orange py-[6px] px-[10px] gap-0.5">
                <img
                  src="/assets/images/icons/star-sliced-white.svg"
                  className="flex size-5 shrink-0"
                  alt="icon"
                />
                <p className="font-semibold leading-none text-white">5.0</p>
              </div>
            </div>
            <hr className="border border-monday-stroke" />
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2 items-center text-center shrink-0">
                <p className="flex items-center gap-0.5 font-semibold leading-none text-nowrap">
                  <img
                    src="/assets/images/icons/briefcase-blue-fill.svg"
                    className="size-5"
                    alt="icon"
                  />
                  {doctor.yoe} years
                </p>
                <p className="font-medium text-sm text-monday-gray leading-none">
                  Experience
                </p>
              </div>
              <div className="flex flex-col gap-2 items-center text-center">
                <p className="flex items-center gap-0.5 font-semibold leading-none">
                  <img
                    src={
                      doctor.gender == "Male"
                        ? "/assets/images/icons/man-black-fill.svg"
                        : "/assets/images/icons/woman-black-fill.svg"
                    }
                    className="size-5"
                    alt="icon"
                  />
                  {doctor.gender}
                </p>
                <p className="font-medium text-sm text-monday-gray leading-none">
                  Gender
                </p>
              </div>
            </div>
          </div>

          {order.status === "Pending" && !isExpired && (
            <div className="rounded-2xl border border-monday-orange bg-monday-orange/10 p-4 mx-5 mt-5 text-sm font-semibold text-monday-orange">
              Jadwal dikunci untuk Anda (Kode:{" "}
              <span className="font-bold">{order.booking_code}</span>). Selesaikan transfer dan unggah bukti dalam{" "}
              <span className="font-bold">
                {minutes}:{seconds}
              </span>
              .
            </div>
          )}

          {isExpired && (
            <div className="rounded-2xl bg-monday-red/10 p-4 mx-5 mt-5 flex flex-col gap-2 text-sm font-semibold text-monday-red">
              <p>
                Waktu reservasi 15 menit telah habis dan jadwal dilepas kembali.
              </p>
              <Link
                to={`/customer/doctor/details/${doctor.id}`}
                className="font-bold text-monday-blue"
              >
                Pilih Jadwal Ulang
              </Link>
            </div>
          )}

          {order.status !== "Pending" && (
            <div className="rounded-2xl bg-monday-blue/10 p-4 mx-5 mt-5 flex flex-col gap-2 text-sm font-semibold text-monday-blue">
              <p>Transaksi ini sudah berstatus {order.status}.</p>
              <Link
                to={`/booking/${order.booking_code}`}
                className="font-bold text-monday-blue"
              >
                Lihat Detail Pesanan
              </Link>
            </div>
          )}

          <div
            id="Checkout-Details"
            className="flex flex-col w-full flex-1 p-5 pb-0 gap-4 bg-white mt-5 min-h-[536px]"
          >
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="flex flex-col gap-8"
            >
              <div className="flex flex-col gap-4">
                <p className="font-bold">Patient Details</p>
                <div className="flex flex-col rounded-2xl border border-monday-stroke p-4 gap-4">
                  <div className="flex flex-col gap-2">
                    <label
                      htmlFor="patient_name"
                      className="text-sm font-semibold text-monday-gray"
                    >
                      Full Name
                    </label>
                    <input
                      id="patient_name"
                      type="text"
                      placeholder="Masukkan nama lengkap pasien"
                      disabled={order.status !== "Pending" || isExpired}
                      {...register("patient_name")}
                      className="w-full h-12 rounded-2xl border border-monday-border px-4 font-semibold outline-none"
                    />
                    {errors.patient_name && (
                      <p className="text-sm font-semibold text-monday-red">
                        {errors.patient_name.message}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-col gap-2">
                    <label
                      htmlFor="patient_phone"
                      className="text-sm font-semibold text-monday-gray"
                    >
                      WhatsApp Number
                    </label>
                    <input
                      id="patient_phone"
                      type="tel"
                      placeholder="081234567890"
                      disabled={order.status !== "Pending" || isExpired}
                      {...register("patient_phone")}
                      className="w-full h-12 rounded-2xl border border-monday-border px-4 font-semibold outline-none"
                    />
                    {errors.patient_phone && (
                      <p className="text-sm font-semibold text-monday-red">
                        {errors.patient_phone.message}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-col gap-2">
                    <p className="text-sm font-semibold text-monday-gray">
                      Gender
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                      <label className="group relative flex items-center justify-center h-12 rounded-2xl border border-monday-border px-4 cursor-pointer has-[:checked]:border-monday-blue has-[:checked]:bg-monday-blue/10">
                        <input
                          type="radio"
                          value="Male"
                          disabled={order.status !== "Pending" || isExpired}
                          {...register("patient_gender")}
                          className="absolute opacity-0"
                        />
                        <span className="font-semibold text-monday-gray group-has-[:checked]:text-monday-blue">
                          Male
                        </span>
                      </label>
                      <label className="group relative flex items-center justify-center h-12 rounded-2xl border border-monday-border px-4 cursor-pointer has-[:checked]:border-monday-blue has-[:checked]:bg-monday-blue/10">
                        <input
                          type="radio"
                          value="Female"
                          disabled={order.status !== "Pending" || isExpired}
                          {...register("patient_gender")}
                          className="absolute opacity-0"
                        />
                        <span className="font-semibold text-monday-gray group-has-[:checked]:text-monday-blue">
                          Female
                        </span>
                      </label>
                    </div>
                    {errors.patient_gender && (
                      <p className="text-sm font-semibold text-monday-red">
                        {errors.patient_gender.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-4">
                <p className="font-bold">Booking Details</p>
                <div className="flex flex-col rounded-2xl border border-monday-stroke">
                  <div className="flex items-center gap-4 p-5 px-4">
                    <div className="flex size-16 rounded-2xl bg-monday-background overflow-hidden shrink-0">
                      <img
                        src={doctor.hospital.photo}
                        className="size-full object-cover"
                        alt="icon"
                      />
                    </div>
                    <div className="flex flex-col gap-[6px] w-full overflow-hidden">
                      <p className="font-bold">{doctor.hospital.name}</p>
                      <div className="flex items-center gap-1 text-nowrap">
                        <img
                          src="/assets/images/icons/location-grey.svg"
                          className="flex size-5 shrink-0"
                          alt="icon"
                        />
                        <p className="font-semibold text-monday-gray truncate">
                          {doctor.hospital.city} ({doctor.hospital.post_code})
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center rounded-full w-fit h-fit shrink-0 bg-monday-orange py-[6px] px-[10px] gap-0.5">
                      <img
                        src="/assets/images/icons/star-sliced-white.svg"
                        className="flex size-5 shrink-0"
                        alt="icon"
                      />
                      <p className="font-semibold leading-none text-white">
                        4.8
                      </p>
                    </div>
                  </div>
                  <hr className="border-monday-stroke" />
                  <div className="flex flex-col p-5 px-4 gap-4">
                    <div className="flex items-center justify-between">
                      <p className="flex items-center gap-[6px] font-medium text-monday-gray leading-none">
                        <img
                          src="/assets/images/icons/calendar-2-grey.svg"
                          className="size-5"
                          alt="icon"
                        />
                        Date
                      </p>
                      <p className="font-bold leading-none">
                        {order.started_at
                          ? format(new Date(order.started_at), "dd MMM yyyy")
                          : "-"}
                      </p>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="flex items-center gap-[6px] font-medium text-monday-gray leading-none">
                        <img
                          src="/assets/images/icons/clock-grey.svg"
                          className="size-5"
                          alt="icon"
                        />
                        Time
                      </p>
                      <p className="font-bold leading-none">{order.time_at}</p>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="flex items-center gap-[6px] font-medium text-monday-gray leading-none">
                        <img
                          src="/assets/images/icons/ticket-expired-grey.svg"
                          className="size-5"
                          alt="icon"
                        />
                        Price
                      </p>
                      <p className="font-bold leading-none">
                        Rp {order.sub_total.toLocaleString("id-ID")}
                      </p>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="flex items-center gap-[6px] font-medium text-monday-gray leading-none">
                        <img
                          src="/assets/images/icons/receipt-2-grey.svg"
                          className="size-5"
                          alt="icon"
                        />
                        Tax 11%
                      </p>
                      <p className="font-bold leading-none">
                        Rp {order.tax_total.toLocaleString("id-ID")}
                      </p>
                    </div>
                    <hr className="border-monday-stroke" />
                    <div className="flex items-center justify-between">
                      <p className="flex items-center gap-[6px] font-medium text-monday-gray leading-none">
                        <img
                          src="/assets/images/icons/receipt-text-grey.svg"
                          className="size-5"
                          alt="icon"
                        />
                        Grand Total
                      </p>
                      <p className="font-bold text-lg leading-none text-monday-red">
                        Rp {order.grand_total.toLocaleString("id-ID")}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex flex-col gap-4">
                <p className="font-bold">Proof of Payment</p>
                <div className="flex flex-col rounded-2xl border border-monday-stroke p-5 px-4 gap-4">
                  <div className="flex items-center justify-between">
                    <p className="flex items-center gap-[6px] font-medium text-monday-gray leading-none">
                      <img
                        src="/assets/images/icons/calendar-2-grey.svg"
                        className="size-5"
                        alt="icon"
                      />
                      Bank Name
                    </p>
                    <p className="font-bold leading-none">BWA BANK</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="flex items-center gap-[6px] font-medium text-monday-gray leading-none">
                      <img
                        src="/assets/images/icons/clock-grey.svg"
                        className="size-5"
                        alt="icon"
                      />
                      Bank Account
                    </p>
                    <p className="font-bold leading-none">Bimore Care</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="flex items-center gap-[6px] font-medium text-monday-gray leading-none">
                      <img
                        src="/assets/images/icons/ticket-expired-grey.svg"
                        className="size-5"
                        alt="icon"
                      />
                      Bank Number
                    </p>
                    <p className="font-bold leading-none">555 300 2003</p>
                  </div>
                  <div className="relative flex w-full h-[218px] rounded-[20px] shrink-0 overflow-hidden bg-monday-background">
                    <div
                      id="Add-Photo"
                      onClick={() => fileInputRef.current?.click()}
                      className={`absolute flex items-center justify-center rounded-[20px] size-full border-[1.5px] border-dashed border-monday-blue bg-monday-blue/10 cursor-pointer ${
                        previewImage ? "hidden" : ""
                      }`}
                    >
                      <p className="font-bold text-sm leading-none text-monday-blue text-center">
                        Add Proof of Payment +
                      </p>
                    </div>
                    <input
                      type="file"
                      ref={fileInputRef}
                      accept="image/*"
                      disabled={order.status !== "Pending" || isExpired}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          clearErrors("root");
                          setValue("proof", file, { shouldValidate: true });
                          setPreviewImage(URL.createObjectURL(file));
                        }
                      }}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                    <img
                      id="Thumbnail"
                      src={previewImage ?? "notfound.png"}
                      className={`relative size-full object-cover ${
                        previewImage ? "" : "hidden"
                      }`}
                      alt="proof"
                    />
                    <button
                      type="button"
                      id="Change-Photo"
                      onClick={() => fileInputRef.current?.click()}
                      className={`absolute rounded-full py-4 px-5 bg-monday-black text-nowrap font-bold text-sm text-white h-fit transform -translate-x-1/2 left-1/2 bottom-3 z-20 ${
                        previewImage ? "" : "hidden"
                      }`}
                    >
                      Change Image
                    </button>
                  </div>
                  {errors.proof && (
                    <p className="text-monday-red">{errors.proof.message}</p>
                  )}
                </div>
              </div>
              {errors.root?.message && (
                <div className="rounded-2xl bg-monday-red/10 p-4 flex flex-col gap-2 text-sm font-semibold text-monday-red">
                  <p>{errors.root.message}</p>
                  <Link
                    to={`/customer/doctor/details/${doctor.id}`}
                    className="font-bold text-monday-blue"
                  >
                    Pilih Jadwal Ulang
                  </Link>
                </div>
              )}
              <div
                id="Bottom-Bar"
                className="flex relative w-full h-[104px] -ml-5"
              >
                <div className="fixed z-30 bottom-0 w-full max-w-[640px] px-5 py-6 bg-white border-t border-monday-stroke">
                  <button
                    type="submit"
                    id="Submit-Btn"
                    disabled={!canSubmit}
                    className="flex items-center w-full justify-between rounded-full py-4 px-6 bg-monday-blue disabled:bg-monday-stroke"
                  >
                    <span className="font-semibold text-lg leading-none text-white">
                      {isPending
                        ? "Saving..."
                        : isExpired
                        ? "Reservation Expired"
                        : "Book Now"}
                    </span>
                    <img
                      src="/assets/images/icons/arrow-right-circle-white.svg"
                      className="flex size-6 shrink-0"
                      alt="icon"
                    />
                  </button>
                </div>
              </div>
            </form>
          </div>
        </main>
      </div>
    </div>
  );
}

export default CheckoutDoctor;
