const db = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;

    const sql = "SELECT * FROM users WHERE username=?";
    const [rows] = await db.query(sql, [username]);

    if (rows.length === 0) {
      return res.status(404).json({
        message: "Username tidak ditemukan",
      });
    }

    const user = rows[0];
    const validPassword = await bcrypt.compare(password, user.password);

    if (!validPassword) {
      return res.status(401).json({
        message: "Password salah",
      });
    }

    const token = jwt.sign(
      {
        id: user.id,
        username: user.username,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      },
    );

    res.json({
      message: "Login berhasil",
      token,
      user: {
        id: user.id,
        username: user.username,
      },
    });
  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

exports.memberLogin = async (req, res) => {
  try {
    const { nis, password } = req.body;

    const sql = "SELECT * FROM members WHERE nis=?";
    const [rows] = await db.query(sql, [nis]);

    if (rows.length === 0) {
      return res.status(404).json({
        message: "NIS tidak ditemukan",
      });
    }

    const member = rows[0];

    if (!member.password) {
      return res.status(401).json({
        message: "Akun belum diatur. Silakan daftar terlebih dahulu.",
      });
    }

    const validPassword = await bcrypt.compare(password, member.password);

    if (!validPassword) {
      return res.status(401).json({
        message: "Password salah",
      });
    }

    const token = jwt.sign(
      {
        id: member.id,
        nis: member.nis,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      },
    );

    res.json({
      message: "Login anggota berhasil",
      token,
      member: {
        id: member.id,
        nis: member.nis,
        member_name: member.member_name,
        class_name: member.class_name,
        address: member.address,
        phone: member.phone,
        email: member.email,
      },
    });
  } catch (error) {
    console.error("Member Login Error:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

exports.memberRegister = async (req, res) => {
  try {
    const { nis, member_name, class_name, password, address, phone, email } =
      req.body;

    // alamat/nomor/email opsional (bisa diisi dari menu register atau dari import excel)
    if (!nis || !member_name || !class_name || !password) {
      return res
        .status(400)
        .json({ message: "Lengkapi semua data pendaftaran." });
    }

    if (!["7", "8", "9"].includes(class_name)) {
      return res
        .status(400)
        .json({ message: "Kelas harus salah satu dari 7, 8, atau 9." });
    }

    const [rows] = await db.query("SELECT * FROM members WHERE nis=?", [nis]);

    const hashedPassword = await bcrypt.hash(password, 10);

    let member;

    if (rows.length > 0) {
      member = rows[0];
      if (member.password) {
        return res.status(400).json({
          message: "Akun anggota dengan NIS ini sudah terdaftar.",
        });
      }

      await db.query(
        "UPDATE members SET member_name=?, class_name=?, address=?, phone=?, email=?, password=? WHERE nis=?",
        [
          member_name,
          class_name,
          address ?? member.address ?? null,
          phone ?? member.phone ?? null,
          email ?? member.email ?? null,
          hashedPassword,
          nis,
        ],
      );
    } else {
      await db.query(
        "INSERT INTO members (nis, member_name, class_name, address, phone, email, password) VALUES (?, ?, ?, ?, ?, ?, ?)",
        [
          nis,
          member_name,
          class_name,
          address ?? null,
          phone ?? null,
          email ?? null,
          hashedPassword,
        ],
      );
    }

    const [updatedRows] = await db.query("SELECT * FROM members WHERE nis=?", [
      nis,
    ]);
    const newMember = updatedRows[0];

    const token = jwt.sign(
      {
        id: newMember.id,
        nis: newMember.nis,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      },
    );

    res.json({
      message: "Registrasi anggota berhasil",
      token,
      member: {
        id: newMember.id,
        nis: newMember.nis,
        member_name: newMember.member_name,
        class_name: newMember.class_name,
        address: newMember.address,
        phone: newMember.phone,
        email: newMember.email,
      },
    });
  } catch (error) {
    console.error("Member Register Error:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

exports.updateAdminAccount = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username && !password) {
      return res.status(400).json({ message: "Tidak ada data untuk diupdate" });
    }

    const adminId = req.user.id;

    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      await db.query("UPDATE users SET username=?, password=? WHERE id=?", [
        username ?? req.user.username,
        hashedPassword,
        adminId,
      ]);
    } else {
      await db.query("UPDATE users SET username=? WHERE id=?", [
        username,
        adminId,
      ]);
    }

    const [rows] = await db.query("SELECT id, username FROM users WHERE id=?", [
      adminId,
    ]);

    return res.json({
      message: "Akun admin berhasil diupdate",
      user: rows[0],
    });
  } catch (error) {
    console.error("Update Admin Account Error:", error);
    return res.status(500).json({ message: "Server Error" });
  }
};

exports.updateMemberProfile = async (req, res) => {
  try {
    const { member_name, address, phone, email } = req.body;

    const memberId = req.user.id;

    if (
      !member_name &&
      address === undefined &&
      phone === undefined &&
      email === undefined
    ) {
      return res.status(400).json({ message: "Tidak ada data untuk diupdate" });
    }

    await db.query(
      "UPDATE members SET member_name=?, address=?, phone=?, email=? WHERE id=?",
      [
        member_name ?? null,
        address ?? null,
        phone ?? null,
        email ?? null,
        memberId,
      ],
    );

    const [rows] = await db.query(
      "SELECT id, nis, member_name, address, phone, email FROM members WHERE id=?",
      [memberId],
    );

    return res.json({
      message: "Profil berhasil diupdate",
      member: rows[0],
    });
  } catch (error) {
    console.error("Update Member Profile Error:", error);
    return res.status(500).json({ message: "Server Error" });
  }
};
