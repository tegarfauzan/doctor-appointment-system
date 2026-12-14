import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { AxiosError } from "axios";
import { useLookupBooking, useMyOrders } from "../../hooks/useBookings";
import { ApiErrorResponse } from "../../types/types";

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
    <div id="Mobile-Body" className="flex flex-col flex-1 bg-[#dae1e9]">
      <div
        id="Content-Container"
        className="flex flex-col min-h-screen w-full max-w-[640px] mx-auto bg-monday-background"
      >
        <div
          id="Top-Nav"
          className="flex items-center justify-between h-[112px] w-full p-5 pt-8 bg-white"
        >
          <img
            src="/assets/images/logos/logo.svg"
            className="h-[22px]"
            alt="logo"
          />
          <Link
            to="/"
            className="rounded-full bg-monday-blue/10 py-3 px-4 font-semibold text-sm leading-none text-monday-blue shrink-0"
          >
            Find Doctor
          </Link>
        </div>
        <main className="flex flex-col flex-1">
          <div className="flex flex-col w-full p-5 gap-4 bg-white mt-2">
            <div className="flex flex-col gap-1">
              <p className="font-bold text-lg">Lacak Booking</p>
              <p className="font-medium text-sm text-monday-gray">
                Buka dari perangkat lain dengan Kode Booking &amp; nomor WhatsApp.
              </p>
            </div>
            <form onSubmit={handleLookup} className="flex flex-col gap-3">
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={lookupCode}
                  onChange={(e) => {
                    setLookupCode(e.target.value);
                    setLookupError(null);
                  }}
                  placeholder="Kode (BK-...)"
                  required
                  className="w-full h-12 rounded-2xl border border-monday-border px-4 font-semibold text-sm outline-none"
                />
                <input
                  type="tel"
                  value={lookupPhone}
                  onChange={(e) => {
                    setLookupPhone(e.target.value);
                    setLookupError(null);
                  }}
                  placeholder="No. WhatsApp"
                  required
                  className="w-full h-12 rounded-2xl border border-monday-border px-4 font-semibold text-sm outline-none"
                />
              </div>
              {lookupError && (
                <p className="text-sm font-semibold text-monday-red">
                  {lookupError}
                </p>
              )}
              <button
                type="submit"
                disabled={isLookingUp}
                className="flex items-center justify-center w-full h-12 rounded-full px-6 bg-monday-blue font-semibold text-sm text-white disabled:bg-monday-stroke"
              >
                {isLookingUp ? "Mencari..." : "Lacak Pesanan"}
              </button>
            </form>
          </div>

          <div className="flex flex-col w-full p-5 gap-4 bg-white mb-5 mt-2 flex-1">
            <div className="flex flex-col gap-1">
              <p className="font-bold text-2xl">My Orders</p>
              <p className="font-semibold text-sm leading-none text-monday-gray">
                {orders?.length ?? 0} Total Orders
              </p>
            </div>

            {isLoading ? (
              <p className="py-6 text-center font-medium text-monday-gray">
                Loading orders...
              </p>
            ) : isError ? (
              <p className="py-6 text-center font-medium text-monday-red">
                Loading error...
              </p>
            ) : orders && orders.length > 0 ? (
              orders.map((order) => {
                const isPendingOrder = order.status === "Pending";
                const isExpiredPending =
                  isPendingOrder &&
                  (!order.expires_at ||
                    new Date(order.expires_at).getTime() <= Date.now());
                const code = order.booking_code ?? String(order.id);

                return (
                  <div
                    key={order.id}
                    className="flex flex-col rounded-2xl border border-monday-stroke p-4 gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex size-16 rounded-2xl bg-monday-background overflow-hidden shrink-0">
                        <img
                          src={order.doctor.hospital.photo}
                          className="size-full object-cover"
                          alt="icon"
                        />
                      </div>
                      <div className="flex flex-col gap-[6px] w-full overflow-hidden">
                        <p className="font-semibold">
                          {order.doctor.hospital.name}
                        </p>
                        <div className="flex items-center gap-1 text-nowrap">
                          <img
                            src="/assets/images/icons/location-grey.svg"
                            className="flex size-5 shrink-0"
                            alt="icon"
                          />
                          <p className="font-semibold text-monday-gray truncate">
                            {order.doctor.hospital.city} (
                            {order.doctor.hospital.post_code})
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
                    <div className="flex flex-col gap-4">
                      <div className="flex items-center justify-between">
                        <p className="flex items-center gap-[6px] font-medium text-monday-gray leading-none">
                          <img
                            src="/assets/images/icons/note-text-grey.svg"
                            className="size-5"
                            alt="icon"
                          />
                          Booking Code
                        </p>
                        <p className="font-bold leading-none">{code}</p>
                      </div>
                      <div className="flex items-center justify-between">
                        <p className="flex items-center gap-[6px] font-medium text-monday-gray leading-none">
                          <img
                            src="/assets/images/icons/timer-grey.svg"
                            className="size-5"
                            alt="icon"
                          />
                          Status
                        </p>
                        {order.status === "Pending" && !isExpiredPending && (
                          <p className="rounded-[4px] py-[6px] px-2 bg-monday-blue/10 font-bold text-monday-blue">
                            Pending
                          </p>
                        )}
                        {isExpiredPending && (
                          <p className="rounded-[4px] py-[6px] px-2 bg-monday-red/10 font-bold text-monday-red">
                            Expired
                          </p>
                        )}
                        {order.status === "Approved" && (
                          <p className="rounded-[4px] py-[6px] px-2 bg-monday-green/10 font-bold text-monday-green">
                            Approved
                          </p>
                        )}
                        {order.status === "Waiting" && (
                          <p className="rounded-[4px] py-[6px] px-2 bg-monday-orange/10 font-bold text-monday-orange">
                            Waiting
                          </p>
                        )}
                        {order.status === "Rejected" && (
                          <p className="rounded-[4px] py-[6px] px-2 bg-monday-red/10 font-bold text-monday-red">
                            Rejected
                          </p>
                        )}
                      </div>
                      <div className="flex items-center justify-between">
                        <p className="flex items-center gap-[6px] font-medium text-monday-gray leading-none">
                          <img
                            src="/assets/images/icons/stetoscop-grey.svg"
                            className="size-5"
                            alt="icon"
                          />
                          Specialist
                        </p>
                        <p className="font-bold leading-none">
                          {order.doctor.specialist.name}
                        </p>
                      </div>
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
                          {format(new Date(order.started_at), "dd MMMM yyyy")}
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
                    </div>
                    <hr className="border-monday-stroke" />
                    {isPendingOrder && !isExpiredPending ? (
                      <Link
                        to={`/customer/checkout/${code}`}
                        className="flex items-center justify-center w-full h-[56px] rounded-full py-4 px-6 bg-monday-blue"
                      >
                        <span className="font-semibold text-lg leading-none text-white">
                          Continue Payment
                        </span>
                      </Link>
                    ) : isExpiredPending ? (
                      <Link
                        to={`/customer/doctor/details/${order.doctor.id}`}
                        className="flex items-center justify-center w-full h-[56px] rounded-full py-4 px-6 bg-monday-red/10"
                      >
                        <span className="font-semibold text-lg leading-none text-monday-red">
                          Book Again
                        </span>
                      </Link>
                    ) : (
                      <Link
                        to={`/booking/${code}`}
                        className="flex items-center justify-center w-full h-[56px] rounded-full py-4 px-6 bg-monday-blue/10"
                      >
                        <span className="font-semibold text-lg leading-none text-monday-blue">
                          View Details
                        </span>
                      </Link>
                    )}
                  </div>
                );
              })
            ) : (
              <div
                id="Empty-State"
                className="flex flex-col flex-1 items-center justify-center rounded-[20px] p-[10px] gap-8"
              >
                <img
                  src="/assets/images/icons/note-remove-grey.svg"
                  className="size-[52px]"
                  alt="icon"
                />
                <div className="flex flex-col gap-1 items-center text-center">
                  <p className="font-semibold text-monday-gray text-lg">
                    Oops, you don't have any data yet
                  </p>
                  <Link
                    to="/"
                    className="font-bold text-monday-blue leading-none"
                  >
                    Make Appointment +
                  </Link>
                </div>
              </div>
            )}
          </div>
        </main>
        <div id="Menu-Bar" className="flex relative h-[100px] w-full">
          <div className="fixed bottom-0 z-30 h-[100px] w-full max-w-[640px] grid grid-cols-2 bg-white border-t border-monday-stroke">
            <Link to="/" className="group menu">
              <div className="flex flex-col h-full items-center gap-2 pt-6">
                <img
                  src="/assets/images/icons/home-grey-fill-opacity.svg"
                  className="flex size-6 shrink-0 group-[.active]:hidden"
                  alt="icon"
                />
                <img
                  src="/assets/images/icons/home-blue-fill-opacity.svg"
                  className="size-6 shrink-0 hidden group-[.active]:flex"
                  alt="icon"
                />
                <span className="font-semibold leading-none text-monday-gray group-[&.active]:text-monday-blue">
                  Home
                </span>
                <img
                  src="/assets/images/icons/menu-active-icon.svg"
                  className="mt-auto mb-0 mx-auto hidden group-[&.active]:flex"
                  alt="active"
                />
              </div>
            </Link>
            <Link to="/customer/my-orders" className="group menu active">
              <div className="flex flex-col h-full items-center gap-2 pt-6">
                <img
                  src="/assets/images/icons/stickynote-grey-fill-opacity.svg"
                  className="flex size-6 shrink-0 group-[.active]:hidden"
                  alt="icon"
                />
                <img
                  src="/assets/images/icons/stickynote-blue-fill-opacity.svg"
                  className="size-6 shrink-0 hidden group-[.active]:flex"
                  alt="icon"
                />
                <span className="font-semibold leading-none text-monday-gray group-[&.active]:text-monday-blue">
                  Orders
                </span>
                <img
                  src="/assets/images/icons/menu-active-icon.svg"
                  className="mt-auto mb-0 mx-auto hidden group-[&.active]:flex"
                  alt="active"
                />
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MyOrders;
