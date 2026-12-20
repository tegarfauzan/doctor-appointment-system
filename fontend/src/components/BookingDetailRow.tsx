import type { ReactNode } from "react";

interface BookingDetailRowProps {
  label: string;
  value: string;
  icon: string;
  valueClassName?: string;
  wrap?: boolean;
  action?: ReactNode;
}

function BookingDetailRow({
  label,
  value,
  icon,
  valueClassName = "font-bold leading-tight text-brand-white text-right",
  wrap = false,
  action,
}: BookingDetailRowProps) {
  return (
    <div
      className="flex items-center justify-between gap-3"
      style={wrap ? { flexWrap: "wrap" } : undefined}
    >
      <p className="flex items-center gap-[6px] font-medium text-brand-muted leading-none shrink-0">
        <img src={icon} className="size-5 brand-icon-on-dark" alt="" />
        {label}
      </p>
      {action ? (
        <div className="flex items-center gap-2">
          <p className={valueClassName}>{value}</p>
          {action}
        </div>
      ) : (
        <p className={valueClassName}>{value}</p>
      )}
    </div>
  );
}

export default BookingDetailRow;
