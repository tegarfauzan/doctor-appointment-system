import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useFetchSpecialist } from "../../hooks/useSpecialists";
import CustomerTopNav from "../../components/CustomerTopNav";
import RatingBadge from "../../components/RatingBadge";
import DoctorMetaStats from "../../components/DoctorMetaStats";

function BrowseHospital() {
  const { specialistId } = useParams<{ specialistId: string }>();
  const rawSpecialistId = Number(specialistId);
  const parsedSpecialistId =
    Number.isInteger(rawSpecialistId) && rawSpecialistId > 0
      ? rawSpecialistId
      : 0;

  const {
    data: specialist,
    isLoading,
    isError,
  } = useFetchSpecialist(parsedSpecialistId);

  const [selectedHospitalId, setSelectedHospitalId] = useState<number | null>(
    null
  );

  const hospitals = specialist?.hospitals ?? [];
  const doctors = specialist?.doctors ?? [];
  const activeHospitalId =
    selectedHospitalId && hospitals.some((h) => h.id === selectedHospitalId)
      ? selectedHospitalId
      : null;
  const selectedHospital = activeHospitalId
    ? hospitals.find((h) => h.id === activeHospitalId) ?? null
    : null;
  const filteredDoctors = activeHospitalId
    ? doctors.filter((doctor) => doctor.hospital_id === activeHospitalId)
    : doctors;

  return (
    <div id="Mobile-Body" className="min-w-0 flex flex-col flex-1 bg-brand-navy-deep">
      <div
        id="Content-Container"
        className="brand-surface-navy flex flex-col min-h-screen w-full max-w-[640px] mx-auto"
      >
        <CustomerTopNav
          title="Specialist Doctors"
          backTo="/"
          backLabel="Back to Discover"
          useHistoryBack
        />
        <main className="flex flex-col flex-1">
          {isLoading ? (
            <p className="py-6 px-5 text-center font-medium text-brand-muted">
              Loading specialist doctors...
            </p>
          ) : !parsedSpecialistId || isError || !specialist ? (
            <div className="flex flex-col items-center justify-center flex-1 p-5 gap-4 text-center">
              <p role="alert" className="font-semibold text-brand-danger">
                Specialist not found or failed to load.
              </p>
              <Link to="/" className="brand-btn brand-btn-primary text-sm">
                Back to Discover
              </Link>
            </div>
          ) : (
            <>
              <div className="brand-card-glass flex items-center py-5 px-4 gap-4 mx-5">
                <div className="flex size-[72px] rounded-2xl bg-white/10 border border-white/10 overflow-hidden shrink-0 p-2">
                  <img
                    src={specialist.photo}
                    className="size-full object-contain"
                    alt=""
                  />
                </div>
                <div className="flex flex-col gap-[6px] min-w-0 flex-1">
                  <p className="font-semibold text-lg text-brand-white line-clamp-1">
                    {specialist.name}
                  </p>
                  <div className="flex items-center gap-1 text-nowrap">
                    <img
                      src="/assets/images/icons/profile-2user-grey.svg"
                      className="flex size-5 shrink-0 brand-icon-on-dark"
                      alt=""
                    />
                    <p className="font-semibold text-brand-muted leading-none">
                      {doctors.length} Doctors
                    </p>
                  </div>
                  <p className="font-bold text-sm text-brand-gold leading-none">
                    Rp {specialist.price.toLocaleString("id-ID")}
                  </p>
                </div>
              </div>

              {hospitals.length > 0 && (
                <div className="flex flex-col gap-3 px-5 mt-5">
                  <p className="font-bold text-sm text-brand-white leading-none">
                    Filter by Hospital
                  </p>
                  <div
                    className="flex items-center gap-2"
                    style={{ flexWrap: "wrap" }}
                  >
                    <button
                      type="button"
                      aria-pressed={activeHospitalId === null}
                      onClick={() => setSelectedHospitalId(null)}
                      className={`brand-focus-gold rounded-full border py-2 px-3 text-xs font-bold leading-none text-nowrap cursor-pointer transition-300 ${
                        activeHospitalId === null
                          ? "border-brand-gold bg-brand-gold-soft text-brand-gold"
                          : "border-brand-control bg-brand-navy-surface text-brand-white"
                      }`}
                    >
                      All Hospitals ({doctors.length})
                    </button>
                    {hospitals.map((hospital) => {
                      const isSelected = activeHospitalId === hospital.id;
                      return (
                        <button
                          key={hospital.id}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => setSelectedHospitalId(hospital.id)}
                          className={`brand-focus-gold rounded-full border py-2 px-3 text-xs font-bold leading-none text-nowrap cursor-pointer transition-300 ${
                            isSelected
                              ? "border-brand-gold bg-brand-gold-soft text-brand-gold"
                              : "border-brand-control bg-brand-navy-surface text-brand-white"
                          }`}
                        >
                          {hospital.name} ({hospital.doctors_count})
                        </button>
                      );
                    })}
                  </div>
                  {selectedHospital && (
                    <div
                      className="brand-card-glass p-4 flex items-center justify-between gap-3"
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
                        to={`/customer/hospital/details/${selectedHospital.id}/${specialist.id}`}
                        className="brand-focus-gold rounded-[4px] text-sm font-bold text-brand-gold text-nowrap"
                      >
                        View Hospital Info
                      </Link>
                    </div>
                  )}
                </div>
              )}

              <div
                id="Browse-Doctors"
                className="flex flex-col w-full flex-1 p-5 gap-4 mt-2 mb-5"
              >
                <div className="flex flex-col gap-1">
                  <h2 className="font-bold text-lg text-brand-white">
                    Available Doctors
                  </h2>
                  <div className="flex items-center gap-1 text-nowrap">
                    <img
                      src="/assets/images/icons/stetoscop-grey.svg"
                      className="flex size-5 shrink-0 brand-icon-on-dark"
                      alt=""
                    />
                    <p className="font-semibold text-brand-muted leading-none">
                      {filteredDoctors.length} Doctors
                    </p>
                  </div>
                </div>
                {filteredDoctors.length > 0 ? (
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
                                loading={index >= 2 ? "lazy" : undefined}
                              />
                            </div>
                            <div className="flex flex-col gap-[6px] min-w-0 flex-1">
                              <p className="font-semibold text-brand-white">
                                {doctor.name}
                              </p>
                              <div className="flex items-center gap-1 text-nowrap min-w-0">
                                <img
                                  src="/assets/images/icons/stetoscop-grey.svg"
                                  className="flex size-5 shrink-0 brand-icon-on-dark"
                                  alt=""
                                />
                                <p className="font-semibold text-brand-muted truncate">
                                  {specialist.name}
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
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="brand-card-glass flex flex-col items-center justify-center p-5 gap-4 text-center">
                    <p className="font-semibold text-brand-muted">
                      {activeHospitalId !== null && doctors.length > 0
                        ? "No doctors available at this hospital for this specialist."
                        : "No doctors available for this specialist yet."}
                    </p>
                    {activeHospitalId !== null && doctors.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setSelectedHospitalId(null)}
                        className="brand-btn brand-btn-outline text-sm"
                      >
                        Show All Hospitals
                      </button>
                    )}
                  </div>
                )}
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default BrowseHospital;
