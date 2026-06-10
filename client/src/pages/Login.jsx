import { useState } from "react";

import { useNavigate } from "react-router-dom";

import api from "../services/api";

function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);

  // HANDLE INPUT
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // LOGIN
  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);

    try {
      const response = await api.post("/auth/login", form);

      // SIMPAN USER & TOKEN
      localStorage.setItem("user", JSON.stringify(response.data.user));
      localStorage.setItem("token", response.data.token);

      alert("Login berhasil");

      navigate("/dashboard");
    } catch (error) {
      alert(error.response?.data?.message || "Login gagal");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-blue-50 flex items-center justify-center p-5">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden">
        {/* HEADER */}

        <div className="bg-blue-700 text-white p-10 text-center">
          <h1 className="text-4xl font-bold">MTs Mujubangga</h1>

          <p className="mt-3 text-blue-200">Login Admin Perpustakaan</p>
        </div>

        {/* FORM */}

        <div className="p-8">
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            {/* USERNAME */}

            <div>
              <label className="font-semibold text-gray-700">Username</label>

              <input
                type="text"
                name="username"
                value={form.username}
                onChange={handleChange}
                placeholder="Masukkan username"
                className="w-full border p-4 rounded-xl mt-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
                required
              />
            </div>

            {/* PASSWORD */}

            <div>
              <label className="font-semibold text-gray-700">Password</label>

              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Masukkan password"
                className="w-full border p-4 rounded-xl mt-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
                required
              />
            </div>

            {/* BUTTON */}

            <button
              type="submit"
              disabled={loading}
              className={`

                                py-4 rounded-xl text-white font-bold text-lg transition

                                ${
                                  loading
                                    ? "bg-gray-400"
                                    : "bg-blue-600 hover:bg-blue-700"
                                }

                            `}
            >
              {loading ? "Loading..." : "Login"}
            </button>
          </form>

          {/* BACK */}

          <button
            onClick={() => navigate("/")}
            className="w-full mt-5 border-2 border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white py-4 rounded-xl font-bold transition"
          >
            Kembali ke Beranda
          </button>
        </div>
      </div>
    </div>
  );
}

export default Login;
