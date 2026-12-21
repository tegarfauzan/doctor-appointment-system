import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { formatSlotDate } from "../../utils/format";
import { useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { useDoctorAvailability, useFetchDoctor } from "../../hooks/useDoctors";
import {
  getPendingBookingCodeForDoctor,
  useReserveBooking,
} from "../../hooks/useBookings";
import { ApiErrorResponse } from "../../types/types";
import CustomerTopNav from "../../components/CustomerTopNav";
import RatingBadge from "../../components/RatingBadge";
import DoctorMetaStats from "../../components/DoctorMetaStats";
import BookingSteps from "../../components/BookingSteps";
import { calculateBookingTotals } from "../../utils/booking";

function CustomerDoctorDetail() {
  const { doctorId } = useParams<{ doctorId: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const rawDoctorId = Number(doctorId);
  const parsedDoctorId =
    Number.isInteger(rawDoctorId) && rawDoctorId > 0 ? rawDoctorId : 0;

  const {
    data: doctor,
    isLoading,
    isError,
  } = useFetchDoctor(parsedDoctorId);
  const {
    data: availability,
    isLoading: isLoadingAvailability,
    isError: isErrorAvailability,
  } = useDoctorAvailability(parsedDoctorId);
  const { mutate: reserveBooking, isPending: isReserving } = useReserveBooking();

  const backTo =
    doctor?.hospital?.id && doctor?.specialist?.id
      ? `/customer/hospital/details/${doctor.hospital.id}/${doctor.specialist.id}`
      : "/";
  const backLabel =
    doctor?.hospital?.id && doctor?.specialist?.id
      ? "Back to Hospital"
      : "Back to Discover";

  const availableTimes = [
    "10:30",
    "11:30",
    "13:30",
    "14:30",
    "15:30",
    "16:30",
  ];

  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [bookingError, setBookingError] = useState<string | null>(null);

  const firstAvailableDate = availability
    ? Object.keys(availability).find(
        (date) => (availability[date]?.length ?? 0) > 0
      ) ?? null
    : null;
  const activeDate =
    selectedDate && availability?.[selectedDate]?.length
      ? selectedDate
      : firstAvailableDate;
  const activeTime =
    activeDate &&
    selectedTime &&
    availability?.[activeDate]?.includes(selectedTime)
      ? selectedTime
      : null;

  const handleContinue = () => {
    if (!activeDate || !activeTime || !doctor) return;
    setBookingError(null);

    reserveBooking(
      {
        doctor_id: doctor.id,
        started_at: activeDate,
        time_at: activeTime,
        replace_booking_code: getPendingBookingCodeForDoctor(doctor.id) ?? undefined,
      },
      {
        onSuccess: (transaction) => {
          navigate(`/booking/${transaction.booking_code}`);
        },
        onError: (error: AxiosError<ApiErrorResponse>) => {
          const { message, errors: fieldErrors } = error.response?.data || {};
          setSelectedTime(null);
          setBookingError(
            fieldErrors?.time_at?.[0] ||
              fieldErrors?.started_at?.[0] ||
              message ||
              "Failed to lock schedule. Please try again."
          );
          queryClient.invalidateQueries({
            queryKey: ["doctor-availability", doctor.id],
          });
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
          title="Doctor Details"
          backTo={backTo}
          backLabel={backLabel}
          useHistoryBack
        />
        <main className="flex flex-col flex-1">
          {isLoading ? (
            <p className="py-6 px-5 text-center font-medium text-brand-muted">
              Loading doctor details...
            </p>
          ) : isError || !doctor ? (
            <div className="flex flex-col items-center justify-center flex-1 p-5 gap-4 text-center">
              <p role="alert" className="font-semibold text-brand-danger">
                Doctor not found or failed to load.
              </p>
              <Link to="/" className="brand-btn brand-btn-primary text-sm">
                Back to Discover
              </Link>
            </div>
          ) : (
            (() => {
              const { subTotal, taxTotal, grandTotal } = calculateBookingTotals(
                doctor.specialist.price
              );
              return (
                <>
                  <div className="brand-card-glass flex flex-col p-4 gap-4 mx-5">
                    <div className="flex items-center gap-3">
                      <div className="flex size-[72px] rounded-2xl bg-brand-navy-surface border border-white/10 overflow-hidden shrink-0">
                        <img
                          src={doctor.photo}
                          className="size-full object-cover object-top"
                          alt={doctor.name}
                        />
                      </div>
                      <div className="flex flex-col gap-[6px] min-w-0 flex-1">
                        <h2 className="font-bold text-xl text-brand-white truncate">
                          {doctor.name}
                        </h2>
                        <div className="flex items-center gap-1 text-nowrap min-w-0">
                          <img
                            src="/assets/images/icons/stetoscop-grey.svg"
                            className="flex size-5 shrink-0 brand-icon-on-dark"
                            alt=""
                          />
                          <p className="font-semibold text-sm text-brand-muted truncate">
                            {doctor.specialist.name}
                          </p>
                        </div>
                      </div>
                      <RatingBadge value="5.0" />
                    </div>
                    <DoctorMetaStats
                      yoe={doctor.yoe}
                      gender={doctor.gender}
                      boxed
                    />
                  </div>
                  <div className="flex flex-col w-full py-5 px-5 gap-6">
                    <BookingSteps currentStep={1} />
                    <div id="Choose-Date" className="flex flex-col gap-6">
                      {isLoadingAvailability ? (
                        <p className="text-sm font-medium text-brand-muted">
                          Loading schedule...
                        </p>
                      ) : isErrorAvailability || !availability ? (
                        <p
                          role="alert"
                          className="text-sm font-medium text-brand-danger"
                        >
                          Failed to load schedule.
                        </p>
                      ) : (
                        <>
                          <div className="flex flex-col gap-4">
                            <h2 className="font-bold text-brand-white">
                              Choose Date
                            </h2>
                            <div className="grid grid-cols-3 gap-3">
                              {Object.keys(availability).map((formattedDate) => {
                                const { dayMonth, weekday } =
                                  formatSlotDate(formattedDate);
                                const isSelected = activeDate === formattedDate;
                                const isSoldOut =
                                  !availability[formattedDate]?.length;

                                return (
                                  <label
                                    key={formattedDate}
                                    className={`brand-focus-within-gold relative flex flex-col items-center justify-center text-center rounded-xl border-2 py-4 px-2 gap-1 transition-300 ${
                                      isSoldOut
                                        ? "bg-brand-navy-deep border-brand-subtle"
                                        : isSelected
                                          ? "bg-brand-gold-soft border-brand-gold cursor-pointer"
                                          : "bg-brand-navy-surface border-brand-control cursor-pointer"
                                    }`}
                                  >
                                    <input
                                      type="radio"
                                      name="date"
                                      className="absolute -z-10 opacity-0"
                                      checked={isSelected}
                                      disabled={isSoldOut}
                                      onChange={() => {
                                        setSelectedDate(formattedDate);
                                        setSelectedTime(null);
                                        setBookingError(null);
                                      }}
                                    />
                                    <p
                                      className={`font-bold text-lg transition-300 ${
                                        isSoldOut
                                          ? "text-brand-muted"
                                          : isSelected
                                            ? "text-brand-gold"
                                            : "text-brand-white"
                                      }`}
                                    >
                                      {dayMonth}
                                    </p>
                                    <p
                                      className={`font-semibold text-sm leading-none ${
                                        isSelected
                                          ? "text-brand-white"
                                          : "text-brand-muted"
                                      }`}
                                    >
                                      {isSoldOut ? "Soldout" : weekday}
                                    </p>
                                  </label>
                                );
                              })}
                            </div>
                          </div>
                          {activeDate && (
                            <div className="flex flex-col gap-4">
                              <h2 className="font-bold text-brand-white">
                                Choose Time
                              </h2>
                              <div className="grid grid-cols-3 gap-3">
                                {availableTimes.map((time) => {
                                  const isAvailable = Boolean(
                                    availability[activeDate]?.includes(time)
                                  );
                                  const isSelected = activeTime === time;

                                  return (
                                    <label
                                      key={time}
                                      className={`brand-focus-within-gold relative flex flex-col items-center justify-center text-center rounded-xl border-2 py-4 px-2 gap-1 transition-300 ${
                                        !isAvailable
                                          ? "bg-brand-navy-deep border-brand-subtle"
                                          : isSelected
                                            ? "bg-brand-gold-soft border-brand-gold cursor-pointer"
                                            : "bg-brand-navy-surface border-brand-control cursor-pointer"
                                      }`}
                                    >
                                      <input
                                        type="radio"
                                        name="time"
                                        value={time}
                                        className="absolute -z-10 opacity-0"
                                        checked={isSelected}
                                        disabled={!isAvailable}
                                        onChange={() => {
                                          setSelectedTime(time);
                                          setBookingError(null);
                                        }}
                                      />
                                      <div
                                        className={`flex items-center gap-1 transition-300 ${
                                          !isAvailable
                                            ? "text-brand-muted"
                                            : isSelected
                                              ? "text-brand-gold"
                                              : "text-brand-white"
                                        }`}
                                      >
                                        <svg
                                          width="18"
                                          height="18"
                                          viewBox="0 0 18 18"
                                          fill="none"
                                          className="size-[18px] shrink-0"
                                          aria-hidden="true"
                                        >
                                          <path
                                            d="M16.5 9C16.5 13.14 13.14 16.5 9 16.5C4.86 16.5 1.5 13.14 1.5 9C1.5 4.86 4.86 1.5 9 1.5C13.14 1.5 16.5 4.86 16.5 9Z"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                          />
                                          <path
                                            d="M11.7824 11.3853L9.45741 9.99781C9.05241 9.75781 8.72241 9.18031 8.72241 8.70781V5.63281"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                          />
                                        </svg>
                                        <p className="font-bold">{time}</p>
                                      </div>
                                      <p
                                        className={`font-semibold text-sm leading-none transition-300 ${
                                          !isAvailable
                                            ? "text-brand-muted"
                                            : isSelected
                                              ? "text-brand-white"
                                              : "text-brand-success"
                                        }`}
                                      >
                                        {isAvailable ? "Available" : "Soldout"}
                                      </p>
                                    </label>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                          {bookingError && (
                            <div
                              role="alert"
                              className="brand-badge-danger rounded-2xl border border-brand-subtle p-4 text-sm font-semibold"
                            >
                              {bookingError}
                            </div>
                          )}
                        </>
                      )}
                    </div>
                    <Link
                      to={`/customer/hospital/details/${doctor.hospital.id}/${doctor.specialist.id}`}
                      className="brand-focus-gold rounded-[20px]"
                    >
                      <div className="brand-card-glass flex items-center p-4 gap-3">
                        <div className="flex size-16 rounded-2xl bg-brand-navy-surface border border-white/10 overflow-hidden shrink-0">
                          <img
                            src={doctor.hospital.photo}
                            className="size-full object-cover"
                            alt={doctor.hospital.name}
                          />
                        </div>
                        <div className="flex flex-col gap-[6px] min-w-0 flex-1 overflow-hidden">
                          <p className="font-bold text-brand-white truncate">
                            {doctor.hospital.name}
                          </p>
                          <div className="flex items-center gap-1 text-nowrap min-w-0">
                            <img
                              src="/assets/images/icons/location-grey.svg"
                              className="flex size-5 shrink-0 brand-icon-on-dark"
                              alt=""
                            />
                            <p className="font-semibold text-sm text-brand-muted truncate">
                              {doctor.hospital.city} ({doctor.hospital.post_code})
                            </p>
                          </div>
                        </div>
                        <span className="font-bold text-xs text-brand-gold text-nowrap shrink-0">
                          View Hospital
                        </span>
                      </div>
                    </Link>
                    <div className="brand-card-glass flex flex-col p-5 gap-2">
                      <h2 className="font-bold text-lg leading-none text-brand-white">
                        About Doctor
                      </h2>
                      <p className="font-medium leading-[1.6em] text-brand-muted">
                        {doctor.about}
                      </p>
                    </div>
                  </div>
                  <div
                    id="Bottom-Bar"
                    className="flex relative w-full h-[141px] mt-3"
                  >
                    <div className="brand-surface-navy-card fixed z-30 bottom-0 flex flex-col w-full max-w-[640px] px-5 py-6 border-t border-brand-subtle gap-3">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex flex-col gap-0.5 min-w-0">
                          <p className="font-semibold text-sm text-brand-white leading-none">
                            Total (incl. 11% tax)
                          </p>
                          <p className="font-medium text-xs text-brand-muted leading-none">
                            Rp {subTotal.toLocaleString("id-ID")} + Rp{" "}
                            {taxTotal.toLocaleString("id-ID")} tax
                          </p>
                        </div>
                        <p className="font-bold text-xl text-brand-gold text-nowrap">
                          Rp {grandTotal.toLocaleString("id-ID")}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleContinue}
                        disabled={!activeDate || !activeTime || isReserving}
                        className="brand-btn brand-btn-primary w-full h-[56px] text-lg"
                      >
                        <span>
                          {isReserving
                            ? "Locking Slot..."
                            : !activeDate || !activeTime
                              ? "Choose Date & Time"
                              : "Lock Slot & Pay"}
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
                </>
              );
            })()
          )}
        </main>
      </div>
    </div>
  );
}

export default CustomerDoctorDetail;
