import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { addDays, format } from "date-fns";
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

const WHY_CHOOSE_ITEMS = [
  {
    title: "Guarantee",
    subtitle: "Trusted Doctor",
    icon: (
      <svg
        width="37"
        height="36"
        viewBox="0 0 37 36"
        fill="none"
        className="size-9 shrink-0 text-brand-gold"
        aria-hidden="true"
      >
        <path
          d="M21.7749 3H14.7249C13.1649 3 11.8899 4.26 11.8899 5.82V7.23C11.8899 8.79 13.1499 10.05 14.7099 10.05H21.7749C23.3349 10.05 24.5949 8.79 24.5949 7.23V5.82C24.6099 4.26 23.3349 3 21.7749 3Z"
          fill="currentColor"
        />
        <path
          d="M26.1101 7.22997C26.1101 9.61497 24.1601 11.565 21.7751 11.565H14.7251C12.3401 11.565 10.3901 9.61497 10.3901 7.22997C10.3901 6.38997 9.49006 5.86497 8.74006 6.25497C6.62506 7.37997 5.18506 9.61497 5.18506 12.18V26.295C5.18506 29.985 8.20006 33 11.8901 33H24.6101C28.3001 33 31.3151 29.985 31.3151 26.295V12.18C31.3151 9.61497 29.8751 7.37997 27.7601 6.25497C27.0101 5.86497 26.1101 6.38997 26.1101 7.22997ZM23.2601 19.095L17.2601 25.095C17.0351 25.32 16.7501 25.425 16.4651 25.425C16.1801 25.425 15.8951 25.32 15.6701 25.095L13.4201 22.845C12.9851 22.41 12.9851 21.69 13.4201 21.255C13.8551 20.82 14.5751 20.82 15.0101 21.255L16.4651 22.71L21.6701 17.505C22.1051 17.07 22.8251 17.07 23.2601 17.505C23.6951 17.94 23.6951 18.66 23.2601 19.095Z"
          fill="currentColor"
        />
      </svg>
    ),
  },
  {
    title: "Certification",
    subtitle: "Licensed Doctor",
    icon: (
      <svg
        width="37"
        height="36"
        viewBox="0 0 37 36"
        fill="none"
        className="size-9 shrink-0 text-brand-gold"
        aria-hidden="true"
      >
        <path
          d="M33.0901 16.11L31.0501 13.74C30.6601 13.29 30.3451 12.45 30.3451 11.85V9.29997C30.3451 7.70997 29.0401 6.40497 27.4501 6.40497H24.9001C24.3151 6.40497 23.4601 6.08997 23.0101 5.69997L20.6401 3.65997C19.6051 2.77497 17.9101 2.77497 16.8601 3.65997L14.5051 5.71497C14.0551 6.08997 13.2001 6.40497 12.6151 6.40497H10.0201C8.43007 6.40497 7.12507 7.70997 7.12507 9.29997V11.865C7.12507 12.45 6.81007 13.29 6.43507 13.74L4.41007 16.125C3.54007 17.16 3.54007 18.84 4.41007 19.875L6.43507 22.26C6.81007 22.71 7.12507 23.55 7.12507 24.135V26.7C7.12507 28.29 8.43007 29.595 10.0201 29.595H12.6151C13.2001 29.595 14.0551 29.91 14.5051 30.3L16.8751 32.34C17.9101 33.225 19.6051 33.225 20.6551 32.34L23.0251 30.3C23.4751 29.91 24.3151 29.595 24.9151 29.595H27.4651C29.0551 29.595 30.3601 28.29 30.3601 26.7V24.15C30.3601 23.565 30.6751 22.71 31.0651 22.26L33.1051 19.89C33.9751 18.855 33.9751 17.145 33.0901 16.11ZM24.9901 15.165L17.7451 22.41C17.5351 22.62 17.2501 22.74 16.9501 22.74C16.6501 22.74 16.3651 22.62 16.1551 22.41L12.5251 18.78C12.0901 18.345 12.0901 17.625 12.5251 17.19C12.9601 16.755 13.6801 16.755 14.1151 17.19L16.9501 20.025L23.4001 13.575C23.8351 13.14 24.5551 13.14 24.9901 13.575C25.4251 14.01 25.4251 14.73 24.9901 15.165Z"
          fill="currentColor"
        />
      </svg>
    ),
  },
  {
    title: "Patient Care",
    subtitle: "Personal Care",
    icon: (
      <svg
        width="37"
        height="36"
        viewBox="0 0 37 36"
        fill="none"
        className="size-9 shrink-0 text-brand-gold"
        aria-hidden="true"
      >
        <path
          d="M28.4499 14.865C26.7549 14.865 25.24 15.69 24.295 16.95C23.35 15.69 21.835 14.865 20.14 14.865C17.275 14.865 14.95 17.205 14.95 20.085C14.95 21.195 15.13 22.23 15.43 23.175C16.9 27.84 21.46 30.645 23.71 31.41C24.025 31.515 24.55 31.515 24.865 31.41C27.115 30.645 31.675 27.855 33.145 23.175C33.46 22.215 33.625 21.195 33.625 20.085C33.64 17.205 31.3149 14.865 28.4499 14.865Z"
          fill="currentColor"
        />
        <path
          d="M31.375 12.51C31.375 12.855 31.03 13.08 30.7 12.99C28.675 12.465 26.455 12.9 24.775 14.1C24.445 14.34 23.995 14.34 23.68 14.1C22.495 13.23 21.055 12.75 19.54 12.75C15.67 12.75 12.52 15.915 12.52 19.815C12.52 24.045 14.545 27.21 16.585 29.325C16.69 29.43 16.6 29.61 16.465 29.55C12.37 28.155 3.25 22.365 3.25 12.51C3.25 8.16002 6.745 4.65002 11.065 4.65002C13.63 4.65002 15.895 5.88002 17.32 7.78502C18.76 5.88002 21.025 4.65002 23.575 4.65002C27.88 4.65002 31.375 8.16002 31.375 12.51Z"
          fill="currentColor"
        />
      </svg>
    ),
  },
  {
    title: "Timely Service",
    subtitle: "On-Time Schedule",
    icon: (
      <svg
        width="37"
        height="36"
        viewBox="0 0 37 36"
        fill="none"
        className="size-9 shrink-0 text-brand-gold"
        aria-hidden="true"
      >
        <path
          d="M18.7501 6.97498C11.5801 6.97498 5.74512 12.81 5.74512 19.98C5.74512 27.15 11.5801 33 18.7501 33C25.9201 33 31.7551 27.165 31.7551 19.995C31.7551 12.825 25.9201 6.97498 18.7501 6.97498ZM19.8751 19.5C19.8751 20.115 19.3651 20.625 18.7501 20.625C18.1351 20.625 17.6251 20.115 17.6251 19.5V12C17.6251 11.385 18.1351 10.875 18.7501 10.875C19.3651 10.875 19.8751 11.385 19.8751 12V19.5Z"
          fill="currentColor"
        />
        <path
          d="M23.085 5.175H14.415C13.815 5.175 13.335 4.695 13.335 4.095C13.335 3.495 13.815 3 14.415 3H23.085C23.685 3 24.165 3.48 24.165 4.08C24.165 4.68 23.685 5.175 23.085 5.175Z"
          fill="currentColor"
        />
      </svg>
    ),
  },
];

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

  const hasDoctor = !isLoading && !isError && Boolean(doctor);
  const backTo =
    doctor?.hospital?.id && doctor?.specialist?.id
      ? `/customer/hospital/details/${doctor.hospital.id}/${doctor.specialist.id}`
      : "/";
  const backLabel =
    doctor?.hospital?.id && doctor?.specialist?.id
      ? "Back to Hospital"
      : "Back to Discover";

  const bookingDays = [1, 2, 3].map((offset) => addDays(new Date(), offset));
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

  const activeDate =
    selectedDate && availability?.[selectedDate]?.length ? selectedDate : null;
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
          navigate(`/customer/checkout/${transaction.booking_code}`);
        },
        onError: (error: AxiosError<ApiErrorResponse>) => {
          const { message, errors: fieldErrors } = error.response?.data || {};
          setSelectedTime(null);
          setBookingError(
            fieldErrors?.time_at?.[0] ||
              fieldErrors?.started_at?.[0] ||
              message ||
              "Gagal mengunci jadwal. Silakan coba lagi."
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
          overlay={hasDoctor}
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
            <>
              <div
                id="Thumbnail"
                className="relative flex flex-col w-full h-[622px] overflow-hidden brand-gradient-navy"
              >
                <div className="absolute transform -translate-x-1/2 left-1/2 top-[134px] flex w-[365px] h-[326px] overflow-hidden mx-auto">
                  <img
                    src={doctor.photo}
                    className="size-full object-contain object-top"
                    alt={doctor.name}
                  />
                </div>
                <div className="brand-card-navy relative z-10 flex flex-col min-h-[189px] p-4 gap-4 mx-5 mb-5 mt-auto">
                  <div className="flex items-center gap-[10px]">
                    <div className="flex flex-col gap-[6px] min-w-0 flex-1">
                      <h2 className="font-bold text-xl text-brand-white">
                        {doctor.name}
                      </h2>
                      <div className="flex items-center gap-1 text-nowrap min-w-0">
                        <img
                          src="/assets/images/icons/stetoscop-grey.svg"
                          className="flex size-5 shrink-0 brand-icon-on-dark"
                          alt=""
                        />
                        <p className="font-semibold text-lg text-brand-muted truncate">
                          {doctor.specialist.name}
                        </p>
                      </div>
                    </div>
                    <RatingBadge value="5.0" />
                  </div>
                  <div className="flex items-center rounded-2xl border border-brand-subtle bg-brand-navy p-4 gap-4">
                    <div className="flex flex-col gap-2 items-center text-center w-full">
                      <p className="flex items-center gap-0.5 font-semibold leading-none text-nowrap text-brand-white">
                        <svg
                          width="24"
                          height="25"
                          viewBox="0 0 24 25"
                          fill="none"
                          className="size-5 shrink-0 text-brand-periwinkle-light"
                          aria-hidden="true"
                        >
                          <path
                            d="M21.09 7.48002C20.24 6.54002 18.82 6.07002 16.76 6.07002H16.52V6.03002C16.52 4.35002 16.52 2.27002 12.76 2.27002H11.24C7.47998 2.27002 7.47998 4.36002 7.47998 6.03002V6.08002H7.23998C5.16998 6.08002 3.75998 6.55002 2.90998 7.49002C1.91998 8.59002 1.94998 10.07 2.04998 11.08L2.05998 11.15L2.13743 11.9633C2.1517 12.1131 2.23236 12.2484 2.35825 12.3307C2.59806 12.4877 2.9994 12.7464 3.23998 12.88C3.37998 12.97 3.52998 13.05 3.67998 13.13C5.38998 14.07 7.26998 14.7 9.17998 15.01C9.26998 15.95 9.67998 17.05 11.87 17.05C14.06 17.05 14.49 15.96 14.56 14.99C16.6 14.66 18.57 13.95 20.35 12.91C20.41 12.88 20.45 12.85 20.5 12.82C20.8967 12.5958 21.3083 12.3195 21.6834 12.0489C21.7965 11.9673 21.8687 11.8413 21.8841 11.7028L21.9 11.56L21.95 11.09C21.96 11.03 21.96 10.98 21.97 10.91C22.05 9.90002 22.03 8.52002 21.09 7.48002ZM13.09 14.33C13.09 15.39 13.09 15.55 11.86 15.55C10.63 15.55 10.63 15.36 10.63 14.34V13.08H13.09V14.33ZM8.90998 6.07002V6.03002C8.90998 4.33002 8.90998 3.70002 11.24 3.70002H12.76C15.09 3.70002 15.09 4.34002 15.09 6.03002V6.08002H8.90998V6.07002Z"
                            fill="currentColor"
                          />
                          <path
                            d="M20.8735 14.2344C21.2271 14.0661 21.6344 14.3464 21.599 14.7364L21.24 18.6902C21.03 20.6902 20.21 22.7302 15.81 22.7302H8.19003C3.79003 22.7302 2.97003 20.6902 2.76003 18.7002L2.41932 14.9524C2.38427 14.5669 2.78223 14.287 3.13487 14.4465C4.27428 14.962 6.37742 15.8766 7.6766 16.2169C7.8409 16.2599 7.9738 16.3775 8.04574 16.5314C8.65271 17.8295 9.96914 18.5202 11.87 18.5202C13.7521 18.5202 15.0852 17.8029 15.6942 16.5016C15.7662 16.3476 15.8992 16.2301 16.0636 16.1868C17.4432 15.8238 19.6818 14.8015 20.8735 14.2344Z"
                            fill="currentColor"
                          />
                        </svg>
                        {doctor.yoe} years
                      </p>
                      <p className="font-medium text-sm text-brand-muted leading-none">
                        Experience
                      </p>
                    </div>
                    <div
                      className="flex h-[32px] shrink-0 border border-brand-subtle"
                      aria-hidden="true"
                    />
                    <div className="flex flex-col gap-2 items-center text-center w-full">
                      <p className="flex items-center gap-0.5 font-semibold leading-none text-brand-white">
                        <svg
                          width="24"
                          height="24"
                          viewBox="0 0 24 24"
                          fill="none"
                          className="size-5 shrink-0 text-brand-periwinkle-light"
                          aria-hidden="true"
                        >
                          <path
                            d={
                              doctor.gender === "Male"
                                ? "M22.19 2.21C22.12 2.03 21.97 1.88 21.79 1.81C21.69 1.77 21.6 1.75 21.5 1.75H15C14.59 1.75 14.25 2.09 14.25 2.5C14.25 2.91 14.59 3.25 15 3.25H19.69L15.18 7.77H15.17C13.83 6.66 12.12 6 10.25 6C5.97 6 2.5 9.47 2.5 13.75C2.5 18.03 5.97 21.5 10.25 21.5C14.53 21.5 18 18.03 18 13.75C18 11.88 17.34 10.17 16.23 8.83L20.75 4.31V9C20.75 9.41 21.09 9.75 21.5 9.75C21.91 9.75 22.25 9.41 22.25 9V2.5C22.25 2.4 22.23 2.31 22.19 2.21Z"
                                : "M19 9C19 5.13 15.87 2 12 2C8.13 2 5 5.13 5 9C5 12.62 7.74 15.59 11.25 15.96V18.25H9C8.59 18.25 8.25 18.59 8.25 19C8.25 19.41 8.59 19.75 9 19.75H11.25V22C11.25 22.41 11.59 22.75 12 22.75C12.41 22.75 12.75 22.41 12.75 22V19.75H15C15.41 19.75 15.75 19.41 15.75 19C15.75 18.59 15.41 18.25 15 18.25H12.75V15.96C16.26 15.59 19 12.62 19 9Z"
                            }
                            fill="currentColor"
                          />
                        </svg>
                        {doctor.gender}
                      </p>
                      <p className="font-medium text-sm text-brand-muted leading-none">
                        Gender
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex flex-col w-full py-6 px-5 gap-6">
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
                          {bookingDays.map((date) => {
                            const formattedDate = format(date, "yyyy-MM-dd");
                            const isSelected = activeDate === formattedDate;
                            const isSoldOut = !availability[formattedDate]?.length;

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
                                  {format(date, "dd MMM")}
                                </p>
                                <p
                                  className={`font-semibold text-sm leading-none ${
                                    isSelected
                                      ? "text-brand-white"
                                      : "text-brand-muted"
                                  }`}
                                >
                                  {isSoldOut ? "Soldout" : format(date, "EEE")}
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
                <div className="brand-card-glass flex flex-col p-5 gap-2">
                  <h2 className="font-bold text-lg leading-none text-brand-white">
                    About Doctor
                  </h2>
                  <p className="font-medium leading-[1.6em] text-brand-muted">
                    {doctor.about}
                  </p>
                </div>
                <div className="flex flex-col gap-4">
                  <h2 className="font-bold text-lg text-brand-white">
                    Why Choose Me
                  </h2>
                  <div className="grid grid-cols-2 gap-4">
                    {WHY_CHOOSE_ITEMS.map((item) => (
                      <div
                        key={item.title}
                        className="brand-card-glass flex flex-col items-center text-center py-6 px-4 gap-4"
                      >
                        {item.icon}
                        <div className="flex flex-col gap-0.5">
                          <p className="font-bold text-lg text-brand-white">
                            {item.title}
                          </p>
                          <p className="font-medium text-sm text-brand-muted leading-none">
                            {item.subtitle}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div id="Bottom-Bar" className="flex relative w-full h-[141px] mt-3">
                <div className="brand-surface-navy-card fixed z-30 bottom-0 flex flex-col w-full max-w-[640px] px-5 py-6 border-t border-brand-subtle gap-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1 text-nowrap">
                      <img
                        src="/assets/images/icons/ticket-expired-grey.svg"
                        className="flex size-5 shrink-0 brand-icon-on-dark"
                        alt=""
                      />
                      <p className="font-semibold text-brand-muted leading-none">
                        Price:
                      </p>
                    </div>
                    <p className="font-bold text-xl text-brand-gold">
                      Rp {doctor.specialist.price.toLocaleString("id")}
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
                          : "Continue Payment"}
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
          )}
        </main>
      </div>
    </div>
  );
}

export default CustomerDoctorDetail;
