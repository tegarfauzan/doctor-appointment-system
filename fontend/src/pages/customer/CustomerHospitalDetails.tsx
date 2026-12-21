import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useFetchHospital } from "../../hooks/useHospitals";
import CustomerTopNav from "../../components/CustomerTopNav";
import RatingBadge from "../../components/RatingBadge";
import DoctorMetaStats from "../../components/DoctorMetaStats";
import {
  getGoogleMapsEmbedUrl,
  getGoogleMapsSearchUrl,
} from "../../utils/maps";

function CustomerHospitalDetails() {
  const { hospitalId, specialistId } = useParams<{
    hospitalId: string;
    specialistId?: string;
  }>();

  const rawHospitalId = Number(hospitalId);
  const rawSpecialistId = Number(specialistId);
  const parsedHospitalId =
    Number.isInteger(rawHospitalId) && rawHospitalId > 0 ? rawHospitalId : 0;
  const parsedSpecialistId =
    Number.isInteger(rawSpecialistId) && rawSpecialistId > 0
      ? rawSpecialistId
      : 0;
  const backTo =
    parsedSpecialistId > 0 ? `/?specialist=${parsedSpecialistId}` : "/";
  const backLabel = "Back to Discover";

  const {
    data: hospital,
    isLoading,
    isError,
  } = useFetchHospital(parsedHospitalId);

  const selectionKey = `${parsedHospitalId}:${parsedSpecialistId}`;
  const [userSelection, setUserSelection] = useState<{
    key: string;
    specialistId: number | null;
  } | null>(null);

  const hospitalDoctors = hospital?.doctors ?? [];
  const hospitalSpecialists = hospital?.specialists ?? [];
  const activeSpecialistId =
    userSelection?.key === selectionKey
      ? userSelection.specialistId
      : parsedSpecialistId > 0
        ? parsedSpecialistId
        : null;
  const filteredDoctors = activeSpecialistId
    ? hospitalDoctors.filter(
        (doctor) => doctor.specialist_id === activeSpecialistId
      )
    : hospitalDoctors;

  const mapEmbedUrl = hospital ? getGoogleMapsEmbedUrl(hospital.name) : null;
  const hasHospital = !isLoading && !isError && Boolean(hospital);
  const phoneDigits = hospital?.phone?.replace(/\D/g, "") ?? "";
  const sanitizedPhone = phoneDigits
    ? `${hospital?.phone?.trim().startsWith("+") ? "+" : ""}${phoneDigits}`
    : "";

  return (
    <div id="Mobile-Body" className="min-w-0 flex flex-col flex-1 bg-brand-navy-deep">
      <div
        id="Content-Container"
        className="brand-surface-navy flex flex-col min-h-screen w-full max-w-[640px] mx-auto"
      >
        <CustomerTopNav
          title="Hospital Details"
          backTo={backTo}
          backLabel={backLabel}
          overlay={hasHospital}
          useHistoryBack
        />
        <main className="flex flex-col flex-1">
          {isLoading ? (
            <p className="py-6 px-5 text-center font-medium text-brand-muted">
              Loading hospital details...
            </p>
          ) : !parsedHospitalId || isError || !hospital ? (
            <div className="flex flex-col items-center justify-center flex-1 p-5 gap-4 text-center">
              <p role="alert" className="font-semibold text-brand-danger">
                Hospital not found or failed to load.
              </p>
              <Link to={backTo} className="brand-btn brand-btn-primary text-sm">
                {backLabel}
              </Link>
            </div>
          ) : (
            <>
              <div
                id="Thumbnail"
                className="relative w-full h-[270px] overflow-hidden bg-brand-navy-surface"
              >
                <div className="absolute z-10 w-full h-[100px] bg-[linear-gradient(180deg,rgba(7,14,30,0.5)_0%,rgba(7,14,30,0)_100%)]" />
                <img
                  src={hospital.photo}
                  className="size-full object-cover"
                  alt={hospital.name}
                />
              </div>
              <div className="brand-card-glass flex flex-col p-5 gap-6 mx-5 mt-5">
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-2">
                    <RatingBadge />
                  </div>
                  <div className="flex flex-col gap-[6px]">
                    <h2 className="font-bold text-2xl leading-tight text-brand-white">
                      {hospital.name}
                    </h2>
                    <div className="flex items-center gap-1">
                      <img
                        src="/assets/images/icons/location-grey.svg"
                        className="flex size-6 shrink-0 brand-icon-on-dark"
                        alt=""
                      />
                      <p className="font-semibold text-lg text-brand-muted">
                        {hospital.city} ({hospital.post_code})
                      </p>
                    </div>
                  </div>
                </div>
                <hr className="border-brand-subtle" />
                <div className="flex flex-col gap-2">
                  <h3 className="font-bold leading-none text-brand-white">
                    About Hospital
                  </h3>
                  <p className="font-medium leading-[1.6em] text-brand-muted">
                    {hospital.about}
                  </p>
                </div>
              </div>
              <div
                id="Browse-Doctors"
                className="flex flex-col w-full p-5 gap-4 mt-2"
              >
                <div className="flex flex-col gap-1">
                  <h2 className="font-bold text-lg text-brand-white">
                    Available Doctors
                  </h2>
                  <div className="flex items-center gap-1 text-nowrap">
                    <img
                      src="/assets/images/icons/profile-2user-grey.svg"
                      className="flex size-5 shrink-0 brand-icon-on-dark"
                      alt=""
                    />
                    <p className="font-semibold text-brand-muted leading-none">
                      {filteredDoctors.length} Doctors
                    </p>
                  </div>
                </div>

                {hospitalSpecialists.length > 0 && (
                  <div
                    className="flex items-center gap-2"
                    style={{ flexWrap: "wrap" }}
                  >
                    <button
                      type="button"
                      aria-pressed={activeSpecialistId === null}
                      onClick={() =>
                        setUserSelection({
                          key: selectionKey,
                          specialistId: null,
                        })
                      }
                      className={`brand-focus-gold rounded-full border py-2 px-3 text-xs font-bold leading-none text-nowrap cursor-pointer transition-300 ${
                        activeSpecialistId === null
                          ? "border-brand-gold bg-brand-gold-soft text-brand-gold"
                          : "border-brand-control bg-brand-navy-surface text-brand-white"
                      }`}
                    >
                      All Specialists ({hospitalDoctors.length})
                    </button>
                    {hospitalSpecialists.map((spec) => {
                      const count = hospitalDoctors.filter(
                        (doctor) => doctor.specialist_id === spec.id
                      ).length;
                      const isSelected = activeSpecialistId === spec.id;
                      return (
                        <button
                          key={spec.id}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() =>
                            setUserSelection({
                              key: selectionKey,
                              specialistId: spec.id,
                            })
                          }
                          className={`brand-focus-gold rounded-full border py-2 px-3 text-xs font-bold leading-none text-nowrap cursor-pointer transition-300 ${
                            isSelected
                              ? "border-brand-gold bg-brand-gold-soft text-brand-gold"
                              : "border-brand-control bg-brand-navy-surface text-brand-white"
                          }`}
                        >
                          {spec.name} ({count})
                        </button>
                      );
                    })}
                  </div>
                )}

                {filteredDoctors.length > 0 ? (
                  <div className="flex flex-col gap-4">
                    {filteredDoctors.map((doctor, index) => (
                      <Link
                        to={`/customer/doctor/details/${doctor.id}`}
                        key={doctor.id}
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
                                  {doctor.specialist?.name ?? "Specialist"}
                                </p>
                              </div>
                            </div>
                            <RatingBadge />
                          </div>
                          <hr className="border-brand-subtle" />
                          <DoctorMetaStats
                            yoe={doctor.yoe}
                            gender={doctor.gender}
                          />
                          {typeof doctor.specialist?.price === "number" && (
                            <>
                              <hr className="border-brand-subtle" />
                              <div className="flex items-center justify-between gap-3">
                                <p className="text-sm font-medium text-brand-muted leading-none">
                                  Consultation Fee
                                </p>
                                <p className="font-bold text-sm text-brand-gold text-nowrap leading-none">
                                  Rp{" "}
                                  {doctor.specialist.price.toLocaleString(
                                    "id-ID"
                                  )}
                                </p>
                              </div>
                            </>
                          )}
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="brand-card-glass flex flex-col items-center justify-center p-5 gap-4 text-center">
                    <p className="font-semibold text-brand-muted">
                      {activeSpecialistId !== null && hospitalDoctors.length > 0
                        ? "No doctors available for this specialist."
                        : "No doctors available at this hospital yet."}
                    </p>
                    {activeSpecialistId !== null && hospitalDoctors.length > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          setUserSelection({
                            key: selectionKey,
                            specialistId: null,
                          })
                        }
                        className="brand-btn brand-btn-outline text-sm"
                      >
                        Show All Specialists
                      </button>
                    )}
                  </div>
                )}
              </div>
              <div className="brand-card-glass flex items-center p-4 gap-3 mx-5">
                <div className="flex size-[52px] rounded-full bg-brand-navy-surface border border-white/10 overflow-hidden shrink-0">
                  <img
                    src={hospital.photo}
                    className="size-full object-cover"
                    alt=""
                  />
                </div>
                <div className="flex flex-col gap-[6px] min-w-0 flex-1 overflow-hidden">
                  <div className="flex items-center gap-1 min-w-0">
                    <p className="font-bold text-brand-white truncate">
                      {hospital.name}
                    </p>
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      className="flex size-5 shrink-0 text-brand-gold"
                      aria-hidden="true"
                    >
                      <path
                        d="M21.56 10.74L20.2 9.16C19.94 8.86 19.73 8.3 19.73 7.9V6.2C19.73 5.14 18.86 4.27 17.8 4.27H16.1C15.71 4.27 15.14 4.06 14.84 3.8L13.26 2.44C12.57 1.85 11.44 1.85 10.74 2.44L9.17 3.81C8.87 4.06 8.3 4.27 7.91 4.27H6.18C5.12 4.27 4.25 5.14 4.25 6.2V7.91C4.25 8.3 4.04 8.86 3.79 9.16L2.44 10.75C1.86 11.44 1.86 12.56 2.44 13.25L3.79 14.84C4.04 15.14 4.25 15.7 4.25 16.09V17.8C4.25 18.86 5.12 19.73 6.18 19.73H7.91C8.3 19.73 8.87 19.94 9.17 20.2L10.75 21.56C11.44 22.15 12.57 22.15 13.27 21.56L14.85 20.2C15.15 19.94 15.71 19.73 16.11 19.73H17.81C18.87 19.73 19.74 18.86 19.74 17.8V16.1C19.74 15.71 19.95 15.14 20.21 14.84L21.57 13.26C22.15 12.57 22.15 11.43 21.56 10.74ZM16.16 10.11L11.33 14.94C11.19 15.08 11 15.16 10.8 15.16C10.6 15.16 10.41 15.08 10.27 14.94L7.85 12.52C7.56 12.23 7.56 11.75 7.85 11.46C8.14 11.17 8.62 11.17 8.91 11.46L10.8 13.35L15.1 9.05C15.39 8.76 15.87 8.76 16.16 9.05C16.45 9.34 16.45 9.82 16.16 10.11Z"
                        fill="currentColor"
                      />
                    </svg>
                  </div>
                  <p className="font-semibold text-brand-muted leading-none">
                    Hospital CS
                  </p>
                </div>
                {sanitizedPhone && (
                  <a
                    href={`tel:${sanitizedPhone}`}
                    aria-label={`Call ${hospital.name}`}
                    className="brand-btn-primary brand-focus-gold flex items-center justify-center size-11 rounded-full border border-brand-gold shrink-0 transition-300"
                  >
                    <svg
                      width="44"
                      height="44"
                      viewBox="0 0 44 44"
                      fill="none"
                      className="size-11 shrink-0"
                      aria-hidden="true"
                    >
                      <path
                        d="M21.2083 24.4583L19.6666 26C19.3416 26.325 18.825 26.325 18.4916 26.0083C18.4 25.9166 18.3083 25.8333 18.2166 25.7416C17.3583 24.875 16.5833 23.9666 15.8916 23.0166C15.2083 22.0666 14.6583 21.1166 14.2583 20.175C13.8666 19.225 13.6666 18.3166 13.6666 17.45C13.6666 16.8833 13.7666 16.3416 13.9666 15.8416C14.1666 15.3333 14.4833 14.8666 14.925 14.45C15.4583 13.925 16.0416 13.6666 16.6583 13.6666C16.8916 13.6666 17.125 13.7166 17.3333 13.8166C17.55 13.9166 17.7416 14.0666 17.8916 14.2833L19.825 17.0083C19.975 17.2166 20.0833 17.4083 20.1583 17.5916C20.2333 17.7666 20.275 17.9416 20.275 18.1C20.275 18.3 20.2166 18.5 20.1 18.6916C19.9916 18.8833 19.8333 19.0833 19.6333 19.2833L19 19.9416C18.9083 20.0333 18.8666 20.1416 18.8666 20.275C18.8666 20.3416 18.875 20.4 18.8916 20.4666C18.9166 20.5333 18.9416 20.5833 18.9583 20.6333C19.1083 20.9083 19.3666 21.2666 19.7333 21.7C20.1083 22.1333 20.5083 22.575 20.9416 23.0166C21.025 23.1 21.1166 23.1833 21.2 23.2666C21.5333 23.5916 21.5416 24.125 21.2083 24.4583Z"
                        fill="currentColor"
                      />
                      <path
                        d="M30.3083 27.275C30.3083 27.5083 30.2667 27.75 30.1833 27.9833C30.1583 28.05 30.1333 28.1166 30.1 28.1833C29.9583 28.4833 29.775 28.7666 29.5333 29.0333C29.125 29.4833 28.675 29.8083 28.1667 30.0166C28.1583 30.0166 28.15 30.025 28.1417 30.025C27.65 30.225 27.1167 30.3333 26.5417 30.3333C25.6917 30.3333 24.7833 30.1333 23.825 29.725C22.8667 29.3166 21.9083 28.7666 20.9583 28.075C20.6333 27.8333 20.3083 27.5916 20 27.3333L22.725 24.6083C22.9583 24.7833 23.1667 24.9166 23.3417 25.0083C23.3833 25.025 23.4333 25.05 23.4917 25.075C23.5583 25.1 23.625 25.1083 23.7 25.1083C23.8417 25.1083 23.95 25.0583 24.0417 24.9666L24.675 24.3416C24.8833 24.1333 25.0833 23.975 25.275 23.875C25.4667 23.7583 25.6583 23.7 25.8667 23.7C26.025 23.7 26.1917 23.7333 26.375 23.8083C26.5583 23.8833 26.75 23.9916 26.9583 24.1333L29.7167 26.0916C29.9333 26.2416 30.0833 26.4166 30.175 26.625C30.2583 26.8333 30.3083 27.0416 30.3083 27.275Z"
                        fill="currentColor"
                      />
                    </svg>
                  </a>
                )}
              </div>
              <div className="brand-card-glass flex flex-col p-5 gap-4 mx-5 mt-5 mb-6">
                <h2 className="font-bold text-lg leading-none text-brand-white">
                  Hospital Address
                </h2>
                <div className="w-full h-[270px] overflow-hidden rounded-[20px] border border-white/10 bg-brand-navy-surface">
                  <div id="g-mapdisplay" className="size-full">
                    {mapEmbedUrl ? (
                      <iframe
                        title={`Map of ${hospital.name}`}
                        loading="lazy"
                        className="size-full border-none"
                        src={mapEmbedUrl}
                      />
                    ) : (
                      <a
                        href={getGoogleMapsSearchUrl(hospital.name)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="brand-focus-gold flex size-full items-center justify-center font-semibold text-sm text-brand-gold"
                      >
                        Open in Google Maps
                      </a>
                    )}
                  </div>
                </div>
                <p className="font-semibold leading-[1.6em] text-brand-white">
                  {hospital.address} {hospital.post_code} Indonesia
                </p>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default CustomerHospitalDetails;
