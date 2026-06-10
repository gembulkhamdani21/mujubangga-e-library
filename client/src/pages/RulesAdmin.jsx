import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import api from "../services/api";

function RulesAdmin() {
  const [rules, setRules] = useState([]);
  const [editText, setEditText] = useState("");
  const [dailyFine, setDailyFine] = useState(1000);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchRules = async () => {
      try {
        const response = await api.get("/rules");
        setRules(response.data.rules || []);
        setEditText((response.data.rules || []).join("\n"));
        setDailyFine(response.data.dailyFine ?? 1000);
      } catch (error) {
        console.error(error);
      }
    };

    fetchRules();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setMessage("");

    try {
      const updatedRules = editText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);

      const response = await api.put("/rules", {
        rules: updatedRules,
        dailyFine: Number(dailyFine),
      });
      setRules(response.data.rules);
      setEditText(response.data.rules.join("\n"));
      setDailyFine(response.data.dailyFine);
      setMessage("Tata tertib berhasil disimpan.");
    } catch (error) {
      console.error(error);
      setMessage("Gagal menyimpan tata tertib. Coba lagi.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex bg-blue-50 min-h-screen">
      <Sidebar />

      <div className="md:ml-[250px] w-full p-5 pt-24 md:pt-10 md:p-10">
        <div className="mb-10">
          <h1 className="text-5xl font-bold text-blue-700">
            Tata Tertib Admin
          </h1>
          <p className="text-gray-600 mt-3 text-lg">
            Edit isi tata tertib perpustakaan pada halaman ini.
          </p>
        </div>

        <div className="bg-white rounded-3xl shadow-lg p-10">
          <div className="space-y-4">
            <label className="block text-lg font-semibold text-gray-700">
              Edit tata tertib di bawah ini (satu aturan per baris):
            </label>
            <textarea
              rows={12}
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              className="w-full rounded-3xl border border-gray-300 p-4 text-gray-700 focus:border-blue-500 focus:outline-none"
            />
            <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
              <div>
                <label className="block text-lg font-semibold text-gray-700 mb-2">
                  Denda keterlambatan per hari (Rp)
                </label>
                <input
                  type="number"
                  min="0"
                  value={dailyFine}
                  onChange={(e) => setDailyFine(Number(e.target.value))}
                  className="w-full rounded-3xl border border-gray-300 p-4 text-gray-700 focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div className="flex items-end">
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="bg-blue-700 text-white px-6 py-3 rounded-2xl font-semibold transition disabled:cursor-not-allowed disabled:bg-blue-300"
                >
                  {saving ? "Menyimpan..." : "Simpan Tata Tertib"}
                </button>
              </div>
            </div>

            {message && <p className="text-sm text-green-600">{message}</p>}

            <div className="mt-10">
              <h2 className="text-2xl font-bold text-blue-700 mb-4">
                Preview Tata Tertib
              </h2>
              <div className="space-y-4 text-gray-700 leading-8">
                {rules.map((rule, index) => (
                  <p key={index}>
                    {index + 1}. {rule}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RulesAdmin;
