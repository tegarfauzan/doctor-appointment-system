import { Link } from "react-router-dom";
import { useFetchDoctors } from "../../../hooks/useDoctors";
import AdminTopBar from "../../../components/AdminTopBar";

const DoctorList = () => {
  const { data: doctors, isPending, isError } = useFetchDoctors();

  return (
    <div id="Content" className="flex flex-col flex-1 p-6 pt-0">
        <AdminTopBar
          title="Manage Doctors"
          subtitle="View & Update Your Doctors Here"
        />
        <main className="flex flex-col gap-5 flex-1">
          <section className="flex flex-col gap-6 flex-1 rounded-[20px] p-5 px-0 bg-white">
            <div id="Header" className="flex items-center justify-between px-5">
              <div className="flex flex-col gap-2">
                <p className="font-semibold text-xl">All Doctors</p>
                <p className="flex items-center gap-1 font-semibold text-monday-gray text-lg leading-none">
                  <img
                    src="/assets/images/icons/stetoscop-grey.svg"
                    className="size-6"
                    alt="icon"
                  />
                  {doctors?.length ?? 0} Total Doctors
                </p>
              </div>
              <Link
                to="/admin/doctors/create"
                className="btn btn-primary font-semibold text-lg"
              >
                Add New
                <img
                  src="/assets/images/icons/add-white.svg"
                  className="flex size-6 shrink-0"
                  alt="icon"
                />
              </Link>
            </div>
            <div className="flex flex-col px-5 gap-5 flex-1">
              {isPending ? (
                <p className="py-6 text-center font-medium text-monday-gray">
                  Loading doctors...
                </p>
              ) : isError ? (
                <p className="py-6 text-center font-medium text-monday-red">
                  Failed to load doctors.
                </p>
              ) : doctors && doctors.length > 0 ? (
                <div className="flex flex-col gap-5">
                  {doctors.map((doctor, index) => (
                    <div
                      key={doctor.id}
                      className="card flex flex-col rounded-[20px] border border-monday-stroke p-5 gap-5"
                    >
                      <div className="flex items-center justify-between">
                        <p className="font-medium text-lg text-monday-gray leading-none">
                          Gender:
                        </p>
                        <p className="flex items-center gap-0.5 font-semibold text-lg leading-none">
                          <img
                            src={`${
                              doctor.gender == "Male"
                                ? "/assets/images/icons/man-black-fill.svg"
                                : "/assets/images/icons/woman-black-fill.svg"
                            }`}
                            className="size-6"
                            alt="icon"
                          />
                          {doctor.gender}
                        </p>
                      </div>
                      <hr className="border-monday-stroke last:hidden" />
                      <div className="flex items-center justify-between gap-6">
                        <div className="flex items-center gap-4 w-[300px] shrink-0">
                          <div className="flex size-[92px] rounded-full bg-monday-background overflow-hidden shrink-0">
                            <img
                              src={doctor.photo}
                              className="size-full object-cover"
                              alt="icon"
                              loading={index >= 2 ? "lazy" : undefined}
                            />
                          </div>
                          <div className="flex flex-col gap-[6px] flex-1">
                            <p className="font-semibold text-xl w-[202px] truncate">
                              {doctor.name}
                            </p>
                            <p className="flex items-center gap-1 font-medium text-monday-gray text-lg leading-none">
                              <img
                                src="/assets/images/icons/stetoscop-grey.svg"
                                className="size-5"
                                alt="icon"
                              />
                              {doctor.specialist.name}
                            </p>
                          </div>
                        </div>
                        <div className="flex flex-col gap-2 w-[149px]">
                          <p className="flex items-center gap-0.5 font-semibold text-lg leading-none">
                            <img
                              src="/assets/images/icons/star-sliced.svg"
                              className="size-6"
                              alt="icon"
                            />
                            4.8/5.0
                          </p>
                          <p className="font-medium text-lg text-monday-gray leading-none">
                            Rating
                          </p>
                        </div>
                        <div className="flex flex-col gap-2 w-[149px]">
                          <p className="flex items-center gap-0.5 font-semibold text-lg leading-none">
                            <img
                              src="/assets/images/icons/briefcase-blue-fill.svg"
                              className="size-6"
                              alt="icon"
                            />
                            {doctor.yoe} Years
                          </p>
                          <p className="font-medium text-lg text-monday-gray leading-none">
                            Experience
                          </p>
                        </div>
                        <div className="flex items-center gap-4">
                          <Link
                            to={`/admin/doctors/details/${doctor.id}`}
                            className="btn btn-primary-opacity min-w-[120px] font-semibold"
                          >
                            Details
                          </Link>
                          <Link
                            to={`/admin/doctors/edit/${doctor.id}`}
                            className="btn btn-black min-w-[120px] font-semibold"
                          >
                            <img
                              src="/assets/images/icons/edit-white.svg"
                              className="flex size-6 shrink-0"
                              alt="icon"
                            />
                            Edit
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div
                  id="Empty-State"
                  className="  flex flex-col flex-1 items-center justify-center rounded-[20px] border-dashed border-2 border-monday-stroke gap-8"
                >
                  <img
                    src="/assets/images/icons/note-remove-grey.svg"
                    className="size-[52px]"
                    alt="icon"
                  />
                  <div className="flex flex-col gap-1 items-center text-center">
                    <p className="font-semibold text-monday-gray">
                      Oops, you don't have any data yet
                    </p>
                    <a href="#" className="font-bold text-monday-blue">
                      Create Now +
                    </a>
                  </div>
                </div>
              )}
            </div>
          </section>
        </main>
      </div>
  );
};

export default DoctorList;
