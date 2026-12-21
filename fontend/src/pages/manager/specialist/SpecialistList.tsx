import { Link } from "react-router-dom";
import {
  useFetchSpecialists,
} from "../../../hooks/useSpecialists";
import AdminTopBar from "../../../components/AdminTopBar";
import React from "react";

const SpecialistList = () => {
  const { data: specialists, isPending, isError } = useFetchSpecialists();

  return (
    <div id="Content" className="flex flex-col flex-1 p-6 pt-0">
        <AdminTopBar
          title="Manage Specialists"
          subtitle="View & Update Your Specialist Here"
        />
        <main className="flex flex-col gap-5 flex-1">
          <section className="flex flex-col gap-6 flex-1 rounded-[20px] p-5 px-0 bg-white">
            <div id="Header" className="flex items-center justify-between px-5">
              <div className="flex flex-col gap-2">
                <p className="font-semibold text-xl">All Specialists</p>
                <p className="flex items-center gap-1 font-semibold text-monday-gray text-lg leading-none">
                  <img
                    src="/assets/images/icons/stetoscop-grey.svg"
                    className="size-6"
                    alt="icon"
                  />
                  {(specialists?.length ?? 0).toLocaleString("id")} Total
                  Specialists
                </p>
              </div>
              <Link
                to="/admin/specialists/create"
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
            <hr className="border-monday-border" />
            <div className="flex flex-col px-5 gap-5 flex-1">
              {isPending ? (
                <p className="py-6 text-center font-medium text-monday-gray">
                  Loading specialists...
                </p>
              ) : isError ? (
                <p className="py-6 text-center font-medium text-monday-red">
                  Failed to load specialists.
                </p>
              ) : specialists && specialists.length > 0 ? (
                <div className="flex flex-col gap-5">
                  {specialists.map((specialist, index) => (
                    <React.Fragment key={specialist.id}>
                      <div className="card flex items-center justify-between gap-6">
                        <div className="flex items-center gap-4 w-[280px] shrink-0">
                          <div className="flex size-[92px] rounded-2xl bg-monday-background overflow-hidden shrink-0 p-[10px]">
                            <img
                              src={specialist.photo}
                              className="size-full object-contain"
                              alt="icon"
                              loading={index >= 2 ? "lazy" : undefined}
                            />
                          </div>
                          <div className="flex flex-col gap-[6px] flex-1">
                            <p className="font-semibold text-xl w-[172px] truncate">
                              {specialist.name}
                            </p>
                            <p className="font-semibold text-xl text-monday-red">
                              Rp {specialist.price.toLocaleString("id")}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 w-[164px] shrink-0">
                          <img
                            src="/assets/images/icons/verify-blue-fill.svg"
                            className="size-6 flex shrink-0"
                            alt="icon"
                          />
                          <p className="font-semibold text-lg text-nowrap text-monday-blue">
                            Certified
                          </p>
                        </div>
                        <div className="flex items-center gap-1 w-[164px] shrink-0">
                          <img
                            src="/assets/images/icons/profile-2user-black.svg"
                            className="size-6 flex shrink-0"
                            alt="icon"
                          />
                          <p className="font-semibold text-lg text-nowrap">
                            {specialist.doctors_count.toLocaleString("id")}{" "}
                            Doctors
                          </p>
                        </div>
                        <div className="flex items-center gap-4">
                          <Link
                            to={`/admin/specialists/details/${specialist.id}`}
                            className="btn btn-primary-opacity min-w-[120px] font-semibold"
                          >
                            Details
                          </Link>
                          <Link
                            to={`/admin/specialists/edit/${specialist.id}`}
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
        </main>
      </div>
  );
};

export default SpecialistList;
