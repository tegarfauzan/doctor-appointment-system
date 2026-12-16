import { useFetchSpecialists } from "../../hooks/useSpecialists";
import SpecialistCard from "../../components/SpecialistCard";
import CustomerTopNav from "../../components/CustomerTopNav";

function BrowseSpecialist() {
  const { data: specialists, isPending, isError } = useFetchSpecialists();

  return (
    <div id="Mobile-Body" className="min-w-0 flex flex-col flex-1 bg-brand-navy-deep">
      <div
        id="Content-Container"
        className="brand-surface-navy flex flex-col min-h-screen w-full max-w-[640px] mx-auto"
      >
        <CustomerTopNav
          title="Browse Specialist"
          backTo="/"
          backLabel="Back to Discover"
        />
        <main className="flex flex-col flex-1">
          <div
            id="Choose-Specialist"
            className="flex flex-col w-full flex-1 p-5 gap-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex flex-col gap-1">
                <h2 className="font-bold text-lg text-brand-white">Choose a Specialist</h2>
                <div className="flex items-center gap-1 text-nowrap">
                  <img
                    src="/assets/images/icons/stetoscop-grey.svg"
                    className="flex size-5 shrink-0 brand-icon-on-dark"
                    alt=""
                  />
                  <p
                    role={isError ? "alert" : undefined}
                    className={`font-semibold leading-none ${isError ? "text-brand-danger" : "text-brand-muted"}`}
                  >
                    {isPending
                      ? "Loading specialists..."
                      : isError
                        ? "Failed to load specialists"
                        : `${specialists?.length ?? 0} Total Specialists`}
                  </p>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {specialists &&
                specialists.map((specialist, index) => (
                  <SpecialistCard
                    key={specialist.id}
                    specialist={specialist}
                    lazy={index >= 4}
                  />
                ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default BrowseSpecialist;
