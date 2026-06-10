import { useEffect, useState } from "react";
import api from "../services/api";
import Sidebar from "../components/Sidebar";

function BorrowingsAdmin() {
  const [books, setBooks] = useState([]);
  const [members, setMembers] = useState([]);
  const [borrowings, setBorrowings] = useState([]);

  const [searchMember, setSearchMember] = useState("");
  const [filteredMembers, setFilteredMembers] = useState([]);

  const [bookSearch, setBookSearch] = useState("");
  const [filteredBooks, setFilteredBooks] = useState([]);

  const [statusFilter, setStatusFilter] = useState("semua");
  const [dateFilter, setDateFilter] = useState("semua");
  const [searchBorrowing, setSearchBorrowing] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const [form, setForm] = useState({
    borrow_code: "BRW-" + Date.now(),
    member_name: "",
    nis: "",
    class_name: "",

    borrow_date: "",
    due_date: "",
    book_id: "",
    quantity: 1,
  });

  const fetchBooks = async () => {
    const response = await api.get("/books");
    setBooks(response.data);
  };

  const fetchMembers = async () => {
    const response = await api.get("/students/all");
    setMembers(response.data);
  };

  const fetchBorrowings = async () => {
    const response = await api.get("/borrowings");
    setBorrowings(response.data);
  };

  // reset pagination setiap filter berubah
  useEffect(() => {
    setCurrentPage(1);
  }, [statusFilter, dateFilter, searchBorrowing]);

  useEffect(() => {
    fetchBooks();
    fetchMembers();
    fetchBorrowings();
  }, []);

  useEffect(() => {
    if (!searchMember) {
      setFilteredMembers([]);
      return;
    }

    const q = searchMember.toLowerCase();
    const filtered = members.filter(
      (m) =>
        m.member_name?.toLowerCase().includes(q) ||
        String(m.nis).includes(searchMember),
    );
    setFilteredMembers(filtered);
  }, [searchMember, members]);

  useEffect(() => {
    if (!bookSearch) {
      setFilteredBooks([]);
      return;
    }
    const filtered = books.filter((b) =>
      b.title.toLowerCase().includes(bookSearch.toLowerCase()),
    );
    setFilteredBooks(filtered);
  }, [bookSearch, books]);

  const selectMember = (m) => {
    setForm((prev) => ({
      ...prev,
      member_name: m.member_name,
      nis: m.nis,
      class_name: m.class_name,
    }));
    setSearchMember(m.member_name);
    setFilteredMembers([]);
  };

  const selectBook = (b) => {
    setForm((prev) => ({
      ...prev,
      book_id: b.id,
    }));
    setBookSearch(b.title);
    setFilteredBooks([]);
  };

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    await api.post("/borrowings", form);

    alert("Peminjaman berhasil");

    setForm({
      borrow_code: "BRW-" + Date.now(),
      member_name: "",
      nis: "",
      class_name: "",
      borrow_date: "",
      due_date: "",
      book_id: "",
      quantity: 1,
    });
    setSearchMember("");
    setBookSearch("");

    fetchBorrowings();
    fetchBooks();
  };

  const formatDate = (date) => {
    if (!date) return "-";
    const parsed = new Date(date);
    return isNaN(parsed.getTime()) ? "-" : parsed.toLocaleDateString("id-ID");
  };

  const filteredBorrowings = borrowings.filter((item) => {
    const q = searchBorrowing.toLowerCase();

    const matchSearch =
      item.member_name?.toLowerCase().includes(q) ||
      String(item.nis).includes(searchBorrowing) ||
      item.borrow_code?.toLowerCase().includes(q);

    const matchStatus =
      statusFilter === "semua" || item.status === statusFilter;

    let matchDate = true;
    const today = new Date();
    const borrowDate = new Date(item.borrow_date);

    if (dateFilter === "hari-ini") {
      matchDate = borrowDate.toDateString() === today.toDateString();
    } else if (dateFilter === "7-hari") {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(today.getDate() - 7);
      matchDate = borrowDate >= sevenDaysAgo;
    } else if (dateFilter === "bulan-ini") {
      matchDate =
        borrowDate.getMonth() === today.getMonth() &&
        borrowDate.getFullYear() === today.getFullYear();
    }

    return matchSearch && matchStatus && matchDate;
  });

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentBorrowings = filteredBorrowings.slice(
    indexOfFirstItem,
    indexOfLastItem,
  );
  const totalPages = Math.ceil(filteredBorrowings.length / itemsPerPage);

  return (
    <div className="flex bg-blue-50 min-h-screen">
      <Sidebar />

      <div className="md:ml-[250px] w-full pt-24 p-5 md:p-10 md:pt-10">
        <h1 className="text-3xl md:text-5xl font-bold text-blue-700 mb-10">
          Peminjaman
        </h1>

        <div className="bg-white p-8 rounded-2xl shadow-lg mb-10">
          <h2 className="text-3xl font-bold text-blue-700 mb-8">
            Form Peminjaman
          </h2>

          <form onSubmit={handleSubmit}>
            {/* SEARCH ANGGOTA */}
            <div className="mb-5 relative">
              <label className="font-bold">Cari Anggota</label>
              <input
                type="text"
                placeholder="Cari nama / NIS anggota..."
                value={searchMember}
                onChange={(e) => setSearchMember(e.target.value)}
                className="w-full border p-4 rounded-xl mt-2"
              />

              {filteredMembers.length > 0 && (
                <div className="absolute bg-white w-full shadow-lg rounded-xl mt-2 max-h-60 overflow-auto z-50">
                  {filteredMembers.map((m) => (
                    <div
                      key={m.id}
                      onClick={() => selectMember(m)}
                      className="p-4 hover:bg-blue-100 cursor-pointer border-b"
                    >
                      <p className="font-bold">{m.member_name}</p>
                      <p className="text-sm text-gray-500">
                        NIS: {m.nis} | Kelas: {m.class_name}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              <input
                type="text"
                name="member_name"
                value={form.member_name}
                placeholder="Nama Anggota"
                className="border p-4 rounded-xl bg-gray-100"
                readOnly
              />
              <input
                type="text"
                name="nis"
                value={form.nis}
                placeholder="NIS"
                className="border p-4 rounded-xl bg-gray-100"
                readOnly
              />
              <input
                type="text"
                name="class_name"
                value={form.class_name}
                placeholder="Kelas"
                className="border p-4 rounded-xl bg-gray-100"
                readOnly
              />

              <div className="relative">
                <input
                  type="text"
                  placeholder="Cari buku..."
                  value={bookSearch}
                  onChange={(e) => setBookSearch(e.target.value)}
                  className="border p-4 rounded-xl w-full"
                  required
                />

                {filteredBooks.length > 0 && (
                  <div className="absolute bg-white w-full shadow-xl rounded-xl mt-2 max-h-60 overflow-auto z-50">
                    {filteredBooks.map((b) => (
                      <div
                        key={b.id}
                        onClick={() => selectBook(b)}
                        className="p-4 hover:bg-blue-100 cursor-pointer border-b"
                      >
                        <p className="font-bold">{b.title}</p>
                        <p
                          className={`text-sm ${
                            b.stock <= 0 ? "text-red-500" : "text-gray-500"
                          }`}
                        >
                          Stok: {b.stock}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <input
                type="number"
                name="quantity"
                value={form.quantity}
                onChange={handleChange}
                className="border p-4 rounded-xl"
                placeholder="Jumlah Buku"
                min="1"
                required
              />

              <input
                type="date"
                name="borrow_date"
                value={form.borrow_date}
                onChange={handleChange}
                className="border p-4 rounded-xl"
                required
              />

              <input
                type="date"
                name="due_date"
                value={form.due_date}
                onChange={handleChange}
                className="border p-4 rounded-xl"
                required
              />
            </div>

            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-xl mt-6"
            >
              Simpan Peminjaman
            </button>
          </form>
        </div>

        <div className="bg-white p-8 rounded-2xl shadow-lg">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-blue-700">
              Riwayat/Daftar Peminjaman
            </h2>
          </div>

          <div className="flex gap-5 mb-6 flex-wrap">
            <input
              type="text"
              placeholder="Cari nama / NIS / kode..."
              value={searchBorrowing}
              onChange={(e) => setSearchBorrowing(e.target.value)}
              className="border p-4 rounded-xl w-full md:w-[350px]"
            />

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border p-4 rounded-xl"
            >
              <option value="semua">Semua</option>
              <option value="dipinjam">Dipinjam</option>
              <option value="dikembalikan">Dikembalikan</option>
            </select>

            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="border p-4 rounded-xl"
            >
              <option value="semua">Semua Waktu</option>
              <option value="hari-ini">Hari Ini</option>
              <option value="7-hari">7 Hari Terakhir</option>
              <option value="bulan-ini">Bulan Ini</option>
            </select>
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
                  <th className="p-4">Tgl Kembali</th>
                  <th className="p-4">Tgl Dikembalikan</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Denda</th>
                </tr>
              </thead>

              <tbody>
                {currentBorrowings.map((item) => (
                  <tr key={item.id} className="border-b hover:bg-blue-50">
                    <td className="p-4">{item.borrow_code}</td>
                    <td className="p-4">{item.member_name}</td>
                    <td className="p-4">{item.book_title}</td>
                    <td className="p-4">{item.quantity}</td>
                    <td className="p-4">{formatDate(item.borrow_date)}</td>
                    <td className="p-4">{formatDate(item.due_date)}</td>
                    <td className="p-4">{formatDate(item.return_date)}</td>
                    <td className="p-4">
                      <span
                        className={`px-4 py-2 rounded-full text-white text-sm font-bold ${
                          item.status === "dipinjam"
                            ? "bg-yellow-500"
                            : "bg-green-500"
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="p-4">
                      {item.fine ? `Rp ${item.fine}` : "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-center items-center gap-3 mt-10 flex-wrap">
            <button
              onClick={() => setCurrentPage(currentPage - 1)}
              disabled={currentPage === 1}
              className="bg-blue-600 text-white px-4 py-2 rounded-xl disabled:bg-gray-300"
            >
              Prev
            </button>

            {[...Array(totalPages)].map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentPage(index + 1)}
                className={
                  currentPage === index + 1
                    ? "bg-blue-700 text-white px-4 py-2 rounded-xl"
                    : "bg-white border px-4 py-2 rounded-xl"
                }
              >
                {index + 1}
              </button>
            ))}

            <button
              onClick={() => setCurrentPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="bg-blue-600 text-white px-4 py-2 rounded-xl disabled:bg-gray-300"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BorrowingsAdmin;
