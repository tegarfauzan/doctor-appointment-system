import { Link, useParams } from "react-router-dom";
import { useFetchDoctor } from "../../../hooks/useDoctors";
import AdminTopBar from "../../../components/AdminTopBar";
import React from "react"; 
import { formatDate } from "../../../utils/format";

const DoctorDetails = () => {
  const { id } = useParams<{ id: string }>();
  const { data: doctor, isPending } = useFetchDoctor(Number(id));

  return (
    <div id="Content" className="flex flex-col flex-1 p-6 pt-0">
        <AdminTopBar
          title="Doctor Details"
          backTo="/admin/doctors"
          backLabel="Manage Doctors"
        />
        <main className="flex flex-col gap-5 flex-1">
          {isPending ? (
            <p className="p-6 font-medium text-monday-gray">
              Loading doctor details...
            </p>
          ) : !doctor ? (
            <p className="p-6 font-medium text-monday-red">Doctor not found.</p>
          ) : (
            <>
              <section
                id="Doctor-Info"
            className="flex items-center justify-between gap-5 rounded-[20px] p-5 bg-white"
          >
            <div className="flex items-center gap-4 w-[300px] shrink-0">
              <div className="flex size-[92px] rounded-full bg-monday-background overflow-hidden shrink-0">
                <img
                  src={doctor.photo}
                  className="size-full object-cover"
                  alt="icon"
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
            <div className="flex flex-col gap-2 w-[134px]">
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
            <div className="flex flex-col gap-2 w-[134px]">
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
            <div className="flex flex-col gap-2 w-[134px]">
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
              <p className="font-medium text-lg text-monday-gray leading-none">
                Gender
              </p>
            </div>
            <div className="flex items-center gap-4">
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
          </section>
          <section className="flex flex-col gap-6 flex-1 rounded-[20px] p-5 px-0 bg-white">
            <div id="Header" className="flex items-center justify-between px-5">
              <div className="flex flex-col gap-2">
                <p className="font-semibold text-xl">Latest Transactions</p>
                <p className="flex items-center gap-1 font-semibold text-monday-gray text-lg leading-none">
                  <img
                    src="/assets/images/icons/stetoscop-grey.svg"
                    className="size-6"
                    alt="icon"
                  />
                  {doctor.booking_transactions_count ?? doctor.booking_transactions?.length ?? 0} Total Transactions
                </p>
              </div>
            </div>
            <hr className="border-monday-stroke" />
            <div className="flex flex-col px-5 gap-5 flex-1">
              {doctor.booking_transactions &&
              doctor.booking_transactions.length > 0 ? (
                <div className="flex flex-col gap-5">
                  {doctor.booking_transactions.map((transaction) => (
                    <React.Fragment key={transaction.id}>
                      <div className="card flex items-center justify-between gap-6">
                        <div className="flex items-center gap-4 w-[320px] shrink-0">
                          <div className="flex size-[92px] rounded-full bg-monday-background overflow-hidden shrink-0">
                            <img
                              src={
                                transaction.user?.photo ||
                                "/assets/images/icons/profile-photo-default.svg"
                              }
                              className="size-full object-cover"
                              alt="icon"
                            />
                          </div>
                          <div className="flex flex-col gap-[6px] flex-1">
                            <p className="font-semibold text-xl w-[222px] truncate">
                              {transaction.patient_name ||
                                transaction.user?.name ||
                                "Guest Patient"}
                            </p>
                            <p className="flex items-center gap-1 font-medium text-monday-gray text-lg leading-none">
                              <img
                                src={
                                  (transaction.patient_gender ||
                                    transaction.user?.gender) === "Male"
                                    ? "/assets/images/icons/man-black-fill.svg"
                                    : "/assets/images/icons/woman-black-fill.svg"
                                }
                                className="size-6"
                                alt="icon"
                              />
                              {transaction.patient_gender ||
                                transaction.user?.gender ||
                                "-"}
                            </p>
                          </div>
                        </div>
                        <div className="flex flex-col gap-2 w-[220px]">
                          <p className="flex items-center gap-0.5 font-semibold text-lg leading-none">
                            <img
                              src="/assets/images/icons/calendar-2-black.svg"
                              className="size-6"
                              alt="icon"
                            />
                            {formatDate(transaction.started_at)}
                          </p>
                        </div>
                        <div className="flex flex-col gap-2 w-[220px]">
                          <p className="flex items-center gap-0.5 font-semibold text-lg leading-none">
                            <img
                              src="/assets/images/icons/clock-black.svg"
                              className="size-6"
                              alt="icon"
                            />
                            {transaction.time_at} WIB
                          </p>
                        </div>
                        <p
                          className={`badge flex w-[100px] shrink-0 rounded-full py-3 items-center justify-center text-white font-bold text-sm leading-none ${
                            transaction.status === "Waiting"
                              ? "bg-monday-orange"
                              : transaction.status === "Rejected"
                                ? "bg-monday-red"
                                : transaction.status === "Approved"
                                  ? "bg-monday-green"
                                  : "bg-monday-gray"
                          }`}
                        >
                          {transaction.status}
                        </p>
                      </div>
                      <hr className="border-monday-stroke last:hidden" />
                    </React.Fragment>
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
            </>
          )}
        </main>
      </div>
  );
};

export default DoctorDetails;
