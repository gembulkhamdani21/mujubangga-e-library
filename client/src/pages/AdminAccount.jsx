import { useEffect, useMemo, useState } from "react";
import api from "../services/api";
import Sidebar from "../components/Sidebar";

function AdminAccount() {
  const token = useMemo(() => localStorage.getItem("token"), []);

  const [form, setForm] = useState({
    username: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      if (user?.username)
        setForm((prev) => ({ ...prev, username: user.username }));
    } catch {
      // ignore
    }
  }, []);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      if (!token)
        throw new Error("Token admin tidak ditemukan. Silakan login ulang.");

      if (form.newPassword || form.confirmPassword) {
        if (!form.newPassword || !form.confirmPassword) {
          throw new Error("Isi password baru dan konfirmasi password.");
        }
        if (form.newPassword !== form.confirmPassword) {
          throw new Error("Konfirmasi password tidak sesuai.");
        }
      }

      const payload = {
        username: form.username,
      };

      if (form.newPassword) payload.password = form.newPassword;

      const response = await api.put("/auth/admin/account", payload, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const updatedUser = response.data?.user;
      if (updatedUser?.username) {
        localStorage.setItem(
          "user",
          JSON.stringify({ username: updatedUser.username }),
        );
      }

      setForm((prev) => ({ ...prev, newPassword: "", confirmPassword: "" }));
      setMessage("Akun admin berhasil diupdate.");
      alert("Akun admin berhasil diupdate");
    } catch (err) {
      setMessage(
        err.response?.data?.message || err.message || "Gagal update akun",
      );
      alert(err.response?.data?.message || err.message || "Gagal update akun");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex bg-blue-50 min-h-screen">
      <Sidebar />

      <div className="md:ml-[250px] w-full pt-24 p-5 md:p-10 md:pt-10">
        <h1 className="text-3xl md:text-5xl font-bold text-blue-700 mb-10">
          Akun Admin
        </h1>

        <div className="bg-white p-8 rounded-2xl shadow-lg max-w-2xl">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="font-bold">Username</label>
              <input
                type="text"
                name="username"
                value={form.username}
                onChange={onChange}
                className="border p-4 rounded-xl w-full mt-2"
                required
              />
            </div>

            <div>
              <label className="font-bold">Password Baru (opsional)</label>
              <input
                type="password"
                name="newPassword"
                value={form.newPassword}
                onChange={onChange}
                className="border p-4 rounded-xl w-full mt-2"
                placeholder="Kosongkan jika tidak ingin ganti password"
              />
            </div>

            <div>
              <label className="font-bold">Konfirmasi Password Baru</label>
              <input
                type="password"
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={onChange}
                className="border p-4 rounded-xl w-full mt-2"
                placeholder="Ulangi password baru"
              />
            </div>

            {message && (
              <p
                className={
                  message.toLowerCase().includes("berhasil")
                    ? "text-green-600"
                    : "text-red-600"
                }
              >
                {message}
              </p>
            )}

            <div className="flex gap-3 flex-wrap pt-2">
              <button
                type="submit"
                disabled={loading}
                className="bg-blue-700 hover:bg-blue-800 text-white px-6 py-3 rounded-xl font-semibold disabled:opacity-60"
              >
                {loading ? "Menyimpan..." : "Simpan Perubahan"}
              </button>
              <button
                type="button"
                onClick={() => {
                  try {
                    const user = JSON.parse(localStorage.getItem("user"));
                    setForm({
                      username: user?.username || "",
                      newPassword: "",
                      confirmPassword: "",
                    });
                  } catch {
                    setForm({
                      username: "",
                      newPassword: "",
                      confirmPassword: "",
                    });
                  }
                  setMessage("");
                }}
                className="bg-gray-400 hover:bg-gray-500 text-white px-6 py-3 rounded-xl font-semibold"
              >
                Batal
              </button>
            </div>

            <p className="text-sm text-gray-600">
              Jika password diubah, login ulang diperlukan pada sesi berikutnya.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

export default AdminAccount;
