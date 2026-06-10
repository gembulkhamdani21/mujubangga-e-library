const jwt = require("jsonwebtoken");

const requireAuthAdmin = (req, res, next) => {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;

    if (!token) {
      return res.status(401).json({ message: "Token tidak ditemukan" });
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = payload;

    // Payload untuk admin login: { id, username }
    if (!req.user || !req.user.id || !req.user.username) {
      return res.status(403).json({ message: "Akses ditolak" });
    }

    return next();
  } catch (err) {
    return res.status(401).json({ message: "Token tidak valid" });
  }
};

const requireAuthMember = (req, res, next) => {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;

    if (!token) {
      return res.status(401).json({ message: "Token tidak ditemukan" });
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = payload;

    // Payload untuk member login: { id, nis }
    if (!req.user || !req.user.id || !req.user.nis) {
      return res.status(403).json({ message: "Akses ditolak" });
    }

    return next();
  } catch (err) {
    return res.status(401).json({ message: "Token tidak valid" });
  }
};

module.exports = {
  requireAuthAdmin,
  requireAuthMember,
};
