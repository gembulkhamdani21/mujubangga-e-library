import { useEffect, useState } from "react";
import api from "../../services/api";
import UserNavbar from "../../components/UserNavbar";

function Rules() {
  const [rules, setRules] = useState([]);
  const [dailyFine, setDailyFine] = useState(null);

  useEffect(() => {
    const fetchRules = async () => {
      try {
        const response = await api.get("/rules");
        setRules(response.data.rules || []);
        setDailyFine(response.data.dailyFine ?? null);
      } catch (error) {
        console.error(error);
      }
    };

    fetchRules();
  }, []);

  return (
    <div className="bg-slate-50 min-h-screen text-slate-900">
      <UserNavbar />

      <main className="max-w-7xl mx-auto px-6 md:px-10 py-16">
        <section className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] items-center">
          <div className="space-y-8">
            <div className="inline-flex items-center gap-3 rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
              Peraturan dan layanan perpustakaan
            </div>

            <div>
              <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900">
                Tata Tertib Perpustakaan
              </h2>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
                Pastikan setiap peminjaman dan penggunaan perpustakaan berjalan
                lancar dengan memahami aturan yang berlaku.
              </p>
            </div>
          </div>
        </section>
        <section className="mt-16">
          <div className="bg-white rounded-3xl border border-slate-200 p-10 shadow-lg">
            <h3 className="text-3xl font-semibold text-slate-900 mb-6">
              Ringkasan Tata Tertib
            </h3>
            <div className="space-y-4 text-lg text-slate-700 leading-9">
              {rules.map((rule, index) => (
                <p
                  key={index}
                  className="rounded-3xl border border-slate-200 bg-slate-50 p-5"
                >
                  <span className="font-semibold text-blue-700 mr-2">
                    {index + 1}.
                  </span>
                  {rule}
                </p>
              ))}
            </div>

            {dailyFine !== null && (
              <div className="mt-10 rounded-3xl border border-blue-100 bg-blue-50 p-6 text-blue-700">
                <h4 className="text-2xl font-semibold mb-2">Informasi Denda</h4>
                <p className="text-lg">
                  Denda keterlambatan adalah Rp {dailyFine} per hari.
                </p>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default Rules;
