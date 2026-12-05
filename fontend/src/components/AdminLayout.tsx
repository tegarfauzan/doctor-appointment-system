import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";

const AdminLayout = () => {
  return (
    <div id="main-container" className="flex flex-1">
      <Sidebar />
      <Outlet />
    </div>
  );
};

export default AdminLayout;
