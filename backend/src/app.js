require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const authRouter = require("./routes/auth");
const clientsRouter = require("./routes/clients");
const categoriesRouter = require("./routes/categories");
const booksRouter = require("./routes/books");
const ordersRouter = require("./routes/orders");
const { authenticate, requireRole } = require("./middleware/auth");
const { passport } = require("./config/passport");

const app = express();

const frontendOrigins = (process.env.FRONTEND_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
const sessionSecret = process.env.SESSION_SECRET || process.env.JWT_SECRET || "book-store-session-secret";
const mongoUri = process.env.MONGO_URI;

function getFrontendBaseUrl() {
  return (process.env.FRONTEND_URL || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean)[0] || "http://localhost:5173";
}

const sessionOptions = {
  secret: sessionSecret,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 1000 * 60 * 60 * 24,
  },
};

if (mongoUri) {
  sessionOptions.store = MongoStore.create({
    mongoUrl: mongoUri,
    ttl: 24 * 60 * 60,
    autoRemove: "native",
  });
} else if (process.env.NODE_ENV === "production") {
  console.warn("MONGO_URI is missing. Falling back to in-memory session store.");
}

app.set("trust proxy", 1);

app.use(helmet());
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || frontendOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("CORS origin not allowed"));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(session(sessionOptions));
app.use(passport.initialize());
app.use(passport.session());
app.use("/uploads", express.static(path.join(__dirname, "../public/uploads")));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.get(["/auth/callback", "/api/auth/callback"], (req, res) => {
  const baseUrl = getFrontendBaseUrl().replace(/\/$/, "");
  const params = new URLSearchParams(req.query).toString();
  const nextUrl = `${baseUrl}/auth/callback${params ? `?${params}` : ""}`;

  return res.redirect(nextUrl);
});

app.use("/api/auth", authRouter);
app.use("/auth", authRouter);
app.use("/api/clients", authenticate, requireRole("admin"), clientsRouter);
app.use("/api/categories", authenticate, categoriesRouter);
app.use("/api/books", authenticate, booksRouter);
app.use("/api/orders", authenticate, ordersRouter);

app.use((error, _req, res, _next) => {
  const statusCode = error.statusCode || (error.name === "ValidationError" ? 400 : 500);

  if (error.name === "MongoServerError" && error.code === 11000) {
    return res.status(400).json({
      message: "Duplicate value error",
      details: error.keyValue,
    });
  }

  return res.status(statusCode).json({
    message: error.message || "Internal server error",
  });
});

module.exports = app;
