import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { formatDate } from "../../utils/format";
import { AxiosError } from "axios";
import { useLookupBooking, useMyOrders } from "../../hooks/useBookings";
import { ApiErrorResponse } from "../../types/types";
import CustomerMenuBar from "../../components/CustomerMenuBar";
import RatingBadge from "../../components/RatingBadge";
import BookingDetailRow from "../../components/BookingDetailRow";
import { getOrderStatusBadge, isExpiredPendingOrder } from "../../utils/booking";

function MyOrders() {
  const navigate = useNavigate();
  const { data: orders, isLoading, isError } = useMyOrders();
  const { mutate: lookupBooking, isPending: isLookingUp } = useLookupBooking();

  const [lookupCode, setLookupCode] = useState("");
  const [lookupPhone, setLookupPhone] = useState("");
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [isLookupOpen, setIsLookupOpen] = useState<boolean | null>(null);

  const hasOrders = Boolean(orders && orders.length > 0);
  const showLookup = isLookupOpen ?? (!isLoading && !isError && !hasOrders);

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
              "Booking not found or WhatsApp number does not match."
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
          className="flex items-center gap-3 h-[112px] w-full p-5 pt-8 bg-brand-navy"
        >
          <img
            src="/assets/images/logos/logo-new.svg"
            width={85}
            height={85}
            style={{ width: 64, height: 64 }}
            className="rounded-full shrink-0"
            alt="Janjiloka logo"
          />
          <div className="flex flex-col gap-1 min-w-0">
            <p className="font-bold text-xl leading-none text-brand-white truncate">
              JanjiLoka
            </p>
            <p className="font-semibold text-sm leading-none text-brand-muted truncate">
              My Orders
            </p>
          </div>
        </div>
        <main className="flex flex-col flex-1">
          <div className="flex flex-col w-full p-5 gap-4 mb-5 mt-2 flex-1">
            <div
              className="flex items-center justify-between gap-3"
              style={{ flexWrap: "wrap" }}
            >
              <div className="flex flex-col gap-1">
                <h1 className="font-bold text-2xl text-brand-white">My Orders</h1>
                {!isLoading && !isError && (
                  <p className="font-semibold text-sm leading-none text-brand-muted">
                    {orders?.length ?? 0} Total Orders
                  </p>
                )}
              </div>
              <button
                type="button"
                aria-expanded={showLookup}
                aria-controls="Track-Booking-Panel"
                onClick={() => setIsLookupOpen(!showLookup)}
                className="brand-focus-gold rounded-full border border-brand-control bg-brand-navy-surface py-2 px-4 text-xs font-bold leading-none text-brand-white text-nowrap cursor-pointer transition-300"
              >
                {showLookup ? "Hide Tracker" : "Track Another Device"}
              </button>
            </div>

            {showLookup && (
              <div
                id="Track-Booking-Panel"
                className="brand-card-glass flex flex-col w-full p-5 gap-4"
              >
                <div className="flex flex-col gap-1">
                  <h2 className="font-bold text-lg text-brand-white">
                    Track Booking
                  </h2>
                  <p className="font-medium text-sm text-brand-muted">
                    Open a booking from another device using your Booking Code &amp; WhatsApp number.
                  </p>
                </div>
                <form onSubmit={handleLookup} className="flex flex-col gap-3">
                  <input
                    type="text"
                    aria-label="Booking Code"
                    value={lookupCode}
                    onChange={(e) => {
                      setLookupCode(e.target.value);
                      setLookupError(null);
                    }}
                    placeholder="Booking Code (BK-...)"
                    required
                    className="brand-input h-12 font-semibold text-sm"
                  />
                  <input
                    type="tel"
                    aria-label="WhatsApp Number"
                    value={lookupPhone}
                    onChange={(e) => {
                      setLookupPhone(e.target.value);
                      setLookupError(null);
                    }}
                    placeholder="WhatsApp Number"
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
                    {isLookingUp ? "Searching..." : "Track Order"}
                  </button>
                </form>
              </div>
            )}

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
                const isExpiredPending = isExpiredPendingOrder(order);
                const code = order.booking_code ?? String(order.id);
                const statusBadge = getOrderStatusBadge(order);

                return (
                  <div
                    key={order.id}
                    className="brand-card-glass flex flex-col p-4 gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex size-16 rounded-full bg-brand-navy-surface border border-white/10 overflow-hidden shrink-0">
                        <img
                          src={order.doctor.photo}
                          className="size-full object-cover"
                          alt={order.doctor.name}
                        />
                      </div>
                      <div className="flex flex-col gap-[6px] min-w-0 flex-1 overflow-hidden">
                        <p className="font-semibold text-brand-white truncate">
                          {order.doctor.name}
                        </p>
                        <div className="flex items-center gap-1 text-nowrap min-w-0">
                          <img
                            src="/assets/images/icons/stetoscop-grey.svg"
                            className="flex size-5 shrink-0 brand-icon-on-dark"
                            alt=""
                          />
                          <p className="font-semibold text-brand-muted truncate">
                            {order.doctor.specialist.name}
                          </p>
                        </div>
                      </div>
                      <RatingBadge />
                    </div>
                    <hr className="border-brand-subtle" />
                    <div className="flex flex-col gap-4">
                      <BookingDetailRow
                        label="Hospital"
                        value={`${order.doctor.hospital.name}${
                          order.doctor.hospital.city
                            ? ` · ${order.doctor.hospital.city}`
                            : ""
                        }`}
                        icon="/assets/images/icons/location-grey.svg"
                        valueClassName="font-bold leading-none text-brand-white text-right truncate"
                      />
                      <BookingDetailRow
                        label="Booking Code"
                        value={code}
                        icon="/assets/images/icons/note-text-grey.svg"
                        valueClassName="font-bold leading-none text-brand-white text-right truncate"
                      />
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
                        label="Date"
                        value={formatDate(order.started_at)}
                        icon="/assets/images/icons/calendar-2-grey.svg"
                        valueClassName="font-bold leading-none text-brand-white text-right truncate"
                      />
                      <BookingDetailRow
                        label="Time"
                        value={order.time_at}
                        icon="/assets/images/icons/clock-grey.svg"
                        valueClassName="font-bold leading-none text-brand-white text-right truncate"
                      />
                      <BookingDetailRow
                        label="Grand Total"
                        value={`Rp ${order.grand_total.toLocaleString("id-ID")}`}
                        icon="/assets/images/icons/receipt-text-grey.svg"
                        valueClassName="font-bold leading-none text-brand-gold text-right text-nowrap"
                      />
                    </div>
                    <hr className="border-brand-subtle" />
                    {isPendingOrder && !isExpiredPending ? (
                      <Link
                        to={`/booking/${code}`}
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
                    No bookings on this device yet
                  </p>
                  <Link
                    to="/"
                    className="brand-btn brand-btn-primary text-sm"
                  >
                    Find a Doctor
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
