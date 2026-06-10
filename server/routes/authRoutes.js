const express = require("express");
const router = express.Router();

const {
  login,
  memberLogin,
  memberRegister,
  updateAdminAccount,
  updateMemberProfile,
} = require("../controllers/authController");

const {
  requireAuthAdmin,
  requireAuthMember,
} = require("../middleware/authMiddleware");

router.post("/login", login);
router.post("/member/login", memberLogin);
router.post("/member/register", memberRegister);

// ADMIN: update akun (username & password)
router.put("/admin/account", requireAuthAdmin, updateAdminAccount);

// MEMBER: edit profile
router.put("/member/profile", requireAuthMember, updateMemberProfile);

module.exports = router;
