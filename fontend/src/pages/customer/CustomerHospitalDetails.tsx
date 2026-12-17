import { Link, useParams } from "react-router-dom";
import { useFetchHospital } from "../../hooks/useHospitals";
import { useDoctorsByHospitalSpecialist } from "../../hooks/useDoctors";
import CustomerTopNav from "../../components/CustomerTopNav";
import RatingBadge from "../../components/RatingBadge";

function CustomerHospitalDetails() {
  const { hospitalId, specialistId } = useParams<{
    hospitalId: string;
    specialistId: string;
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
    parsedSpecialistId > 0
      ? `/customer/discover/${parsedSpecialistId}/hospitals`
      : "/";
  const backLabel =
    parsedSpecialistId > 0 ? "Back to Hospitals" : "Back to Discover";

  const {
    data: hospital,
    isLoading,
    isError,
  } = useFetchHospital(parsedHospitalId);

  const {
    data: doctors,
    isLoading: isLoadingDoctors,
    isError: isErrorDoctors,
  } = useDoctorsByHospitalSpecialist(parsedHospitalId, parsedSpecialistId);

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
        />
        <main className="flex flex-col flex-1">
          {isLoading ? (
            <p className="py-6 px-5 text-center font-medium text-brand-muted">
              Loading hospital details...
            </p>
          ) : isError || !hospital ? (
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
                className="relative w-full h-[460px] overflow-hidden bg-brand-navy-surface"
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
                    <p className="font-semibold text-lg leading-none text-brand-muted">
                      2040 Reviews
                    </p>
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
                      {doctors?.length ?? 0} Doctors
                    </p>
                  </div>
                </div>
                {isLoadingDoctors ? (
                  <p className="py-4 text-center font-medium text-brand-muted">
                    Loading doctors...
                  </p>
                ) : isErrorDoctors ? (
                  <p
                    role="alert"
                    className="py-4 text-center font-medium text-brand-danger"
                  >
                    Failed to load doctors.
                  </p>
                ) : doctors && doctors.length > 0 ? (
                  <div className="flex flex-col gap-4">
                    {doctors.map((doctor, index) => (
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
                                alt=""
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
                                  {doctor.specialist.name}
                                </p>
                              </div>
                            </div>
                            <RatingBadge />
                          </div>
                          <hr className="border-brand-subtle" />
                          <div className="grid grid-cols-2 gap-4">
                            <div className="flex flex-col gap-2 items-center text-center shrink-0">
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
                            <div className="flex flex-col gap-2 items-center text-center">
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
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="brand-card-glass flex flex-col items-center justify-center p-5 text-center">
                    <p className="font-semibold text-brand-muted">
                      No doctors available for this specialist.
                    </p>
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
                    <iframe
                      title={`Map of ${hospital.name}`}
                      loading="lazy"
                      className="size-full border-none"
                      src={`https://www.google.com/maps/embed/v1/place?q=${encodeURIComponent(hospital.name)}&key=AIzaSyBFw0Qbyq9zTFTd-tUY6dZWTgaQzuU17R8`}
                    />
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
