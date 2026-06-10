const express = require("express");

const router = express.Router();

const {
  getBorrowings,
  getFines,
  addBorrowing,
  returnBook,
  deleteBorrowing,
} = require("../controllers/borrowingController");

// GET BORROWINGS
router.get("/", getBorrowings);

// GET FINES
router.get("/fines", getFines);

// ADD BORROWING
router.post("/", addBorrowing);

// RETURN BOOK
router.put("/return/:id", returnBook);

// DELETE BORROWING
router.delete("/:id", deleteBorrowing);

module.exports = router;
