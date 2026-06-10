const db = require("../config/db");

exports.getDashboardStats = async (req, res) => {
  try {
    // TOTAL BUKU
    const [books] = await db.query("SELECT COUNT(*) AS totalBooks FROM books");

    // TOTAL SISWA
    const [students] = await db.query(
      "SELECT COUNT(*) AS totalStudents FROM members",
    );

    // TOTAL PEMINJAMAN
    const [borrowings] = await db.query(
      "SELECT COUNT(*) AS totalBorrowings FROM borrowings",
    );

    // TOTAL DIPINJAM
    const [borrowed] = await db.query(
      "SELECT COUNT(*) AS borrowedBooks FROM borrowings WHERE status='dipinjam'",
    );

    // TOTAL DENDA
    const [fine] = await db.query(
      "SELECT SUM(fine) AS totalFine FROM borrowings",
    );

    // PEMINJAMAN PER BULAN
    const [monthlyBorrowings] = await db.query(`
      SELECT 
        MONTH(borrow_date) AS month,
        COUNT(*) AS total
      FROM borrowings
      GROUP BY MONTH(borrow_date)
      ORDER BY MONTH(borrow_date)
    `);

    // NAMA BULAN
    const monthNames = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "Mei",
      "Jun",
      "Jul",
      "Agu",
      "Sep",
      "Okt",
      "Nov",
      "Des",
    ];

    // FORMAT DATA CHART
    const chartData = monthlyBorrowings.map((item) => ({
      name: monthNames[item.month - 1],
      total: item.total,
    }));

    res.json({
      totalBooks: books[0].totalBooks || 0,

      totalStudents: students[0].totalStudents || 0,

      totalBorrowings: borrowings[0].totalBorrowings || 0,

      borrowedBooks: borrowed[0].borrowedBooks || 0,

      totalFine: fine[0].totalFine || 0,

      monthlyBorrowings: chartData,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};
