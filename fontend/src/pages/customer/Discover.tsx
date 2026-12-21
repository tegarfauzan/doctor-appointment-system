import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useFetchSpecialists } from "../../hooks/useSpecialists";
import { useFetchDoctors } from "../../hooks/useDoctors";
import { useFetchHospitals } from "../../hooks/useHospitals";
import { useMyOrders } from "../../hooks/useBookings";
import { isExpiredPendingOrder } from "../../utils/booking";
import { formatRupiah } from "../../utils/format";
import CustomerShell from "../../components/CustomerShell";
import SpecialistCard from "../../components/SpecialistCard";

const PROTOCOL_STEPS = [
  { index: "01", label: "Select" },
  { index: "02", label: "Hold 15m" },
  { index: "03", label: "Confirmed" },
] as const;

function DiscoverPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSpecialistId, setSelectedSpecialistId] = useState<number | null>(
    null
  );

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

  const activePendingOrder = orders?.find(
    (order) => order.status === "Pending" && !isExpiredPendingOrder(order)
  );
  const activePendingCode = activePendingOrder?.booking_code ?? null;

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredSpecialists = useMemo(
    () =>
      specialists?.filter(
        (specialist) =>
          !normalizedQuery ||
          specialist.name.toLowerCase().includes(normalizedQuery)
      ) ?? [],
    [specialists, normalizedQuery]
  );

  const searchFilteredDoctors = useMemo(
    () =>
      doctors?.filter(
        (doctor) =>
          !normalizedQuery ||
          doctor.name.toLowerCase().includes(normalizedQuery) ||
          (doctor.specialist?.name ?? "").toLowerCase().includes(normalizedQuery) ||
          (doctor.hospital?.name ?? "").toLowerCase().includes(normalizedQuery) ||
          (doctor.hospital?.city ?? "").toLowerCase().includes(normalizedQuery)
      ) ?? [],
    [doctors, normalizedQuery]
  );

  const filteredHospitals = useMemo(
    () =>
      hospitals?.filter(
        (hospital) =>
          !normalizedQuery ||
          hospital.name.toLowerCase().includes(normalizedQuery) ||
          hospital.city.toLowerCase().includes(normalizedQuery)
      ) ?? [],
    [hospitals, normalizedQuery]
  );

  const doctorSpecialties = useMemo(() => {
    const map = new Map<number, { id: number; name: string; count: number }>();
    for (const doctor of searchFilteredDoctors) {
      const id = doctor.specialist_id ?? doctor.specialist?.id;
      const name = doctor.specialist?.name;
      if (typeof id !== "number" || !name) continue;
      const existing = map.get(id);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(id, { id, name, count: 1 });
      }
    }
    return Array.from(map.values());
  }, [searchFilteredDoctors]);

  const activeSpecialistId = doctorSpecialties.some(
    (specialty) => specialty.id === selectedSpecialistId
  )
    ? selectedSpecialistId
    : null;

  const visibleDoctors = useMemo(
    () =>
      activeSpecialistId === null
        ? searchFilteredDoctors
        : searchFilteredDoctors.filter(
            (doctor) =>
              (doctor.specialist_id ?? doctor.specialist?.id) ===
              activeSpecialistId
          ),
    [searchFilteredDoctors, activeSpecialistId]
  );

  const isCatalogLoading =
    isLoadingSpecialists || isLoadingDoctors || isLoadingHospitals;
  const hasCatalogError =
    isErrorSpecialists || isErrorDoctors || isErrorHospitals;
  const totalSearchMatches =
    filteredSpecialists.length +
    searchFilteredDoctors.length +
    filteredHospitals.length;
  const showEmptySearchState =
    Boolean(normalizedQuery) &&
    !isCatalogLoading &&
    !hasCatalogError &&
    totalSearchMatches === 0;

  const showDepartmentsSection =
    !normalizedQuery ||
    isLoadingSpecialists ||
    isErrorSpecialists ||
    filteredSpecialists.length > 0;
  const showDoctorsSection =
    !normalizedQuery ||
    isLoadingDoctors ||
    isErrorDoctors ||
    searchFilteredDoctors.length > 0;
  const showHospitalsSection =
    !normalizedQuery ||
    isLoadingHospitals ||
    isErrorHospitals ||
    filteredHospitals.length > 0;

  const handleResetSearch = () => {
    setSearchQuery("");
    setSelectedSpecialistId(null);
  };

  return (
    <CustomerShell active="home" activePendingCode={activePendingCode}>
      <section className="dossier-band-navy dossier-hero">
        <div className="dossier-container">
          <div className="dossier-hero-top">
            <div className="dossier-hero-title">
              <h1 className="dossier-h1">
                Book <em>verified specialists</em> without an account.
              </h1>
              <p className="dossier-lead">
                Compare upfront fees, hold a slot for 15 minutes, and track with
                your BK- code.
              </p>
            </div>

            <ol aria-label="Booking protocol" className="dossier-protocol-bar">
              {PROTOCOL_STEPS.map((step, i) => (
                <li key={step.index} className="dossier-protocol-bar-step">
                  {i > 0 && <span aria-hidden="true">·</span>}
                  <span className="dossier-protocol-bar-idx">{step.index}</span>
                  <span>{step.label}</span>
                </li>
              ))}
            </ol>
          </div>

          <form
            role="search"
            className="dossier-search-form"
            onSubmit={(e) => e.preventDefault()}
          >
            <div className="dossier-search">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="dossier-search-icon"
                aria-hidden="true"
              >
                <path
                  d="M11 19C15.4183 19 19 15.4183 19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11C3 15.4183 6.58172 19 11 19Z"
                  stroke="currentColor"
                  strokeWidth="1.8"
                />
                <path
                  d="M21 21L16.65 16.65"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search physicians, specialties, hospitals, or cities"
                placeholder="Search physician, specialty, hospital, or city..."
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={handleResetSearch}
                  className="dossier-search-clear"
                >
                  Clear
                </button>
              )}
            </div>
          </form>

          <div className="dossier-hero-meta">
            {!normalizedQuery ? (
              <nav
                aria-label="Directory sections"
                className="dossier-quick-links"
              >
                <a href="#Browse-Specialist" className="dossier-quick-link">
                  <span className="dossier-quick-idx">01</span>
                  <span>
                    Specialties
                    {!isLoadingSpecialists &&
                      !isErrorSpecialists &&
                      ` (${filteredSpecialists.length})`}
                  </span>
                </a>
                <a href="#Our-Doctor" className="dossier-quick-link">
                  <span className="dossier-quick-idx">02</span>
                  <span>
                    Physicians
                    {!isLoadingDoctors &&
                      !isErrorDoctors &&
                      ` (${searchFilteredDoctors.length})`}
                  </span>
                </a>
                <a href="#Partner-Hospitals" className="dossier-quick-link">
                  <span className="dossier-quick-idx">03</span>
                  <span>
                    Hospitals
                    {!isLoadingHospitals &&
                      !isErrorHospitals &&
                      ` (${filteredHospitals.length})`}
                  </span>
                </a>
              </nav>
            ) : (
              <>
                <span>
                  {isCatalogLoading
                    ? "Searching directory..."
                    : hasCatalogError && totalSearchMatches === 0
                      ? "Some directory data could not be loaded."
                      : `${totalSearchMatches} ${
                          totalSearchMatches === 1 ? "match" : "matches"
                        } for "${searchQuery.trim()}"`}
                </span>
                <button
                  type="button"
                  onClick={handleResetSearch}
                  className="dossier-btn--link-dark"
                >
                  Clear search
                </button>
              </>
            )}
          </div>

          {activePendingCode && (
            <div className="dossier-ticket-strip">
              <div className="dossier-mono" style={{ fontSize: "0.8125rem" }}>
                <span className="text-brand-gold">Active hold:</span>{" "}
                <strong className="text-brand-white">{activePendingCode}</strong>
                {activePendingOrder?.doctor?.name
                  ? ` · ${activePendingOrder.doctor.name}`
                  : ""}
              </div>
              <Link
                to={`/customer/checkout/${activePendingCode}`}
                className="dossier-btn dossier-btn--primary dossier-btn--sm"
              >
                Resume Payment →
              </Link>
            </div>
          )}
        </div>
      </section>

      {showEmptySearchState ? (
        <section className="dossier-band dossier-band-navy-alt">
          <div className="dossier-container">
            <div className="dossier-empty">
              <p>
                No specialties, physicians, or hospitals matched &ldquo;
                {searchQuery.trim()}&rdquo;.
              </p>
              <button
                type="button"
                onClick={handleResetSearch}
                className="dossier-btn dossier-btn--outline-dark"
              >
                Reset Search
              </button>
            </div>
          </div>
        </section>
      ) : (
        <>
          {showDepartmentsSection && (
            <section
              id="Browse-Specialist"
              className="dossier-band dossier-band-navy-alt"
            >
              <div className="dossier-container">
                <div className="dossier-section-head">
                  <div className="dossier-section-title-group">
                    <span className="dossier-eyebrow dossier-eyebrow--gold">
                      01 / Specialties
                    </span>
                    <h2 className="dossier-h2">Browse by Specialty</h2>
                  </div>
                  <p className="dossier-section-note">
                    Upfront consultation fees per specialty
                  </p>
                </div>

                {isLoadingSpecialists ? (
                  <div className="dossier-dept-grid" aria-busy="true">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <div
                        key={i}
                        className="dossier-skeleton dossier-skeleton--dept"
                      />
                    ))}
                  </div>
                ) : isErrorSpecialists ? (
                  <div role="alert" className="dossier-empty dossier-alert">
                    <p>Failed to load specialties. Please try again.</p>
                    <button
                      type="button"
                      onClick={() => void refetchSpecialists()}
                      className="dossier-btn dossier-btn--outline-dark dossier-btn--sm"
                    >
                      Retry
                    </button>
                  </div>
                ) : filteredSpecialists.length === 0 ? (
                  <div className="dossier-empty">
                    <p>No specialties available yet.</p>
                  </div>
                ) : (
                  <div className="dossier-dept-grid">
                    {filteredSpecialists.map((specialist, index) => (
                      <SpecialistCard
                        key={specialist.id}
                        specialist={specialist}
                        index={index}
                        lazy={index >= 4}
                      />
                    ))}
                  </div>
                )}
              </div>
            </section>
          )}

          {showDoctorsSection && (
            <section id="Our-Doctor" className="dossier-band dossier-band-navy">
              <div className="dossier-container">
                <div className="dossier-section-head">
                  <div className="dossier-section-title-group">
                    <span className="dossier-eyebrow dossier-eyebrow--gold">
                      02 / Physicians
                    </span>
                    <h2 className="dossier-h2">
                      Available Specialists &amp; Fees
                    </h2>
                  </div>
                  {!isLoadingDoctors && !isErrorDoctors && (
                    <p className="dossier-section-note">
                      {visibleDoctors.length} listed
                    </p>
                  )}
                </div>

                {!isLoadingDoctors &&
                  !isErrorDoctors &&
                  doctorSpecialties.length > 0 && (
                  <div
                    role="group"
                    aria-label="Filter physicians by specialty"
                    className="dossier-filter-bar"
                  >
                    <button
                      type="button"
                      aria-pressed={activeSpecialistId === null}
                      onClick={() => setSelectedSpecialistId(null)}
                      className="dossier-filter-chip"
                    >
                      <span>All</span>
                      <span className="dossier-filter-count">
                        {searchFilteredDoctors.length}
                      </span>
                    </button>
                    {doctorSpecialties.map((specialty) => (
                      <button
                        key={specialty.id}
                        type="button"
                        aria-pressed={activeSpecialistId === specialty.id}
                        onClick={() =>
                          setSelectedSpecialistId(
                            activeSpecialistId === specialty.id
                              ? null
                              : specialty.id
                          )
                        }
                        className="dossier-filter-chip"
                      >
                        <span>{specialty.name}</span>
                        <span className="dossier-filter-count">
                          {specialty.count}
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {isLoadingDoctors ? (
                  <div className="dossier-doc-grid" aria-busy="true">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div
                        key={i}
                        className="dossier-skeleton dossier-skeleton--doc"
                      />
                    ))}
                  </div>
                ) : isErrorDoctors ? (
                  <div role="alert" className="dossier-empty dossier-alert">
                    <p>Failed to load physicians. Please try again.</p>
                    <button
                      type="button"
                      onClick={() => void refetchDoctors()}
                      className="dossier-btn dossier-btn--outline-dark dossier-btn--sm"
                    >
                      Retry
                    </button>
                  </div>
                ) : visibleDoctors.length === 0 ? (
                  <div className="dossier-empty">
                    <p>No physicians available yet.</p>
                  </div>
                ) : (
                  <div className="dossier-doc-grid">
                    {visibleDoctors.map((doctor) => {
                      const price = doctor.specialist?.price;
                      const location = [
                        doctor.hospital?.name,
                        doctor.hospital?.city,
                      ]
                        .filter(Boolean)
                        .join(" · ");

                      return (
                        <Link
                          key={doctor.id}
                          to={`/customer/doctor/details/${doctor.id}`}
                          className="dossier-doc-card"
                        >
                          <div className="dossier-doc-media">
                            <img
                              src={doctor.photo}
                              alt={doctor.name}
                              loading="lazy"
                            />
                            {doctor.specialist?.name && (
                              <span className="dossier-stamp dossier-doc-stamp">
                                {doctor.specialist.name}
                              </span>
                            )}
                          </div>
                          <div className="dossier-doc-body">
                            <h3 className="dossier-doc-name">{doctor.name}</h3>
                            {location && (
                              <p className="dossier-doc-hospital">{location}</p>
                            )}
                            <div className="dossier-doc-footer">
                              <div className="dossier-doc-meta">
                                <span className="dossier-doc-yoe">
                                  {doctor.yoe} yrs exp
                                </span>
                                {typeof price === "number" && (
                                  <span className="dossier-doc-fee">
                                    {formatRupiah(price)}
                                  </span>
                                )}
                              </div>
                              <span className="dossier-doc-cta">Book →</span>
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>
          )}

          {showHospitalsSection && (
            <section
              id="Partner-Hospitals"
              className="dossier-band dossier-band-navy-alt"
            >
              <div className="dossier-container">
                <div className="dossier-section-head">
                  <div className="dossier-section-title-group">
                    <span className="dossier-eyebrow dossier-eyebrow--gold">
                      03 / Hospitals
                    </span>
                    <h2 className="dossier-h2">Partner Hospitals</h2>
                  </div>
                  {!isLoadingHospitals && !isErrorHospitals && (
                    <p className="dossier-section-note">
                      {filteredHospitals.length}{" "}
                      {filteredHospitals.length === 1
                        ? "facility"
                        : "facilities"}
                    </p>
                  )}
                </div>

                {isLoadingHospitals ? (
                  <div className="dossier-hosp-grid" aria-busy="true">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div
                        key={i}
                        className="dossier-skeleton dossier-skeleton--hosp"
                      />
                    ))}
                  </div>
                ) : isErrorHospitals ? (
                  <div role="alert" className="dossier-empty dossier-alert">
                    <p>Failed to load partner hospitals. Please try again.</p>
                    <button
                      type="button"
                      onClick={() => void refetchHospitals()}
                      className="dossier-btn dossier-btn--outline-dark dossier-btn--sm"
                    >
                      Retry
                    </button>
                  </div>
                ) : filteredHospitals.length === 0 ? (
                  <div className="dossier-empty">
                    <p>No partner hospitals available yet.</p>
                  </div>
                ) : (
                  <div className="dossier-hosp-grid">
                    {filteredHospitals.map((hospital) => (
                      <Link
                        key={hospital.id}
                        to={`/customer/hospital/details/${hospital.id}`}
                        className="dossier-hosp-card"
                      >
                        <div className="dossier-hosp-media">
                          <img
                            src={hospital.photo}
                            alt={hospital.name}
                            loading="lazy"
                          />
                        </div>
                        <div className="dossier-hosp-body">
                          <span className="dossier-stamp dossier-stamp--gold-dark">
                            {hospital.city}
                          </span>
                          <h3 className="dossier-hosp-name">{hospital.name}</h3>
                          <div className="dossier-hosp-footer">
                            <span className="dossier-hosp-stats">
                              {hospital.doctors_count}{" "}
                              {hospital.doctors_count === 1
                                ? "Physician"
                                : "Physicians"}{" "}
                              · {hospital.specialists_count}{" "}
                              {hospital.specialists_count === 1
                                ? "Dept"
                                : "Depts"}
                            </span>
                            <span className="dossier-hosp-cta">View →</span>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </section>
          )}
        </>
      )}
    </CustomerShell>
  );
}

export default DiscoverPage;
