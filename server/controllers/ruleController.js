const fs = require("fs").promises;
const path = require("path");

const rulesFile = path.join(__dirname, "..", "rules.json");

const defaultRules = [
  "Siswa wajib menjaga ketenangan di area perpustakaan.",
  "Buku yang dipinjam wajib dikembalikan tepat waktu.",
  "Keterlambatan pengembalian dikenakan denda sesuai aturan.",
  "Buku yang rusak atau hilang wajib diganti.",
  "Dilarang mencoret atau merusak buku perpustakaan.",
  "Maksimal peminjaman sesuai ketentuan perpustakaan sekolah.",
];
const defaultDailyFine = 1000;

async function loadSettings() {
  try {
    const content = await fs.readFile(rulesFile, "utf-8");
    const parsed = JSON.parse(content);

    return {
      rules: Array.isArray(parsed.rules) ? parsed.rules : defaultRules,
      dailyFine:
        typeof parsed.dailyFine === "number" && parsed.dailyFine >= 0
          ? parsed.dailyFine
          : defaultDailyFine,
    };
  } catch (error) {
    // file missing or invalid, fall back to defaults
  }

  await saveSettings(defaultRules, defaultDailyFine);

  return {
    rules: defaultRules,
    dailyFine: defaultDailyFine,
  };
}

async function saveSettings(rules, dailyFine) {
  const payload = {
    rules,
    dailyFine,
  };
  await fs.writeFile(rulesFile, JSON.stringify(payload, null, 2), "utf-8");
}

exports.getRules = async (req, res) => {
  try {
    const { rules, dailyFine } = await loadSettings();
    return res.json({ rules, dailyFine });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Gagal memuat tata tertib." });
  }
};

exports.updateRules = async (req, res) => {
  try {
    const { rules, dailyFine } = req.body;

    if (!Array.isArray(rules)) {
      return res.status(400).json({ message: "Data tata tertib tidak valid." });
    }

    const currentSettings = await loadSettings();

    const normalizedRules = rules
      .map((rule) => String(rule || "").trim())
      .filter(Boolean);

    let normalizedFine = currentSettings.dailyFine;
    if (dailyFine !== undefined) {
      const fineValue = Number(dailyFine);
      if (Number.isFinite(fineValue) && fineValue >= 0) {
        normalizedFine = fineValue;
      }
    }

    await saveSettings(
      normalizedRules.length ? normalizedRules : defaultRules,
      normalizedFine,
    );

    return res.json({
      message: "Tata tertib berhasil disimpan.",
      rules: normalizedRules.length ? normalizedRules : defaultRules,
      dailyFine: normalizedFine,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Gagal menyimpan tata tertib." });
  }
};

exports.loadSettings = loadSettings;
