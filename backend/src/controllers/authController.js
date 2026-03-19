const authService = require("../services/authService");

async function register(req, res) {
  const result = await authService.registerUser(req.body);
  return res.status(201).json(result);
}

async function login(req, res) {
  const result = await authService.loginUser(req.body);
  return res.json(result);
}

async function me(req, res) {
  return res.json({ user: authService.sanitizeUser(req.user) });
}

module.exports = {
  register,
  login,
  me,
};
