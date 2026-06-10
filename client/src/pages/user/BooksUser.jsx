import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import UserNavbar from "../../components/UserNavbar";

function BooksUser() {
  const [books, setBooks] = useState([]);
  const [borrowings, setBorrowings] = useState([]);
  const [member, setMember] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("member")) || null;
    } catch {
      return null;
    }
  });
  const [selectedBook, setSelectedBook] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const booksPerPage = 8;
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterAuthor, setFilterAuthor] = useState("");
  const [filterYear, setFilterYear] = useState("");
  const [filterAvailability, setFilterAvailability] = useState("all");
  const [borrowLoading, setBorrowLoading] = useState(false);

  const fetchBooks = async () => {
    try {
      const response = await api.get(`/books?search=${search}`);
      setBooks(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchBorrowings = async () => {
    if (!member) {
      setBorrowings([]);
      return;
    }

    try {
      const response = await api.get("/borrowings", {
        params: { nis: member.nis },
      });
      setBorrowings(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchBooks();
    setCurrentPage(1);
  }, [search]);

  useEffect(() => {
    fetchBorrowings();
  }, [member]);

  const categoryOptions = [
    ...new Set(books.map((book) => book.category).filter(Boolean)),
  ];
  const authorOptions = [
    ...new Set(books.map((book) => book.author).filter(Boolean)),
  ];
  const yearOptions = [
    ...new Set(books.map((book) => String(book.year)).filter(Boolean)),
  ].sort((a, b) => b - a);

  const filteredBooks = books.filter((book) => {
    const matchesSearch =
      book.title.toLowerCase().includes(search.toLowerCase()) ||
      book.author.toLowerCase().includes(search.toLowerCase()) ||
      book.category.toLowerCase().includes(search.toLowerCase()) ||
      (book.description || "").toLowerCase().includes(search.toLowerCase());

    const matchesCategory = filterCategory
      ? book.category === filterCategory
      : true;
    const matchesAuthor = filterAuthor ? book.author === filterAuthor : true;
    const matchesYear = filterYear ? String(book.year) === filterYear : true;
    const matchesAvailability =
      filterAvailability === "all"
        ? true
        : filterAvailability === "available"
          ? book.stock > 0
          : book.stock <= 0;

    return (
      matchesSearch &&
      matchesCategory &&
      matchesAuthor &&
      matchesYear &&
      matchesAvailability
    );
  });

  const totalPages = Math.ceil(filteredBooks.length / booksPerPage);
  const currentBooks = filteredBooks.slice(
    (currentPage - 1) * booksPerPage,
    currentPage * booksPerPage,
  );

  const handleLogout = () => {
    localStorage.removeItem("member");
    localStorage.removeItem("memberToken");
    setMember(null);
    setBorrowings([]);
  };

  const borrowBook = async (book, quantity = 1) => {
    if (!member) {
      return;
    }

    if (book.stock <= 0) {
      return alert("Maaf, stok buku tidak cukup.");
    }

    setBorrowLoading(true);

    try {
      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + 7);

      await api.post("/borrowings", {
        borrow_code: "BRW-" + Date.now(),
        member_name: member.member_name,
        nis: member.nis,
        class_name: member.class_name,
        borrow_date: new Date().toISOString().slice(0, 10),
        due_date: dueDate.toISOString().slice(0, 10),
        book_id: book.id,
        quantity: quantity,
      });

      alert("Buku berhasil dipinjam. Silakan kembalikan tepat waktu.");
      fetchBooks();
      fetchBorrowings();
    } catch (error) {
      alert(error.response?.data?.message || "Peminjaman gagal.");
      console.log(error);
    } finally {
      setBorrowLoading(false);
    }
  };

  const returnBook = async (id) => {
    const confirmReturn = confirm("Kembalikan buku?");
    if (!confirmReturn) return;

    try {
      const response = await api.put(`/borrowings/return/${id}`);
      alert(`Buku berhasil dikembalikan. Denda: Rp ${response.data.fine}`);
      fetchBooks();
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

  return (
    <div className="bg-slate-50 min-h-screen text-slate-900">
      <UserNavbar />

      <main className="max-w-7xl mx-auto px-6 md:px-10 py-16">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] items-center mb-12">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-3 rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
              Koleksi Buku Perpustakaan
            </div>
            <div>
              <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900">
                Temukan buku dan informasi yang Anda butuhkan dengan mudah.
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
                Jelajahi daftar buku, gunakan filter pintar, dan lihat detail
                lengkap setiap judul.
              </p>
            </div>
          </div>
          <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-lg">
            {member ? (
              <div className="space-y-4">
                <p className="text-sm uppercase tracking-[0.3em] text-slate-500">
                  Akun Anggota
                </p>
                <h2 className="text-2xl font-semibold text-slate-900">
                  Halo, {member.member_name}
                </h2>
                <p className="text-slate-600">
                  NIS: {member.nis} • Kelas: {member.class_name}
                </p>
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center justify-center rounded-full bg-blue-700 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-700/10 hover:bg-blue-800 transition"
                >
                  Logout Anggota
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-sm uppercase tracking-[0.3em] text-slate-500">
                  Masuk untuk meminjam
                </p>
                <h2 className="text-2xl font-semibold text-slate-900">
                  Belum masuk? Daftar dulu.
                </h2>
                <p className="text-slate-600">
                  Login atau daftar akun anggota untuk meminjam dan
                  mengembalikan buku online.
                </p>
                <Link
                  to="/member-auth"
                  className="inline-flex items-center justify-center rounded-full bg-blue-700 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-700/10 hover:bg-blue-800 transition"
                >
                  Login / Daftar Anggota
                </Link>
              </div>
            )}
          </div>
        </div>

        <section className="bg-white rounded-3xl border border-slate-200 p-8 shadow-lg mb-10">
          <div className="grid gap-4 xl:grid-cols-[2fr_1fr] items-end">
            <div>
              <h2 className="text-2xl font-semibold text-slate-900">
                Filter Pencarian
              </h2>
              <p className="mt-2 text-slate-600">
                Temukan buku berdasarkan kategori, penulis, tahun, dan
                ketersediaan.
              </p>
            </div>
            <button
              onClick={() => {
                setFilterCategory("");
                setFilterAuthor("");
                setFilterYear("");
                setFilterAvailability("all");
                setSearch("");
                setCurrentPage(1);
              }}
              className="inline-flex items-center justify-center rounded-full border border-slate-300 bg-slate-100 px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-200 transition"
            >
              Reset Filter
            </button>
          </div>
          <div className="mt-6 grid gap-4 xl:grid-cols-[2fr_1fr]">
            <input
              type="text"
              placeholder="Cari buku..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-5 py-4 text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none"
            />
            <div className="grid gap-4 md:grid-cols-2">
              <select
                value={filterCategory}
                onChange={(e) => {
                  setFilterCategory(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-5 py-4 text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none"
              >
                <option value="">Semua Kategori</option>
                {categoryOptions.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={filterAuthor}
                onChange={(e) => {
                  setFilterAuthor(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Cari penulis..."
                className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-5 py-4 text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <select
              value={filterYear}
              onChange={(e) => {
                setFilterYear(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-5 py-4 text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none"
            >
              <option value="">Semua Tahun</option>
              {yearOptions.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
            <select
              value={filterAvailability}
              onChange={(e) => {
                setFilterAvailability(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-5 py-4 text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none"
            >
              <option value="all">Semua Stok</option>
              <option value="available">Tersedia</option>
              <option value="not_available">Tidak Tersedia</option>
            </select>
          </div>
        </section>

        <section className="grid gap-8 md:grid-cols-2 xl:grid-cols-4">
          {currentBooks.map((book) => (
            <div
              key={book.id}
              className="group overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-lg transition hover:-translate-y-1 hover:shadow-2xl"
            >
              <img
                src={`http://localhost:5000/uploads/${book.image}`}
                alt={book.title}
                className="h-72 w-full object-cover transition duration-300 group-hover:scale-105"
              />
              <div className="p-6">
                <h2 className="text-2xl font-bold text-blue-700">
                  {book.title}
                </h2>
                <p className="text-slate-600 mt-3">Penulis: {book.author}</p>
                <div className="mt-5 flex flex-wrap gap-3 items-center">
                  <span className="rounded-full bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700">
                    {book.category}
                  </span>
                  <span className="rounded-full bg-slate-100 px-4 py-2 text-sm text-slate-700">
                    {book.year}
                  </span>
                </div>
                <button
                  onClick={() => setSelectedBook(book)}
                  className="mt-6 inline-flex items-center justify-center rounded-full bg-blue-700 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-700/10 transition hover:bg-blue-800"
                >
                  Detail Buku
                </button>
              </div>
            </div>
          ))}
        </section>

        {totalPages > 1 && (
          <div className="flex flex-wrap justify-center gap-3 mt-10">
            {[...Array(totalPages)].map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentPage(index + 1)}
                className={`rounded-full px-5 py-3 text-sm font-semibold transition ${
                  currentPage === index + 1
                    ? "bg-blue-700 text-white"
                    : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
                }`}
              >
                {index + 1}
              </button>
            ))}
          </div>
        )}
      </main>

      {selectedBook && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-8">
          <div className="w-full max-w-3xl bg-white rounded-3xl overflow-hidden shadow-2xl">
            <div className="relative">
              <img
                src={`http://localhost:5000/uploads/${selectedBook.image}`}
                alt={selectedBook.title}
                className="w-full h-80 object-cover"
                onError={(e) => (e.target.src = "/placeholder.jpg")}
              />
              <button
                onClick={() => setSelectedBook(null)}
                className="absolute right-4 top-4 rounded-full bg-white p-3 text-gray-700 shadow hover:bg-gray-100"
              >
                ×
              </button>
            </div>
            <div className="p-8">
              <h2 className="text-3xl font-bold text-blue-700">
                {selectedBook.title}
              </h2>
              <p className="text-gray-600 mt-2">
                Penulis: {selectedBook.author}
              </p>
              <p className="text-gray-600">Kategori: {selectedBook.category}</p>
              <p className="text-gray-600">Tahun: {selectedBook.year}</p>
              <p className="text-gray-600 mt-4">
                {selectedBook.description || "Deskripsi belum tersedia."}
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <span
                  className={`px-4 py-2 rounded-full text-white text-sm font-bold ${selectedBook.stock > 0 ? "bg-green-500" : "bg-red-500"}`}
                >
                  {selectedBook.stock > 0
                    ? `Tersedia (${selectedBook.stock})`
                    : "Stok Habis"}
                </span>
                <button
                  onClick={() => setSelectedBook(null)}
                  className="bg-slate-100 text-slate-800 px-5 py-3 rounded-xl font-semibold hover:bg-slate-200 transition"
                >
                  Tutup
                </button>
                {member && selectedBook.stock > 0 && (
                  <div className="mt-4 flex flex-col gap-3 w-full">
                    <div className="flex items-center gap-3">
                      <label className="text-sm font-semibold text-slate-700 whitespace-nowrap">
                        Jumlah
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={selectedBook.stock}
                        defaultValue={1}
                        className="w-28 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none"
                        onChange={(e) => {
                          const value = Number(e.target.value);
                          setSelectedBook((prev) => ({
                            ...prev,
                            requestedQuantity:
                              Number.isFinite(value) && value > 0
                                ? Math.min(value, prev.stock)
                                : 1,
                          }));
                        }}
                      />
                      <span className="text-sm text-slate-600">
                        Maks: {selectedBook.stock}
                      </span>
                    </div>

                    <button
                      onClick={() => {
                        const qty = selectedBook.requestedQuantity ?? 1;
                        const ok = confirm(
                          `Apakah anda yakin akan meminjam buku ini sebanyak ${qty}?`,
                        );
                        if (!ok) return;
                        borrowBook(selectedBook, qty);
                        setSelectedBook(null);
                      }}
                      disabled={borrowLoading}
                      className="bg-blue-600 text-white px-5 py-3 rounded-xl font-semibold hover:bg-blue-700 transition disabled:cursor-not-allowed disabled:bg-blue-400"
                    >
                      {borrowLoading ? "Meminjam..." : "Pinjam Buku"}
                    </button>
                  </div>
                )}
                {!member && (
                  <Link
                    to="/member-auth"
                    className="bg-blue-600 text-white px-5 py-3 rounded-xl font-semibold hover:bg-blue-700 transition"
                  >
                    Login Anggota untuk Pinjam
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default BooksUser;
