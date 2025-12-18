import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import { Outlet } from "react-router-dom";
import "./DashboardLayout.css";
import "./Dashboard.css";  // Make sure this is imported

export default function DashboardLayout({ currentUser }) {
  return (
    <div className="dashboard-layout">
      {/* Sidebar stays on the left */}
      <Sidebar />

      {/* Main dashboard content */}
      <div className="dashboard-main">
        <Topbar currentUser={currentUser} />

        {/* Use dashboard-content class instead of dashboard-page */}
        <div className="dashboard-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
