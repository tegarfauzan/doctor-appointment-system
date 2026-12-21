import { Link } from "react-router-dom";
import type { Specialist } from "../types/types";
import { formatRupiah } from "../utils/format";

interface SpecialistCardProps {
  specialist: Specialist;
  index: number;
  lazy?: boolean;
}

function SpecialistCard({
  specialist,
  index,
  lazy = false,
}: SpecialistCardProps) {
  const indexLabel = String(index + 1).padStart(2, "0");
  const doctorLabel = specialist.doctors_count === 1 ? "Physician" : "Physicians";

  return (
    <Link
      to={`/customer/discover/${specialist.id}/hospitals`}
      className="dossier-dept-cell"
    >
      <div className="dossier-dept-top">
        <span className="dossier-dept-index">{indexLabel}</span>
        <span className="dossier-dept-icon">
          <img
            src={specialist.photo}
            alt=""
            loading={lazy ? "lazy" : undefined}
          />
        </span>
      </div>

      <h3 className="dossier-dept-title">{specialist.name}</h3>

      <div className="dossier-dept-meta">
        <div className="dossier-dept-stats">
          <span className="dossier-dept-count">
            {specialist.doctors_count} {doctorLabel}
          </span>
          {typeof specialist.price === "number" && (
            <span className="dossier-dept-fee">
              {formatRupiah(specialist.price)}
            </span>
          )}
        </div>
        <svg
          viewBox="0 0 20 20"
          fill="none"
          className="dossier-dept-arrow"
          aria-hidden="true"
        >
          <path
            d="M4 10H16M11 5L16 10L11 15"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </Link>
  );
}

export default SpecialistCard;
