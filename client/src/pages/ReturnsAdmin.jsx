import { useEffect, useState } from "react";
import api from "../services/api";
import Sidebar from "../components/Sidebar";

function ReturnsAdmin() {
  const [borrowings, setBorrowings] = useState([]);
  const [search, setSearch] = useState("");

  const fetchBorrowings = async () => {
    const response = await api.get("/borrowings");
    setBorrowings(response.data);
  };

  useEffect(() => {
    fetchBorrowings();
  }, []);

  const activeBorrowings = borrowings.filter((b) => {
    if (b.status !== "dipinjam") return false;
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      b.member_name?.toLowerCase().includes(q) ||
      String(b.nis).includes(search) ||
      b.borrow_code?.toLowerCase().includes(q)
    );
  });

  const returnBook = async (id) => {
    const ok = confirm("Kembalikan buku? Sistem akan menghitung denda.");
    if (!ok) return;

    await api.put(`/borrowings/return/${id}`);
    alert("Buku berhasil dikembalikan");
    fetchBorrowings();
  };

  const deleteBorrowing = async (id) => {
    const ok = confirm(
      "Hapus riwayat peminjaman? (Stok akan dikembalikan jika masih dipinjam)",
    );
    if (!ok) return;

    await api.delete(`/borrowings/${id}`);
    alert("Riwayat berhasil dihapus");
    fetchBorrowings();
  };

  const formatDate = (date) => {
    if (!date) return "-";
    const parsed = new Date(date);
    return isNaN(parsed.getTime()) ? "-" : parsed.toLocaleDateString("id-ID");
  };

  return (
    <div className="flex bg-blue-50 min-h-screen">
      <Sidebar />
      <div className="md:ml-[250px] w-full pt-24 p-5 md:p-10 md:pt-10">
        <h1 className="text-3xl md:text-5xl font-bold text-blue-700 mb-10">
          Pengembalian
        </h1>

        <div className="bg-white p-8 rounded-2xl shadow-lg">
          <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
            <h2 className="text-3xl font-bold text-blue-700">
              Transaksi Dipinjam (Menunggu Pengembalian)
            </h2>

            <div className="flex gap-3 items-center">
              <input
                type="text"
                placeholder="Cari nama / NIS / kode..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="border p-4 rounded-xl w-full md:w-[300px]"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-blue-100">
                  <th className="p-4">Kode</th>
                  <th className="p-4">Nama</th>
                  <th className="p-4">Buku</th>
                  <th className="p-4">Jumlah</th>
                  <th className="p-4">Tgl Pinjam</th>
                  <th className="p-4">Tgl Jatuh Tempo</th>
                  <th className="p-4">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {activeBorrowings.map((item) => (
                  <tr key={item.id} className="border-b hover:bg-blue-50">
                    <td className="p-4">{item.borrow_code}</td>
                    <td className="p-4">{item.member_name}</td>
                    <td className="p-4">{item.book_title}</td>
                    <td className="p-4">{item.quantity}</td>
                    <td className="p-4">{formatDate(item.borrow_date)}</td>
                    <td className="p-4">{formatDate(item.due_date)}</td>
                    <td className="p-4">
                      <div className="flex gap-3 flex-wrap">
                        <button
                          onClick={() => returnBook(item.id)}
                          className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg font-semibold"
                        >
                          Kembalikan
                        </button>
                        <button
                          onClick={() => deleteBorrowing(item.id)}
                          className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-semibold"
                        >
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {activeBorrowings.length === 0 && (
                  <tr>
                    <td colSpan={7} className="p-6 text-center text-gray-500">
                      Tidak ada transaksi menunggu pengembalian.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ReturnsAdmin;
