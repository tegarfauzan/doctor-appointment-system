import { Link, useParams } from "react-router-dom";
import { useFetchSpecialist } from "../../hooks/useSpecialists";
import CustomerTopNav from "../../components/CustomerTopNav";
import RatingBadge from "../../components/RatingBadge";

function BrowseHospital() {
  const { specialistId } = useParams();
  const {
    data: specialist,
    isLoading,
    isError,
  } = useFetchSpecialist(Number(specialistId));

  return (
    <div id="Mobile-Body" className="min-w-0 flex flex-col flex-1 bg-brand-navy-deep">
      <div
        id="Content-Container"
        className="brand-surface-navy flex flex-col min-h-screen w-full max-w-[640px] mx-auto"
      >
        <CustomerTopNav
          title="Hospital Specialist"
          backTo="/"
          backLabel="Back to Discover"
        />
        <main className="flex flex-col flex-1">
          {isLoading ? (
            <p className="py-6 px-5 text-center font-medium text-brand-muted">
              Loading specialist details...
            </p>
          ) : isError || !specialist ? (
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
                <div className="flex flex-col gap-[6px] min-w-0">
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
                      {specialist.doctors?.length ?? 0} Doctors
                    </p>
                  </div>
                </div>
              </div>
              <div
                id="Browse-Hospitals"
                className="flex flex-col w-full flex-1 p-5 gap-4 mt-2 mb-5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex flex-col gap-1">
                    <h2 className="font-bold text-lg text-brand-white">
                      Browse Hospitals
                    </h2>
                    <div className="flex items-center gap-1 text-nowrap">
                      <img
                        src="/assets/images/icons/hospital-grey.svg"
                        className="flex size-5 shrink-0 brand-icon-on-dark"
                        alt=""
                      />
                      <p className="font-semibold text-brand-muted leading-none">
                        {specialist.hospitals?.length ?? 0} Total Hospitals
                      </p>
                    </div>
                  </div>
                </div>
                {specialist.hospitals && specialist.hospitals.length > 0 ? (
                  <div className="flex flex-col gap-4">
                    {specialist.hospitals.map((hospital, index) => (
                      <Link
                        key={hospital.id}
                        to={`/customer/hospital/details/${hospital.id}/${specialist.id}`}
                        className="card brand-focus-gold rounded-2xl"
                      >
                        <div className="brand-card-glass flex items-center p-4 gap-4">
                          <div className="flex w-[100px] h-[120px] rounded-xl bg-brand-navy-surface border border-white/10 overflow-hidden shrink-0">
                            <img
                              src={hospital.photo}
                              className="size-full object-cover"
                              alt=""
                              loading={index >= 2 ? "lazy" : undefined}
                            />
                          </div>
                          <div className="flex flex-col gap-[6px] min-w-0 flex-1 overflow-hidden">
                            <p className="font-semibold text-lg text-brand-white">
                              {hospital.name}
                            </p>
                            <div className="flex items-center gap-1 text-nowrap">
                              <img
                                src="/assets/images/icons/profile-2user-grey.svg"
                                className="flex size-5 shrink-0 brand-icon-on-dark"
                                alt=""
                              />
                              <p className="font-semibold text-brand-muted truncate">
                                {hospital.doctors_count} Doctors
                              </p>
                            </div>
                            <div className="flex items-center gap-1 text-nowrap">
                              <img
                                src="/assets/images/icons/location-grey.svg"
                                className="flex size-5 shrink-0 brand-icon-on-dark"
                                alt=""
                              />
                              <p className="font-semibold text-brand-muted truncate">
                                {hospital.city} {hospital.post_code}
                              </p>
                            </div>
                            <div className="flex items-center gap-2 text-nowrap">
                              <RatingBadge />
                              <p className="font-semibold text-sm text-brand-muted truncate">
                                (2400 Reviews)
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
                      No hospitals available for this specialist yet.
                    </p>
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
