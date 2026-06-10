import { useEffect, useState } from "react";
import api from "../services/api";
import Sidebar from "../components/Sidebar";

function Books() {
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState("");
  const [image, setImage] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [editId, setEditId] = useState(null);
  const booksPerPage = 8;

  const [form, setForm] = useState({
    title: "",
    author: "",
    year: "",
    category: "",
    stock: "",
    description: "",
  });

  // FETCH BOOKS
  const fetchBooks = async () => {
    try {
      const response = await api.get(`/books`);
      setBooks(response.data);
    } catch (error) {
      console.error("Gagal mengambil data buku:", error);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  // HANDLE INPUT CHANGE
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // SUBMIT (ADD OR EDIT)
  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    Object.keys(form).forEach((key) => formData.append(key, form[key]));
    if (image) formData.append("image", image);

    try {
      if (editId) {
        await api.put(`/books/${editId}`, formData);
        alert("Buku berhasil diupdate");
      } else {
        if (!image) return alert("Pilih gambar buku!");
        await api.post("/books", formData);
        alert("Buku berhasil ditambahkan");
      }
      resetForm();
      fetchBooks();
    } catch (error) {
      console.error(error);
      alert("Gagal menyimpan data");
    }
  };

  // PREPARE EDIT
  const startEdit = (book) => {
    setEditId(book.id);
    setForm({
      title: book.title,
      author: book.author,
      year: book.year,
      category: book.category,
      stock: book.stock,
      description: book.description || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // RESET FORM
  const resetForm = () => {
    setEditId(null);
    setForm({
      title: "",
      author: "",
      year: "",
      category: "",
      stock: "",
      description: "",
    });
    setImage(null);
  };

  // DELETE BOOK
  const deleteBook = async (id) => {
    if (!window.confirm("Yakin ingin menghapus buku ini?")) return;
    try {
      await api.delete(`/books/${id}`);
      fetchBooks();
    } catch (error) {
      console.error(error);
    }
  };

  // FILTERING LOGIC
  const filteredBooks = books.filter(
    (b) =>
      b.title.toLowerCase().includes(search.toLowerCase()) ||
      b.author.toLowerCase().includes(search.toLowerCase()) ||
      b.category.toLowerCase().includes(search.toLowerCase()) ||
      (b.description || "").toLowerCase().includes(search.toLowerCase()),
  );

  // PAGINATION
  const indexOfLastBook = currentPage * booksPerPage;
  const currentBooks = filteredBooks.slice(
    indexOfLastBook - booksPerPage,
    indexOfLastBook,
  );
  const totalPages = Math.ceil(filteredBooks.length / booksPerPage);

  return (
    <div className="flex bg-blue-50 min-h-screen">
      <Sidebar />
      <div className="md:ml-[250px] w-full p-5 pt-24 md:pt-10 md:p-10">
        <h1 className="text-4xl font-bold text-blue-700 mb-8">
          {editId ? "Edit Buku" : "Manajemen Buku"}
        </h1>

        {/* FORM SECTION */}
        <form
          onSubmit={handleSubmit}
          className="bg-white p-8 rounded-2xl shadow-lg mb-10"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            <input
              name="title"
              placeholder="Judul Buku"
              value={form.title}
              onChange={handleChange}
              className="border p-4 rounded-xl"
              required
            />
            <input
              name="author"
              placeholder="Penulis"
              value={form.author}
              onChange={handleChange}
              className="border p-4 rounded-xl"
              required
            />
            <input
              type="number"
              name="year"
              placeholder="Tahun"
              value={form.year}
              onChange={handleChange}
              className="border p-4 rounded-xl"
              required
            />
            <input
              name="category"
              placeholder="Kategori"
              value={form.category}
              onChange={handleChange}
              className="border p-4 rounded-xl"
              required
            />
            <input
              type="number"
              name="stock"
              placeholder="Stock"
              value={form.stock}
              onChange={handleChange}
              className="border p-4 rounded-xl"
              required
            />
            <textarea
              name="description"
              placeholder="Deskripsi buku"
              value={form.description}
              onChange={handleChange}
              className="border p-4 rounded-xl col-span-full h-32 resize-none"
            />
            <input
              type="file"
              onChange={(e) => setImage(e.target.files[0])}
              className="border p-4 rounded-xl"
            />
          </div>
          <div className="flex gap-4 mt-6">
            <button className="bg-blue-600 text-white px-8 py-4 rounded-xl hover:bg-blue-700 transition">
              {editId ? "Update Data" : "Simpan Buku"}
            </button>
            {editId && (
              <button
                type="button"
                onClick={resetForm}
                className="bg-gray-400 text-white px-8 py-4 rounded-xl hover:bg-gray-500"
              >
                Batal
              </button>
            )}
          </div>
        </form>

        {/* SEARCH BAR */}
        <input
          className="w-full p-4 rounded-2xl mb-10 border shadow-sm focus:ring-2 focus:ring-blue-500 outline-none"
          placeholder="Cari berdasarkan judul, penulis, atau kategori..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {/* BOOK LIST */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-8">
          {currentBooks.length > 0 ? (
            currentBooks.map((book) => (
              <div
                key={book.id}
                className="bg-white rounded-2xl shadow-lg overflow-hidden flex flex-col"
              >
                <img
                  src={`http://localhost:5000/uploads/${book.image}`}
                  className="w-full h-48 object-cover"
                  onError={(e) => (e.target.src = "/placeholder.jpg")}
                />
                <div className="p-5 flex-1">
                  <h2 className="font-bold text-xl text-blue-700 truncate">
                    {book.title}
                  </h2>
                  <p className="text-gray-600 text-sm">
                    {book.author} • {book.category}
                  </p>
                  <p className="text-gray-500 text-sm mt-1 line-clamp-3">
                    {book.description || "Tidak ada deskripsi"}
                  </p>
                  <p className="text-gray-500 text-sm mt-2">
                    Stock: {book.stock}
                  </p>
                </div>
                <div className="p-5 flex gap-2">
                  <button
                    onClick={() => startEdit(book)}
                    className="flex-1 bg-yellow-500 text-white py-2 rounded-lg hover:bg-yellow-600"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => deleteBook(book.id)}
                    className="flex-1 bg-red-500 text-white py-2 rounded-lg hover:bg-red-600"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p className="text-center text-gray-500 col-span-full">
              Buku tidak ditemukan.
            </p>
          )}
        </div>

        {/* PAGINATION */}
        <div className="flex justify-center gap-3 mt-10">
          {[...Array(totalPages)].map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentPage(i + 1)}
              className={`px-5 py-3 rounded-xl ${currentPage === i + 1 ? "bg-blue-600 text-white" : "bg-white"}`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Books;
