import { Link, useParams } from "react-router-dom";
import { useFetchHospital } from "../../hooks/useHospitals";
import { useDoctorsByHospitalSpecialist } from "../../hooks/useDoctors";

function CustomerHospitalDetails() {
  const { hospitalId, specialistId } = useParams<{
    hospitalId: string;
    specialistId: string;
  }>();

  const {
    data: hospital,
    isLoading,
    error,
  } = useFetchHospital(Number(hospitalId));

  const {
    data: doctors,
    isPending: isLoadingDoctors,
    isError: isErrorDoctors,
  } = useDoctorsByHospitalSpecialist(
    Number(hospitalId),
    Number(specialistId)
  );

  if (isLoading) return <p className="p-4">Loading hospital details...</p>;
  if (error || !hospital)
    return <p className="p-4 text-red-500">Failed to load hospital</p>;

  return (
    <div id="Mobile-Body" className="flex flex-col flex-1 bg-[#dae1e9]">
      <div
        id="Content-Container"
        className="flex flex-col min-h-screen w-full max-w-[640px] mx-auto bg-monday-background"
      >
        <div id="Top-Nav" className="flex relative w-full">
          <div className="fixed z-30 top-0 w-full max-w-[640px] px-5 pt-8">
            <div className="flex items-center justify-between h-[76px] bg-white rounded-2xl p-4 gap-5 drop-shadow-sm">
              <Link to={`/customer/discover/${specialistId}/hospitals`}
                className="size-11 flex shrink-0"
              >
                <img
                  src="/assets/images/icons/mobile-back-button.svg"
                  className="size-full"
                  alt="icon"
                />
              </Link>
              <h1 className="font-bold text-lg leading-none text-center">
                Hospital Details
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
        <main className="flex flex-col flex-1">
          <div
            id="Thumbnail"
            className="relative w-full h-[460px] overflow-hidden bg-monday-background"
          >
            <div className="absolute z-10 w-full h-[100px] bg-[linear-gradient(180deg,rgba(7,14,30,0.5)_0%,rgba(7,14,30,0)_100%)]" />
            <img
              src={hospital.photo}
              className="size-full object-cover"
              alt="icon"
            />
          </div>
          <div className="flex flex-col w-full py-6 px-5 bg-white gap-8">
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <div className="flex items-center rounded-full w-fit h-fit shrink-0 bg-monday-orange py-[6px] px-[10px] gap-0.5">
                  <img
                    src="/assets/images/icons/star-sliced-white.svg"
                    className="flex size-5 shrink-0"
                    alt="icon"
                  />
                  <p className="font-semibold leading-none text-white">4.8</p>
                </div>
                <p className="font-semibold text-lg leading-none text-monday-gray">
                  2040 Reviews
                </p>
              </div>
              <div className="flex flex-col gap-[6px]">
                <p className="font-bold text-2xl leading-none">
                  {hospital.name}
                </p>
                <div className="flex items-center gap-1">
                  <img
                    src="/assets/images/icons/location-grey.svg"
                    className="flex size-6 shrink-0"
                    alt="icon"
                  />
                  <p className="font-semibold text-lg text-monday-gray">
                    {hospital.city} ({hospital.post_code})
                  </p>
                </div>
              </div>
            </div>
            <hr className="border-monday-stroke" />
            <div className="flex flex-col gap-2">
              <p className="font-bold leading-none">About Hospital</p>
              <p className="font-medium leading-[1.6em] text-monday-gray">
                {hospital.about}
              </p>
            </div>
          </div>
          <div
            id="Browse-Doctors"
            className="flex flex-col w-full p-5 gap-4 bg-white mt-5"
          >
            <div className="flex items-center justify-between">
              <div className="flex flex-col gap-1">
                <h2 className="font-bold text-lg">Available Doctors</h2>
                <div className="flex items-center gap-1 text-nowrap">
                  <img
                    src="/assets/images/icons/profile-2user-grey.svg"
                    className="flex size-5 shrink-0"
                    alt="icon"
                  />
                  <p className="font-semibold text-monday-gray leading-none">
                    {doctors?.length ?? 0} Doctors
                  </p>
                </div>
              </div>
            </div>
            {isLoadingDoctors ? (
              <p className="py-4 text-center font-medium text-monday-gray">
                Loading doctors...
              </p>
            ) : isErrorDoctors ? (
              <p className="py-4 text-center font-medium text-monday-red">
                Failed to load doctors.
              </p>
            ) : doctors && doctors.length > 0 ? (
              <div className="flex flex-col gap-4">
                {doctors.map((doctor, index) => (
                  <Link
                    to={`/customer/doctor/details/${doctor.id}`}
                    key={doctor.id}
                    className="card"
                  >
                    <div className="flex flex-col rounded-2xl border border-monday-stroke p-4 bg-white gap-4">
                      <div className="flex items-center gap-[10px]">
                        <div className="flex size-16 rounded-full bg-monday-background overflow-hidden shrink-0">
                          <img
                            src={doctor.photo}
                            className="size-full object-cover"
                            alt="icon"
                            loading={index >= 2 ? "lazy" : undefined}
                          />
                        </div>
                        <div className="flex flex-col gap-[6px] w-full">
                          <p className="font-semibold">{doctor.name}</p>
                          <div className="flex items-center gap-1 text-nowrap">
                            <img
                              src="/assets/images/icons/stetoscop-grey.svg"
                              className="flex size-5 shrink-0"
                              alt="icon"
                            />
                            <p className="font-semibold text-monday-gray leading-none">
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
                          <p className="font-semibold leading-none text-white">
                            4.8
                          </p>
                        </div>
                      </div>
                      <hr className="border border-monday-stroke" />
                      <div className="grid grid-cols-2 gap-4">
                        <div className="flex flex-col gap-2 items-center text-center shrink-0">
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
                        <div className="flex flex-col gap-2 items-center text-center">
                          <p className="flex items-center gap-0.5 font-semibold leading-none">
                            <img
                              src={
                                doctor.gender == "Male"
                                  ? "/assets/images/icons/man-black-fill.svg"
                                  : "/assets/images/icons/woman-black-fill.svg"
                              }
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
                  </Link>
                ))}
              </div>
            ) : (
              <p className="py-4 text-center font-medium text-monday-gray">
                No doctors available for this specialist.
              </p>
            )}
          </div>
          <div className="flex items-center rounded-2xl p-4 bg-white gap-2 mx-5 mt-5">
            <div className="flex size-[52px] rounded-full bg-monday-background overflow-hidden shrink-0">
              <img
                src={hospital.photo}
                className="size-full object-cover"
                alt="icon"
              />
            </div>
            <div className="flex flex-col gap-[6px] w-full overflow-hidden">
              <div className="flex items-center gap-1 text-nowrap">
                <p className="font-bold truncate">{hospital.name}</p>
                <img
                  src="/assets/images/icons/verify-blue-fill.svg"
                  className="flex size-5 shrink-0"
                  alt="icon"
                />
              </div>
              <p className="font-semibold text-monday-gray leading-none">
                Hospital CS
              </p>
            </div>
            <a href="#" className="flex size-11 shrink-0">
              <img
                src="/assets/images/icons/call-circle-blue-fill.svg"
                className="flex size-11 shrink-0"
                alt="icon"
              />
            </a>
          </div>
          <div className="flex flex-col w-full py-6 px-5 bg-white gap-4 mt-5">
            <p className="font-bold leading-none">Hospital Address</p>
            <div className="w-full h-[270px] overflow-hidden rounded-[20px] resize-none">
              <div id="g-mapdisplay" className="size-full">
                <iframe
                  className="size-full border-none"
                  src={`https://www.google.com/maps/embed/v1/place?q=${hospital.name}&key=AIzaSyBFw0Qbyq9zTFTd-tUY6dZWTgaQzuU17R8`}
                ></iframe>
              </div>
            </div>
            <p className="font-semibold leading-[1.6em]">
              {hospital.address} {hospital.post_code} Indonesia
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}

export default CustomerHospitalDetails;
