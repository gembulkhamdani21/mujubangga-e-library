import { useMemo } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

function UserNavbar() {
  const location = useLocation();
  const navigate = useNavigate();

  const member = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("member")) || null;
    } catch {
      return null;
    }
  }, [location.pathname]);

  const isActive = (path) => {
    if (path === "/" && location.pathname === "/") return true;
    return location.pathname === path;
  };

  const logout = () => {
    localStorage.removeItem("member");
    localStorage.removeItem("memberToken");
    navigate("/");
    window.location.reload();
  };

  return (
    <nav className="bg-white/90 backdrop-blur border-b border-slate-200 sticky top-0 z-20 shadow-sm">
      <div className="max-w-7xl mx-auto px-6 md:px-10 py-4 flex items-center justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-blue-700 font-semibold">
            MUJUBANGGA
          </p>
          <h1 className="text-2xl font-bold text-slate-900">E-Library</h1>
        </div>

        <div className="hidden md:flex items-center gap-4">
          <Link
            to="/"
            className={`text-slate-700 hover:text-blue-700 transition font-semibold ${
              isActive("/") ? "text-blue-700" : ""
            }`}
          >
            Home
          </Link>

          <Link
            to="/books-user"
            className={`text-slate-700 hover:text-blue-700 transition font-semibold ${
              isActive("/books-user") ? "text-blue-700" : ""
            }`}
          >
            Katalog Buku
          </Link>

          <Link
            to="/rules"
            className={`text-slate-700 hover:text-blue-700 transition font-semibold ${
              isActive("/rules") ? "text-blue-700" : ""
            }`}
          >
            Tata Tertib
          </Link>

          {member ? (
            <>
              <Link
                to="/profile"
                className={`text-slate-700 hover:text-blue-700 transition font-semibold ${
                  isActive("/profile") ? "text-blue-700" : ""
                }`}
              >
                Profil
              </Link>
              <button
                onClick={logout}
                className="inline-flex items-center justify-center rounded-full border border-blue-700 bg-white px-5 py-2 text-sm font-semibold text-blue-700 shadow-sm transition hover:bg-blue-50"
              >
                Logout
              </button>
            </>
          ) : (
            <Link
              to="/login-choose"
              className="inline-flex items-center justify-center rounded-full border border-blue-700 bg-blue-700 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800"
            >
              Login / Sign In
            </Link>
          )}
        </div>

        {/* Mobile: sederhana (tanpa dropdown) */}
        {!member ? (
          <div className="md:hidden">
            <Link
              to="/login-choose"
              className="inline-flex items-center justify-center rounded-full border border-blue-700 bg-blue-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800"
            >
              Login / Sign In
            </Link>
          </div>
        ) : (
          <div className="md:hidden flex items-center gap-3">
            <Link
              to="/profile"
              className={`text-sm font-semibold px-3 py-2 rounded-full border border-blue-700 ${
                isActive("/profile")
                  ? "bg-blue-700 text-white"
                  : "bg-white text-blue-700"
              }`}
            >
              Profil
            </Link>
            <button
              onClick={logout}
              className="text-sm font-semibold px-3 py-2 rounded-full border border-blue-700 bg-white text-blue-700 hover:bg-blue-50"
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}

export default UserNavbar;
