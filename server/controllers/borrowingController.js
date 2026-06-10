const db = require("../config/db");

// GET BORROWINGS (Peminjaman)
exports.getBorrowings = async (req, res) => {
  try {
    const { nis } = req.query;

    // Jika nis dikirim, hanya tampilkan riwayat milik anggota tersebut.
    // Jika tidak, tampilkan semua (untuk admin).
    const whereClause = nis ? "WHERE borrowings.nis = ?" : "";

    const sql = `
      SELECT
        borrowings.*,
        books.title AS book_title,
        borrowings.member_name
      FROM borrowings
      JOIN books ON borrowings.book_id = books.id
      ${whereClause}
      ORDER BY borrowings.id DESC
    `;

    const params = nis ? [nis] : [];
    const [result] = await db.query(sql, params);
    return res.json(result);
  } catch (err) {
    return res.status(500).json({
      message: err.message,
      sqlMessage: err.sqlMessage,
      code: err.code,
    });
  }
};

// ADD BORROWING (Peminjaman)
exports.addBorrowing = async (req, res) => {
  try {
    const {
      borrow_code,
      member_name,
      nis,
      class_name,
      borrow_date,
      due_date,
      book_id,
      quantity,
    } = req.body;

    // CHECK STOCK
    const [bookResult] = await db.query(`SELECT * FROM books WHERE id=?`, [
      book_id,
    ]);

    if (!bookResult || bookResult.length === 0) {
      return res.status(404).json({ message: "Buku tidak ditemukan" });
    }

    const book = bookResult[0];

    if (book.stock < quantity) {
      return res.status(400).json({ message: "Stok buku tidak cukup" });
    }

    // INSERT BORROWING
    await db.query(
      `INSERT INTO borrowings
        (borrow_code, member_name, nis, class_name, borrow_date, due_date, status, book_id, quantity)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        borrow_code,
        member_name,
        nis,
        class_name,
        borrow_date,
        due_date,
        "dipinjam",
        book_id,
        quantity,
      ],
    );

    // KURANGI STOK
    await db.query(`UPDATE books SET stock = stock - ? WHERE id=?`, [
      quantity,
      book_id,
    ]);

    return res.json({ message: "Peminjaman berhasil" });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
      sqlMessage: err.sqlMessage,
      code: err.code,
    });
  }
};

// RETURN BOOK (Pengembalian -> generate fine)
exports.returnBook = async (req, res) => {
  const id = req.params.id;

  try {
    // GET BORROWING
    const [result] = await db.query(`SELECT * FROM borrowings WHERE id=?`, [
      id,
    ]);

    if (!result || result.length === 0) {
      return res.status(404).json({ message: "Data tidak ditemukan" });
    }

    const borrowing = result[0];

    // TANGGAL SEKARANG
    const today = new Date();
    const dueDate = new Date(borrowing.due_date);

    // HITUNG DENDA
    let fine = 0;

    const diffTime = today - dueDate;
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays >= 1) {
      fine = diffDays * 1000;
    }

    // UPDATE BORROWING
    await db.query(
      `UPDATE borrowings
       SET status='dikembalikan', return_date=CURDATE(), fine=?
       WHERE id=?`,
      [fine, id],
    );

    // KEMBALIKAN STOK
    await db.query(`UPDATE books SET stock = stock + ? WHERE id=?`, [
      borrowing.quantity,
      borrowing.book_id,
    ]);

    return res.json({
      message: "Buku berhasil dikembalikan",
      fine,
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
      sqlMessage: err.sqlMessage,
      code: err.code,
    });
  }
};

// GET FINES (Laporan denda)
exports.getFines = async (req, res) => {
  try {
    const sql = `
      SELECT
        borrowings.id,
        borrowings.borrow_code,
        borrowings.member_name,
        borrowings.nis,
        borrowings.class_name,
        borrowings.book_id,
        books.title AS book_title,
        borrowings.fine,
        borrowings.return_date
      FROM borrowings
      JOIN books ON borrowings.book_id = books.id
      WHERE borrowings.fine IS NOT NULL AND borrowings.fine > 0
      ORDER BY borrowings.return_date DESC, borrowings.id DESC
    `;

    const [result] = await db.query(sql);
    return res.json(result);
  } catch (err) {
    return res.status(500).json({
      message: err.message,
      sqlMessage: err.sqlMessage,
      code: err.code,
    });
  }
};

// DELETE BORROWING
exports.deleteBorrowing = async (req, res) => {
  const id = req.params.id;

  try {
    // GET DATA
    const [result] = await db.query(`SELECT * FROM borrowings WHERE id=?`, [
      id,
    ]);

    if (!result || result.length === 0) {
      return res.status(404).json({ message: "Data tidak ditemukan" });
    }

    const borrowing = result[0];

    // JIKA MASIH DIPINJAM KEMBALIKAN STOK
    if (borrowing.status === "dipinjam") {
      await db.query(`UPDATE books SET stock = stock + ? WHERE id=?`, [
        borrowing.quantity,
        borrowing.book_id,
      ]);
    }

    await db.query(`DELETE FROM borrowings WHERE id=?`, [id]);

    return res.json({ message: "Riwayat peminjaman berhasil dihapus" });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
      sqlMessage: err.sqlMessage,
      code: err.code,
    });
  }
};
