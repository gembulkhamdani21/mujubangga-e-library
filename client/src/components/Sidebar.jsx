import { useState } from "react";

import { Link, useLocation } from "react-router-dom";

import {
  FaBook,
  FaClipboardList,
  FaHome,
  FaSignOutAlt,
  FaUsers,
  FaBars,
  FaTimes,
} from "react-icons/fa";

function Sidebar() {
  const location = useLocation();

  const [open, setOpen] = useState(false);

  const menu = [
    {
      name: "Dashboard",
      path: "/dashboard",
      icon: <FaHome />,
    },

    {
      name: "Kelola Buku",
      path: "/books",
      icon: <FaBook />,
    },

    {
      name: "Peminjaman",
      path: "/borrowings",
      icon: <FaClipboardList />,
    },

    {
      name: "Pengembalian",
      path: "/borrowings/return",
      icon: <FaClipboardList />,
    },

    {
      name: "Laporan Denda",
      path: "/borrowings/fines",
      icon: <FaClipboardList />,
    },

    {
      name: "Tata Tertib",
      path: "/admin/rules",
      icon: <FaClipboardList />,
    },

    {
      name: "Data Siswa",
      path: "/students",
      icon: <FaUsers />,
    },

    {
      name: "Akun Admin",
      path: "/admin/account",
      icon: <FaUsers />,
    },
  ];

  // LOGOUT
  const logout = () => {
    localStorage.removeItem("user");

    window.location.href = "/";
  };

  return (
    <>
      {/* MOBILE TOPBAR */}

      <div className="md:hidden fixed top-0 left-0 right-0 bg-blue-700 text-white p-4 flex justify-between items-center z-50 shadow-lg">
        <h1 className="font-bold text-xl">MUJUBANGGA E-LIBRARY</h1>

        <button onClick={() => setOpen(!open)} className="text-2xl">
          {open ? <FaTimes /> : <FaBars />}
        </button>
      </div>

      {/* OVERLAY */}

      {open && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* SIDEBAR */}

      <div
        className={`

                fixed top-0 left-0 h-screen
                bg-blue-700 text-white
                w-[250px]
                p-6
                z-50
                transform transition-transform duration-300

                ${open ? "translate-x-0" : "-translate-x-full"}

                md:translate-x-0

            `}
      >
        {/* LOGO */}

        <div className="mb-10 mt-10 md:mt-0">
          <h1 className="text-2xl font-bold">MUJUBANGGA</h1>

          <p className="text-blue-200">E-LIBRARY</p>
        </div>

        {/* MENU */}

        <div className="flex flex-col gap-3">
          {menu.map((item, index) => (
            <Link
              key={index}
              to={item.path}
              onClick={() => setOpen(false)}
              className={`

                                flex items-center gap-4
                                px-5 py-4
                                rounded-xl
                                transition

                                ${
                                  location.pathname === item.path
                                    ? "bg-white text-blue-700 font-bold"
                                    : "hover:bg-blue-600"
                                }

                            `}
            >
              <span className="text-xl">{item.icon}</span>

              {item.name}
            </Link>
          ))}
        </div>

        {/* LOGOUT */}

        <button
          onClick={logout}
          className="absolute bottom-10 left-6 right-6 bg-red-500 hover:bg-red-600 transition py-4 rounded-xl flex items-center justify-center gap-3"
        >
          <FaSignOutAlt />
          Logout
        </button>
      </div>
    </>
  );
}

export default Sidebar;
