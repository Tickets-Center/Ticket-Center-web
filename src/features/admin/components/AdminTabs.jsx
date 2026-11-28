import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faShieldHalved,
  faUsers,
} from "@fortawesome/free-solid-svg-icons";
import { NavLink } from "react-router-dom";

const TABS = [
  { to: "/admin/users", label: "Users", icon: faUsers },
  { to: "/admin/access", label: "Roles & Permissions", icon: faShieldHalved },
];

export default function AdminTabs() {
  return (
    <nav className="admin-tabs" aria-label="Administration sections">
      {TABS.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          className={({ isActive }) =>
            `admin-tab ${isActive ? "admin-tab-active" : ""}`
          }
        >
          <FontAwesomeIcon icon={tab.icon} />
          <span>{tab.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
