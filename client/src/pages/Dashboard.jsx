import { useEffect, useState } from "react";

import api from "../services/api";

import Sidebar from "../components/Sidebar";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

function Dashboard() {
  const user = JSON.parse(localStorage.getItem("user")) || {
    username: "Admin",
  };

  const [stats, setStats] = useState({
    totalBooks: 0,
    totalStudents: 0,
    totalBorrowings: 0,
    borrowedBooks: 0,
    totalFine: 0,
    monthlyBorrowings: [],
  });

  // FETCH DASHBOARD
  const fetchDashboard = async () => {
    try {
      const response = await api.get("/dashboard");

      setStats(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  // BAR CHART
  const barData = stats.monthlyBorrowings || [];

  // PIE CHART
  const pieData = [
    {
      name: "Dipinjam",
      value: stats.borrowedBooks,
    },
    {
      name: "Dikembalikan",
      value: stats.totalBorrowings - stats.borrowedBooks,
    },
  ];

  const COLORS = ["#2563EB", "#10B981"];

  return (
    <div className="flex bg-blue-50 min-h-screen">
      <Sidebar />

      <div className="md:ml-[250px] w-full p-5 pt-24 md:pt-10 md:p-10">
        {/* HEADER */}

        <div className="mb-10">
          <h1 className="text-5xl font-bold text-blue-700">Dashboard Admin</h1>

          <p className="text-gray-600 mt-3 text-lg">
            Selamat datang,
            <span className="font-bold"> {user.username}</span>
          </p>
        </div>

        {/* CARDS */}

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-6 mb-10">
          {/* TOTAL BUKU */}

          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-gray-500">Total Buku</h2>

            <h1 className="text-4xl font-bold text-blue-700 mt-3">
              {stats.totalBooks}
            </h1>
          </div>

          {/* TOTAL SISWA */}

          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-gray-500">Total Siswa</h2>

            <h1 className="text-4xl font-bold text-green-600 mt-3">
              {stats.totalStudents}
            </h1>
          </div>

          {/* TOTAL PEMINJAMAN */}

          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-gray-500">Total Peminjaman</h2>

            <h1 className="text-4xl font-bold text-yellow-500 mt-3">
              {stats.totalBorrowings}
            </h1>
          </div>

          {/* DIPINJAM */}

          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-gray-500">Buku Dipinjam</h2>

            <h1 className="text-4xl font-bold text-red-500 mt-3">
              {stats.borrowedBooks}
            </h1>
          </div>

          {/* DENDA */}

          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-gray-500">Total Denda</h2>

            <h1 className="text-2xl font-bold text-purple-600 mt-3">
              Rp {stats.totalFine}
            </h1>
          </div>
        </div>

        {/* CHART */}

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          {/* BAR CHART */}

          <div className="bg-white rounded-2xl shadow-lg p-8">
            <h2 className="text-2xl font-bold text-blue-700 mb-6">
              Peminjaman Per Bulan
            </h2>

            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={barData}>
                <XAxis dataKey="name" />

                <YAxis />

                <Tooltip />

                <Bar dataKey="total" fill="#2563EB" radius={[10, 10, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* PIE CHART */}

          <div className="bg-white rounded-2xl shadow-lg p-8">
            <h2 className="text-2xl font-bold text-blue-700 mb-6">
              Status Peminjaman
            </h2>

            <ResponsiveContainer width="100%" height={350}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  outerRadius={120}
                  dataKey="value"
                  label
                >
                  {pieData.map((entry, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>

                <Tooltip />

                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* WELCOME */}

        <div className="bg-white rounded-2xl shadow-lg p-10 mt-10">
          <h2 className="text-3xl font-bold text-blue-700 mb-4">
            Sistem Informasi Perpustakaan
          </h2>

          <p className="text-gray-600 leading-8 text-lg">
            Website Sistem Informasi Perpustakaan MTs Mujubangga dibuat
            menggunakan React JS, Express JS, dan MySQL untuk membantu
            pengelolaan buku, peminjaman, pengembalian, serta laporan
            perpustakaan secara digital dan modern.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
