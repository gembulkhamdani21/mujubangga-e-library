const db = require("../config/db");

// GET BOOKS
exports.getBooks = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT * FROM books
      ORDER BY id DESC
    `);

    res.json(rows);
  } catch (error) {
    console.log(error);
  }
};

// ADD BOOK
exports.addBook = async (req, res) => {
  try {
    const { title, author, year, category, stock, description } = req.body;

    const image = req.file ? req.file.filename : null;

    await db.query(
      `
      INSERT INTO books
      (
        title,
        author,
        year,
        category,
        stock,
        description,
        image
      )
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `,
      [title, author, year, category, stock, description, image],
    );

    res.json({
      message: "Buku berhasil ditambahkan",
    });
  } catch (error) {
    console.log(error);
  }
};

// UPDATE BOOK
exports.updateBook = async (req, res) => {
  try {
    const { title, author, year, category, stock, description } = req.body;
    const image = req.file ? req.file.filename : null;

    if (image) {
      await db.query(
        `
        UPDATE books
        SET title = ?, author = ?, year = ?, category = ?, stock = ?, description = ?, image = ?
        WHERE id = ?
      `,
        [
          title,
          author,
          year,
          category,
          stock,
          description,
          image,
          req.params.id,
        ],
      );
    } else {
      await db.query(
        `
        UPDATE books
        SET title = ?, author = ?, year = ?, category = ?, stock = ?, description = ?
        WHERE id = ?
      `,
        [title, author, year, category, stock, description, req.params.id],
      );
    }

    res.json({
      message: "Buku berhasil diupdate",
    });
  } catch (error) {
    console.log(error);
  }
};

// DELETE BOOK
exports.deleteBook = async (req, res) => {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    await connection.query(`DELETE FROM borrowings WHERE book_id = ?`, [
      req.params.id,
    ]);

    await connection.query(`DELETE FROM books WHERE id = ?`, [req.params.id]);

    await connection.commit();

    res.json({
      message: "Buku berhasil dihapus",
    });
  } catch (error) {
    await connection.rollback();
    console.log(error);
    res.status(500).json({
      message: "Gagal menghapus buku",
      error: error.code || error.message,
    });
  } finally {
    connection.release();
  }
};
