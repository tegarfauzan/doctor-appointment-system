import { useState } from "react";
import { useFetchSpecialists } from "../../hooks/useSpecialists";
import { useFetchDoctors } from "../../hooks/useDoctors";
import { useFetchHospitals } from "../../hooks/useHospitals";
import { useMyOrders } from "../../hooks/useBookings";
import { isExpiredPendingOrder } from "../../utils/booking";
import { Link } from "react-router-dom";
import { SwiperSlide, Swiper } from "swiper/react";
import SpecialistCard from "../../components/SpecialistCard";
import CustomerMenuBar from "../../components/CustomerMenuBar";
import RatingBadge from "../../components/RatingBadge";

function DiscoverPage() {
  const [searchQuery, setSearchQuery] = useState("");

  const { data: specialists, isLoading: isLoadingSpecialists } =
    useFetchSpecialists();
  const { data: doctors, isLoading: isLoadingDoctors } = useFetchDoctors();
  const { data: hospitals, isLoading: isLoadingHospitals } = useFetchHospitals();
  const { data: orders } = useMyOrders();

  const activePendingOrder = orders?.find(
    (order) => order.status === "Pending" && !isExpiredPendingOrder(order)
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredSpecialists = specialists?.filter(
    (specialist) =>
      !normalizedQuery ||
      specialist.name.toLowerCase().includes(normalizedQuery)
  );
  const filteredDoctors = doctors?.filter(
    (doctor) =>
      !normalizedQuery ||
      doctor.name.toLowerCase().includes(normalizedQuery) ||
      doctor.specialist.name.toLowerCase().includes(normalizedQuery) ||
      doctor.hospital.name.toLowerCase().includes(normalizedQuery) ||
      doctor.hospital.city.toLowerCase().includes(normalizedQuery)
  );
  const filteredHospitals = hospitals?.filter(
    (hospital) =>
      !normalizedQuery ||
      hospital.name.toLowerCase().includes(normalizedQuery) ||
      hospital.city.toLowerCase().includes(normalizedQuery)
  );

  const isCatalogLoading =
    isLoadingSpecialists || isLoadingDoctors || isLoadingHospitals;
  const hasAnySearchMatch =
    Boolean(filteredSpecialists?.length) ||
    Boolean(filteredDoctors?.length) ||
    Boolean(filteredHospitals?.length);
  const showEmptySearchState =
    Boolean(normalizedQuery) && !isCatalogLoading && !hasAnySearchMatch;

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
            alt="Bimore Care logo"
          />
          <div className="flex flex-col gap-1 min-w-0">
            <p className="font-bold text-xl leading-none text-brand-white truncate">
              Bimore Care
            </p>
            <p className="font-semibold text-sm leading-none text-brand-muted truncate">
              Doctor Appointment
            </p>
          </div>
        </div>
        <main className="flex flex-col flex-1">
          <div className="flex px-5 mt-3">
            <div className="brand-card-glass border-brand-control brand-focus-within-gold flex items-center gap-3 w-full h-12 px-4">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                className="size-5 shrink-0 text-brand-muted"
                aria-hidden="true"
              >
                <path
                  d="M11 20C15.9706 20 20 15.9706 20 11C20 6.02944 15.9706 2 11 2C6.02944 2 2 6.02944 2 11C2 15.9706 6.02944 20 11 20Z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M18.9299 20.6898C19.4599 22.2898 20.6699 22.4498 21.5999 21.0498C22.4499 19.7698 21.8899 18.7198 20.3499 18.7198C19.2099 18.7098 18.5699 19.5998 18.9299 20.6898Z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search doctors, specialists, or hospitals..."
                className="w-full bg-brand-transparent font-semibold text-sm text-brand-white outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="brand-focus-gold rounded-[4px] text-xs font-bold text-brand-muted shrink-0 cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {activePendingOrder?.booking_code && (
            <div
              className="brand-badge-gold rounded-2xl border border-brand-gold p-4 mx-5 mt-3 flex items-center justify-between gap-3"
              style={{ flexWrap: "wrap" }}
            >
              <div className="flex flex-col gap-1 min-w-0">
                <p className="text-xs font-bold leading-none text-brand-gold">
                  Unpaid Reservation · {activePendingOrder.booking_code}
                </p>
                {activePendingOrder.doctor?.name && (
                  <p className="text-sm font-semibold leading-tight text-brand-white truncate">
                    {activePendingOrder.doctor.name}
                  </p>
                )}
              </div>
              <Link
                to={`/customer/checkout/${activePendingOrder.booking_code}`}
                className="brand-btn brand-btn-primary text-xs font-bold text-nowrap"
              >
                Resume Payment
              </Link>
            </div>
          )}

          {!normalizedQuery && (
            <div className="flex py-6 px-5">
              <div className="brand-card-glass brand-gradient-navy flex flex-col w-full p-6 gap-4">
                <span className="brand-badge brand-badge-gold w-fit">
                  Trusted Medical Care
                </span>
                <div className="flex flex-col gap-2">
                  <h1 className="font-bold text-2xl leading-tight text-brand-white">
                    Book Specialist Doctors in Minutes
                  </h1>
                  <p className="text-sm font-medium text-brand-muted leading-[1.6em]">
                    Choose a specialist or hospital, reserve your slot for 15 minutes, and track your visit easily.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    document
                      .getElementById("Browse-Specialist")
                      ?.scrollIntoView({ behavior: "smooth" })
                  }
                  className="brand-btn brand-btn-primary w-fit text-sm font-bold"
                >
                  Choose a Specialist
                </button>
              </div>
            </div>
          )}

          {showEmptySearchState ? (
            <div className="brand-card-glass flex flex-col items-center text-center mx-5 mt-5 p-5 gap-4">
              <p className="text-sm font-semibold text-brand-muted">
                No matching specialists, doctors, or hospitals found.
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="brand-btn brand-btn-primary text-sm"
              >
                Clear Search
              </button>
            </div>
          ) : (
            <>
              {(!normalizedQuery ||
                Boolean(filteredSpecialists && filteredSpecialists.length > 0)) && (
                <div
                  id="Browse-Specialist"
                  className="flex flex-col w-full p-5 gap-4"
                >
                  <div className="flex flex-col gap-1">
                    <h2 className="font-bold text-lg text-brand-white">
                      Browse Specialist
                    </h2>
                    <p className="font-semibold text-sm text-brand-muted leading-none">
                      Find Our Expert Doctors
                    </p>
                  </div>
                  {filteredSpecialists && filteredSpecialists.length > 0 && (
                    <div className="grid grid-cols-2 gap-4">
                      {filteredSpecialists.map((specialist, index) => (
                        <SpecialistCard
                          key={specialist.id}
                          specialist={specialist}
                          lazy={index >= 4}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {(!normalizedQuery ||
                Boolean(filteredDoctors && filteredDoctors.length > 0)) && (
                <div
                  id="Our-Doctor"
                  className="flex flex-col w-full py-5 gap-4 mt-3"
                >
                  <div className="flex flex-col gap-1 px-5">
                    <h2 className="font-bold text-lg text-brand-white">
                      Our Great Doctors
                    </h2>
                    <p className="font-semibold text-sm text-brand-muted leading-none">
                      Make Appointment
                    </p>
                  </div>
                  {filteredDoctors && filteredDoctors.length > 0 && (
                    <div className="swiper w-full">
                      <Swiper
                        className="swiper-wrapper w-full"
                        direction="horizontal"
                        spaceBetween={20}
                        slidesPerView="auto"
                        slidesOffsetAfter={20}
                        slidesOffsetBefore={20}
                      >
                        {filteredDoctors.map((doctor) => (
                          <SwiperSlide
                            key={doctor.id}
                            className="swiper-slide !w-fit"
                          >
                            <Link
                              to={`/customer/doctor/details/${doctor.id}`}
                              className="flex brand-focus-gold rounded-2xl"
                            >
                              <div className="brand-card-glass flex flex-col overflow-hidden w-[300px] shrink-0">
                                <div className="relative flex w-full h-[180px] bg-brand-navy-surface overflow-hidden">
                                  <img
                                    src={doctor.photo}
                                    className="size-full object-cover"
                                    alt={doctor.name}
                                    loading="lazy"
                                  />
                                  <img
                                    src="/assets/images/icons/available.svg"
                                    className="w-[100px] absolute top-4 left-4"
                                    alt="Available"
                                  />
                                </div>
                                <div className="flex items-center justify-between py-3 px-4 bg-white/10 border-t border-white/10">
                                  <p className="font-bold leading-none text-brand-white overflow-hidden truncate">
                                    {doctor.hospital.name}
                                  </p>
                                  <img
                                    src="/assets/images/icons/hospital-white-fill.svg"
                                    className="flex size-5 shrink-0"
                                    alt=""
                                  />
                                </div>
                                <div className="flex items-center justify-between py-5 px-4">
                                  <div className="flex flex-col gap-[6px]">
                                    <p className="font-semibold text-lg text-brand-white w-[190px] overflow-hidden truncate">
                                      {doctor.name}
                                    </p>
                                    <div className="flex items-center gap-1 text-nowrap">
                                      <img
                                        src="/assets/images/icons/stetoscop-grey.svg"
                                        className="flex size-5 shrink-0 brand-icon-on-dark"
                                        alt=""
                                      />
                                      <p className="font-semibold text-brand-muted leading-none">
                                        {doctor.specialist.name}
                                      </p>
                                    </div>
                                  </div>
                                  <RatingBadge />
                                </div>
                              </div>
                            </Link>
                          </SwiperSlide>
                        ))}
                      </Swiper>
                    </div>
                  )}
                </div>
              )}

              {(!normalizedQuery ||
                Boolean(filteredHospitals && filteredHospitals.length > 0)) && (
                <div
                  id="Partner-Hospitals"
                  className="flex flex-col w-full py-5 gap-4 mt-3 mb-5"
                >
                  <div className="flex flex-col gap-1 px-5">
                    <h2 className="font-bold text-lg text-brand-white">
                      Partner Hospitals
                    </h2>
                    <p className="font-semibold text-sm text-brand-muted leading-none">
                      Browse by Location
                    </p>
                  </div>
                  {filteredHospitals && filteredHospitals.length > 0 && (
                    <div className="swiper w-full">
                      <Swiper
                        className="swiper-wrapper w-full"
                        direction="horizontal"
                        spaceBetween={20}
                        slidesPerView="auto"
                        slidesOffsetAfter={20}
                        slidesOffsetBefore={20}
                      >
                        {filteredHospitals.map((hospital) => (
                          <SwiperSlide
                            key={hospital.id}
                            className="swiper-slide !w-fit"
                          >
                            <Link
                              to={`/customer/hospital/details/${hospital.id}`}
                              className="flex brand-focus-gold rounded-2xl"
                            >
                              <div className="brand-card-glass flex flex-col overflow-hidden w-[220px] shrink-0">
                                <div className="relative flex w-full h-[180px] bg-brand-navy-surface overflow-hidden">
                                  <img
                                    src={hospital.photo}
                                    className="size-full object-cover"
                                    alt={hospital.name}
                                    loading="lazy"
                                  />
                                </div>
                                <div className="flex flex-col gap-2 py-5 px-4">
                                  <p className="font-semibold text-brand-white w-[188px] overflow-hidden truncate">
                                    {hospital.name}
                                  </p>
                                  <div className="flex items-center gap-1 text-nowrap min-w-0">
                                    <img
                                      src="/assets/images/icons/location-grey.svg"
                                      className="flex size-5 shrink-0 brand-icon-on-dark"
                                      alt=""
                                    />
                                    <p className="font-semibold text-brand-muted truncate">
                                      {hospital.city}
                                    </p>
                                  </div>
                                  <div className="flex items-center gap-1 text-nowrap min-w-0">
                                    <img
                                      src="/assets/images/icons/profile-2user-grey.svg"
                                      className="flex size-5 shrink-0 brand-icon-on-dark"
                                      alt=""
                                    />
                                    <p className="font-semibold text-sm text-brand-muted leading-none truncate">
                                      {hospital.doctors_count} Doctors
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </Link>
                          </SwiperSlide>
                        ))}
                      </Swiper>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </main>
        <CustomerMenuBar active="home" />
      </div>
    </div>
  );
}

export default DiscoverPage;
