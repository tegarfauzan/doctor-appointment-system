interface BookingStepsProps {
  currentStep: 1 | 2 | 3;
  step3Label?: string;
}

const STEPS = [
  { step: 1, label: "Schedule" },
  { step: 2, label: "Payment" },
  { step: 3, label: "Confirmed" },
] as const;

function BookingSteps({
  currentStep,
  step3Label = "Confirmed",
}: BookingStepsProps) {
  return (
    <ol
      aria-label="Booking progress"
      className="brand-card-glass grid grid-cols-3 gap-2 p-4"
    >
      {STEPS.map(({ step, label }) => {
        const isCompleted = step < currentStep;
        const isActive = step === currentStep;

        return (
          <li
            key={step}
            aria-current={isActive ? "step" : undefined}
            className="flex flex-col items-center text-center gap-2"
          >
            <span
              className={`flex items-center justify-center size-6 rounded-full border text-xs font-bold leading-none ${
                isCompleted
                  ? "border-brand-subtle bg-brand-navy text-brand-success"
                  : isActive
                    ? "border-brand-gold bg-brand-gold-soft text-brand-gold"
                    : "border-brand-subtle bg-brand-navy-deep text-brand-muted"
              }`}
            >
              {isCompleted ? (
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 12 12"
                  fill="none"
                  className="size-3 shrink-0"
                  aria-hidden="true"
                >
                  <path
                    d="M2.5 6.2L4.9 8.6L9.5 3.8"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ) : (
                step
              )}
            </span>
            <span
              className={`text-xs font-bold leading-none ${
                isCompleted
                  ? "text-brand-success"
                  : isActive
                    ? "text-brand-gold"
                    : "text-brand-muted"
              }`}
            >
              {step === 3 ? step3Label : label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export default BookingSteps;
