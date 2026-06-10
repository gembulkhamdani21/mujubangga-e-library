import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";

function MemberAuth() {
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    nis: "",
    password: "",
    member_name: "",
    class_name: "",
    address: "",
    phone: "",
    email: "",
    confirmPassword: "",
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await api.post("/auth/member/login", {
        nis: form.nis,
        password: form.password,
      });

      localStorage.setItem("member", JSON.stringify(response.data.member));
      localStorage.setItem("memberToken", response.data.token);
      alert("Login anggota berhasil");
      navigate("/");
    } catch (error) {
      alert(error.response?.data?.message || "Login anggota gagal");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      return alert("Password dan konfirmasi password harus sama.");
    }

    setLoading(true);
    try {
      const response = await api.post("/auth/member/register", {
        nis: form.nis,
        member_name: form.member_name,
        class_name: form.class_name,
        address: form.address,
        phone: form.phone,
        email: form.email,
        password: form.password,
      });

      localStorage.setItem("member", JSON.stringify(response.data.member));
      localStorage.setItem("memberToken", response.data.token);
      alert("Registrasi berhasil. Anda sekarang dapat meminjam buku.");
      navigate("/");
    } catch (error) {
      alert(error.response?.data?.message || "Registrasi gagal");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-blue-50 flex items-center justify-center p-5">
      <div className="w-full max-w-2xl rounded-[2rem] bg-white shadow-2xl overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="p-10 bg-blue-700 text-white">
            <div className="space-y-6">
              <div>
                <p className="text-sm uppercase tracking-[0.4em] text-blue-200">
                  Akses Anggota
                </p>
                <h1 className="mt-4 text-4xl font-bold">Login / Daftar</h1>
              </div>
              <p className="text-slate-200 leading-7">
                Masuk untuk meminjam dan mengembalikan buku secara online. Jika
                belum punya akun, silakan daftar dengan NIS dan data anggota.
              </p>
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => setMode("login")}
                  className={`rounded-full px-5 py-3 text-sm font-semibold transition ${
                    mode === "login"
                      ? "bg-white text-blue-700"
                      : "bg-blue-600 text-white/90 hover:bg-blue-500"
                  }`}
                >
                  Login Anggota
                </button>
                <button
                  onClick={() => setMode("register")}
                  className={`rounded-full px-5 py-3 text-sm font-semibold transition ${
                    mode === "register"
                      ? "bg-white text-blue-700"
                      : "bg-blue-600 text-white/90 hover:bg-blue-500"
                  }`}
                >
                  Daftar Akun
                </button>
              </div>
            </div>
          </div>

          <div className="p-10">
            <div className="mb-8 flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold text-slate-900">
                  {mode === "login" ? "Login Anggota" : "Daftar Akun Anggota"}
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  {mode === "login"
                    ? "Gunakan NIS dan password untuk masuk."
                    : "Isi data di bawah untuk membuat akun anggota."}
                </p>
              </div>
            </div>

            <form
              onSubmit={mode === "login" ? handleLogin : handleRegister}
              className="space-y-5"
            >
              <div>
                <label className="block text-sm font-semibold text-slate-700">
                  NIS
                </label>
                <input
                  type="text"
                  name="nis"
                  value={form.nis}
                  onChange={handleChange}
                  className="mt-3 w-full rounded-3xl border border-slate-200 bg-slate-50 px-5 py-4 text-slate-900 focus:border-blue-500 focus:outline-none"
                  placeholder="Masukkan NIS"
                  required
                />
              </div>

              {mode === "register" && (
                <>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700">
                      Nama Lengkap
                    </label>
                    <input
                      type="text"
                      name="member_name"
                      value={form.member_name}
                      onChange={handleChange}
                      className="mt-3 w-full rounded-3xl border border-slate-200 bg-slate-50 px-5 py-4 text-slate-900 focus:border-blue-500 focus:outline-none"
                      placeholder="Nama anggota"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700">
                      Kelas
                    </label>
                    <select
                      name="class_name"
                      value={form.class_name}
                      onChange={handleChange}
                      className="mt-3 w-full rounded-3xl border border-slate-200 bg-slate-50 px-5 py-4 text-slate-900 focus:border-blue-500 focus:outline-none"
                      required
                    >
                      <option value="">Pilih Kelas</option>
                      <option value="7">Kelas 7</option>
                      <option value="8">Kelas 8</option>
                      <option value="9">Kelas 9</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700">
                      Alamat
                    </label>
                    <input
                      type="text"
                      name="address"
                      value={form.address}
                      onChange={handleChange}
                      className="mt-3 w-full rounded-3xl border border-slate-200 bg-slate-50 px-5 py-4 text-slate-900 focus:border-blue-500 focus:outline-none"
                      placeholder="Masukkan alamat"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700">
                      Nomor
                    </label>
                    <input
                      type="text"
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      className="mt-3 w-full rounded-3xl border border-slate-200 bg-slate-50 px-5 py-4 text-slate-900 focus:border-blue-500 focus:outline-none"
                      placeholder="Masukkan nomor"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700">
                      Email
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      className="mt-3 w-full rounded-3xl border border-slate-200 bg-slate-50 px-5 py-4 text-slate-900 focus:border-blue-500 focus:outline-none"
                      placeholder="Masukkan email"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block text-sm font-semibold text-slate-700">
                  Password
                </label>
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  className="mt-3 w-full rounded-3xl border border-slate-200 bg-slate-50 px-5 py-4 text-slate-900 focus:border-blue-500 focus:outline-none"
                  placeholder="Buat password"
                  required
                />
              </div>

              {mode === "register" && (
                <div>
                  <label className="block text-sm font-semibold text-slate-700">
                    Konfirmasi Password
                  </label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    className="mt-3 w-full rounded-3xl border border-slate-200 bg-slate-50 px-5 py-4 text-slate-900 focus:border-blue-500 focus:outline-none"
                    placeholder="Ulangi password"
                    required
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className={`w-full rounded-3xl px-6 py-4 text-sm font-semibold text-white transition ${
                  loading ? "bg-slate-400" : "bg-blue-700 hover:bg-blue-800"
                }`}
              >
                {loading
                  ? "Mohon tunggu..."
                  : mode === "login"
                    ? "Login"
                    : "Daftar dan Masuk"}
              </button>
            </form>

            <div className="mt-6 text-center text-sm text-slate-500">
              <p>
                Sudah punya akun?{" "}
                <button
                  type="button"
                  onClick={() => setMode("login")}
                  className="font-semibold text-blue-700 hover:underline"
                >
                  Login di sini
                </button>
              </p>
              <p className="mt-2">
                Atau kembali ke{" "}
                <Link
                  to="/"
                  className="font-semibold text-blue-700 hover:underline"
                >
                  beranda
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MemberAuth;
