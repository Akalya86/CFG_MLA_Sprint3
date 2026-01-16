import React, { useState } from "react";
import { HomeIcon, CheckBadgeIcon, ChartBarSquareIcon, UserIcon, FireIcon } from "@heroicons/react/24/outline";
import { useNavigate } from "react-router-dom";
import "./Sidebar.css";

export default function Sidebar() {
  const navigate = useNavigate();
  const [active, setActive] = useState("Dashboard");

  const menuItems = [
    { name: "Dashboard", icon: HomeIcon, route: "/Dashboard.js" },
    { name: "Activities", icon: CheckBadgeIcon, route: "trackExercisenew" },
    { name: "Reports", icon: ChartBarSquareIcon, route: "statistics" },
    { name: "Profile", icon: UserIcon, route: "/profile" },
    { name: "Nutrition", icon: FireIcon, route: "/nutrition" },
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
                setActive(item.name);
                if (item.route) navigate(item.route);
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