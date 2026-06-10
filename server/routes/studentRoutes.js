const express = require("express");

const router = express.Router();

const multer = require("multer");

const {
  getClasses,
  getStudentsByClass,
  getAllStudents,
  importStudents,
  deleteStudent,
} = require("../controllers/studentController");

// STORAGE EXCEL
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/excel");
  },

  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({
  storage,
});
// GET ALL STUDENTS
router.get("/all", getAllStudents);

// GET ALL CLASS
router.get("/classes", getClasses);

// GET STUDENTS BY CLASS
router.get("/class/:className", getStudentsByClass);

// IMPORT EXCEL
router.post("/import", upload.single("file"), importStudents);

// DELETE STUDENT
router.delete("/:id", deleteStudent);

module.exports = router;
