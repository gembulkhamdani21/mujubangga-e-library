import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";
import UserNavbar from "../../components/UserNavbar";

function Profile() {
  const navigate = useNavigate();

  const member = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("member")) || null;
    } catch {
      return null;
    }
  }, []);

  const token = useMemo(() => localStorage.getItem("memberToken"), []);

  const [form, setForm] = useState({
    member_name: "",
    class_name: "",
    nis: "",
    address: "",
    phone: "",
    email: "",
  });

  const [borrowings, setBorrowings] = useState([]);
  const [loadingBorrowings, setLoadingBorrowings] = useState(false);

  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState("");

  const fetchBorrowings = async () => {
    if (!member) return;
    setLoadingBorrowings(true);
    try {
      const response = await api.get("/borrowings", {
        params: { nis: member.nis },
      });
      setBorrowings(response.data);
    } catch (error) {
      console.log(error);
      setBorrowings([]);
    } finally {
      setLoadingBorrowings(false);
    }
  };

  useEffect(() => {
    if (member) {
      setForm({
        member_name: member.member_name ?? "",
        class_name: member.class_name ?? "",
        nis: member.nis ?? "",
        address: member.address ?? "",
        phone: member.phone ?? "",
        email: member.email ?? "",
      });
    }

    fetchBorrowings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [member]);

  const logout = () => {
    localStorage.removeItem("member");
    localStorage.removeItem("memberToken");
    navigate("/");
    window.location.reload();
  };

  const onChangeProfile = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    if (!token) {
      alert("Token anggota tidak ditemukan. Silakan login ulang.");
      return;
    }

    setSavingProfile(true);
    setProfileMessage("");

    try {
      const payload = {
        member_name: form.member_name,
        address: form.address,
        phone: form.phone,
        email: form.email,
      };

      const response = await api.put("/auth/member/profile", payload, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const updatedMember = response.data?.member;
      if (updatedMember) {
        // refresh UI
        localStorage.setItem(
          "member",
          JSON.stringify({
            ...member,
            member_name: updatedMember.member_name,
            address: updatedMember.address,
            phone: updatedMember.phone,
            email: updatedMember.email,
          }),
        );
      }

      setProfileMessage("Profil berhasil disimpan.");
      alert("Profil berhasil disimpan");
    } catch (error) {
      setProfileMessage(
        error.response?.data?.message || "Gagal menyimpan profil",
      );
      alert(error.response?.data?.message || "Gagal menyimpan profil");
    } finally {
      setSavingProfile(false);
    }
  };

  const returnBook = async (id) => {
    const confirmReturn = confirm("Kembalikan buku?");
    if (!confirmReturn) return;

    try {
      const response = await api.put(`/borrowings/return/${id}`);
      alert(`Buku berhasil dikembalikan. Denda: Rp ${response.data.fine}`);
      fetchBorrowings();
    } catch (error) {
      alert(error.response?.data?.message || "Pengembalian gagal.");
      console.log(error);
    }
  };

  const formatDate = (date) => {
    if (!date) return "-";
    const parsed = new Date(date);
    return isNaN(parsed.getTime()) ? "-" : parsed.toLocaleDateString("id-ID");
  };

  if (!member) {
    return (
      <div className="bg-slate-50 min-h-screen text-slate-900">
        <div className="max-w-7xl mx-auto px-6 md:px-10 py-16">
          <div className="bg-white border border-slate-200 rounded-3xl shadow-sm p-10">
            <h1 className="text-3xl font-bold text-blue-700">Profil</h1>
            <p className="mt-4 text-slate-600">
              Anda belum login sebagai anggota.
            </p>
            <Link
              to="/login-choose"
              className="inline-flex items-center justify-center rounded-full bg-blue-700 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-700/10 hover:bg-blue-800 transition mt-6"
            >
              Login / Sign In
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen text-slate-900">
      <UserNavbar />
      <div className="max-w-7xl mx-auto px-6 md:px-10 py-16">
        <div className="bg-white border border-slate-200 rounded-3xl shadow-sm p-10">
          <h1 className="text-4xl font-bold text-blue-700">Profil Anggota</h1>

          <form
            onSubmit={saveProfile}
            className="mt-8 grid gap-4 md:grid-cols-2"
          >
            {/* NAMA */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
              <p className="text-sm uppercase tracking-[0.3em] text-slate-500">
                NAMA
              </p>
              <input
                name="member_name"
                value={form.member_name}
                onChange={onChangeProfile}
                className="mt-3 text-xl font-semibold text-slate-900 w-full bg-transparent outline-none"
              />
            </div>

            {/* NIS */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
              <p className="text-sm uppercase tracking-[0.3em] text-slate-500">
                NIS
              </p>
              <p className="mt-3 text-xl font-semibold text-slate-900">
                {member.nis}
              </p>
            </div>

            {/* KELAS */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
              <p className="text-sm uppercase tracking-[0.3em] text-slate-500">
                KELAS
              </p>
              <p className="mt-3 text-xl font-semibold text-slate-900">
                {member.class_name}
              </p>
            </div>

            {/* ALAMAT */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
              <p className="text-sm uppercase tracking-[0.3em] text-slate-500">
                ALAMAT
              </p>
              <input
                name="address"
                value={form.address}
                onChange={onChangeProfile}
                className="mt-3 text-xl font-semibold text-slate-900 w-full bg-transparent outline-none"
              />
            </div>

            {/* EMAIL */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
              <p className="text-sm uppercase tracking-[0.3em] text-slate-500">
                EMAIL
              </p>
              <input
                name="email"
                value={form.email}
                onChange={onChangeProfile}
                className="mt-3 text-xl font-semibold text-slate-900 w-full bg-transparent outline-none"
              />
            </div>

            {/* NO HP */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
              <p className="text-sm uppercase tracking-[0.3em] text-slate-500">
                NOMOR HANDPHONE
              </p>
              <input
                name="phone"
                value={form.phone}
                onChange={onChangeProfile}
                className="mt-3 text-xl font-semibold text-slate-900 w-full bg-transparent outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <div className="mt-4 flex flex-wrap items-center gap-4">
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="inline-flex items-center justify-center rounded-full bg-blue-700 px-6 py-3 text-sm font-semibold text-white shadow-lg hover:bg-blue-800 transition disabled:opacity-60"
                >
                  {savingProfile ? "Menyimpan..." : "Simpan Profile"}
                </button>

                {profileMessage && (
                  <span className="text-sm text-slate-600">
                    {profileMessage}
                  </span>
                )}
              </div>
            </div>
          </form>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <button
              onClick={logout}
              className="inline-flex items-center justify-center rounded-full bg-red-500 px-6 py-3 text-sm font-semibold text-white shadow-lg hover:bg-red-600 transition"
            >
              Logout
            </button>
            <Link
              to="/books-user"
              className="inline-flex items-center justify-center rounded-full border border-blue-700 bg-white px-6 py-3 text-sm font-semibold text-blue-700 hover:bg-blue-50 transition"
            >
              Katalog Buku
            </Link>
          </div>

          <div className="mt-12">
            <h2 className="text-2xl font-semibold text-slate-900">
              Riwayat Peminjaman Saya
            </h2>
            <p className="text-slate-600 mt-2">
              Riwayat peminjaman hanya untuk akun Anda.
            </p>

            {loadingBorrowings ? (
              <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-8 text-slate-600">
                Memuat riwayat...
              </div>
            ) : borrowings.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-8 text-slate-600">
                Belum ada riwayat peminjaman.
              </div>
            ) : (
              <div className="mt-6 overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-sm text-slate-700">
                  <thead className="bg-slate-100 text-left text-slate-600">
                    <tr>
                      <th className="px-4 py-3">Buku</th>
                      <th className="px-4 py-3">Pinjam</th>
                      <th className="px-4 py-3">Kembali</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {borrowings.map((item) => (
                      <tr key={item.id}>
                        <td className="px-4 py-4 font-semibold text-slate-900">
                          {item.book_title}
                        </td>
                        <td className="px-4 py-4">
                          {formatDate(item.borrow_date)}
                        </td>
                        <td className="px-4 py-4">
                          {formatDate(item.due_date)}
                        </td>
                        <td className="px-4 py-4 capitalize">{item.status}</td>
                        <td className="px-4 py-4">
                          {item.status === "dipinjam" ? (
                            <button
                              onClick={() => returnBook(item.id)}
                              className="rounded-full bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-blue-700 transition"
                            >
                              Kembalikan
                            </button>
                          ) : (
                            <span className="rounded-full bg-slate-200 px-4 py-2 text-sm text-slate-600">
                              Selesai
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;
