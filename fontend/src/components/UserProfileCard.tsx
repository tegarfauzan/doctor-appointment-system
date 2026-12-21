import { useState } from "react";
import { useAuth } from "../hooks/useAuth";

const UserProfileCard = () => {
  const { user, logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);

  const handleLogout = async () => {
    setLogoutError(null);
    setIsLoggingOut(true);
    try {
      await logout();
    } catch (error) {
      setLogoutError(error instanceof Error ? error.message : "Logout failed.");
    } finally {
      setIsLoggingOut(false);
    }
  };

  if(!user) return <p>Loading user not found...</p>;

  return (
    <div className="flex items-center gap-3 h-[102px] bg-white w-fit rounded-3xl p-[18px]">
      <div className="flex rounded-full overflow-hidden size-14">
        <img
          src={user.photo}
          className="size-full object-cover"
          alt="photo"
        />
      </div>
      <div className="flex flex-col gap-[6px] min-w-[155px] w-fit">
        <p className="font-semibold text-lg leading-tight">{user.name}</p>
        <p className="flex items-center gap-1 font-semibold text-monday-gray text-lg leading-none">
          <img
            src="/assets/images/icons/user-grey.svg"
            className="size-[18px]"
            alt="icon"
          />
          
          {user.roles?.join(", ")}

        </p>
        {logoutError && (
          <p role="alert" className="text-xs font-semibold text-monday-red leading-none">
            {logoutError}
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={handleLogout}
        disabled={isLoggingOut}
        aria-label="Log out"
        className="flex w-6"
      >
        <img
          src="/assets/images/icons/logout.svg"
          className="flex size-6 shrink-0"
          alt="icon"
        />
      </button>
    </div>
  );
};

export default UserProfileCard;
