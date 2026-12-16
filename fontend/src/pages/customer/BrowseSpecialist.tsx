import { useFetchSpecialists } from "../../hooks/useSpecialists";
import { Link } from "react-router-dom";
import SpecialistCard from "../../components/SpecialistCard";

function BrowseSpecialist() {
  const { data: specialists, isPending, isError } = useFetchSpecialists();

  return (
    <div id="Mobile-Body" className="min-w-0 flex flex-col flex-1 bg-brand-navy-deep">
      <div
        id="Content-Container"
        className="brand-surface-navy flex flex-col min-h-screen w-full max-w-[640px] mx-auto"
      >
        <div id="Top-Nav" className="flex relative w-full h-[128px]">
          <div className="fixed z-30 top-0 w-full max-w-[640px] px-5 pt-8">
            <div className="brand-card-navy flex items-center justify-between h-[76px] p-4 gap-5">
              <Link
                to="/"
                aria-label="Back to Discover"
                className="brand-focus-gold size-11 flex items-center justify-center rounded-full border border-brand-control bg-brand-navy text-brand-white shrink-0 transition-300"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  className="size-5 shrink-0"
                  aria-hidden="true"
                >
                  <path
                    d="M9.57 5.93L3.5 12L9.57 18.07"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeMiterlimit="10"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M20.5 12H3.67"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeMiterlimit="10"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </Link>
              <h1 className="font-bold text-lg leading-none text-center text-brand-white">
                Browse Specialist
              </h1>
              <span className="size-11 shrink-0" aria-hidden="true" />
            </div>
          </div>
        </div>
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
