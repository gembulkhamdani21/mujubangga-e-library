import { Link } from "react-router-dom";

function LoginChoose() {
  return (
    <div className="min-h-screen bg-blue-50 flex items-center justify-center p-5">
      <div className="w-full max-w-2xl rounded-[2rem] bg-white shadow-2xl overflow-hidden">
        <div className="bg-blue-700 text-white p-10 text-center">
          <h1 className="text-4xl font-bold">Login</h1>
          <p className="mt-3 text-blue-200">Pilih akses yang sesuai</p>
        </div>

        <div className="p-10">
          <div className="grid gap-4 sm:grid-cols-2">
            <Link
              to="/member-auth"
              className="rounded-3xl border border-blue-200 bg-blue-50 p-8 text-center shadow-sm hover:bg-blue-100 transition"
            >
              <p className="text-sm uppercase tracking-[0.3em] text-blue-700 font-semibold">
                Siswa
              </p>
              <h2 className="mt-4 text-2xl font-bold text-slate-900">
                Login Anggota
              </h2>
              <p className="mt-3 text-slate-600">
                Login / Registrasi akun siswa
              </p>
            </Link>

            <Link
              to="/login"
              className="rounded-3xl border border-blue-200 bg-white p-8 text-center shadow-sm hover:bg-slate-50 transition"
            >
              <p className="text-sm uppercase tracking-[0.3em] text-blue-700 font-semibold">
                Admin
              </p>
              <h2 className="mt-4 text-2xl font-bold text-slate-900">
                Login Admin
              </h2>
              <p className="mt-3 text-slate-600">
                Akses dashboard dan manajemen
              </p>
            </Link>
          </div>

          <div className="mt-8 text-center">
            <Link
              to="/"
              className="inline-flex items-center justify-center rounded-full border-2 border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white py-4 px-8 font-bold transition"
            >
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginChoose;
