import { useFetchTransactions } from "../../../hooks/useTransactions";
import { useFetchDoctors } from "../../../hooks/useDoctors";
import { useFetchSpecialists } from "../../../hooks/useSpecialists";
import { useFetchHospitals } from "../../../hooks/useHospitals";
import { Link } from "react-router-dom";
import AdminTopBar from "../../../components/AdminTopBar";
import { formatDate } from "../../../utils/format";
import React from "react";

function OverviewDashboard() {
  const { data: transactionsPage } = useFetchTransactions(1);
  const { data: doctors } = useFetchDoctors();
  const { data: specialists } = useFetchSpecialists();
  const { data: hospitals } = useFetchHospitals();

  const transactions = transactionsPage?.data ?? [];
  const totalTransactions = transactionsPage?.meta.total ?? 0;
  const totalRevenue = transactionsPage?.meta.approved_revenue ?? 0;

  return (
    <div id="Content" className="flex flex-col flex-1 p-6 pt-0">
        <AdminTopBar
          title="Dashboard Overview"
          subtitle={
            <>
              <img
                src="/assets/images/icons/calendar-2-grey.svg"
                className="size-6 flex shrink-0"
                alt="icon"
              />
              {new Intl.DateTimeFormat("en-GB", {
                weekday: "short",
                day: "2-digit",
                month: "long",
                year: "numeric",
                timeZone: "Asia/Jakarta",
              }).format(new Date())}
            </>
          }
        />
        <main className="flex flex-col gap-5 flex-1">
          <section className="flex flex-col">
            <div className="flex flex-col rounded-3xl p-5 gap-8 blue-gradient">
              <div className="flex items-center gap-4">
                <div className="flex size-14 rounded-full bg-monday-orange items-center justify-center">
                  <img
                    src="/assets/images/icons/wallet-2-white-fill.svg"
                    className="size-6"
                    alt="icon"
                  />
                </div>
                <p className="font-medium text-lg text-white">Total Revenue</p>
              </div>
              <div className="flex flex-col gap-3">
                <p className="font-bold text-[36px] text-white">
                  Rp {totalRevenue.toLocaleString("id")}
                </p>
                <hr className="border-monday-stroke/20" />
                <p className="font-medium text-lg text-white/60">
                  Last Updated Today
                </p>
              </div>
            </div>
          </section>
          <section className="grid grid-cols-3 gap-5">
            <div className="flex flex-col rounded-3xl p-5 gap-8 bg-white">
              <div className="flex items-center gap-4">
                <div className="flex size-14 rounded-full bg-monday-blue/10 items-center justify-center">
                  <img
                    src="/assets/images/icons/profile-2user-blue.svg"
                    className="size-6"
                    alt="icon"
                  />
                </div>
                <p className="font-medium text-lg text-monday-gray">
                  Total Doctors
                </p>
              </div>
              <div className="flex flex-col gap-3">
                <p className="font-bold text-[36px]">
                  {doctors?.length.toLocaleString("id")}
                </p>
                <hr className="border-monday-stroke" />
                <p className="font-medium text-lg text-monday-gray">
                  Last Updated Today
                </p>
              </div>
            </div>
            <div className="flex flex-col rounded-3xl p-5 gap-8 bg-white">
              <div className="flex items-center gap-4">
                <div className="flex size-14 rounded-full bg-monday-blue/10 items-center justify-center">
                  <img
                    src="/assets/images/icons/hospital-blue.svg"
                    className="size-6"
                    alt="icon"
                  />
                </div>
                <p className="font-medium text-lg text-monday-gray">
                  Total Hospitals
                </p>
              </div>
              <div className="flex flex-col gap-3">
                <p className="font-bold text-[36px]">
                  {hospitals?.length.toLocaleString("id")}
                </p>
                <hr className="border-monday-stroke" />
                <p className="font-medium text-lg text-monday-gray">
                  Last Updated Today
                </p>
              </div>
            </div>
            <div className="flex flex-col rounded-3xl p-5 gap-8 bg-white">
              <div className="flex items-center gap-4">
                <div className="flex size-14 rounded-full bg-monday-blue/10 items-center justify-center">
                  <img
                    src="/assets/images/icons/stetoscop-blue.svg"
                    className="size-6"
                    alt="icon"
                  />
                </div>
                <p className="font-medium text-lg text-monday-gray">
                  Total Specialists
                </p>
              </div>
              <div className="flex flex-col gap-3">
                <p className="font-bold text-[36px]">
                  {specialists?.length.toLocaleString("id")}
                </p>
                <hr className="border-monday-stroke" />
                <p className="font-medium text-lg text-monday-gray">
                  Last Updated Today
                </p>
              </div>
            </div>
          </section>
          <div className="flex gap-5 flex-1">
            <section className="flex flex-col gap-6 flex-1 rounded-[20px] p-5 px-0 bg-white">
              <div className="flex flex-col gap-8">
                <div
                  id="Header"
                  className="flex items-center justify-between px-5"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex size-14 rounded-full bg-monday-blue/10 items-center justify-center">
                      <img
                        src="/assets/images/icons/note-2-blue.svg"
                        className="size-6"
                        alt="icon"
                      />
                    </div>
                    <p className="font-medium text-lg text-monday-gray">
                      Total Transactions
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between px-5">
                  <p className="font-bold text-[36px]">
                    {totalTransactions.toLocaleString("id")}
                  </p>
                  <p className="font-semibold text-lg text-monday-gray">
                    Last Updated Today
                  </p>
                </div>
              </div>
              <hr className="border-monday-border" />
              <div
                id="Transactions-List"
                className="flex flex-col px-5 gap-5 flex-1"
              >
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-2xl">Recent Transactions</p>
                </div>

                {transactions && transactions.length > 0 ? (
                  <div className="flex flex-col gap-5">
                    {transactions.map((transaction) => (
                      <React.Fragment key={transaction.id}>
                        <div className="card flex items-center justify-between gap-6">
                          <div className="flex items-center gap-4 w-[320px] shrink-0">
                            <div className="flex size-[92px] rounded-full bg-monday-background overflow-hidden shrink-0">
                              <img
                                src={transaction.doctor.photo}
                                className="size-full object-cover"
                                alt="icon"
                              />
                            </div>
                            <div className="flex flex-col gap-[6px] flex-1">
                              <p className="font-semibold text-xl w-[212px] truncate">
                                {transaction.doctor.name}
                              </p>
                              <p className="flex items-center gap-1 font-medium text-monday-gray text-lg leading-none">
                                <img
                                  src="/assets/images/icons/stetoscop-grey.svg"
                                  className="size-5"
                                  alt="icon"
                                />
                                {transaction.doctor.specialist.name}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 w-[210px] shrink-0">
                            <img
                              src="/assets/images/icons/calendar-2-black.svg"
                              className="size-6 flex shrink-0"
                              alt="icon"
                            />
                            <p className="font-semibold text-lg text-nowrap">
                              {formatDate(transaction.started_at, "short")}
                            </p>
                          </div>
                          <div className="flex items-center gap-1 w-[210px] shrink-0">
                            <img
                              src="/assets/images/icons/hospital-black.svg"
                              className="size-6 flex shrink-0"
                              alt="icon"
                            />
                            <p className="font-semibold text-lg text-nowrap">
                            {transaction.doctor.hospital.name}
                            </p>
                          </div>
                          <div className="flex items-center gap-4">
                            <Link to={`/admin/transactions/details/${transaction.id}`} className="btn btn-primary-opacity min-w-[130px] font-semibold">
                              Details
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
                    className=" flex flex-col flex-1 items-center justify-center rounded-[20px] border-dashed border-2 border-monday-stroke gap-8"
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
                    </div>
                  </div>
                )}
              </div>
            </section>
          </div>
        </main>
      </div>
  );
}

export default OverviewDashboard;
