const jwt = require("jsonwebtoken");

function decodeJwt(token) {
  try {
    return jwt.decode(token);
  } catch {
    return null;
  }
}

function isJwtLikelyValid(token) {
  // quick check: 3 dot-separated parts
  if (typeof token !== "string") return false;
  return token.split(".").length === 3;
}

module.exports = {
  decodeJwt,
  isJwtLikelyValid,
};
