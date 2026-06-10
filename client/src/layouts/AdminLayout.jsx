import { FaBook, FaClipboardList, FaHome, FaSignOutAlt } from "react-icons/fa";

function AdminLayout({ children }) {
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    window.location.href = "/";
  };

  return (
    <div className="flex min-h-screen bg-blue-50">
      {/* SIDEBAR */}

      <div className="w-72 bg-blue-700 text-white p-6">
        <h1 className="text-3xl font-bold mb-10">MUJUBANGGA E-LIBRARY</h1>

        <div className="flex flex-col gap-4">
          <a
            href="/dashboard"
            className="flex items-center gap-3 bg-blue-600 hover:bg-blue-500 p-4 rounded-lg"
          >
            <FaHome />
            Dashboard
          </a>

          <a
            href="/books"
            className="flex items-center gap-3 bg-blue-600 hover:bg-blue-500 p-4 rounded-lg"
          >
            <FaBook />
            Kelola Buku
          </a>

          <a
            href="/borrowings"
            className="flex items-center gap-3 bg-blue-600 hover:bg-blue-500 p-4 rounded-lg"
          >
            <FaClipboardList />
            Peminjaman
          </a>

          <button
            onClick={logout}
            className="flex items-center gap-3 bg-red-500 hover:bg-red-600 p-4 rounded-lg mt-10"
          >
            <FaSignOutAlt />
            Logout
          </button>
        </div>
      </div>

      {/* CONTENT */}

      <div className="flex-1 p-10">{children}</div>
    </div>
  );
}

export default AdminLayout;
