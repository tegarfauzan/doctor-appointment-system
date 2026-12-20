import { Link, useNavigate } from "react-router-dom";

interface CustomerTopNavProps {
  title: string;
  backTo: string;
  backLabel: string;
  overlay?: boolean;
  useHistoryBack?: boolean;
}

const BACK_CONTROL_CLASS =
  "brand-focus-gold size-11 flex items-center justify-center rounded-full border border-brand-control bg-brand-navy text-brand-white shrink-0 transition-300";

const BACK_ICON = (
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
);

function CustomerTopNav({
  title,
  backTo,
  backLabel,
  overlay = false,
  useHistoryBack = false,
}: CustomerTopNavProps) {
  const navigate = useNavigate();

  const handleBack = () => {
    if (
      typeof window !== "undefined" &&
      typeof window.history.state?.idx === "number" &&
      window.history.state.idx > 0
    ) {
      navigate(-1);
    } else {
      navigate(backTo);
    }
  };

  return (
    <header
      id="Top-Nav"
      className={overlay ? "flex relative w-full" : "flex relative w-full h-[128px]"}
    >
      <div
        className={
          overlay
            ? "fixed z-30 top-0 w-full max-w-[640px] px-5 pt-8"
            : "fixed z-30 top-0 w-full max-w-[640px] bg-brand-navy p-5 pt-8"
        }
      >
        <div className="brand-card-navy flex items-center justify-between h-[76px] p-4 gap-5">
          {useHistoryBack ? (
            <button
              type="button"
              onClick={handleBack}
              aria-label={backLabel}
              className={`${BACK_CONTROL_CLASS} cursor-pointer`}
            >
              {BACK_ICON}
            </button>
          ) : (
            <Link to={backTo} aria-label={backLabel} className={BACK_CONTROL_CLASS}>
              {BACK_ICON}
            </Link>
          )}
          <h1 className="font-bold text-lg leading-none text-center text-brand-white">
            {title}
          </h1>
          <span className="size-11 shrink-0" aria-hidden="true" />
        </div>
      </div>
    </header>
  );
}

export default CustomerTopNav;
