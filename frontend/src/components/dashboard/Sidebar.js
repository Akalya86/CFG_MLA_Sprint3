import React, { useState, useEffect } from "react";
import { HomeIcon, CheckBadgeIcon, ChartBarSquareIcon, UserIcon, FireIcon, MapPinIcon, VideoCameraIcon } from "@heroicons/react/24/outline";
import { useNavigate, useLocation } from "react-router-dom";
import "./Sidebar.css";

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [active, setActive] = useState("Dashboard");

  // Update active state based on current URL
  useEffect(() => {
    if (location.pathname === "/dashboard") {
      setActive("Dashboard");
    } else if (location.pathname === "/dashboard/activities") {
      setActive("Activities");
    } else if (location.pathname === "/dashboard/statistics") {
      setActive("Reports");
    } else if (location.pathname === "/dashboard/profile/view") {
      setActive("Profile");
    } else if (location.pathname === "/dashboard/nutrition") {
      setActive("Nutrition");
    } else if (location.pathname === "/dashboard/route") {
      setActive("Map Routes");
    } else if (location.pathname === "/dashboard/go-live") {
      setActive("Video Live");
    }
  }, [location.pathname]);

  const menuItems = [
    { name: "Dashboard", icon: HomeIcon, route: "/dashboard" },
    { name: "Activities", icon: CheckBadgeIcon, route: "/dashboard/activities" },
    { name: "Reports", icon: ChartBarSquareIcon, route: "/dashboard/statistics" },
    { name: "Feedback", icon: UserIcon, route: "/dashboard/feedback" },
    { name: "Video Live", icon: VideoCameraIcon, route: "/dashboard/go-live" },
    { name: "Map Routes", icon: MapPinIcon, route: "/dashboard/route" },
    { name: "Profile", icon: UserIcon, route: "/dashboard/profile/view" },
    { name: "Nutrition", icon: FireIcon, route: "/dashboard/nutrition" },
  ];

  return (
    <div className="sidebar">
      <h2 className="sidebar-title">Fitness App</h2>
      <ul className="sidebar-menu">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <li
              key={item.name}
              className={`sidebar-item ${active === item.name ? "active" : ""}`}
              onClick={() => {
                navigate(item.route);
              }}
            >
              <Icon className="sidebar-icon" />
              {item.name}
            </li>
          );
        })}
      </ul>
    </div>
  );
}