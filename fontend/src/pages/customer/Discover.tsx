import { useState } from "react";
import { useFetchSpecialists } from "../../hooks/useSpecialists";
import { useFetchDoctors } from "../../hooks/useDoctors";
import { Link } from "react-router-dom"; 
import { SwiperSlide, Swiper } from "swiper/react";

function DiscoverPage() {
  const [searchQuery, setSearchQuery] = useState("");

  const {
    data: specialists, 
  } = useFetchSpecialists();

  const {
    data: doctors, 
  } = useFetchDoctors();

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
            width={50}
            height={50}
            style={{ width: 75, height: 75 }}
            className="rounded-xl border border-brand-subtle shrink-0"
            alt="logo"
          />
          <Link
            to="/customer/my-orders"
            className="brand-focus-gold rounded-full border border-brand-control bg-brand-navy-surface py-3 px-4 font-semibold text-sm leading-none text-brand-white shrink-0 transition-300"
          >
            My Orders
          </Link>
        </div>
        <main className="flex flex-col flex-1">
          <div className="flex px-5 mt-3">
            <div className="brand-card-glass brand-focus-within-gold flex items-center gap-3 w-full h-12 px-4">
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
                  className="text-xs font-bold text-brand-muted shrink-0"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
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
                  Choose a specialist, reserve your slot for 15 minutes, and track your visit easily.
                </p>
              </div>
              <Link
                to="/customer/discover/specialists"
                className="brand-btn brand-btn-primary w-fit text-sm font-bold"
              >
                Explore Specialists
              </Link>
            </div>
          </div>
          <div
            id="Browse-Specialist"
            className="flex flex-col w-full p-5 gap-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex flex-col gap-1">
                <h2 className="font-bold text-lg text-brand-white">Browse Specialist</h2>
                <p className="font-semibold text-sm text-brand-muted leading-none">
                  Find Our Expert Doctors
                </p>
              </div>
              <Link
                to="/customer/discover/specialists"
                className="brand-focus-gold rounded-full border border-brand-control bg-brand-navy-surface py-3 px-4 font-bold text-xs leading-none text-brand-white"
              >
                VIEW ALL
              </Link>
            </div>
            {filteredSpecialists && filteredSpecialists.length > 0 ? (
              <div className="grid grid-cols-2 gap-4">
                {filteredSpecialists.map((specialist, index) => (
                  <Link
                    to={`/customer/discover/${specialist.id}/hospitals`}
                    key={specialist.id}
                    className="card brand-focus-gold rounded-2xl"
                  >
                    <div className="brand-card-glass flex flex-col py-5 px-4 gap-6">
                      <div className="flex size-[52px] rounded-xl bg-white/10 border border-white/10 overflow-hidden shrink-0 p-[5px]">
                        <img
                          src={specialist.photo}
                          className="size-full object-contain"
                          alt="icon"
                          loading={index >= 4 ? "lazy" : undefined}
                        />
                      </div>
                      <div className="flex flex-col gap-[6px]">
                        <p className="font-bold text-lg text-brand-white overflow-hidden truncate">
                          {specialist.name}
                        </p>
                        <div className="flex items-center gap-1 text-nowrap">
                          <img
                            src="/assets/images/icons/profile-2user-grey.svg"
                            className="flex size-5 shrink-0 brand-icon-on-dark"
                            alt="icon"
                          />
                          <p className="font-semibold text-brand-muted leading-none">
                            {specialist.doctors_count} Doctors
                          </p>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : normalizedQuery ? (
              <p className="text-sm font-medium text-brand-muted">
                No specialists found.
              </p>
            ) : null}
          </div>
          <div
            id="Our-Doctor"
            className="flex flex-col w-full py-5 gap-4 mt-3"
          >
            <div className="flex items-center justify-between px-5">
              <div className="flex flex-col gap-1">
                <h2 className="font-bold text-lg text-brand-white">Our Great Doctors</h2>
                <p className="font-semibold text-sm text-brand-muted leading-none">
                  Make Appointment
                </p>
              </div>
              <a
                href="#"
                className="brand-focus-gold rounded-full border border-brand-control bg-brand-navy-surface py-3 px-4 font-bold text-xs leading-none text-brand-white"
              >
                VIEW ALL
              </a>
            </div>
            {filteredDoctors && filteredDoctors.length > 0 ? (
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
                    <SwiperSlide key={doctor.id} className="swiper-slide !w-fit">
                      <Link
                        to={`/customer/doctor/details/${doctor.id}`}
                        className="card flex brand-focus-gold rounded-2xl"
                      >
                        <div className="brand-card-glass flex flex-col overflow-hidden w-[300px] shrink-0">
                          <div className="relative flex w-full h-[180px] bg-brand-navy-surface overflow-hidden">
                            <img
                              src={doctor.photo}
                              className="size-full object-cover"
                              alt="photo"
                              loading="lazy"
                            />
                            <img
                              src="/assets/images/icons/available.svg"
                              className="w-[100px] absolute top-4 left-4"
                              alt="status"
                            />
                          </div>
                          <div className="flex items-center justify-between py-3 px-4 bg-white/10 border-t border-white/10">
                            <p className="font-bold leading-none text-brand-white overflow-hidden truncate">
                              {doctor.hospital.name}
                            </p>
                            <img
                              src="/assets/images/icons/hospital-white-fill.svg"
                              className="flex size-5 shrink-0"
                              alt="icon"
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
                                  alt="icon"
                                />
                                <p className="font-semibold text-brand-muted leading-none">
                                  {doctor.specialist.name}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center rounded-full w-fit h-fit shrink-0 bg-brand-gold text-brand-navy py-[6px] px-[10px] gap-0.5">
                              <svg
                                width="20"
                                height="21"
                                viewBox="0 0 20 21"
                                fill="none"
                                className="flex size-5 shrink-0"
                                aria-hidden="true"
                              >
                                <path
                                  d="M4.78333 13.8333C4.875 13.425 4.70833 12.8416 4.41667 12.55L2.39167 10.525C1.75833 9.89163 1.50833 9.21663 1.69167 8.63329C1.88333 8.04996 2.475 7.64996 3.35833 7.49996L5.95833 7.06663C6.33333 6.99996 6.79167 6.66663 6.96667 6.32496L8.4 3.44996C8.81667 2.62496 9.38333 2.16663 10 2.16663C10.6167 2.16663 11.1833 2.62496 11.6 3.44996L13.0333 6.32496C13.1417 6.54163 13.3667 6.74996 13.6083 6.89163L4.63333 15.8666C4.51667 15.9833 4.31667 15.875 4.35 15.7083L4.78333 13.8333Z"
                                  fill="currentColor"
                                />
                                <path
                                  d="M15.5833 12.55C15.2833 12.85 15.1167 13.425 15.2167 13.8333L15.7917 16.3416C16.0333 17.3833 15.8833 18.1666 15.3667 18.5416C15.1583 18.6916 14.9083 18.7666 14.6167 18.7666C14.1917 18.7666 13.6917 18.6083 13.1417 18.2833L10.7 16.8333C10.3167 16.6083 9.68333 16.6083 9.29999 16.8333L6.85833 18.2833C5.93333 18.825 5.14166 18.9166 4.63333 18.5416C4.44166 18.4 4.29999 18.2083 4.20833 17.9583L14.3417 7.82496C14.725 7.44162 15.2667 7.26662 15.7917 7.35829L16.6333 7.49995C17.5167 7.64995 18.1083 8.04996 18.3 8.63329C18.4833 9.21662 18.2333 9.89162 17.6 10.525L15.5833 12.55Z"
                                  fill="currentColor"
                                />
                              </svg>
                              <p className="font-bold leading-none text-brand-navy">
                                4.8
                              </p>
                            </div>
                          </div>
                        </div>
                      </Link>
                    </SwiperSlide>
                  ))}
                </Swiper>
              </div>
            ) : normalizedQuery ? (
              <p className="px-5 text-sm font-medium text-brand-muted">
                No doctors found.
              </p>
            ) : null}
          </div>
          <div
            id="Meds-Vits"
            className="flex flex-col w-full py-5 gap-4 mt-3 mb-5"
          >
            <div className="flex items-center justify-between px-5">
              <div className="flex flex-col gap-1">
                <h2 className="font-bold text-lg text-brand-white">Medicine &amp; Vitamins</h2>
                <p className="font-semibold text-sm text-brand-muted leading-none">
                  Stay Healty Everyday
                </p>
              </div>
              <a
                href="#"
                className="brand-focus-gold rounded-full border border-brand-control bg-brand-navy-surface py-3 px-4 font-bold text-xs leading-none text-brand-white"
              >
                VIEW ALL
              </a>
            </div>
            <div className="swiper w-full">
              <Swiper
                className="swiper-wrapper w-full"
                direction="horizontal"
                spaceBetween={20}
                slidesPerView="auto"
                slidesOffsetAfter={20}
                slidesOffsetBefore={20}
              >
                <SwiperSlide className="swiper-slide !w-fit">
                  <a href="#" className="card flex brand-focus-gold rounded-2xl">
                    <div className="brand-card-glass flex flex-col overflow-hidden w-[220px] shrink-0">
                      <div className="relative flex w-full h-[180px] bg-brand-navy-surface overflow-hidden">
                        <img
                          src="/assets/images/thumbnails/product-1.png"
                          className="size-full object-cover"
                          alt="photo"
                          loading="lazy"
                        />
                      </div>
                      <div className="flex flex-col gap-2 py-5 px-4">
                        <p className="font-semibold text-brand-white w-[188px] overflow-hidden truncate">
                          Tolak Angin Flu 1 Box
                        </p>
                        <div className="flex items-center gap-1 text-nowrap">
                          <img
                            src="/assets/images/icons/shop-grey.svg"
                            className="flex size-5 shrink-0 brand-icon-on-dark"
                            alt="icon"
                          />
                          <p className="font-semibold text-brand-muted leading-none">
                            Bimore Pharmacy
                          </p>
                        </div>
                      </div>
                    </div>
                  </a>
                </SwiperSlide>
                <SwiperSlide className="swiper-slide !w-fit">
                  <a href="#" className="card flex brand-focus-gold rounded-2xl">
                    <div className="brand-card-glass flex flex-col overflow-hidden w-[220px] shrink-0">
                      <div className="relative flex w-full h-[180px] bg-brand-navy-surface overflow-hidden">
                        <img
                          src="/assets/images/thumbnails/product-2.png"
                          className="size-full object-cover"
                          alt="photo"
                          loading="lazy"
                        />
                      </div>
                      <div className="flex flex-col gap-2 py-5 px-4">
                        <p className="font-semibold text-brand-white w-[188px] overflow-hidden truncate">
                          Tolak Angin Batuk 1 Box
                        </p>
                        <div className="flex items-center gap-1 text-nowrap">
                          <img
                            src="/assets/images/icons/shop-grey.svg"
                            className="flex size-5 shrink-0 brand-icon-on-dark"
                            alt="icon"
                          />
                          <p className="font-semibold text-brand-muted leading-none">
                            Bimore Pharmacy
                          </p>
                        </div>
                      </div>
                    </div>
                  </a>
                </SwiperSlide>
                <SwiperSlide className="swiper-slide !w-fit">
                  <a href="#" className="card flex brand-focus-gold rounded-2xl">
                    <div className="brand-card-glass flex flex-col overflow-hidden w-[220px] shrink-0">
                      <div className="relative flex w-full h-[180px] bg-brand-navy-surface overflow-hidden">
                        <img
                          src="/assets/images/thumbnails/product-1.png"
                          className="size-full object-cover"
                          alt="photo"
                          loading="lazy"
                        />
                      </div>
                      <div className="flex flex-col gap-2 py-5 px-4">
                        <p className="font-semibold text-brand-white w-[188px] overflow-hidden truncate">
                          Tolak Angin Flu 1 Box
                        </p>
                        <div className="flex items-center gap-1 text-nowrap">
                          <img
                            src="/assets/images/icons/shop-grey.svg"
                            className="flex size-5 shrink-0 brand-icon-on-dark"
                            alt="icon"
                          />
                          <p className="font-semibold text-brand-muted leading-none">
                            Bimore Pharmacy
                          </p>
                        </div>
                      </div>
                    </div>
                  </a>
                </SwiperSlide>
                <SwiperSlide className="swiper-slide !w-fit">
                  <a href="#" className="card flex brand-focus-gold rounded-2xl">
                    <div className="brand-card-glass flex flex-col overflow-hidden w-[220px] shrink-0">
                      <div className="relative flex w-full h-[180px] bg-brand-navy-surface overflow-hidden">
                        <img
                          src="/assets/images/thumbnails/product-2.png"
                          className="size-full object-cover"
                          alt="photo"
                          loading="lazy"
                        />
                      </div>
                      <div className="flex flex-col gap-2 py-5 px-4">
                        <p className="font-bold text-brand-white w-[188px] truncate">
                          Tolak Angin Batuk 1 Box
                        </p>
                        <div className="flex items-center gap-1 text-nowrap">
                          <img
                            src="/assets/images/icons/shop-grey.svg"
                            className="flex size-5 shrink-0 brand-icon-on-dark"
                            alt="icon"
                          />
                          <p className="font-semibold text-brand-muted leading-none">
                            Bimore Pharmacy
                          </p>
                        </div>
                      </div>
                    </div>
                  </a>
                </SwiperSlide>
              </Swiper>
            </div>
          </div>
        </main>
        <div id="Menu-Bar" className="flex relative h-[100px] w-full">
          <div className="brand-surface-navy-card fixed bottom-0 z-30 h-[100px] w-full max-w-[640px] grid grid-cols-2 border-t border-brand-subtle">
            <Link
              to="/"
              aria-current="page"
              className="brand-focus-gold flex flex-col h-full items-center gap-2 pt-6 text-brand-gold"
            >
              <svg
                width="25"
                height="24"
                viewBox="0 0 25 24"
                fill="none"
                className="size-6 shrink-0"
                aria-hidden="true"
              >
                <path
                  opacity="0.4"
                  d="M21.455 8.01002L14.905 2.77002C13.625 1.75002 11.625 1.74002 10.355 2.76002L3.805 8.01002C2.865 8.76002 2.295 10.26 2.495 11.44L3.755 18.98C4.045 20.67 5.615 22 7.325 22H17.925C19.615 22 21.215 20.64 21.505 18.97L22.765 11.43C22.945 10.26 22.375 8.76002 21.455 8.01002Z"
                  fill="currentColor"
                />
                <path
                  d="M12.625 18.75C12.215 18.75 11.875 18.41 11.875 18V15C11.875 14.59 12.215 14.25 12.625 14.25C13.035 14.25 13.375 14.59 13.375 15V18C13.375 18.41 13.035 18.75 12.625 18.75Z"
                  fill="currentColor"
                />
              </svg>
              <span className="font-semibold leading-none text-brand-gold">
                Home
              </span>
              <svg
                width="42"
                height="11"
                viewBox="0 0 42 11"
                fill="none"
                className="mt-auto mb-0 mx-auto text-brand-gold"
                aria-hidden="true"
              >
                <path
                  d="M11.5701 3.28661C17.2804 -0.520251 24.7196 -0.520257 30.4299 3.2866L42 11H0L11.5701 3.28661Z"
                  fill="currentColor"
                />
              </svg>
            </Link>
            <Link
              to="/customer/my-orders"
              className="brand-focus-gold flex flex-col h-full items-center gap-2 pt-6 text-brand-periwinkle-light"
            >
              <svg
                width="25"
                height="24"
                viewBox="0 0 25 24"
                fill="none"
                className="size-6 shrink-0"
                aria-hidden="true"
              >
                <path
                  opacity="0.4"
                  d="M22.375 8.37V15.82C22.375 15.97 22.325 16.12 22.195 16.25C20.745 17.71 18.165 20.31 16.685 21.8C16.555 21.94 16.385 22 16.215 22H8.245C5.555 22 3.375 19.82 3.375 17.13V8.37C3.375 5.68 5.555 3.5 8.245 3.5H17.505C20.195 3.5 22.375 5.68 22.375 8.37Z"
                  fill="currentColor"
                />
                <path
                  d="M9.165 6.29C8.745 6.29 8.415 5.95 8.415 5.54V2.75C8.415 2.34 8.745 2 9.165 2C9.585 2 9.915 2.34 9.915 2.75V5.53C9.915 5.95 9.585 6.29 9.165 6.29Z"
                  fill="currentColor"
                />
                <path
                  d="M16.585 6.29C16.165 6.29 15.835 5.95 15.835 5.54V2.75C15.835 2.33 16.175 2 16.585 2C17.005 2 17.335 2.34 17.335 2.75V5.53C17.335 5.95 17.005 6.29 16.585 6.29Z"
                  fill="currentColor"
                />
                <path
                  d="M15.655 12.71H8.235C7.815 12.71 7.485 12.37 7.485 11.96C7.485 11.55 7.825 11.21 8.235 11.21H15.655C16.075 11.21 16.405 11.55 16.405 11.96C16.405 12.37 16.075 12.71 15.655 12.71Z"
                  fill="currentColor"
                />
                <path
                  d="M12.875 16.42H8.235C7.815 16.42 7.485 16.08 7.485 15.67C7.485 15.25 7.825 14.92 8.235 14.92H12.875C13.295 14.92 13.625 15.26 13.625 15.67C13.625 16.08 13.295 16.42 12.875 16.42Z"
                  fill="currentColor"
                />
                <path
                  d="M22.375 15.8201C22.375 15.9701 22.325 16.1201 22.195 16.2501C20.745 17.7101 18.165 20.3101 16.685 21.8001C16.555 21.9401 16.385 22.0001 16.215 22.0001C15.885 22.0001 15.565 21.7401 15.565 21.3601V17.8601C15.565 16.4001 16.805 15.1901 18.325 15.1901C19.275 15.1801 20.595 15.1801 21.725 15.1801C22.115 15.1801 22.375 15.4901 22.375 15.8201Z"
                  fill="currentColor"
                />
              </svg>
              <span className="font-semibold leading-none text-brand-periwinkle-light">
                Orders
              </span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DiscoverPage;
