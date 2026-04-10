const Client = require("../models/Client");
const { signAuthToken } = require("../utils/token");

function getFrontendBaseUrl() {
  return (process.env.FRONTEND_URL || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean)[0] || "http://localhost:5173";
}

function sanitizeUser(user) {
  return {
    _id: user._id,
    fName: user.fName,
    lName: user.lName,
    username: user.username || "",
    email: user.email,
    address: user.address,
    tel: user.tel,
    role: user.role,
    avatar: user.avatar || "",
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

function buildRedirectWithError(message) {
  const params = new URLSearchParams({
    oauthError: message,
  });

  return `${getFrontendBaseUrl()}/login?${params.toString()}`;
}

function buildRedirectWithToken(user) {
  const token = signAuthToken(user);
  const params = new URLSearchParams({
    token,
  });

  return `${getFrontendBaseUrl()}/auth/callback?${params.toString()}`;
}

async function registerUser(payload) {
  const { fName, lName, email, password, address, tel } = payload;

  if (!fName || !lName || !email || !password) {
    const error = new Error("First name, last name, email, and password are required");
    error.statusCode = 400;
    throw error;
  }

  const normalizedEmail = String(email).toLowerCase().trim();
  const existingUser = await Client.findOne({ email: normalizedEmail });

  if (existingUser) {
    const error = new Error("Email is already registered");
    error.statusCode = 400;
    throw error;
  }

  const user = await Client.create({
    fName,
    lName,
    email: normalizedEmail,
    password,
    address: address || "",
    tel: tel || "",
    role: "client",
  });

  return {
    token: signAuthToken(user),
    user: sanitizeUser(user),
  };
}

async function loginUser(payload) {
  const { email, password } = payload;

  if (!email || !password) {
    const error = new Error("Email and password are required");
    error.statusCode = 400;
    throw error;
  }

  const normalizedEmail = String(email).toLowerCase().trim();
  const user = await Client.findOne({ email: normalizedEmail }).select("+password");

  if (!user) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  const passwordOk = await user.comparePassword(password);

  if (!passwordOk) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  return {
    token: signAuthToken(user),
    user: sanitizeUser(user),
  };
}

module.exports = {
  sanitizeUser,
  buildRedirectWithError,
  buildRedirectWithToken,
  registerUser,
  loginUser,
};
