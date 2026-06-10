import { useEffect, useState } from "react";
import api from "../services/api";
import Sidebar from "../components/Sidebar";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

function Borrowings() {
  const [books, setBooks] = useState([]);
  const [students, setStudents] = useState([]);

  const [borrowings, setBorrowings] = useState([]);
  const [search, setSearch] = useState("");
  const [bookSearch, setBookSearch] = useState("");
  const [filteredBooks, setFilteredBooks] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [searchBorrowing, setSearchBorrowing] = useState("");
  const [statusFilter, setStatusFilter] = useState("semua");
  const [dateFilter, setDateFilter] = useState("semua");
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
  // FETCH BOOKS
  const fetchBooks = async () => {
    try {
      const response = await api.get("/books");
      setBooks(response.data);
    } catch (error) {
      console.log(error);
    }
  };
  // FETCH STUDENTS
  const fetchStudents = async () => {
    try {
      const response = await api.get("/students/all");
      setStudents(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  // FETCH BORROWINGS
  const fetchBorrowings = async () => {
    try {
      const response = await api.get("/borrowings");
      setBorrowings(response.data);
    } catch (error) {
      console.log(error);
    }
  };
  useEffect(() => {
    fetchBooks();
    fetchStudents();
    fetchBorrowings();
  }, []);
  // SEARCH STUDENT
  useEffect(() => {
    if (search === "") {
      setFilteredStudents([]);
    } else {
      const filtered = students.filter(
        (student) =>
          student.member_name.toLowerCase().includes(search.toLowerCase()) ||
          student.nis.includes(search),
      );

      setFilteredStudents(filtered);
    }
  }, [search]);
  // SEARCH BOOK
  useEffect(() => {
    if (bookSearch === "") {
      setFilteredBooks([]);
    } else {
      const filtered = books.filter((book) =>
        book.title.toLowerCase().includes(bookSearch.toLowerCase()),
      );
      setFilteredBooks(filtered);
    }
  }, [bookSearch]);
  // SELECT STUDENT
  const selectStudent = (student) => {
    setForm({
      ...form,
      member_name: student.member_name,
      nis: student.nis,
      class_name: student.class_name,
    });
    setSearch(student.member_name);

    setFilteredStudents([]);
  };
  // SELECT BOOK
  const selectBook = (book) => {
    setForm({
      ...form,

      book_id: book.id,
    });

    setBookSearch(book.title);

    setFilteredBooks([]);
  };
  // INPUT CHANGE
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };
  // ADD BORROWING
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post("/borrowings", form);
      alert("Peminjaman berhasil");
      setForm({
        borrow_code: "BRW-" + Date.now(),
        student_name: "",
        nis: "",
        class_name: "",
        borrow_date: "",
        due_date: "",
        book_id: "",
        quantity: 1,
      });
      setSearch("");
      fetchBorrowings();
      fetchBooks();
    } catch (error) {
      alert(error.response.data.message);
    }
  };
  // RETURN BOOK
  const returnBook = async (id) => {
    const confirmReturn = confirm("Kembalikan buku?");
    if (!confirmReturn) return;
    try {
      const response = await api.put(`/borrowings/return/${id}`);
      alert(`Buku berhasil dikembalikan\nDenda: Rp ${response.data.fine}`);
      fetchBorrowings();
      fetchBooks();
    } catch (error) {
      console.log(error);
    }
  };
  // DELETE BORROWING
  const deleteBorrowing = async (id) => {
    const confirmDelete = confirm("Hapus riwayat peminjaman?");
    if (!confirmDelete) return;
    try {
      await api.delete(`/borrowings/${id}`);
      alert("Riwayat berhasil dihapus");
      fetchBorrowings();
      fetchBooks();
    } catch (error) {
      console.log(error);
    }
  };
  const formatDate = (date) => {
    if (!date) return "-";
    const parsed = new Date(date);
    return isNaN(parsed.getTime()) ? "-" : parsed.toLocaleDateString("id-ID");
  };

  // FILTER BORROWINGS
  const filteredBorrowings = borrowings.filter((item) => {
    // SEARCH
    const matchSearch = item.member_name
      ?.toLowerCase()
      .includes(searchBorrowing.toLowerCase());
    item.nis.toLowerCase().includes(searchBorrowing.toLowerCase()) ||
      item.borrow_code.toLowerCase().includes(searchBorrowing.toLowerCase());
    // STATUS
    const matchStatus =
      statusFilter === "semua" || item.status === statusFilter;
    // DATE FILTER
    let matchDate = true;
    const today = new Date();
    const borrowDate = new Date(item.borrow_date);
    // HARI INI
    if (dateFilter === "hari-ini") {
      matchDate = borrowDate.toDateString() === today.toDateString();
    }
    // 7 HARI
    else if (dateFilter === "7-hari") {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(today.getDate() - 7);
      matchDate = borrowDate >= sevenDaysAgo;
    }
    // BULAN INI
    else if (dateFilter === "bulan-ini") {
      matchDate =
        borrowDate.getMonth() === today.getMonth() &&
        borrowDate.getFullYear() === today.getFullYear();
    }
    return matchSearch && matchStatus && matchDate;
  });
  // PAGINATION
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentBorrowings = filteredBorrowings.slice(
    indexOfFirstItem,
    indexOfLastItem,
  );
  const totalPages = Math.ceil(filteredBorrowings.length / itemsPerPage);
  // EXPORT PDF
  const exportPDF = () => {
    // Note: laporan peminjaman dipakai untuk export PDF saja.

    const doc = new jsPDF();
    // TITLE
    doc.setFontSize(20);
    doc.setTextColor(0, 51, 153);
    doc.text("LAPORAN PEMINJAMAN BUKU", 105, 20, null, null, "center");
    // SCHOOL
    doc.setFontSize(14);
    doc.text("MTs Mujubangga", 105, 30, null, null, "center");
    doc.setFontSize(11);
    doc.text("MTs Muhammadiyah 07 Purbalingga", 105, 37, null, null, "center");
    // LINE
    doc.line(14, 42, 196, 42);
    // DATE
    const today = new Date();
    doc.text(`Tanggal Cetak: ${today.toLocaleDateString("id-ID")}`, 14, 50);
    // TABLE
    autoTable(doc, {
      startY: 60,
      head: [
        [
          "Kode",
          "Nama",
          "NIS",
          "Kelas",
          "Buku",
          "Jumlah",
          "Tgl Pinjam",
          "Tgl Kembali",
          "Tgl Dikembalikan",
          "Status",
          "Denda",
        ],
      ],
      body: filteredBorrowings.map((item) => [
        item.borrow_code,
        item.member_name,
        item.nis,
        item.class_name,
        item.book_title,
        item.quantity,
        formatDate(item.borrow_date),
        formatDate(item.due_date),
        formatDate(item.return_date),
        item.status,
        item.fine ? `Rp ${item.fine}` : "-",
      ]),
      styles: {
        fontSize: 10,
        cellPadding: 3,
      },
      headStyles: {
        fillColor: [0, 102, 204],
      },
    });
    // SAVE
    doc.save("laporan-peminjaman.pdf");
  };
  return (
    <div className="flex bg-blue-50 min-h-screen">
      <Sidebar />
      <div className="md:ml-[250px] w-full pt-24 p-5 md:p-10 md:pt-10">
        <h1 className="text-3xl md:text-5xl font-bold text-blue-700 mb-10">
          Peminjaman Buku
        </h1>
        {/* FORM */}
        <div className="bg-white p-8 rounded-2xl shadow-lg mb-10">
          <h2 className="text-3xl font-bold text-blue-700 mb-8">
            Form Peminjaman
          </h2>
          <form onSubmit={handleSubmit}>
            {/* SEARCH SISWA */}
            <div className="mb-5 relative">
              <label className="font-bold">Cari Siswa</label>
              <input
                type="text"
                placeholder="Cari nama / NIS siswa..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full border p-4 rounded-xl mt-2"
              />
              {/* RESULT */}

              {filteredStudents.length > 0 && (
                <div className="absolute bg-white w-full shadow-lg rounded-xl mt-2 max-h-60 overflow-auto z-50">
                  {filteredStudents.map((student) => (
                    <div
                      key={student.id}
                      onClick={() => selectStudent(student)}
                      className="p-4 hover:bg-blue-100 cursor-pointer border-b"
                    >
                      <p className="font-bold">{student.student_name}</p>
                      <p className="text-sm text-gray-500">
                        NIS: {student.nis} | {student.class_name}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
            {/* FORM INPUT */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {/* NAMA */}
              <input
                type="text"
                value={form.student_name}
                placeholder="Nama Siswa"
                className="border p-4 rounded-xl bg-gray-100"
                readOnly
              />
              {/* NIS */}
              <input
                type="text"
                value={form.nis}
                placeholder="NIS"
                className="border p-4 rounded-xl bg-gray-100"
                readOnly
              />
              {/* KELAS */}
              <input
                type="text"
                value={form.class_name}
                placeholder="Kelas"
                className="border p-4 rounded-xl bg-gray-100"
                readOnly
              />
              {/* PILIH BUKU */}
              {/* SEARCH BUKU */}

              <div className="relative">
                <input
                  type="text"
                  placeholder="Cari buku..."
                  value={bookSearch}
                  onChange={(e) => setBookSearch(e.target.value)}
                  className="border p-4 rounded-xl w-full"
                  required
                />

                {/* RESULT */}

                {filteredBooks.length > 0 && (
                  <div className="absolute bg-white w-full shadow-xl rounded-xl mt-2 max-h-60 overflow-auto z-50">
                    {filteredBooks.map((book) => (
                      <div
                        key={book.id}
                        onClick={() => selectBook(book)}
                        className="p-4 hover:bg-blue-100 cursor-pointer border-b"
                      >
                        <p className="font-bold">{book.title}</p>

                        <p
                          className={`text-sm ${
                            book.stock <= 0 ? "text-red-500" : "text-gray-500"
                          }`}
                        >
                          Stok: {book.stock}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              {/* JUMLAH */}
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
              {/* TANGGAL PINJAM */}
              <input
                type="date"
                name="borrow_date"
                value={form.borrow_date}
                onChange={handleChange}
                className="border p-4 rounded-xl"
                required
              />
              {/* BATAS KEMBALI */}
              <input
                type="date"
                name="due_date"
                value={form.due_date}
                onChange={handleChange}
                className="border p-4 rounded-xl"
                required
              />
            </div>
            {/* BUTTON */}
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-xl mt-6"
            >
              Simpan Peminjaman
            </button>
          </form>
        </div>
        {/* TABLE */}
        <div className="bg-white p-8 rounded-2xl shadow-lg">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-3xl font-bold text-blue-700">
              Data Peminjaman
            </h2>

            <button
              onClick={exportPDF}
              className="bg-red-500 hover:bg-red-600 text-white px-6 py-3 rounded-xl"
            >
              Export PDF
            </button>
          </div>

          {/* FILTER */}

          <div className="flex gap-5 mb-6 flex-wrap">
            <input
              type="text"
              placeholder="Cari nama siswa / NIS / kode..."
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

          {/* TABLE */}

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-blue-100">
                  <th className="p-4">Kode</th>

                  <th className="p-4">Nama</th>

                  <th className="p-4">Buku</th>

                  <th className="p-4">Jumlah</th>

                  <th className="p-4">Tanggal Pinjam</th>

                  <th className="p-4">Tanggal Kembali</th>

                  <th className="p-4">Tanggal Dikembalikan</th>

                  <th className="p-4">Status</th>

                  <th className="p-4">Denda</th>

                  <th className="p-4">Aksi</th>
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

                    <td className="p-4">
                      <div className="flex gap-3">
                        {item.status === "dipinjam" ? (
                          <button
                            onClick={() => returnBook(item.id)}
                            className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg"
                          >
                            Kembalikan
                          </button>
                        ) : (
                          <span className="text-green-600 font-bold flex items-center">
                            Selesai
                          </span>
                        )}

                        <button
                          onClick={() => deleteBorrowing(item.id)}
                          className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg"
                        >
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {/* PAGINATION */}

          <div className="flex justify-center items-center gap-3 mt-10 flex-wrap">
            {/* PREV */}

            <button
              onClick={() => setCurrentPage(currentPage - 1)}
              disabled={currentPage === 1}
              className="bg-blue-600 text-white px-4 py-2 rounded-xl disabled:bg-gray-300"
            >
              Prev
            </button>

            {/* PAGE NUMBER */}

            {[...Array(totalPages)].map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentPage(index + 1)}
                className={`

          px-4 py-2 rounded-xl

          ${
            currentPage === index + 1
              ? "bg-blue-700 text-white"
              : "bg-white border"
          }

        `}
              >
                {index + 1}
              </button>
            ))}

            {/* NEXT */}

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

export default Borrowings;
