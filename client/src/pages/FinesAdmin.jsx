import { useEffect, useState } from "react";
import api from "../services/api";
import Sidebar from "../components/Sidebar";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

function FinesAdmin() {
  const [fines, setFines] = useState([]);
  const [search, setSearch] = useState("");

  const fetchFines = async () => {
    const response = await api.get("/borrowings/fines");
    setFines(response.data);
  };

  useEffect(() => {
    fetchFines();
  }, []);

  const filtered = fines.filter((f) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      f.member_name?.toLowerCase().includes(q) ||
      f.borrow_code?.toLowerCase().includes(q) ||
      String(f.nis).includes(search) ||
      f.book_title?.toLowerCase().includes(q)
    );
  });

  const formatDate = (date) => {
    if (!date) return "-";
    const parsed = new Date(date);
    return isNaN(parsed.getTime()) ? "-" : parsed.toLocaleDateString("id-ID");
  };

  const exportPDF = () => {
    const doc = new jsPDF();

    doc.setFontSize(20);
    doc.setTextColor(0, 51, 153);
    doc.text("LAPORAN DENDA", 105, 20, null, null, "center");

    doc.setFontSize(11);
    doc.setTextColor(0, 0, 0);
    doc.text(
      `Tanggal Cetak: ${new Date().toLocaleDateString("id-ID")}`,
      14,
      32,
    );
    doc.line(14, 38, 196, 38);

    autoTable(doc, {
      startY: 45,
      head: [["Kode", "Nama", "NIS", "Kelas", "Buku", "Tgl Kembali", "Denda"]],
      body: filtered.map((item) => [
        item.borrow_code,
        item.member_name,
        item.nis,
        item.class_name,
        item.book_title,
        formatDate(item.return_date),
        item.fine ? `Rp ${item.fine}` : "-",
      ]),
      styles: { fontSize: 9, cellPadding: 2 },
      headStyles: { fillColor: [0, 102, 204] },
    });

    doc.save("laporan-denda.pdf");
  };

  return (
    <div className="flex bg-blue-50 min-h-screen">
      <Sidebar />
      <div className="md:ml-[250px] w-full pt-24 p-5 md:p-10 md:pt-10">
        <h1 className="text-3xl md:text-5xl font-bold text-blue-700 mb-10">
          Laporan Denda
        </h1>

        <div className="bg-white p-8 rounded-2xl shadow-lg">
          <div className="flex justify-between items-center gap-4 flex-wrap mb-6">
            <h2 className="text-3xl font-bold text-blue-700">
              Rekap Pengembalian (Denda)
            </h2>

            <div className="flex gap-4 items-center flex-wrap">
              <input
                type="text"
                placeholder="Cari nama / NIS / kode / buku..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="border p-4 rounded-xl w-full md:w-[300px]"
              />

              <button
                onClick={exportPDF}
                className="bg-red-500 hover:bg-red-600 text-white px-6 py-3 rounded-xl font-semibold"
              >
                Export PDF
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-blue-100">
                  <th className="p-4">Kode</th>
                  <th className="p-4">Nama</th>
                  <th className="p-4">NIS</th>
                  <th className="p-4">Kelas</th>
                  <th className="p-4">Buku</th>
                  <th className="p-4">Tgl Kembali</th>
                  <th className="p-4">Denda</th>
                </tr>
              </thead>

              <tbody>
                {filtered.map((item) => (
                  <tr key={item.id} className="border-b hover:bg-blue-50">
                    <td className="p-4">{item.borrow_code}</td>
                    <td className="p-4">{item.member_name}</td>
                    <td className="p-4">{item.nis}</td>
                    <td className="p-4">{item.class_name}</td>
                    <td className="p-4">{item.book_title}</td>
                    <td className="p-4">{formatDate(item.return_date)}</td>
                    <td className="p-4">
                      {item.fine ? `Rp ${item.fine}` : "-"}
                    </td>
                  </tr>
                ))}

                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={7} className="p-6 text-center text-gray-500">
                      Tidak ada denda.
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

export default FinesAdmin;
