import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { AxiosError } from "axios";
import { useLookupBooking, useMyOrders } from "../../hooks/useBookings";
import { ApiErrorResponse } from "../../types/types";
import CustomerMenuBar from "../../components/CustomerMenuBar";
import RatingBadge from "../../components/RatingBadge";

const STATUS_BADGE: Record<string, { label: string; className: string }> = {
  Pending: { label: "Pending", className: "brand-badge-periwinkle" },
  Approved: { label: "Approved", className: "brand-badge-success" },
  Waiting: { label: "Waiting", className: "brand-badge-gold" },
  Rejected: { label: "Rejected", className: "brand-badge-danger" },
};

function MyOrders() {
  const navigate = useNavigate();
  const { data: orders, isLoading, isError } = useMyOrders();
  const { mutate: lookupBooking, isPending: isLookingUp } = useLookupBooking();

  const [lookupCode, setLookupCode] = useState("");
  const [lookupPhone, setLookupPhone] = useState("");
  const [lookupError, setLookupError] = useState<string | null>(null);

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookupCode.trim() || !lookupPhone.trim()) return;
    setLookupError(null);

    lookupBooking(
      {
        booking_code: lookupCode.trim().toUpperCase(),
        patient_phone: lookupPhone.trim(),
      },
      {
        onSuccess: (transaction) => {
          navigate(`/booking/${transaction.booking_code}`);
        },
        onError: (error: AxiosError<ApiErrorResponse>) => {
          setLookupError(
            error.response?.data?.message ||
              "Booking tidak ditemukan atau nomor WhatsApp tidak cocok."
          );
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
        <div
          id="Top-Nav"
          className="flex items-center justify-between h-[112px] w-full p-5 pt-8 bg-brand-navy"
        >
          <img
            src="/assets/images/logos/logo-new.svg"
            width={85}
            height={85}
            style={{ width: 85, height: 85 }}
            className="rounded-full shrink-0"
            alt="logo"
          />
          <Link
            to="/"
            className="brand-focus-gold rounded-full border border-brand-control bg-brand-navy-surface py-3 px-4 font-semibold text-sm leading-none text-brand-white shrink-0 transition-300"
          >
            Find Doctor
          </Link>
        </div>
        <main className="flex flex-col flex-1">
          <div className="flex px-5 mt-3">
            <div className="brand-card-glass flex flex-col w-full p-5 gap-4">
              <div className="flex flex-col gap-1">
                <h2 className="font-bold text-lg text-brand-white">
                  Lacak Booking
                </h2>
                <p className="font-medium text-sm text-brand-muted">
                  Buka dari perangkat lain dengan Kode Booking &amp; nomor WhatsApp.
                </p>
              </div>
              <form onSubmit={handleLookup} className="flex flex-col gap-3">
                <input
                  type="text"
                  aria-label="Kode Booking"
                  value={lookupCode}
                  onChange={(e) => {
                    setLookupCode(e.target.value);
                    setLookupError(null);
                  }}
                  placeholder="Kode (BK-...)"
                  required
                  className="brand-input h-12 font-semibold text-sm"
                />
                <input
                  type="tel"
                  aria-label="Nomor WhatsApp"
                  value={lookupPhone}
                  onChange={(e) => {
                    setLookupPhone(e.target.value);
                    setLookupError(null);
                  }}
                  placeholder="No. WhatsApp"
                  required
                  className="brand-input h-12 font-semibold text-sm"
                />
                {lookupError && (
                  <p role="alert" className="text-sm font-semibold text-brand-danger">
                    {lookupError}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={isLookingUp}
                  className="brand-btn brand-btn-primary w-full text-sm"
                >
                  {isLookingUp ? "Mencari..." : "Lacak Pesanan"}
                </button>
              </form>
            </div>
          </div>

          <div className="flex flex-col w-full p-5 gap-4 mb-5 mt-2 flex-1">
            <div className="flex flex-col gap-1">
              <h1 className="font-bold text-2xl text-brand-white">My Orders</h1>
              {!isLoading && !isError && (
                <p className="font-semibold text-sm leading-none text-brand-muted">
                  {orders?.length ?? 0} Total Orders
                </p>
              )}
            </div>

            {isLoading ? (
              <p className="py-6 text-center font-medium text-brand-muted">
                Loading orders...
              </p>
            ) : isError ? (
              <p role="alert" className="py-6 text-center font-medium text-brand-danger">
                Failed to load orders.
              </p>
            ) : orders && orders.length > 0 ? (
              orders.map((order) => {
                const isPendingOrder = order.status === "Pending";
                const isExpiredPending =
                  isPendingOrder &&
                  (!order.expires_at ||
                    new Date(order.expires_at).getTime() <= Date.now());
                const code = order.booking_code ?? String(order.id);
                const statusBadge = isExpiredPending
                  ? { label: "Expired", className: "brand-badge-danger" }
                  : STATUS_BADGE[order.status] ?? {
                      label: order.status,
                      className: "brand-badge-periwinkle",
                    };

                return (
                  <div
                    key={order.id}
                    className="brand-card-glass flex flex-col p-4 gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex size-16 rounded-2xl bg-brand-navy-surface border border-white/10 overflow-hidden shrink-0">
                        <img
                          src={order.doctor.hospital.photo}
                          className="size-full object-cover"
                          alt=""
                        />
                      </div>
                      <div className="flex flex-col gap-[6px] w-full overflow-hidden">
                        <p className="font-semibold text-brand-white truncate">
                          {order.doctor.hospital.name}
                        </p>
                        <div className="flex items-center gap-1 text-nowrap">
                          <img
                            src="/assets/images/icons/location-grey.svg"
                            className="flex size-5 shrink-0 brand-icon-on-dark"
                            alt=""
                          />
                          <p className="font-semibold text-brand-muted truncate">
                            {order.doctor.hospital.city} (
                            {order.doctor.hospital.post_code})
                          </p>
                        </div>
                      </div>
                      <RatingBadge />
                    </div>
                    <hr className="border-brand-subtle" />
                    <div className="flex flex-col gap-4">
                      <div className="flex items-center justify-between gap-3">
                        <p className="flex items-center gap-[6px] font-medium text-brand-muted leading-none shrink-0">
                          <img
                            src="/assets/images/icons/note-text-grey.svg"
                            className="size-5 brand-icon-on-dark"
                            alt=""
                          />
                          Booking Code
                        </p>
                        <p className="font-bold leading-none text-brand-white text-right truncate">
                          {code}
                        </p>
                      </div>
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
                      <div className="flex items-center justify-between gap-3">
                        <p className="flex items-center gap-[6px] font-medium text-brand-muted leading-none shrink-0">
                          <img
                            src="/assets/images/icons/stetoscop-grey.svg"
                            className="size-5 brand-icon-on-dark"
                            alt=""
                          />
                          Specialist
                        </p>
                        <p className="font-bold leading-none text-brand-white text-right truncate">
                          {order.doctor.specialist.name}
                        </p>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <p className="flex items-center gap-[6px] font-medium text-brand-muted leading-none shrink-0">
                          <img
                            src="/assets/images/icons/calendar-2-grey.svg"
                            className="size-5 brand-icon-on-dark"
                            alt=""
                          />
                          Date
                        </p>
                        <p className="font-bold leading-none text-brand-white text-right truncate">
                          {format(new Date(order.started_at), "dd MMMM yyyy")}
                        </p>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <p className="flex items-center gap-[6px] font-medium text-brand-muted leading-none shrink-0">
                          <img
                            src="/assets/images/icons/clock-grey.svg"
                            className="size-5 brand-icon-on-dark"
                            alt=""
                          />
                          Time
                        </p>
                        <p className="font-bold leading-none text-brand-white text-right truncate">
                          {order.time_at}
                        </p>
                      </div>
                    </div>
                    <hr className="border-brand-subtle" />
                    {isPendingOrder && !isExpiredPending ? (
                      <Link
                        to={`/customer/checkout/${code}`}
                        className="brand-btn brand-btn-primary w-full h-[56px] text-lg"
                      >
                        Continue Payment
                      </Link>
                    ) : isExpiredPending ? (
                      <Link
                        to={`/customer/doctor/details/${order.doctor.id}`}
                        className="brand-btn brand-btn-outline w-full h-[56px] text-lg"
                      >
                        Book Again
                      </Link>
                    ) : (
                      <Link
                        to={`/booking/${code}`}
                        className="brand-btn brand-btn-outline w-full h-[56px] text-lg"
                      >
                        View Details
                      </Link>
                    )}
                  </div>
                );
              })
            ) : (
              <div
                id="Empty-State"
                className="brand-card-glass flex flex-col flex-1 items-center justify-center p-5 gap-6"
              >
                <img
                  src="/assets/images/icons/note-remove-grey.svg"
                  className="size-[52px] brand-icon-on-dark"
                  alt=""
                />
                <div className="flex flex-col gap-3 items-center text-center">
                  <p className="font-semibold text-brand-muted text-lg">
                    Oops, you don&apos;t have any data yet
                  </p>
                  <Link
                    to="/"
                    className="brand-btn brand-btn-primary text-sm"
                  >
                    Make Appointment +
                  </Link>
                </div>
              </div>
            )}
          </div>
        </main>
        <CustomerMenuBar active="orders" />
      </div>
    </div>
  );
}

export default MyOrders;
