// src/components/Sidebar.tsx
import React, { useState } from "react";
import {
  Home,
  FileText,
  Database,
  LogOut,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import logo from "../assets/logo.png";
import { NavLink } from "react-router-dom";

const Sidebar: React.FC = () => {
  const [openLaporan, setOpenLaporan] = useState(false);

  const menuItems = [
    { name: "Dashboard", icon: <Home size={18} />, path: "/dashboard" },
    {
      name: "Laporan Lalin",
      icon: <FileText size={18} />,
      path: "/laporan",
      submenu: [{ name: "Laporan Per Hari", path: "/laporan" }],
    },
    {
      name: "Master Gerbang",
      icon: <Database size={18} />,
      path: "/master-gerbang",
    },
  ];

  return (
    <aside className="bg-blue-800 text-white w-64 h-screen flex flex-col">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-blue-600">
        <img src={logo} alt="Jasa Marga" className="w-10 h-10 object-contain" />
        <h1 className="text-lg font-semibold">Jasa Marga</h1>
      </div>

      {/* Menu */}
      <nav className="flex-1 p-4 space-y-1">
        {menuItems.map((item) => {
          if (item.submenu) {
            return (
              <div key={item.name}>
                <button
                  onClick={() => setOpenLaporan(!openLaporan)}
                  className={`flex items-center justify-between w-full px-3 py-2 rounded-md text-sm font-medium transition ${
                    openLaporan
                      ? "bg-blue-600 text-white"
                      : "text-blue-100 hover:bg-blue-700 hover:text-white"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {item.icon}
                    <span>{item.name}</span>
                  </div>
                  {openLaporan ? (
                    <ChevronDown size={16} className="text-blue-100" />
                  ) : (
                    <ChevronRight size={16} className="text-blue-100" />
                  )}
                </button>
                {openLaporan && (
                  <div className="ml-8 mt-1 space-y-1">
                    {item.submenu.map((sub) => (
                      <NavLink
                        key={sub.name}
                        to={sub.path}
                        className={({ isActive }) =>
                          `block px-3 py-1.5 rounded-md text-sm transition ${
                            isActive
                              ? "bg-blue-600 text-white"
                              : "text-blue-100 hover:bg-blue-700 hover:text-white"
                          }`
                        }
                      >
                        {sub.name}
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            );
          }
          return (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition ${
                  isActive
                    ? "bg-blue-600 text-white"
                    : "text-blue-100 hover:bg-blue-700 hover:text-white"
                }`
              }
            >
              {item.icon}
              {item.name}
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
};

export default Sidebar;
