require("dotenv").config();

const express = require("express");

const cors = require("cors");
const path = require("path");
const app = express();

// IMPORT ROUTES
const authRoutes = require("./routes/authRoutes");

const bookRoutes = require("./routes/bookRoutes");

const borrowingRoutes = require("./routes/borrowingRoutes");

const studentRoutes = require("./routes/studentRoutes");

const dashboardRoutes = require("./routes/dashboardRoutes");
const ruleRoutes = require("./routes/ruleRoutes");
const suggestionsRoutes = require("./routes/suggestionsRoutes");

// MIDDLEWARE
app.use(cors());

app.use(express.json());

app.use(
  express.urlencoded({
    extended: true,
  }),
);
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
// ROUTES
app.use("/api/auth", authRoutes);

app.use("/api/books", bookRoutes);

app.use("/api/borrowings", borrowingRoutes);

app.use("/api/students", studentRoutes);

app.use("/api/dashboard", dashboardRoutes);

app.use("/api/rules", ruleRoutes);
app.use("/api/suggestions", suggestionsRoutes);

// DEFAULT ROUTE
app.get("/", (req, res) => {
  res.send("API Sistem Informasi Perpustakaan MTs Mujubangga Berjalan...");
});

// PORT
const PORT = process.env.PORT || 5000;

// RUN SERVER
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
