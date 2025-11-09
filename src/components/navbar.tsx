import React, { useEffect, useState } from "react";
import { LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState<string>("");

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        setUsername(parsedUser.username || "");
      } else {
        // Kalau belum login, jangan langsung navigate di sini,
        // cukup biarkan kosong. Redirect nanti di proteksi route.
        setUsername("");
      }
    } catch (error) {
      console.error("Error parsing user data:", error);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/"); // kembali ke halaman login
  };

  return (
    <header className="h-16 bg-white shadow flex items-center justify-between px-6">
      <h2 className="text-lg font-semibold text-gray-700"></h2>

      <div className="flex items-center gap-2">
        <div className="ml-auto relative group">
          <button className="w-8 h-8 bg-blue-500 text-white flex items-center justify-center rounded-full">
            {username ? username[0].toUpperCase() : ""}
          </button>

          <div className="absolute hidden group-hover:block right-0 bg-white border rounded-lg shadow-md w-32">
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 px-6 py-3 border-t border-blue-700 hover:bg-blue-700 transition text-black hover:text-white w-full"
            >
              <LogOut size={18} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
