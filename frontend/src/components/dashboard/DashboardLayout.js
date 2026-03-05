import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import { Outlet } from "react-router-dom";
import "./DashboardLayout.css";
import "./Dashboard.css";

export default function DashboardLayout({ currentUser, onLogout }) {
  return (
    <div className="dashboard-layout">
      <Sidebar />

      <div className="dashboard-main">
        {/* Pass onLogout down */}
        <Topbar currentUser={currentUser} onLogout={onLogout} />

        <div className="dashboard-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}