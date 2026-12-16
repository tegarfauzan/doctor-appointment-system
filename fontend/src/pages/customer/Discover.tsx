import { useState } from "react";
import { useFetchSpecialists } from "../../hooks/useSpecialists";
import { useFetchDoctors } from "../../hooks/useDoctors";
import { Link } from "react-router-dom"; 
import { SwiperSlide, Swiper } from "swiper/react";
import SpecialistCard from "../../components/SpecialistCard";
import CustomerMenuBar from "../../components/CustomerMenuBar";
import RatingBadge from "../../components/RatingBadge";

const FEATURED_PRODUCTS = [
  {
    id: 1,
    name: "Tolak Angin Flu 1 Box",
    pharmacy: "Bimore Pharmacy",
    image: "/assets/images/thumbnails/product-1.png",
  },
  {
    id: 2,
    name: "Tolak Angin Batuk 1 Box",
    pharmacy: "Bimore Pharmacy",
    image: "/assets/images/thumbnails/product-2.png",
  },
  {
    id: 3,
    name: "Tolak Angin Flu 1 Box",
    pharmacy: "Bimore Pharmacy",
    image: "/assets/images/thumbnails/product-1.png",
  },
  {
    id: 4,
    name: "Tolak Angin Batuk 1 Box",
    pharmacy: "Bimore Pharmacy",
    image: "/assets/images/thumbnails/product-2.png",
  },
];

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
            style={{ width: 85, height: 85 }}
            className="rounded-full shrink-0"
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
                  <SpecialistCard
                    key={specialist.id}
                    specialist={specialist}
                    lazy={index >= 4}
                  />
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
                            <RatingBadge />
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
                {FEATURED_PRODUCTS.map((product) => (
                  <SwiperSlide key={product.id} className="swiper-slide !w-fit">
                    <a href="#" className="card flex brand-focus-gold rounded-2xl">
                      <div className="brand-card-glass flex flex-col overflow-hidden w-[220px] shrink-0">
                        <div className="relative flex w-full h-[180px] bg-brand-navy-surface overflow-hidden">
                          <img
                            src={product.image}
                            className="size-full object-cover"
                            alt="photo"
                            loading="lazy"
                          />
                        </div>
                        <div className="flex flex-col gap-2 py-5 px-4">
                          <p className="font-semibold text-brand-white w-[188px] overflow-hidden truncate">
                            {product.name}
                          </p>
                          <div className="flex items-center gap-1 text-nowrap">
                            <img
                              src="/assets/images/icons/shop-grey.svg"
                              className="flex size-5 shrink-0 brand-icon-on-dark"
                              alt="icon"
                            />
                            <p className="font-semibold text-brand-muted leading-none">
                              {product.pharmacy}
                            </p>
                          </div>
                        </div>
                      </div>
                    </a>
                  </SwiperSlide>
                ))}
              </Swiper>
            </div>
          </div>
        </main>
        <CustomerMenuBar active="home" />
      </div>
    </div>
  );
}

export default DiscoverPage;
