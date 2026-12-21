import { Link, useLocation } from "react-router-dom";

const Sidebar = () => {
  const location = useLocation();

  const sidebarMenus = [
    {
      section: "Main Menu",
      items: [
        {
          label: "Overview",
          path: "/admin/overview",
          iconBlack: "/assets/images/icons/home-black.svg",
          iconBlue: "/assets/images/icons/home-blue.svg",
        },
        {
          label: "Specialist",
          path: "/admin/specialists",
          iconBlack: "/assets/images/icons/stetoscop-black.svg",
          iconBlue: "/assets/images/icons/stetoscop-blue.svg",
        },
        {
          label: "Hospitals",
          path: "/admin/hospitals",
          iconBlack: "/assets/images/icons/hospital-black.svg",
          iconBlue: "/assets/images/icons/hospital-blue.svg",
        },
        {
          label: "Transactions",
          path: "/admin/transactions",
          iconBlack: "/assets/images/icons/note-2-black.svg",
          iconBlue: "/assets/images/icons/note-2-blue.svg",
        },
      ],
    },
    {
      section: "Account Settings",
      items: [
        {
          label: "Doctors",
          path: "/admin/doctors",
          iconBlack: "/assets/images/icons/profile-2user-black.svg",
          iconBlue: "/assets/images/icons/profile-2user-blue.svg",
        },
      ],
    },
  ];

  return (
    <aside className="relative flex h-auto w-[280px] shrink-0 bg-white">
      <div className="flex flex-col fixed top-0 w-[280px] shrink-0 h-screen pt-[30px] px-4 gap-[30px]">
        <img
          src="/assets/images/logos/logo.svg"
          className="h-8 w-fit"
          alt="logo"
        />
        <div className="flex flex-col gap-5 overflow-y-scroll hide-scrollbar h-full overscroll-contain">
          {sidebarMenus.map((section) => (
            <nav key={section.section} className="flex flex-col gap-4">
              <p className="font-medium text-monday-gray">{section.section}</p>
              <ul className="flex flex-col gap-2">
                {section.items.map((item) => {
                  const isActive = location.pathname === item.path;

                  return (
                    <li key={item.label} className="group">
                      <Link
                        to={item.path}
                        className={`flex items-center w-full min-h-14 gap-2 rounded-2xl overflow-hidden py-[10px] pl-4 ${
                          isActive ? "group-[&.active]:bg-monday-blue/10" : ""
                        } transition-300`}
                      >
                        <div className="relative flex size-6 shrink-0">
                          <img
                            src={item.iconBlack}
                            className={`size-6 absolute ${
                              isActive ? "opacity-0" : "opacity-100"
                            } transition-300`}
                            alt="icon"
                          />
                          <img
                            src={item.iconBlue}
                            className={`size-6 absolute ${
                              isActive ? "opacity-100" : "opacity-0"
                            } transition-300`}
                            alt="icon"
                          />
                        </div>
                        <p
                          className={`font-medium transition-300 w-full ${
                            isActive ? "text-monday-blue" : ""
                          }`}
                        >
                          {item.label}
                        </p>
                        <div
                          className={`w-2 h-9 shrink-0 rounded-l-xl bg-monday-blue hidden ${
                            isActive ? "flex" : ""
                          } transition-300`}
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          ))}
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
