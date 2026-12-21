import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import UserProfileCard from "./UserProfileCard";

interface AdminTopBarProps {
  title: string;
  subtitle?: ReactNode;
  backTo?: string;
  backLabel?: string;
}

const AdminTopBar = ({
  title,
  subtitle,
  backTo,
  backLabel,
}: AdminTopBarProps) => {
  return (
    <div
      id="Top-Bar"
      className="flex items-center w-full gap-6 mt-[30px] mb-6"
    >
      <div className="flex items-center gap-6 h-[102px] bg-white w-full rounded-3xl p-[18px]">
        <div className="flex flex-col gap-2 w-full">
          <h1 className="font-bold text-2xl capitalize">{title}</h1>
          {backTo && backLabel ? (
            <Link
              to={backTo}
              className="flex items-center gap-1 font-semibold text-monday-gray text-lg leading-none"
            >
              <img
                src="/assets/images/icons/arrow-left-grey.svg"
                className="size-[18px] flex shrink-0"
                alt="icon"
              />
              {backLabel}
            </Link>
          ) : subtitle ? (
            <p className="flex items-center gap-1 font-semibold text-monday-gray text-lg leading-none">
              {subtitle}
            </p>
          ) : null}
        </div>
      </div>
      <UserProfileCard />
    </div>
  );
};

export default AdminTopBar;
