import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useFetchSpecialists } from "../../hooks/useSpecialists";
import { useFetchDoctors } from "../../hooks/useDoctors";
import { useFetchHospitals } from "../../hooks/useHospitals";
import { useMyOrders } from "../../hooks/useBookings";
import { isExpiredPendingOrder } from "../../utils/booking";
import type { Hospital } from "../../types/types";
import CustomerMenuBar from "../../components/CustomerMenuBar";
import RatingBadge from "../../components/RatingBadge";
import DoctorMetaStats from "../../components/DoctorMetaStats";

function parsePositiveInt(value: string | null): number | null {
  if (!value) return null;
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

function DiscoverPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchParams, setSearchParams] = useSearchParams();

  const {
    data: specialists,
    isLoading: isLoadingSpecialists,
    isError: isErrorSpecialists,
    refetch: refetchSpecialists,
  } = useFetchSpecialists();
  const {
    data: doctors,
    isLoading: isLoadingDoctors,
    isError: isErrorDoctors,
    refetch: refetchDoctors,
  } = useFetchDoctors();
  const {
    data: hospitals,
    isLoading: isLoadingHospitals,
    isError: isErrorHospitals,
    refetch: refetchHospitals,
  } = useFetchHospitals();
  const { data: orders } = useMyOrders();

  const hasCatalogError =
    isErrorSpecialists || isErrorDoctors || isErrorHospitals;
  const handleRetryCatalog = () => {
    if (isErrorSpecialists) refetchSpecialists();
    if (isErrorDoctors) refetchDoctors();
    if (isErrorHospitals) refetchHospitals();
  };

  const activePendingOrder = orders?.find(
    (order) => order.status === "Pending" && !isExpiredPendingOrder(order)
  );

  const rawSpecialistId = parsePositiveInt(searchParams.get("specialist"));
  const rawHospitalId = parsePositiveInt(searchParams.get("hospital"));

  const activeSpecialistId =
    rawSpecialistId &&
    (!specialists || specialists.some((s) => s.id === rawSpecialistId))
      ? rawSpecialistId
      : null;

  const specialistDoctors = (doctors ?? []).filter(
    (doctor) => !activeSpecialistId || doctor.specialist_id === activeSpecialistId
  );

  const hospitalOptionMap = new Map<number, { hospital: Hospital; count: number }>();
  for (const doctor of specialistDoctors) {
    if (!doctor.hospital) continue;
    const existing = hospitalOptionMap.get(doctor.hospital.id);
    if (existing) {
      existing.count += 1;
    } else {
      hospitalOptionMap.set(doctor.hospital.id, {
        hospital: doctor.hospital,
        count: 1,
      });
    }
  }
  const hospitalFilterOptions = Array.from(hospitalOptionMap.values());

  const activeHospitalId =
    rawHospitalId &&
    (!doctors ||
      hospitalFilterOptions.some((opt) => opt.hospital.id === rawHospitalId))
      ? rawHospitalId
      : null;

  const selectedHospital = activeHospitalId
    ? hospitalOptionMap.get(activeHospitalId)?.hospital ?? null
    : null;

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredDoctors = specialistDoctors.filter((doctor) => {
    if (activeHospitalId && doctor.hospital_id !== activeHospitalId) {
      return false;
    }
    if (!normalizedQuery) return true;
    return (
      doctor.name.toLowerCase().includes(normalizedQuery) ||
      doctor.specialist.name.toLowerCase().includes(normalizedQuery) ||
      doctor.hospital.name.toLowerCase().includes(normalizedQuery) ||
      doctor.hospital.city.toLowerCase().includes(normalizedQuery)
    );
  });

  const filteredHospitals = (hospitals ?? []).filter(
    (hospital) =>
      !normalizedQuery ||
      hospital.name.toLowerCase().includes(normalizedQuery) ||
      hospital.city.toLowerCase().includes(normalizedQuery)
  );

  const updateFilter = (
    nextSpecialistId: number | null,
    nextHospitalId: number | null
  ) => {
    let resolvedHospitalId = nextHospitalId;
    if (resolvedHospitalId && doctors) {
      const stillAvailable = doctors.some(
        (doctor) =>
          (!nextSpecialistId || doctor.specialist_id === nextSpecialistId) &&
          doctor.hospital_id === resolvedHospitalId
      );
      if (!stillAvailable) {
        resolvedHospitalId = null;
      }
    }

    const nextParams = new URLSearchParams();
    if (nextSpecialistId) {
      nextParams.set("specialist", String(nextSpecialistId));
    }
    if (resolvedHospitalId) {
      nextParams.set("hospital", String(resolvedHospitalId));
    }
    setSearchParams(nextParams, { replace: true });
  };

  const resetAllFilters = () => {
    setSearchQuery("");
    setSearchParams({}, { replace: true });
  };

  const isCatalogLoading =
    isLoadingSpecialists || isLoadingDoctors || isLoadingHospitals;
  const hasActiveFilters = Boolean(
    normalizedQuery || activeSpecialistId || activeHospitalId
  );

  const chipClass = (isSelected: boolean) =>
    `brand-focus-gold rounded-full border py-2 px-3 text-xs font-bold leading-none text-nowrap cursor-pointer transition-300 shrink-0 ${
      isSelected
        ? "border-brand-gold bg-brand-gold-soft text-brand-gold"
        : "border-brand-control bg-brand-navy-surface text-brand-white"
    }`;

  return (
    <div
      id="Mobile-Body"
      className="min-w-0 flex flex-col flex-1 bg-brand-navy-deep"
    >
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
              Sistem Janji Temu Dokter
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

          {hasCatalogError && (
            <div
              role="alert"
              className="brand-badge-danger rounded-2xl border border-brand-subtle p-4 mx-5 mt-3 flex items-center justify-between gap-3"
              style={{ flexWrap: "wrap" }}
            >
              <p className="text-sm font-semibold">
                Failed to load clinic directory. Please try again.
              </p>
              <button
                type="button"
                onClick={handleRetryCatalog}
                className="brand-btn brand-btn-primary text-xs font-bold text-nowrap"
              >
                Try Again
              </button>
            </div>
          )}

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
                to={`/booking/${activePendingOrder.booking_code}`}
                className="brand-btn brand-btn-primary text-xs font-bold text-nowrap"
              >
                Resume Payment
              </Link>
            </div>
          )}

          {!hasActiveFilters && (
            <div className="flex px-5 mt-5">
              <div className="brand-card-glass brand-gradient-navy flex flex-col w-full p-5 gap-2">
                <span className="brand-badge brand-badge-gold w-fit">
                  Trusted Medical Care
                </span>
                <h1 className="font-bold text-2xl leading-tight text-brand-white">
                  Book Specialist Doctors in Minutes
                </h1>
                <p className="text-sm font-medium text-brand-muted leading-[1.6em]">
                  Filter by specialist or hospital, reserve your slot for 15 minutes, and track your visit.
                </p>
              </div>
            </div>
          )}

          {!hasCatalogError && (specialists?.length ?? 0) > 0 && (
            <div className="flex flex-col gap-3 mt-5">
              <div
                aria-label="Filter by specialist"
                className="flex items-center gap-2 px-5 hide-scrollbar"
                style={{ overflowX: "auto" }}
              >
                <button
                  type="button"
                  aria-pressed={activeSpecialistId === null}
                  onClick={() => updateFilter(null, activeHospitalId)}
                  className={chipClass(activeSpecialistId === null)}
                >
                  All Specialists ({doctors?.length ?? 0})
                </button>
                {specialists!.map((specialist) => (
                  <button
                    key={specialist.id}
                    type="button"
                    aria-pressed={activeSpecialistId === specialist.id}
                    onClick={() =>
                      updateFilter(specialist.id, activeHospitalId)
                    }
                    className={chipClass(activeSpecialistId === specialist.id)}
                  >
                    {specialist.name} ({specialist.doctors_count})
                  </button>
                ))}
              </div>

              {hospitalFilterOptions.length > 0 && (
                <div
                  aria-label="Filter by hospital"
                  className="flex items-center gap-2 px-5 hide-scrollbar"
                  style={{ overflowX: "auto" }}
                >
                  <button
                    type="button"
                    aria-pressed={activeHospitalId === null}
                    onClick={() => updateFilter(activeSpecialistId, null)}
                    className={chipClass(activeHospitalId === null)}
                  >
                    All Hospitals ({specialistDoctors.length})
                  </button>
                  {hospitalFilterOptions.map(({ hospital, count }) => (
                    <button
                      key={hospital.id}
                      type="button"
                      aria-pressed={activeHospitalId === hospital.id}
                      onClick={() =>
                        updateFilter(activeSpecialistId, hospital.id)
                      }
                      className={chipClass(activeHospitalId === hospital.id)}
                    >
                      {hospital.name} ({count})
                    </button>
                  ))}
                </div>
              )}

              {selectedHospital && (
                <div
                  className="brand-card-glass p-4 mx-5 flex items-center justify-between gap-3"
                  style={{ flexWrap: "wrap" }}
                >
                  <div className="flex flex-col gap-1 min-w-0">
                    <p className="font-bold text-sm text-brand-white truncate">
                      {selectedHospital.name}
                    </p>
                    <p className="font-medium text-xs text-brand-muted leading-none">
                      {selectedHospital.city} ({selectedHospital.post_code})
                    </p>
                  </div>
                  <Link
                    to={
                      activeSpecialistId
                        ? `/customer/hospital/details/${selectedHospital.id}/${activeSpecialistId}`
                        : `/customer/hospital/details/${selectedHospital.id}`
                    }
                    className="brand-focus-gold rounded-[4px] text-sm font-bold text-brand-gold text-nowrap"
                  >
                    View Hospital Info
                  </Link>
                </div>
              )}
            </div>
          )}

          <div
            id="Available-Doctors"
            className="flex flex-col w-full p-5 gap-4 mt-2"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex flex-col gap-1 min-w-0">
                <h2 className="font-bold text-lg text-brand-white">
                  Available Doctors
                </h2>
                <p className="font-semibold text-sm text-brand-muted leading-none">
                  {isCatalogLoading
                    ? "Loading doctors..."
                    : `${filteredDoctors.length} Doctors`}
                </p>
              </div>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="brand-focus-gold rounded-[4px] text-xs font-bold text-brand-gold text-nowrap cursor-pointer shrink-0"
                >
                  Reset
                </button>
              )}
            </div>

            {isCatalogLoading ? (
              <p className="py-6 text-center font-medium text-brand-muted">
                Loading clinic directory...
              </p>
            ) : !hasCatalogError && filteredDoctors.length === 0 ? (
              <div className="brand-card-glass flex flex-col items-center text-center p-5 gap-4">
                <p className="text-sm font-semibold text-brand-muted">
                  No matching doctors found.
                </p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="brand-btn brand-btn-primary text-sm"
                  >
                    Reset Filters
                  </button>
                )}
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {filteredDoctors.map((doctor, index) => (
                  <Link
                    key={doctor.id}
                    to={`/customer/doctor/details/${doctor.id}`}
                    className="brand-focus-gold rounded-[20px]"
                  >
                    <div className="brand-card-glass flex flex-col p-4 gap-4">
                      <div className="flex items-center gap-[10px]">
                        <div className="flex size-16 rounded-full bg-brand-navy-surface border border-white/10 overflow-hidden shrink-0">
                          <img
                            src={doctor.photo}
                            className="size-full object-cover"
                            alt={doctor.name}
                            loading={index >= 3 ? "lazy" : undefined}
                          />
                        </div>
                        <div className="flex flex-col gap-[6px] min-w-0 flex-1">
                          <p className="font-semibold text-brand-white truncate">
                            {doctor.name}
                          </p>
                          <div className="flex items-center gap-1 text-nowrap min-w-0">
                            <img
                              src="/assets/images/icons/stetoscop-grey.svg"
                              className="flex size-5 shrink-0 brand-icon-on-dark"
                              alt=""
                            />
                            <p className="font-semibold text-brand-muted truncate">
                              {doctor.specialist.name}
                            </p>
                          </div>
                          {doctor.hospital?.name && (
                            <div className="flex items-center gap-1 text-nowrap min-w-0">
                              <img
                                src="/assets/images/icons/location-grey.svg"
                                className="flex size-4 shrink-0 brand-icon-on-dark"
                                alt=""
                              />
                              <p className="font-medium text-xs text-brand-muted truncate">
                                {doctor.hospital.name}
                                {doctor.hospital.city
                                  ? ` · ${doctor.hospital.city}`
                                  : ""}
                              </p>
                            </div>
                          )}
                        </div>
                        <RatingBadge />
                      </div>
                      <hr className="border-brand-subtle" />
                      <DoctorMetaStats
                        yoe={doctor.yoe}
                        gender={doctor.gender}
                      />
                      <hr className="border-brand-subtle" />
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-medium text-brand-muted leading-none">
                          Consultation Fee
                        </p>
                        <p className="font-bold text-brand-gold text-nowrap leading-none">
                          Rp {doctor.specialist.price.toLocaleString("id-ID")}
                        </p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {(!normalizedQuery || filteredHospitals.length > 0) &&
            filteredHospitals.length > 0 && (
              <div
                id="Partner-Hospitals"
                className="flex flex-col w-full py-5 gap-4 mt-2 mb-5"
              >
                <div className="flex flex-col gap-1 px-5">
                  <h2 className="font-bold text-lg text-brand-white">
                    Partner Hospitals
                  </h2>
                  <p className="font-semibold text-sm text-brand-muted leading-none">
                    Browse by Location
                  </p>
                </div>
                <div
                  className="flex gap-5 px-5 w-full hide-scrollbar"
                  style={{ overflowX: "auto" }}
                >
                  {filteredHospitals.map((hospital) => (
                    <Link
                      key={hospital.id}
                      to={`/customer/hospital/details/${hospital.id}`}
                      className="flex shrink-0 brand-focus-gold rounded-2xl"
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
                  ))}
                </div>
              </div>
            )}
        </main>
        <CustomerMenuBar active="home" />
      </div>
    </div>
  );
}

export default DiscoverPage;
