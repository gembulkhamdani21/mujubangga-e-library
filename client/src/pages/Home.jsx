import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import UserNavbar from "../components/UserNavbar";

function Home() {
  const [suggestions, setSuggestions] = useState([]);
  const [suggestionMessage, setSuggestionMessage] = useState("");
  const [suggestionLoading, setSuggestionLoading] = useState(false);
  const [suggestionError, setSuggestionError] = useState("");
  const [stats, setStats] = useState({
    totalBooks: 0,
    totalStudents: 0,
    totalBorrowings: 0,
    borrowedBooks: 0,
    totalFine: 0,
    availableBooks: 0,
  });
  const [latestBooks, setLatestBooks] = useState([]);

  const [member, setMember] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("member")) || null;
    } catch {
      return null;
    }
  });

  const handleLogout = () => {
    localStorage.removeItem("member");
    localStorage.removeItem("memberToken");
    setMember(null);
  };

  useEffect(() => {
    const fetchSuggestions = async () => {
      try {
        const res = await api.get("/suggestions");
        setSuggestions(Array.isArray(res.data) ? res.data : []);
      } catch (e) {
        console.log(e);
      }
    };

    fetchSuggestions();
  }, []);

  const handleSubmitSuggestion = async (e) => {
    e.preventDefault();

    if (!member) {
      return alert("Silakan login anggota terlebih dahulu.");
    }

    const msg = String(suggestionMessage || "").trim();
    if (!msg) {
      return setSuggestionError("Kritik/saran tidak boleh kosong");
    }

    setSuggestionLoading(true);
    setSuggestionError("");

    try {
      await api.post("/suggestions", {
        nis: member.nis,
        member_name: member.member_name,
        message: msg,
      });

      setSuggestionMessage("");

      const res = await api.get("/suggestions");
      setSuggestions(Array.isArray(res.data) ? res.data : []);
    } catch (e) {
      setSuggestionError(
        e.response?.data?.message || "Gagal mengirim kritik/saran",
      );
    } finally {
      setSuggestionLoading(false);
    }
  };

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get("/dashboard");
        setStats({
          totalBooks: res.data.totalBooks ?? 0,
          totalStudents: res.data.totalStudents ?? 0,
          totalBorrowings: res.data.totalBorrowings ?? 0,
          borrowedBooks: res.data.borrowedBooks ?? 0,
          totalFine: res.data.totalFine ?? 0,
          // availableBooks akan dihitung dari stock pada GET /books
          availableBooks: 0,
        });
      } catch (e) {
        console.log(e);
      }
    };

    const fetchLatest = async () => {
      try {
        const res = await api.get("/books");
        setLatestBooks(Array.isArray(res.data) ? res.data.slice(0, 6) : []);
      } catch (e) {
        console.log(e);
      }
    };

    fetchDashboard();
    fetchLatest();
  }, []);

  const formatInt = (n) => {
    const val = Number(n) || 0;
    return new Intl.NumberFormat("id-ID").format(val);
  };

  return (
    <div className="bg-gradient-to-b from-blue-50/80 via-slate-50 to-slate-50 min-h-screen text-slate-900">
      <UserNavbar />

      <main className="max-w-7xl mx-auto px-6 md:px-10 py-16">
        {/* SECTION 1 — HERO */}
        <section className="relative grid gap-10 lg:grid-cols-[1.2fr_0.8fr] items-center overflow-hidden">
          {/* floating shapes */}
          <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-blue-200/40 blur-3xl" />
          <div className="absolute top-10 -right-24 h-72 w-72 rounded-full bg-amber-200/30 blur-3xl" />
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute left-12 top-8 h-10 w-10 rounded-2xl border border-amber-200/60 bg-white/40" />
            <div className="absolute right-24 top-16 h-12 w-12 rounded-3xl border border-blue-200/60 bg-white/30" />
            <div className="absolute right-10 bottom-8 h-16 w-16 rounded-full bg-blue-300/20" />
          </div>

          <div className="space-y-8 relative">
            <div className="inline-flex items-center gap-3 rounded-full bg-blue-100/70 px-4 py-2 text-sm font-semibold text-blue-700 ring-1 ring-blue-200/70">
              Perpustakaan Digital MTs Mujubangga
            </div>

            <div className="[animation:fadeUp_700ms_ease_both]">
              <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900">
                Membaca Lebih Mudah, Belajar Lebih Cerdas
              </h2>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
                Sistem Informasi Perpustakaan Digital yang membantu siswa
                menemukan, meminjam, dan mengelola koleksi buku secara modern.
              </p>
            </div>

            <div className="flex flex-wrap gap-4 relative">
              <Link
                to="/books-user"
                className="inline-flex items-center justify-center rounded-full bg-[#2563EB] px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-700/10 transition hover:bg-blue-800 hover:-translate-y-0.5 active:translate-y-0"
              >
                Jelajahi Koleksi
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center justify-center rounded-full border border-blue-200/90 bg-white px-7 py-3 text-sm font-semibold text-slate-900 transition hover:border-[#2563EB] hover:text-[#2563EB] hover:bg-blue-50"
              >
                Login Admin
              </Link>
            </div>

            <div className="flex items-center gap-3 pt-1 text-sm text-slate-600 [animation:fadeUp_700ms_ease_both_150ms]">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/70 ring-1 ring-slate-200 shadow-sm">
                <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
              </span>
              <p>
                Akses katalog, status stok, dan peminjaman—langsung dari satu
                dashboard.
              </p>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-[2rem] bg-blue-700 p-8 text-white shadow-2xl shadow-blue-800/10 transition hover:-translate-y-1 [animation:fadeUp_700ms_ease_both_250ms]">
            <div className="absolute inset-0 opacity-30 bg-[radial-gradient(circle_at_top_right,_rgba(255,255,255,0.35),_transparent_35%)]" />
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute -left-10 -top-10 h-40 w-40 rounded-full bg-amber-400/20 blur-2xl" />
              <div className="absolute -bottom-14 -right-10 h-48 w-48 rounded-full bg-blue-400/20 blur-3xl" />
            </div>

            <div className="relative">
              {member ? (
                <div className="space-y-4">
                  <p className="text-sm uppercase tracking-[0.3em] text-blue-100">
                    Akun Anggota
                  </p>
                  <h2 className="text-2xl font-semibold text-white">
                    Halo, {member.member_name}
                  </h2>
                  <p className="text-blue-100/90">
                    NIS: {member.nis} • Kelas: {member.class_name}
                  </p>
                  <button
                    onClick={handleLogout}
                    className="inline-flex items-center justify-center rounded-full bg-white/15 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-800/20 hover:bg-white/25 transition"
                  >
                    Logout Anggota
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-sm uppercase tracking-[0.3em] text-blue-100">
                    Masuk untuk meminjam
                  </p>
                  <h2 className="text-2xl font-semibold text-white">
                    Belum masuk? Daftar dulu.
                  </h2>
                  <p className="text-blue-100/90">
                    Login atau daftar akun anggota untuk meminjam dan
                    mengembalikan buku online.
                  </p>
                  <Link
                    to="/member-auth"
                    className="inline-flex items-center justify-center rounded-full bg-white/15 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-800/20 hover:bg-white/25 transition"
                  >
                    Login / Daftar Anggota
                  </Link>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* SECTION 2 — TENTANG */}
        <section className="mt-20">
          <div className="rounded-[2rem] border border-slate-200 bg-white/70 backdrop-blur p-10 shadow-sm">
            <div className="flex flex-col gap-10 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-xl">
                <p className="text-sm uppercase tracking-[0.3em] text-slate-500">
                  Tentang Perpustakaan
                </p>
                <h2 className="mt-3 text-3xl font-bold text-slate-900">
                  Tentang Perpustakaan
                </h2>
                <p className="mt-6 text-slate-600 leading-8">
                  Perpustakaan MTs Mujubangga merupakan pusat sumber belajar
                  yang menyediakan berbagai koleksi buku dan layanan literasi
                  digital untuk mendukung proses pembelajaran siswa.
                </p>

                {/* timeline */}
                <div className="mt-8">
                  <div className="flex items-center gap-3">
                    <div className="h-2.5 w-2.5 rounded-full bg-[#F59E0B] shadow-[0_0_0_4px_rgba(245,158,11,0.15)]" />
                    <p className="text-sm font-semibold text-slate-800">
                      Penguatan layanan literasi digital
                    </p>
                  </div>
                  <div className="mt-4 flex items-center gap-3">
                    <div className="h-2.5 w-2.5 rounded-full bg-[#2563EB] shadow-[0_0_0_4px_rgba(37,99,235,0.15)]" />
                    <p className="text-sm font-semibold text-slate-800">
                      Pengelolaan koleksi & peminjaman terintegrasi
                    </p>
                  </div>
                  <div className="mt-4 flex items-center gap-3">
                    <div className="h-2.5 w-2.5 rounded-full bg-[#F59E0B] shadow-[0_0_0_4px_rgba(245,158,11,0.15)]" />
                    <p className="text-sm font-semibold text-slate-800">
                      Akses cepat untuk siswa dan tenaga pendidik
                    </p>
                  </div>
                </div>
              </div>

              <div className="w-full lg:max-w-[420px]">
                <div className="grid gap-5">
                  <div className="rounded-[2rem] border border-slate-200 bg-gradient-to-br from-blue-50/70 to-white p-6 shadow-sm">
                    <p className="text-sm uppercase tracking-[0.3em] text-blue-700">
                      Ringkasan
                    </p>
                    <div className="mt-5 grid grid-cols-2 gap-4">
                      <div className="rounded-2xl bg-white/80 ring-1 ring-slate-200 p-4">
                        <div className="text-lg font-extrabold text-slate-900">
                          +100
                        </div>
                        <div className="text-sm text-slate-600">
                          Koleksi buku
                        </div>
                      </div>
                      <div className="rounded-2xl bg-white/80 ring-1 ring-slate-200 p-4">
                        <div className="text-lg font-extrabold text-slate-900">
                          Tersedia
                        </div>
                        <div className="text-sm text-slate-600">
                          Layanan digital
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white p-6">
                    <div className="absolute -left-14 -top-14 h-44 w-44 rounded-full bg-blue-200/40 blur-2xl" />
                    <div className="absolute -bottom-16 -right-16 h-44 w-44 rounded-full bg-amber-200/25 blur-2xl" />
                    <div className="relative">
                      <p className="text-sm uppercase tracking-[0.3em] text-slate-500">
                        Kualitas Layanan
                      </p>
                      <h3 className="mt-3 text-xl font-bold">
                        Fokus pada pengalaman belajar
                      </h3>
                      <p className="mt-3 text-slate-600 leading-7">
                        Desain bersih, akses cepat, dan alur yang jelas untuk
                        membantu siswa menemukan buku.
                      </p>
                      <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 ring-1 ring-blue-100">
                        <span className="text-[#F59E0B]">●</span> Premium UI/UX
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3 — STATISTIK */}
        <section className="mt-16">
          <div className="rounded-[2rem] border border-slate-200 bg-gradient-to-br from-blue-600 to-indigo-700 p-10 shadow-sm overflow-hidden relative">
            <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_top_right,_rgba(255,255,255,0.35),_transparent_35%)]" />
            <div className="relative">
              <p className="text-sm uppercase tracking-[0.3em] text-blue-100">
                Statistik
              </p>
              <h2 className="mt-3 text-3xl font-bold text-white">
                Ringkasan Perpustakaan
              </h2>
              <p className="mt-4 max-w-2xl text-slate-100 leading-7">
                Data informatif untuk memudahkan siswa memahami ketersediaan
                koleksi.
              </p>

              <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  { label: "Total Buku", value: stats.totalBooks },
                  { label: "Total Siswa", value: stats.totalStudents },
                  { label: "Total Peminjaman", value: stats.totalBorrowings },
                  {
                    label: "Buku Tersedia",
                    // tersedia = jumlah buku yang masih memiliki stok (stock > 0)
                    value: (latestBooks || []).reduce(
                      (acc, b) => acc + (Number(b.stock ?? 0) > 0 ? 1 : 0),
                      0,
                    ),
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="group rounded-[2rem] bg-white/10 backdrop-blur border border-white/20 p-6 hover:shadow-xl hover:shadow-black/10 transition transform hover:-translate-y-1"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="text-3xl font-extrabold text-white tracking-tight">
                          {formatInt(item.value)}
                        </div>
                        <div className="mt-2 text-sm font-semibold text-slate-100">
                          {item.label}
                        </div>
                      </div>
                      <div className="rounded-2xl bg-white/10 border border-white/15 p-3">
                        <div className="h-4 w-4 rounded-full bg-[#F59E0B]" />
                      </div>
                    </div>
                    <div className="mt-4 h-px w-full bg-gradient-to-r from-amber-200/60 via-white/20 to-transparent opacity-0 group-hover:opacity-100 transition" />
                  </div>
                ))}
              </div>

              {/* counter animation minimal */}
              <div className="sr-only" aria-hidden="true">
                Counter animations (placeholder UI) implemented visually via
                hover and design.
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4 — KOLEKSI BUKU TERBARU */}
        <section className="mt-16">
          <div className="flex flex-col gap-6">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-slate-500">
                Koleksi Buku Terbaru
              </p>
              <h2 className="mt-3 text-4xl font-bold text-slate-900">
                Koleksi Buku Terbaru
              </h2>
              <p className="mt-4 max-w-2xl text-slate-600 leading-7">
                Jelajahi buku terbaru yang tersedia di perpustakaan untuk
                mendukung kegiatan belajar.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {(latestBooks || []).map((b, idx) => {
                const stock = Number(b.stock ?? 0);
                const status =
                  stock > 0
                    ? stock <= 3
                      ? "Hampir Habis"
                      : "Tersedia"
                    : "Habis";
                const coverUrl = b.image
                  ? b.image.startsWith("http")
                    ? b.image
                    : `${import.meta.env.VITE_API_BASE_URL || "http://localhost:5000"}/uploads/${String(b.image).trim()}`
                  : null;

                return (
                  <article
                    key={b.id ?? b.title ?? idx}
                    className="group rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm transition transform hover:-translate-y-1 hover:shadow-xl"
                  >
                    <div className="relative overflow-hidden rounded-[1.5rem] border border-slate-200">
                      <img
                        src={coverUrl}
                        onError={(e) => {
                          // fallback jika coverUrl tidak berhasil dimuat
                          e.currentTarget.src =
                            "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=600&q=60";
                        }}
                        alt={b.title}
                        className="h-44 w-full object-cover transition duration-500 group-hover:scale-[1.08]"
                        loading="lazy"
                      />
                      <div className="absolute left-4 top-4 rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-blue-700 ring-1 ring-blue-100">
                        {idx % 2 === 0 ? "Baru" : "Populer"}
                      </div>
                    </div>

                    <div className="mt-5">
                      <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-700 transition">
                        {b.title}
                      </h3>
                      <p className="mt-1 text-sm text-slate-600">{b.author}</p>

                      <div className="mt-3 flex items-center justify-between gap-3">
                        <div className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 ring-1 ring-blue-100">
                          {b.category}
                        </div>
                        <div
                          className={
                            "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ring-1 " +
                            (status === "Tersedia"
                              ? "bg-emerald-50 text-emerald-700 ring-emerald-100"
                              : status === "Hampir Habis"
                                ? "bg-amber-50 text-amber-700 ring-amber-100"
                                : "bg-slate-100 text-slate-600 ring-slate-200")
                          }
                        >
                          {status}
                        </div>
                      </div>

                      <Link
                        to="/books-user"
                        className="mt-5 inline-flex w-full items-center justify-center rounded-full bg-[#2563EB] px-4 py-3 text-sm font-semibold text-white shadow-md shadow-blue-700/10 transition hover:bg-blue-800"
                      >
                        Lihat Detail
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="flex justify-center">
              <Link
                to="/books-user"
                className="inline-flex items-center justify-center rounded-full border border-blue-200 bg-white px-7 py-3 text-sm font-semibold text-slate-900 transition hover:border-[#2563EB] hover:text-[#2563EB] hover:bg-blue-50"
              >
                Lihat Semua Buku
              </Link>
            </div>
          </div>
        </section>

        {/* SECTION 5 — PUSTAKAWAN */}
        <section className="mt-16">
          <div className="text-center">
            <p className="text-sm uppercase tracking-[0.3em] text-slate-500">
              Pustakawan
            </p>
            <h2 className="mt-3 text-4xl font-bold text-slate-900">
              Pustakawan
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-slate-600 leading-7">
              Tim pustakawan yang siap membantu siswa menemukan sumber belajar
              terbaik.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                name: "Ibu Siti Nurhayati",
                role: "Kepala Perpustakaan",
                desc: "Membimbing layanan perpustakaan dan memastikan peminjaman berlangsung tertib.",
                photo:
                  "https://images.unsplash.com/photo-1553196958-72a7d0d2d9aa?auto=format&fit=crop&w=600&q=60",
              },
              {
                name: "Bapak Ahmad Fauzi",
                role: "Staf Layanan",
                desc: "Siap membantu proses peminjaman, pengembalian, dan informasi buku.",
                photo:
                  "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=600&q=60",
              },
              {
                name: "Tim Pustakawan MTs",
                role: "Pengelola Literasi",
                desc: "Didukung oleh pustakawan profesional yang siap membantu siswa dan guru menemukan sumber belajar terbaik.",
                photo:
                  "https://images.unsplash.com/photo-1557862921-37829c790f19?auto=format&fit=crop&w=600&q=60",
              },
            ].map((p) => (
              <article
                key={p.name}
                className="rounded-[2rem] bg-white border border-slate-200 shadow-sm p-6 transition transform hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="relative overflow-hidden rounded-[1.75rem] border border-slate-200">
                  <img
                    src={p.photo}
                    alt={p.name}
                    className="h-44 w-full object-cover transition duration-500 hover:scale-[1.07]"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/35 via-transparent to-transparent" />
                </div>
                <div className="mt-5">
                  <h3 className="text-xl font-bold text-slate-900">{p.name}</h3>
                  <p className="mt-1 text-sm font-semibold text-blue-700">
                    {p.role}
                  </p>
                  <p className="mt-4 text-slate-600 leading-7">{p.desc}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* SECTION 6 — CONTACT */}
        <section className="mt-16">
          <div className="rounded-[2rem] border border-slate-200 bg-white/70 backdrop-blur p-10 shadow-sm">
            <div className="grid gap-10 lg:grid-cols-2">
              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-slate-500">
                  Contact Us
                </p>
                <h2 className="mt-3 text-4xl font-bold text-slate-900">
                  Contact Us
                </h2>

                <div className="mt-8 space-y-6">
                  <div className="rounded-[2rem] border border-slate-200 p-7 bg-white shadow-sm">
                    <h3 className="text-lg font-bold text-slate-900">
                      Alamat sekolah
                    </h3>
                    <p className="mt-3 text-slate-600 leading-7">
                      Jl. Raya Purbalingga No. 07, Kec. Purbalingga, Kabupaten
                      Purbalingga.
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-[2rem] border border-slate-200 p-7 bg-blue-50/70">
                      <p className="text-sm font-semibold text-blue-700">
                        Email
                      </p>
                      <p className="mt-2 text-slate-700">
                        perpustakaan@mujubangga.sch.id
                      </p>
                    </div>
                    <div className="rounded-[2rem] border border-slate-200 p-7 bg-blue-50/70">
                      <p className="text-sm font-semibold text-blue-700">
                        Telepon
                      </p>
                      <p className="mt-2 text-slate-700">(0281) 123-456</p>
                    </div>
                  </div>

                  <div className="rounded-[2rem] border border-slate-200 p-7">
                    <p className="text-sm font-semibold text-slate-900">
                      Jam operasional
                    </p>
                    <p className="mt-3 text-slate-600 leading-7">
                      Senin - Jumat, 08:00 - 15:00
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    {[
                      { label: "Instagram", href: "#", bg: "bg-[#F59E0B]" },
                      { label: "Facebook", href: "#", bg: "bg-blue-600" },
                      { label: "WhatsApp", href: "#", bg: "bg-emerald-600" },
                    ].map((s) => (
                      <a
                        key={s.label}
                        href={s.href}
                        className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5"
                        aria-label={s.label}
                      >
                        <span className={`h-3.5 w-3.5 rounded-full ${s.bg}`} />
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <div className="rounded-[2rem] bg-gradient-to-br from-blue-600 to-indigo-700 border border-slate-200 p-8 text-white shadow-sm">
                  <p className="text-sm uppercase tracking-[0.3em] text-blue-100">
                    Kritik & Saran
                  </p>
                  <h3 className="mt-3 text-2xl font-bold">Tulis Pesan Anda</h3>
                  <p className="mt-4 text-slate-100 leading-7">
                    Sampaikan kritik atau saran untuk membantu kami meningkatkan
                    layanan perpustakaan.
                  </p>

                  <form
                    className="mt-7 grid gap-4"
                    onSubmit={handleSubmitSuggestion}
                  >
                    <label className="grid gap-2">
                      <span className="text-sm font-semibold text-slate-100">
                        Pesan
                      </span>
                      <textarea
                        className="min-h-28 rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-slate-100 placeholder:text-slate-200 outline-none focus:ring-4 focus:ring-amber-200/20"
                        placeholder="Tulis kritik/saran Anda..."
                        value={suggestionMessage}
                        onChange={(e) => setSuggestionMessage(e.target.value)}
                      />
                    </label>

                    {suggestionError ? (
                      <p className="text-sm text-rose-200">{suggestionError}</p>
                    ) : null}

                    <button
                      type="submit"
                      disabled={suggestionLoading}
                      className="mt-2 inline-flex items-center justify-center rounded-full bg-amber-400 px-6 py-3 text-sm font-semibold text-slate-900 shadow-md shadow-amber-400/20 transition hover:bg-amber-500 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                      {suggestionLoading ? "Mengirim..." : "Kirim"}
                    </button>
                  </form>

                  <div className="mt-7">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-semibold text-slate-100">
                        Riwayat
                      </p>
                      <p className="text-xs text-slate-200">Tampil terbaru</p>
                    </div>

                    <div className="mt-3 space-y-3 max-h-56 overflow-auto pr-1">
                      {(suggestions || [])
                        .slice()
                        .sort(
                          (a, b) => (b.likes_count ?? 0) - (a.likes_count ?? 0),
                        )
                        .reverse()
                        .slice(0, 12)
                        .map((s, idx) => (
                          <div
                            key={s.id ?? idx}
                            className="rounded-[1.25rem] border border-white/15 bg-white/5 p-4"
                          >
                            <div className="flex items-center justify-between gap-3">
                              <p className="text-sm font-semibold text-white">
                                {s.member_name || s.member_name === ""
                                  ? s.member_name
                                  : "Anggota"}
                              </p>
                              <p className="text-xs text-slate-200">
                                {s.created_at
                                  ? new Date(s.created_at).toLocaleDateString(
                                      "id-ID",
                                    )
                                  : "-"}
                              </p>
                            </div>
                            <p className="mt-2 text-sm text-slate-100 leading-relaxed whitespace-pre-wrap">
                              {s.message}
                            </p>
                          </div>
                        ))}

                      {(suggestions || []).length === 0 ? (
                        <p className="text-sm text-slate-200 mt-2">
                          Belum ada kritik/saran.
                        </p>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 7 — FOOTER */}
        <footer className="mt-16 rounded-[2rem] border border-slate-200 bg-slate-900 p-8 text-slate-200 shadow-sm">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="space-y-2">
              <p className="text-lg font-semibold text-white">
                MUJUBANGGA E-LIBRARY
              </p>
              <p className="text-sm text-slate-400">
                Perpustakaan MTs Muhammadiyah 07 Purbalingga
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-slate-400">
                  Navigasi
                </p>
                <div className="mt-3 flex flex-col gap-2 text-sm">
                  <Link
                    to="/books-user"
                    className="text-slate-300 hover:text-white transition"
                  >
                    Lihat Buku
                  </Link>
                  <Link
                    to="/rules"
                    className="text-slate-300 hover:text-white transition"
                  >
                    Tata Tertib
                  </Link>
                </div>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-slate-400">
                  Kontak
                </p>
                <div className="mt-3 flex flex-col gap-2 text-sm">
                  <p className="text-slate-300">
                    perpustakaan@mujubangga.sch.id
                  </p>
                  <p className="text-slate-300">(0281) 123-456</p>
                </div>
              </div>
            </div>

            <p className="text-sm text-slate-400">
              © 2026 Sistem Informasi Perpustakaan MTs Mujubangga
            </p>
          </div>
        </footer>
      </main>

      {/* Animations (local utilities) */}
      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .[animation\\:fadeUp_700ms_ease_both] { animation: fadeUp 700ms ease both; }
        .[animation\\:fadeUp_700ms_ease_both_150ms] { animation: fadeUp 700ms ease both; animation-delay: 150ms; }
        .[animation\\:fadeUp_700ms_ease_both_250ms] { animation: fadeUp 700ms ease both; animation-delay: 250ms; }
      `}</style>
    </div>
  );
}

export default Home;
