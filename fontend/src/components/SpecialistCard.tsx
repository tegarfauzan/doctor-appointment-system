import { Link } from "react-router-dom";
import type { Specialist } from "../types/types";

interface SpecialistCardProps {
  specialist: Specialist;
  lazy?: boolean;
}

function SpecialistCard({ specialist, lazy = false }: SpecialistCardProps) {
  return (
    <Link
      to={`/customer/discover/${specialist.id}/hospitals`}
      className="card brand-focus-gold rounded-2xl"
    >
      <div className="brand-card-glass flex flex-col py-5 px-4 gap-6">
        <div className="flex size-[52px] rounded-xl bg-white/10 border border-white/10 overflow-hidden shrink-0 p-[5px]">
          <img
            src={specialist.photo}
            className="size-full object-contain"
            alt=""
            loading={lazy ? "lazy" : undefined}
          />
        </div>
        <div className="flex flex-col gap-[6px]">
          <p className="font-bold text-lg text-brand-white overflow-hidden truncate">
            {specialist.name}
          </p>
          <div className="flex items-center gap-1 text-nowrap">
            <img
              src="/assets/images/icons/profile-2user-grey.svg"
              className="flex size-5 shrink-0 brand-icon-on-dark"
              alt=""
            />
            <p className="font-semibold text-brand-muted leading-none">
              {specialist.doctors_count} Doctors
            </p>
          </div>
        </div>
      </div>
    </Link>
  );
}

export default SpecialistCard;
