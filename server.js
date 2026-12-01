const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();
const cors = require("cors");
const app = express();
app.use(express.json());

const allowedOrigins = (process.env.FRONTEND_URL || "")
  .split(",")
  .map((o) => o.trim().replace(/\/+$/, ""))
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/+$/, "");
      if (
        normalized === "http://localhost:5173" ||
        normalized === "http://127.0.0.1:5173" ||
        allowedOrigins.includes(normalized) ||
        /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(normalized)
      ) {
        return callback(null, true);
      }
      return callback(new Error(`Not allowed by CORS: ${origin}`));
    },
    credentials: true,
  }),
);

const accountRoutes = require("./routes/accountRoutes");
const storeRoutes = require("./routes/storeRoutes");
const productRoutes = require("./routes/productRoutes");
const cartRoutes = require("./routes/cartRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const guestBookRoutes = require("./routes/guestBookRoutes");

const { getInvoicesDir } = require("./utils/invoiceGenerator");

app.use("/invoices", express.static(getInvoicesDir()));

app.get("/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    uptime: process.uptime(),
    timestamp: Date.now(),
  });
});

const MONGO_URI =
  process.env.MONGO_URI || "mongodb://127.0.0.1:27017/soufy";

const mongooseCache =
  global._mongooseCache || (global._mongooseCache = { conn: null, promise: null });

/** Connects to MongoDB once per serverless instance and retries if a prior attempt failed. */
async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }
  if (!mongooseCache.promise) {
    mongooseCache.promise = mongoose
      .connect(MONGO_URI, { serverSelectionTimeoutMS: 10000 })
      .then((m) => {
        console.log("✅ MongoDB connected");
        return m.connection;
      })
      .catch((err) => {
        mongooseCache.promise = null;
        console.error("❌ MongoDB connection error:", err);
        throw err;
      });
  }
  mongooseCache.conn = await mongooseCache.promise;
  return mongooseCache.conn;
}

// Kick off connection early on cold start; /api middleware awaits readiness.
connectDB().catch(() => {});

app.use("/api", async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    res.status(503).json({
      message: "Database connection unavailable",
      error: err.message,
    });
  }
});

app.use("/api/accounts", accountRoutes);
app.use("/api/carts", cartRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/stores", storeRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/guestbook", guestBookRoutes);

if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
}

module.exports = app;
