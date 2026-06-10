const db = require("../config/db");

// GET SUGGESTIONS
// tampilkan semua kritik/saran terbaru
exports.getSuggestions = async (req, res) => {
  try {
    const sql = `
      SELECT
        id,
        member_name,
        nis,
        message,
        created_at
      FROM suggestions
      ORDER BY created_at DESC, id DESC
    `;

    const [rows] = await db.query(sql);
    return res.json(rows);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// POST SUGGESTIONS
// body: { nis, member_name, message }
exports.addSuggestion = async (req, res) => {
  try {
    const { nis, member_name, message } = req.body;

    if (!nis || !member_name || !message) {
      return res.status(400).json({ message: "Lengkapi data kritik/saran" });
    }

    const cleanedMessage = String(message).trim();
    if (cleanedMessage.length < 5) {
      return res
        .status(400)
        .json({ message: "Kritik/saran minimal 5 karakter" });
    }

    await db.query(
      `INSERT INTO suggestions (nis, member_name, message)
       VALUES (?, ?, ?)`,
      [nis, member_name, cleanedMessage],
    );

    return res.json({ message: "Kritik & saran berhasil dikirim" });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};
