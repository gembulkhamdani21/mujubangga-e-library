const db = require("../config/db");
const XLSX = require("xlsx");

// GET ALL CLASSES
const getClasses = async (req, res) => {
  try {
    const sql = `
        SELECT
            class_name,
            COUNT(*) AS total_students
        FROM members
        GROUP BY class_name

        ORDER BY class_name ASC
    `;
    const [result] = await db.query(sql);
    res.json(result);
  } catch (err) {
    res.status(500).json(err);
  }
};

// GET STUDENTS BY CLASS
const getStudentsByClass = async (req, res) => {
  try {
    const className = req.params.className;
    const sql = `
        SELECT *
        FROM members
        WHERE class_name=?

        ORDER BY member_name ASC
    `;

    const [result] = await db.query(sql, [className]);
    res.json(result);
  } catch (err) {
    res.status(500).json(err);
  }
};

// IMPORT STUDENTS
const importStudents = async (req, res) => {
  try {
    const importType = req.body.importType;

    // REPLACE DATA
    if (importType === "replace") {
      await db.query("DELETE FROM members");
    }

    // READ EXCEL
    const workbook = XLSX.readFile(req.file.path);
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(sheet);

    // INSERT DATA
    for (const member of data) {
      const sql = `
                INSERT INTO members
                (
                    nis,
                    member_name,
                    class_name,
                    address,
                    phone,
                    email
                )
                VALUES (?, ?, ?, ?, ?, ?)
            `;
      await db.query(sql, [
        member.nis,
        member.member_name ?? member.student_name,
        member.class_name,
        member.address ?? member.alamat ?? null,
        member.phone ?? member.nomor ?? null,
        // Excel header: email atau emaill (karena ada kemungkinan typo di file)
        member.email ?? member.emaill ?? null,
      ]);
    }

    res.json({
      message:
        importType === "replace"
          ? "Data siswa berhasil diganti"
          : "Data siswa berhasil ditambahkan",
    });
  } catch (error) {
    res.status(500).json(error);
  }
};

// DELETE STUDENT
const deleteStudent = async (req, res) => {
  try {
    const sql = "DELETE FROM members WHERE id=?";

    await db.query(sql, [req.params.id]);
    res.json({
      message: "Data siswa berhasil dihapus",
    });
  } catch (err) {
    res.status(500).json(err);
  }
};

// GET ALL STUDENTS
const getAllStudents = async (req, res) => {
  try {
    const sql = `
        SELECT *
        FROM members
        ORDER BY member_name ASC
    `;

    const [result] = await db.query(sql);
    res.json(result);
  } catch (err) {
    res.status(500).json(err);
  }
};

// EXPORTS
module.exports = {
  getClasses,
  getStudentsByClass,
  getAllStudents,
  importStudents,
  deleteStudent,
};
