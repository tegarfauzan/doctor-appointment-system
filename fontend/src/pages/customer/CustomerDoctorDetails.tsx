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

function CustomerDoctorDetail() {
  const { doctorId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: doctor, isPending, isError } = useFetchDoctor(Number(doctorId));
  const { data: availability, isPending: isLoadingAvailability } =
    useDoctorAvailability(Number(doctorId));
  const { mutate: reserveBooking, isPending: isReserving } = useReserveBooking();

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

  const handleContinue = () => {
    if (!selectedDate || !selectedTime || !doctor) return;
    setBookingError(null);

    reserveBooking(
      {
        doctor_id: doctor.id,
        started_at: selectedDate,
        time_at: selectedTime,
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

  if (isPending) {
    return <div className="text-center mt-10">Loading...</div>;
  }

  if (isError || !doctor) {
    return <div className="text-center mt-10 text-red-500">Doctor not found</div>;
  }

  return (
    <div id="Mobile-Body" className="flex flex-col flex-1 bg-[#dae1e9]">
  <div
    id="Content-Container"
    className="flex flex-col min-h-screen w-full max-w-[640px] mx-auto bg-monday-background"
  >
    <div id="Top-Nav" className="flex relative w-full">
      <div className="fixed z-30 top-0 w-full max-w-[640px] px-5 pt-8">
        <div className="flex items-center justify-between h-[76px] bg-white rounded-2xl p-4 gap-5 drop-shadow-sm">
          <Link to={`/customer/hospital/details/${doctor.hospital.id}/${doctor.specialist.id}`}
            className="size-11 flex shrink-0"
          >
            <img
              src="/assets/images/icons/mobile-back-button.svg"
              className="size-full"
              alt="icon"
            />
          </Link>
          <h1 className="font-bold text-lg leading-none text-center">
            Doctor Details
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
    <main className="flex flex-col flex-1 bg-white">
      <div
        id="Thumbnail"
        className="flex flex-col w-full h-[622px] overflow-hidden bg-monday-background"
      >
        <div className="absolute transform -translate-x-1/2 left-1/2 top-[134px] flex w-[365px] h-[326px] overflow-hidden mx-auto">
          <img
            src={doctor.photo}
            className="size-full object-contain object-top"
            alt=""
          />
        </div>
        <div className="relative flex flex-col min-h-[189px] rounded-2xl border border-monday-stroke p-4 bg-white gap-4 mx-5 mb-5 mt-auto">
          <div className="flex items-center gap-[10px]">
            <div className="flex flex-col gap-[6px] w-full">
              <p className="font-bold text-xl">{doctor.name}</p>
              <div className="flex items-center gap-1 text-nowrap">
                <img
                  src="/assets/images/icons/stetoscop-grey.svg"
                  className="flex size-5 shrink-0"
                  alt="icon"
                />
                <p className="font-semibold text-lg text-monday-gray leading-none">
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
          <div className="flex items-center rounded-2xl border border-monday-stroke p-4 gap-4">
            <div className="flex flex-col gap-2 items-center text-center w-full">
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
            <div className="flex h-[32px] shrink-0 border border-monday-stroke" />
            <div className="flex flex-col gap-2 items-center text-center w-full">
              <p className="flex items-center gap-0.5 font-semibold leading-none">
                <img
                  src={`${
                    doctor.gender == "Male"
                      ? "/assets/images/icons/man-black-fill.svg"
                      : "/assets/images/icons/woman-black-fill.svg "
                  }`}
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
      </div>
      <div className="flex flex-col w-full py-6 px-5 bg-white gap-8">
        <div id="Choose-Date" className="flex flex-col gap-6">
          {isLoadingAvailability ? (
            <p className="text-sm font-medium text-monday-gray">
              Loading schedule...
            </p>
          ) : !availability ? (
            <p className="text-sm font-medium text-monday-red">
              Failed to load schedule.
            </p>
          ) : (
            <>
              <div className="peer/date flex flex-col gap-4">
                <p className="font-bold">Choose Date</p>
                <div className="grid grid-cols-3 gap-4">
                  {bookingDays.map((date) => {
                    const formattedDate = format(date, "yyyy-MM-dd");
                    const isSoldOut =
                      availability[formattedDate] &&
                      Object.values(availability[formattedDate]).every(
                        (slot) => !slot
                      );

                    return (
                      <label
                        key={formattedDate}
                        className="group relative flex flex-col items-center justify-center text-center rounded-xl ring-[1.5px] ring-monday-stroke p-4 gap-1 has-[:checked]:ring-2 has-[:checked]:ring-monday-blue has-[:checked]:bg-monday-blue/10 has-[:disabled]:bg-monday-stroke transition-300"
                      >
                        <input
                          type="radio"
                          name="date"
                          className="absolute -z-10"
                          checked={selectedDate === formattedDate}
                          disabled={isSoldOut}
                          onChange={() => {
                            setSelectedDate(formattedDate);
                            setSelectedTime(null);
                            setBookingError(null);
                          }}
                        />
                        <p className="font-bold text-lg group-has-[:checked]:text-monday-blue transition-300">
                          {format(date, "dd MMM")}
                        </p>
                        <p className="font-semibold text-sm text-monday-gray leading-none">
                          {format(date, "EEE")}
                        </p>
                      </label>
                    );
                  })}
                </div>
              </div>
              <div className="peer/time peer-has-[:checked]/date:flex hidden flex-col gap-4">
                <p className="font-bold">Choose Time</p>
                <div className="grid grid-cols-3 gap-4">
                  {availableTimes.map((time) => {
                    const isAvailable =
                      availability[selectedDate || ""]?.includes(time);

                    return (
                      <label
                        key={time}
                        className="group relative flex flex-col items-center justify-center text-center rounded-xl ring-[1.5px] ring-monday-stroke p-4 gap-1 has-[:checked]:ring-2 has-[:checked]:ring-monday-blue has-[:checked]:bg-monday-blue/10 has-[:disabled]:bg-monday-stroke transition-300"
                      >
                        <input
                          type="radio"
                          name="time"
                          value={time}
                          className="absolute -z-10"
                          checked={selectedTime === time}
                          disabled={!isAvailable}
                          onChange={() => {
                            setSelectedTime(time);
                            setBookingError(null);
                          }}
                        />
                        <div className="flex items-center gap-1">
                          <div className="relative flex size-[18px] shrink-0">
                            <img
                              src="/assets/images/icons/clock-blue-thick.svg"
                              className="absolute size-full object-contain opacity-0 group-has-[:checked]:opacity-100 transition-300"
                              alt="icon"
                            />
                            <img
                              src="/assets/images/icons/clock-black-thick.svg"
                              className="absolute size-full object-contain opacity-100 group-has-[:checked]:opacity-0 transition-300"
                              alt="icon"
                            />
                          </div>
                          <p className="font-bold group-has-[:checked]:text-monday-blue transition-300">
                            {time}
                          </p>
                        </div>
                        <p
                          className={`font-semibold text-sm leading-none ${
                            isAvailable
                              ? "text-monday-blue group-has-[:checked]:text-monday-gray"
                              : "text-monday-gray"
                          } transition-300`}
                        >
                          {isAvailable ? "Available" : "Soldout"}
                        </p>
                      </label>
                    );
                  })}
                </div>
              </div>
              {bookingError && (
                <div className="rounded-2xl bg-monday-red/10 p-4 text-sm font-semibold text-monday-red">
                  {bookingError}
                </div>
              )}
            </>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <p className="font-bold leading-none">About Doctor</p>
          <p className="font-medium leading-[1.6em] text-monday-gray">
            {doctor.about}
          </p>
        </div>
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold">Why Choose Me</h2>
            <a
              href="#"
              className="rounded-full border border-monday-stroke py-3 px-4 font-bold text-xs leading-none text-monday-gray"
            >
              VIEW ALL
            </a>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="card flex flex-col items-center text-center rounded-2xl border border-monday-orange py-6 px-4 bg-monday-orange/10 gap-4">
              <img
                src="/assets/images/icons/clipboard-tick-orange.svg"
                className="flex size-9 shrink-0"
                alt="icon"
              />
              <div className="flex flex-col gap-0.5">
                <p className="font-bold text-lg text-monday-orange">
                  Guarantee
                </p>
                <p className="font-medium text-sm text-monday-orange leading-none">
                  Trusted Doctor
                </p>
              </div>
            </div>
            <div className="card flex flex-col items-center text-center rounded-2xl border border-monday-cyan py-6 px-4 bg-monday-cyan/10 gap-4">
              <img
                src="/assets/images/icons/verify-cyan-fill.svg"
                className="flex size-9 shrink-0"
                alt="icon"
              />
              <div className="flex flex-col gap-0.5">
                <p className="font-bold text-lg text-monday-cyan">
                  Certification
                </p>
                <p className="font-medium text-sm text-monday-cyan leading-none">
                  Licensed Doctor
                </p>
              </div>
            </div>
            <div className="card flex flex-col items-center text-center rounded-2xl border border-monday-light-green py-6 px-4 bg-monday-light-green/10 gap-4">
              <img
                src="/assets/images/icons/lovely-light-green-fill.svg"
                className="flex size-9 shrink-0"
                alt="icon"
              />
              <div className="flex flex-col gap-0.5">
                <p className="font-bold text-lg text-monday-light-green">
                  Patient Care
                </p>
                <p className="font-medium text-sm text-monday-light-green leading-none">
                  Personal Care
                </p>
              </div>
            </div>
            <div className="card flex flex-col items-center text-center rounded-2xl border border-monday-purple py-6 px-4 bg-monday-purple/10 gap-4">
              <img
                src="/assets/images/icons/timer-purple-fill.svg"
                className="flex size-9 shrink-0"
                alt="icon"
              />
              <div className="flex flex-col gap-0.5">
                <p className="font-bold text-lg text-monday-purple">
                  Timely Service
                </p>
                <p className="font-medium text-sm text-monday-purple leading-none">
                  On-Time Schedule
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div id="Bottom-Bar" className="flex relative w-full h-[141px] mt-3">
        <div className="fixed z-30 bottom-0 flex flex-col w-full max-w-[640px] px-5 py-6 bg-white border-t border-monday-stroke gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1 text-nowrap">
              <img
                src="/assets/images/icons/ticket-expired-grey.svg"
                className="flex size-5 shrink-0"
                alt="icon"
              />
              <p className="font-semibold text-monday-gray leading-none">
                Price:
              </p>
            </div>
            <p className="font-bold text-xl text-monday-red">Rp {doctor.specialist.price.toLocaleString('id')}</p>
          </div>
          <button
            type="button"
            onClick={handleContinue}
            disabled={!selectedDate || !selectedTime || isReserving}
            className="flex items-center w-full justify-between rounded-full py-4 px-6 bg-monday-blue disabled:bg-monday-stroke"
          >
            <span className="font-semibold text-lg leading-none text-white">
              {isReserving
                ? "Locking Slot..."
                : !selectedDate || !selectedTime
                ? "Choose Date & Time"
                : "Continue Payment"}
            </span>
            <img
              src="/assets/images/icons/arrow-right-circle-white.svg"
              className="flex size-6 shrink-0"
              alt="icon"
            />
          </button>
        </div>
      </div>
    </main>
  </div>
</div>

  );
}

export default CustomerDoctorDetail;
