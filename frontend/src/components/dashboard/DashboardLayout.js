// src/components/dashboard/DashboardLayout.js
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import { Outlet } from "react-router-dom";

export default function DashboardLayout({ currentUser }) {
  return (
    <div className="dashboard">
      <Sidebar />
      <div className="dashboard-content">
        <Topbar currentUser={currentUser} />
        <Outlet />
      </div>
    </div>
  );
}